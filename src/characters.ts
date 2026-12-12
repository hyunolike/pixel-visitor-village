import { fitArtPixels } from './art-palette.ts';
import type { VisitorFacing } from './character-motion';

export const CHARACTER_WIDTH=20;
export const CHARACTER_HEIGHT=28;
export const CHARACTER_FRAMES=14;
export const VISITOR_FACINGS=['front','side','back'] as const;

// Original designs. Every costume uses the same anatomy and foot baseline.
export const VISITOR_STYLES=[
  {name:'딸기 우편배달부',hat:'beret',coat:'#ce655b',light:'#f08b73',shade:'#984e48',accent:'#ffe3a8',hair:'#754a44',skin:'#edc29a',skinShade:'#d79b7e'},
  {name:'민트 산책가',hat:'beanie',coat:'#4e927d',light:'#90bd94',shade:'#315f54',accent:'#f5d49a',hair:'#594645',skin:'#e8b88f',skinShade:'#c38b6a'},
  {name:'노란 우비 친구',hat:'hood',coat:'#d9a94a',light:'#f8d779',shade:'#a6733d',accent:'#fff2c8',hair:'#825748',skin:'#c88b65',skinShade:'#a86c55'},
  {name:'라벤더 리본',hat:'bow',coat:'#a281aa',light:'#cfadd0',shade:'#6d5a7c',accent:'#f7b6bc',hair:'#4c414f',skin:'#edc29a',skinShade:'#d79b7e'},
  {name:'숲속 정원사',hat:'cap',coat:'#719760',light:'#b1bc77',shade:'#466b4d',accent:'#f7d497',hair:'#a16e45',skin:'#e8b88f',skinShade:'#c38b6a'},
  {name:'밤색 책방지기',hat:'hair',coat:'#ac7756',light:'#d5a173',shade:'#755340',accent:'#9dd4cd',hair:'#473b40',skin:'#c88b65',skinShade:'#a86c55'},
  {name:'크림 곰돌이',hat:'bear',coat:'#d8caa4',light:'#f5e7bf',shade:'#a39c78',accent:'#e6a3a1',hair:'#79594d',skin:'#edc29a',skinShade:'#d79b7e'},
  {name:'밤하늘 털모자',hat:'pompom',coat:'#638b99',light:'#a6bfbc',shade:'#3f6371',accent:'#d8b1c9',hair:'#a8754e',skin:'#e8b88f',skinShade:'#c38b6a'},
  {name:'복숭아 단발',hat:'bob',coat:'#cb806e',light:'#ebad8b',shade:'#945d54',accent:'#f3d8ac',hair:'#684840',skin:'#edc29a',skinShade:'#d79b7e'},
  {name:'청록 멜빵',hat:'ponytail',coat:'#538f85',light:'#97b9a1',shade:'#375f59',accent:'#edc37d',hair:'#654339',skin:'#c88b65',skinShade:'#a86c55'},
  {name:'곱슬 니트',hat:'curly',coat:'#ac7856',light:'#d9ac79',shade:'#77533e',accent:'#e8d6b0',hair:'#a16e45',skin:'#e8b88f',skinShade:'#c38b6a'},
  {name:'동네 제빵사',hat:'chef',coat:'#b0876b',light:'#e4c5a0',shade:'#7a5b4c',accent:'#f7e6c1',hair:'#735044',skin:'#edc29a',skinShade:'#d79b7e'},
  {name:'파란 앞치마 화가',hat:'artist',coat:'#648d9b',light:'#9cbdb7',shade:'#426271',accent:'#ebc47f',hair:'#4c414f',skin:'#c88b65',skinShade:'#a86c55'},
  {name:'밀짚모자 여행자',hat:'traveler',coat:'#92975f',light:'#c4c78b',shade:'#5e6b48',accent:'#e5ba78',hair:'#684840',skin:'#e8b88f',skinShade:'#c38b6a'},
  {name:'골목 사진가',hat:'photographer',coat:'#b78b76',light:'#e3b896',shade:'#7d5b54',accent:'#9fc3bf',hair:'#473b40',skin:'#edc29a',skinShade:'#d79b7e'},
  {name:'살구 여우 후드',hat:'fox',coat:'#bd8054',light:'#e2b17b',shade:'#865a42',accent:'#f5dfb0',hair:'#79594d',skin:'#e8b88f',skinShade:'#c38b6a'},
] as const;

const hairHighlights=['#9b7047','#9b7047','#bc8c59','#7d593c','#bc8c59','#7d593c','#bc8c59','#bc8c59','#9b7047','#9b7047','#bc8c59','#9b7047','#7d593c','#9b7047','#7d593c','#bc8c59'] as const;
const ink='#263e38';
const boots='#2c3c3a';
const colors=new Map<string,readonly number[]>();

/** Pixel buffers keep art testable without a DOM or a GPU. No smoothing. */
export function visitorPixels(style:number,facing:VisitorFacing,frame:number):Uint8ClampedArray {
  const outfit=VISITOR_STYLES[style%VISITOR_STYLES.length];
  const pixels=new Uint8ClampedArray(CHARACTER_WIDTH*CHARACTER_HEIGHT*4);
  const r=(x:number,y:number,w:number,h:number,color:string)=>{
    let rgba=colors.get(color);
    if(!rgba){rgba=[parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16),color.length===9?parseInt(color.slice(7,9),16):255];colors.set(color,rgba);}
    for(let row=Math.max(0,y);row<Math.min(CHARACTER_HEIGHT,y+h);row++)for(let col=Math.max(0,x);col<Math.min(CHARACTER_WIDTH,x+w);col++){
      const index=(row*CHARACTER_WIDTH+col)*4;
      pixels[index]=rgba[0];pixels[index+1]=rgba[1];pixels[index+2]=rgba[2];pixels[index+3]=rgba[3];
    }
  };
  const stepping=frame>=1&&frame<=4;
  const bob=frame===2||frame===4?-1:0;
  const stride=frame===1?1:frame===3?-1:0;
  const blink=frame===5;
  const side=facing==='side';
  const back=facing==='back';
  // One spare top row keeps the beret stem/pompom inside the frame on a passing step.
  const y=(value:number)=>value+bob+1;

  // Ground shadow is independent of the head bounce.
  r(5,26,10,1,'#26453c48');r(3,27,14,1,'#26453c28');

  // Alternate planted feet; the passing poses have different leading legs.
  const leftX=side?7-stride:6+(frame===4?1:0);
  const rightX=side?10+stride:11-(frame===2?1:0);
  r(leftX,21+stride,3,4,ink);r(rightX,21-stride,3,4,ink);
  r(leftX,22+stride,2,2,'#68949d');r(rightX,22-stride,2,2,'#68949d');
  r(leftX-1,24+stride,4,2,boots);r(rightX,24-stride,4,2,boots);
  r(leftX-1,24+stride,2,1,'#c8c9aa');r(rightX+1,24-stride,2,1,'#c8c9aa');

  // Coat, mittens and a small scarf remain readable at native resolution.
  r(side?6:4,y(16),side?8:12,6,ink);
  r(side?7:5,y(15),side?7:10,7,outfit.shade);
  r(side?8:6,y(16),side?5:8,5,outfit.coat);
  r(side?8:6,y(16),side?2:3,3,outfit.light);
  if(!back){r(side?9:7,y(17),side?3:6,4,'#f5dfb0');r(side?9:7,y(17),side?1:2,3,'#fff0c9');}
  r(side?7:5,y(22),side?7:10,1,ink);
  const leftArm=stride||(!stepping?0:frame===2?-1:1);
  if(!side){
    r(3,y(17+leftArm),3,4,ink);r(4,y(17+leftArm),2,2,outfit.light);
    r(3,y(20+leftArm),3,2,outfit.skinShade);r(4,y(20+leftArm),2,1,outfit.skin);
  }
  if(frame<6){
    r(side?13:14,y(17-leftArm),3,4,ink);r(side?13:14,y(17-leftArm),2,2,outfit.coat);
    r(side?13:14,y(20-leftArm),3,2,outfit.skinShade);r(side?13:14,y(20-leftArm),2,1,outfit.skin);
  }
  r(side?8:6,y(15),side?6:8,2,outfit.accent);
  if(!back){r(side?12:11,y(17),2,3,outfit.accent);r(side?10:9,y(19),1,1,outfit.accent);r(side?10:9,y(21),1,1,outfit.accent);}
  if(outfit.hat==='bob'){
    r(side?7:5,y(20),side?8:11,3,outfit.shade);r(side?8:6,y(20),side?5:8,2,outfit.coat);
    if(!back){r(8,y(17),1,1,outfit.accent);r(8,y(19),1,1,outfit.accent);}
  }else if(outfit.hat==='ponytail'||outfit.hat==='chef'||outfit.hat==='artist'){
    r(side?8:6,y(17),side?5:8,5,outfit.hat==='chef'?outfit.accent:outfit.coat);
    r(side?8:6,y(15),2,5,outfit.light);r(12,y(15),2,5,outfit.light);
    if(!back){r(side?10:8,y(20),3,2,outfit.shade);r(side?10:8,y(20),3,1,outfit.accent);}
    if(outfit.hat==='artist'&&!back){r(9,y(18),2,1,'#ce655b');r(7,y(20),1,1,'#edc37d');}
  }else if(outfit.hat==='photographer'&&!back){
    r(side?9:7,y(16),1,4,ink);r(12,y(16),1,4,ink);
    r(side?10:8,y(19),5,3,ink);r(side?11:9,y(20),3,1,outfit.accent);
  }else if(outfit.hat==='traveler'&&!back){
    r(7,y(17),1,1,outfit.shade);r(8,y(18),1,1,outfit.shade);r(9,y(19),1,1,outfit.shade);r(10,y(20),1,2,outfit.shade);
  }else if(outfit.hat==='fox'){
    if(!back){r(side?9:7,y(17),side?3:6,5,outfit.accent);r(side?10:8,y(17),2,3,'#fff0c9');}
    r(side?4:16,y(20),3,4,outfit.shade);r(side?3:17,y(20),2,2,outfit.accent);
  }

  // Broad, rounded head: a dark one-pixel silhouette on every background.
  r(6,y(2),8,1,ink);r(4,y(3),12,2,ink);r(3,y(5),14,7,ink);r(4,y(12),12,2,ink);r(6,y(14),8,1,ink);
  r(4,y(5),12,7,back?outfit.hair:outfit.skin);
  r(5,y(12),10,2,back?outfit.hair:outfit.skinShade);
  r(5,y(4),10,3,outfit.hair);r(4,y(6),2,4,outfit.hair);r(14,y(6),2,3,outfit.hair);
  if(back){
    r(5,y(6),10,7,outfit.hair);r(6,y(13),8,1,outfit.shade);r(7,y(6),2,4,hairHighlights[style%hairHighlights.length]);
  }else if(side){
    r(4,y(6),5,7,outfit.hair);r(7,y(11),2,3,outfit.hair);
    r(16,y(9),2,2,outfit.skinShade);r(16,y(9),1,1,outfit.skin);
    r(13,y(blink?10:9),2,blink?1:3,ink);
    if(!blink)r(13,y(9),1,1,'#f9e7bc');
    r(12,y(12),2,1,'#d98583');r(15,y(12),1,1,'#9b6159');
  }else{
    r(6,y(blink?10:9),2,blink?1:3,ink);r(12,y(blink?10:9),2,blink?1:3,ink);
    if(!blink){r(6,y(9),1,1,'#f9e7bc');r(12,y(9),1,1,'#f9e7bc');}
    r(5,y(12),2,1,'#d98e75');r(13,y(12),2,1,'#d98e75');r(9,y(13),2,1,'#a36b64');
    r(8,y(6),2,1,outfit.hair);r(12,y(7),2,1,outfit.hair);
  }

  // Costume-specific silhouettes, rather than just a palette swap.
  if(outfit.hat==='beret'){
    r(8,y(0),2,2,ink);r(5,y(2),11,1,ink);r(3,y(3),14,3,ink);
    r(4,y(3),12,2,outfit.coat);r(6,y(2),8,2,outfit.light);r(5,y(6),11,1,outfit.shade);
    r(side?4:14,y(19),4,4,'#795548');r(side?4:14,y(19),4,1,'#edc281');
  }else if(outfit.hat==='beanie'||outfit.hat==='pompom'){
    r(5,y(1),10,2,ink);r(4,y(3),12,4,ink);r(5,y(2),10,3,outfit.coat);
    r(5,y(2),3,2,outfit.light);r(3,y(5),14,2,ink);r(4,y(5),12,2,outfit.accent);
    r(6,y(5),1,2,outfit.light);r(10,y(5),1,2,outfit.light);r(14,y(5),1,2,outfit.light);
    if(outfit.hat==='pompom'){r(8,y(0),4,2,ink);r(9,y(0),2,2,outfit.accent);}
  }else if(outfit.hat==='hood'||outfit.hat==='bear'){
    r(5,y(2),10,2,outfit.coat);r(4,y(4),12,2,outfit.light);
    r(3,y(6),2,7,outfit.shade);r(15,y(6),2,7,outfit.shade);
    r(4,y(6),1,6,outfit.light);r(15,y(6),1,6,outfit.light);
    if(back){r(5,y(6),10,8,outfit.coat);r(6,y(6),3,5,outfit.light);}
    if(outfit.hat==='bear'){
      r(3,y(1),4,3,ink);r(13,y(1),4,3,ink);
      r(4,y(1),2,3,outfit.light);r(14,y(1),2,3,outfit.light);
      r(4,y(2),2,1,outfit.accent);r(14,y(2),2,1,outfit.accent);
    }else{r(2,y(5),16,1,ink);r(3,y(5),14,1,outfit.light);}
  }else if(outfit.hat==='cap'){
    r(5,y(2),10,3,ink);r(6,y(2),8,3,outfit.coat);r(7,y(2),3,1,outfit.light);
    r(side?9:4,y(5),side?9:12,2,ink);r(side?10:5,y(5),side?8:10,1,outfit.accent);
  }else if(outfit.hat==='bow'){
    r(3,y(4),2,9,outfit.hair);r(15,y(4),2,9,outfit.hair);r(4,y(12),2,2,outfit.hair);
    r(4,y(1),3,3,ink);r(8,y(1),3,3,ink);r(5,y(1),2,2,outfit.accent);r(8,y(1),2,2,outfit.accent);r(7,y(2),1,2,outfit.coat);
  }else if(outfit.hat==='hair'){
    r(4,y(3),11,3,outfit.hair);r(5,y(2),4,2,outfit.hair);r(7,y(3),4,1,'#776059');
    if(!back){
      if(side){
        r(12,y(9),4,3,outfit.accent);r(13,y(10),2,1,ink);
        if(!blink)r(13,y(10),1,1,'#f9e7bc');
      }else{
        r(5,y(9),4,3,outfit.accent);r(11,y(9),4,3,outfit.accent);r(9,y(10),2,1,outfit.accent);r(6,y(10),2,1,ink);r(12,y(10),2,1,ink);
        if(!blink){r(6,y(10),1,1,'#f9e7bc');r(12,y(10),1,1,'#f9e7bc');}
      }
    }
  }else if(outfit.hat==='bob'){
    r(3,y(4),3,9,outfit.hair);r(14,y(4),3,9,outfit.hair);
    r(2,y(10),3,4,outfit.hair);r(15,y(10),3,4,outfit.hair);
    r(5,y(3),10,3,outfit.hair);r(5,y(4),3,1,hairHighlights[style]);
    if(!back){r(13,y(6),2,1,outfit.accent);r(14,y(7),1,1,outfit.accent);}
  }else if(outfit.hat==='ponytail'){
    r(13,y(0),3,3,ink);r(14,y(1),2,2,outfit.hair);
    r(16,y(3),3,8,ink);r(17,y(4),2,6,outfit.hair);r(16,y(3),2,2,outfit.accent);
    r(5,y(3),10,3,outfit.hair);r(4,y(6),3,2,outfit.hair);
  }else if(outfit.hat==='curly'){
    r(3,y(2),4,4,ink);r(7,y(1),4,4,ink);r(11,y(2),5,4,ink);
    r(2,y(5),4,5,ink);r(14,y(5),4,5,ink);
    r(4,y(2),3,3,outfit.hair);r(8,y(2),3,3,outfit.hair);r(12,y(3),3,3,outfit.hair);
    r(3,y(6),3,3,outfit.hair);r(15,y(6),2,3,outfit.hair);r(5,y(2),1,1,outfit.accent);
  }else if(outfit.hat==='chef'){
    r(3,y(1),14,4,ink);r(5,y(0),10,2,ink);r(4,y(1),12,3,outfit.accent);
    r(6,y(0),8,3,'#fff0c9');r(4,y(5),12,2,ink);r(5,y(5),10,1,outfit.light);
    r(7,y(2),1,2,outfit.light);r(11,y(1),1,3,outfit.light);
  }else if(outfit.hat==='artist'){
    r(11,y(0),2,2,ink);r(5,y(2),11,2,ink);r(2,y(4),15,3,ink);
    r(6,y(2),9,2,outfit.coat);r(3,y(4),13,2,outfit.light);r(5,y(6),10,1,outfit.shade);
    r(13,y(4),2,1,'#ce655b');r(10,y(3),1,1,outfit.accent);
  }else if(outfit.hat==='traveler'){
    r(5,y(1),10,4,ink);r(6,y(2),8,3,outfit.accent);r(7,y(2),3,1,outfit.light);
    r(2,y(5),16,3,ink);r(3,y(5),14,2,outfit.accent);r(6,y(4),8,1,outfit.shade);
  }else if(outfit.hat==='photographer'){
    r(4,y(1),11,4,ink);r(5,y(2),9,3,outfit.coat);r(5,y(2),3,1,outfit.light);
    r(4,y(5),14,2,ink);r(10,y(5),8,1,outfit.accent);r(17,y(6),2,1,outfit.shade);
  }else if(outfit.hat==='fox'){
    r(2,y(0),4,5,ink);r(14,y(0),4,5,ink);r(3,y(1),2,3,outfit.coat);r(15,y(1),2,3,outfit.coat);
    r(4,y(2),1,2,outfit.accent);r(15,y(2),1,2,outfit.accent);
    r(3,y(4),14,3,outfit.coat);r(2,y(6),3,7,outfit.shade);r(15,y(6),3,7,outfit.shade);
    r(3,y(6),2,6,outfit.light);r(15,y(6),2,6,outfit.light);
    if(back){r(5,y(6),10,8,outfit.coat);r(7,y(7),3,3,outfit.light);}
  }
  if(back){
    r(7,y(17),7,6,ink);r(8,y(17),5,5,outfit.accent);r(9,y(17),2,1,'#fff0ce');r(8,y(20),5,1,outfit.shade);
  }
  if(frame===6||frame===7){
    const handX=frame===6?16:17,handY=frame===6?12:10;
    r(14,y(16),4,3,ink);r(15,y(16),2,2,outfit.coat);
    r(handX-1,y(handY),3,6,ink);r(handX,y(handY),2,3,outfit.skin);r(handX,y(handY+3),2,2,outfit.light);
  }
  if(frame===8||frame===9){
    const bookY=frame===8?18:17;
    if(back){
      r(14,y(bookY),5,5,ink);r(15,y(bookY),3,4,'#bd8054');r(16,y(bookY),2,2,'#fff0c9');r(17,y(bookY+3),2,2,outfit.skin);
    }else{
      r(side?10:5,y(bookY),side?8:11,5,ink);r(side?11:6,y(bookY),side?6:9,4,'#bd8054');
      r(side?11:6,y(bookY),side?3:4,3,'#fff0c9');r(side?15:11,y(bookY),side?2:4,3,'#e4c5a0');
      r(side?14:10,y(bookY),1,4,'#7a5b4c');r(side?12:7,y(bookY+1),2,1,'#b0876b');
      r(side?10:4,y(bookY+2),2,2,outfit.skin);r(side?17:15,y(bookY+2),2,2,outfit.skin);
    }
  }else if(frame===10||frame===11){
    const cameraY=frame===10?17:11;
    if(back){
      r(14,y(cameraY+2),3,5,outfit.coat);r(17,y(cameraY+1),2,3,outfit.skin);
      r(15,y(cameraY),4,4,ink);r(16,y(cameraY+1),2,2,'#638b99');r(17,y(cameraY+1),1,1,'#d4e2cd');
    }else{
      r(side?12:6,y(cameraY+2),5,5,outfit.coat);r(side?11:5,y(cameraY+1),2,3,outfit.skin);r(side?17:14,y(cameraY+1),2,3,outfit.skin);
      r(side?11:6,y(cameraY),side?8:9,5,ink);r(side?12:7,y(cameraY+1),side?6:7,3,'#638b99');
      r(side?15:10,y(cameraY+1),3,3,boots);r(side?16:11,y(cameraY+1),1,1,'#d4e2cd');r(side?12:7,y(cameraY-1),3,1,ink);
    }
  }else if(frame===12||frame===13){
    const handY=frame===12?8:10;
    r(14,y(15),3,5,ink);r(15,y(15),2,4,outfit.coat);
    r(16,y(handY+1),2,7,ink);r(16,y(handY+2),1,5,outfit.light);
    r(side?12:13,y(handY),5,2,outfit.skin);r(side?12:13,y(handY),4,1,outfit.skinShade);
  }
  return fitArtPixels(pixels);
}
