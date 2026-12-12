import { describe, expect, it } from 'vitest';
import { interactionPose, visitorPose } from './character-motion';
import { VillageModel } from './model';

const person={id:0,vx:.02,vy:.008,phase:0};

describe('visitor pose selection',()=>{
  it('uses screen-space velocity for front, back and side facings',()=>{
    expect(visitorPose(person,0,500,250)).toMatchObject({facing:'side',flip:false});
    expect(visitorPose({...person,vx:-.02},0,500,250)).toMatchObject({facing:'side',flip:true});
    expect(visitorPose(person,0,100,500)).toMatchObject({facing:'front',flip:false});
    expect(visitorPose({...person,vy:-.008},0,100,500)).toMatchObject({facing:'back',flip:false});
  });

  it('cycles through four walk poses instead of alternating two leg lengths',()=>{
    expect([0,.18,.35,.52].map(time=>visitorPose(person,time,500,250).frame)).toEqual([1,2,3,4]);
  });

  it('holds the standing pose during the model rest period',()=>{
    const resting={...person,phase:4.2};
    expect([0,.2,.4].map(time=>visitorPose(resting,time,500,250).frame)).toEqual([0,0,0]);
  });

  it('selects three brief idle actions during rest and freezes their poses with model time',()=>{
    for(const [id,frame] of [[1,8],[2,10],[3,12]]){
      const resting={...person,id,phase:4.2};
      expect(visitorPose(resting,0,500,250).frame).toBe(frame);
      expect(visitorPose(resting,.4,500,250).frame).toBe(frame+1);
      for(let repeat=0;repeat<10;repeat++)expect(visitorPose(resting,.4,500,250).frame).toBe(frame+1);
      expect(visitorPose({...resting,phase:3.8},0,500,250).frame).toBe(0);
      expect(visitorPose({...resting,phase:5.5},0,500,250).frame).toBe(0);
    }
  });

  it('never selects idle action frames during a walking phase',()=>{
    for(const id of [1,2,3,17,4999])for(let time=0;time<20;time+=.13){
      if(Math.sin(time*.7+person.phase)>=-.45)expect(visitorPose({...person,id},time,500,250).frame).toBeLessThanOrEqual(4);
    }
  });

  it('keeps actual model positions fixed for the complete duration of each idle action',()=>{
    const model=new VillageModel();model.setCount(4);model.social.setEnabled(false);
    for(const p of model.visitors)p.phase=4.2;
    const positions=model.visitors.map(p=>({x:p.x,y:p.y}));
    for(let tick=0;tick<20;tick++){
      for(const p of model.visitors.slice(1))expect(visitorPose(p,model.elapsed,500,250).frame).toBeGreaterThanOrEqual(8);
      model.step(.05);
      expect(model.visitors.map(p=>({x:p.x,y:p.y}))).toEqual(positions);
    }
  });

  it('uses a blink pose only while resting',()=>{
    expect(visitorPose({...person,phase:4.7},0,500,250).frame).toBe(5);
    for(let time=0;time<15;time+=.07){
      if(Math.sin(time*.7+person.phase)>=-.45){
        expect(visitorPose(person,time,500,250).frame).toBeGreaterThanOrEqual(1);
        expect(visitorPose(person,time,500,250).frame).toBeLessThanOrEqual(4);
      }
    }
  });

  it('keeps poses deterministic at a frozen model time and offsets visitors',()=>{
    const frozen=visitorPose(person,.3,500,250);
    for(let i=0;i<20;i++)expect(visitorPose(person,.3,500,250)).toEqual(frozen);
    expect(visitorPose({...person,phase:1.5},.3,500,250).frame).not.toBe(frozen.frame);
  });

  it('reuses one pose object without carrying a previous visitor flip or frame',()=>{
    const scratch=visitorPose({...person,vx:-.02},0,500,250);
    const result=visitorPose({...person,phase:4.2},0,100,500,scratch);
    expect(result).toBe(scratch);
    expect(result).toEqual({facing:'front',flip:false,frame:0});
  });
});

describe('greeting pose selection',()=>{
  it('faces the partner and alternates raised hands before the quiet reaction',()=>{
    expect(interactionPose(30,0,.1)).toEqual({facing:'side',flip:false,frame:6});
    expect(interactionPose(-30,0,.3)).toEqual({facing:'side',flip:true,frame:7});
    expect(interactionPose(0,-30,.1).facing).toBe('back');
    expect(interactionPose(0,30,.1).facing).toBe('front');
    expect(interactionPose(30,0,1.5).frame).toBe(0);
  });
});
