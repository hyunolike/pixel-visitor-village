import { expect, test, type Page } from '@playwright/test';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
const appOrigin=()=>new URL(test.info().project.use.baseURL!).origin;
const waitReady=async(page:Page)=> {
  await page.goto('/');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  // Legacy widget-contract tests use their original embedded fixture explicitly.
  await page.locator('visitor-village').first().evaluate(el=>{el.removeAttribute('data-map-scene');el.removeAttribute('interactive');el.removeAttribute('repository-link');el.setAttribute('count','24');el.setAttribute('season','christmas');(el as any).setSceneBackdrop?.(null);});
};
const state=async(page:Page)=>page.locator('visitor-village').first().evaluate((el:any)=>({count:el.visitorCount,season:el.season,people:el.getVisitors()}));

test('the live atlas shows sixteen characters and three idle activities without moving resting visitors',async({page})=>{
  await waitReady(page);
  const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
  const first=await village.evaluate((el:any)=>{
    el.setAttribute('paused','');el.setAttribute('interactive','');el.setAttribute('count','16');el.setAttribute('effects','off');el.setAttribute('glow','false');
    el.model.social.setEnabled(false);el.model.elapsed=0;
    for(const p of el.model.visitors){p.phase=4.2;p.vx=.02;p.vy=0;}
    el.view.renderOnce();
    return {styles:el.view.frames.length,poses:el.view.frames.map((dirs:any)=>dirs.map((frames:any)=>frames.length)),
      selected:[1,2,3].map(id=>el.view.frames[id][1].indexOf(el.view.people[id].texture)),people:el.getVisitors()};
  });
  expect(first.styles).toBe(16);expect(first.poses).toEqual(Array.from({length:16},()=>[14,14,14]));
  expect(first.selected).toEqual([8,10,12]);
  const before=await canvas.screenshot();
  const next=await village.evaluate((el:any)=>{
    for(let frame=0;frame<8;frame++)el.model.step(.05);
    el.view.renderOnce();
    return {selected:[1,2,3].map(id=>el.view.frames[id][1].indexOf(el.view.people[id].texture)),people:el.getVisitors()};
  });
  expect(next.selected).toEqual([9,11,13]);expect(next.people).toEqual(first.people);
  expect((await canvas.screenshot()).equals(before)).toBe(false);
  const greeting=await village.evaluate((el:any)=>{
    el.greetVisitor(2);
    return {frame:el.view.frames[2][0].indexOf(el.view.people[2].texture),count:el.visitorCount};
  });
  expect(greeting).toEqual({frame:6,count:16});
  await page.setViewportSize({width:320,height:700});
  await village.evaluate((el:any)=>el.view.resize());
  expect(await village.evaluate((el:any)=>el.view.people.every((sprite:any)=>{const b=sprite.getBounds();return b.minX>=-.1&&b.minY>=-.1&&b.maxX<=el.view.app.screen.width+.1&&b.maxY<=el.view.app.screen.height+.1;}))).toBe(true);
  await village.evaluate(el=>{el.style.setProperty('width','200px','important');el.style.setProperty('height','100px','important');});
  await expect.poll(()=>village.evaluate((el:any)=>el.view.people.every((sprite:any)=>sprite.texture.width===16))).toBe(true);
  const compact=await village.evaluate((el:any)=>({styles:el.view.compactFrames.length,poses:el.view.compactFrames[15].map((frames:any)=>frames.length),
    bounded:el.view.people.every((sprite:any)=>{const b=sprite.getBounds();return b.minX>=-.1&&b.minY>=-.1&&b.maxX<=el.view.app.screen.width+.1&&b.maxY<=el.view.app.screen.height+.1;})}));
  expect(compact).toEqual({styles:16,poses:[14,14,14],bounded:true});
});

test('repeating the current playback state does not submit extra canvas frames',async({page})=>{
  await waitReady(page);
  const result=await page.locator('visitor-village').first().evaluate((el:any)=>{
    el.setAttribute('paused','');
    const view=el.view,app=view.app,render=app.render;let draws=0;
    app.render=function(...args:any[]){draws++;return render.apply(this,args);};
    try{
      for(let i=0;i<20;i++)view.play(false);
      const stopped=draws;el.removeAttribute('paused');draws=0;
      for(let i=0;i<20;i++)view.play(true);
      return {stopped,running:draws,playing:view.playing,people:view.people.length};
    }
    finally{el.setAttribute('paused','');app.render=render;}
  });
  expect(result).toEqual({stopped:0,running:0,playing:true,people:24});
});

test('attribute updates draw once before change events and recover from invalid input',async({page})=>{
  await waitReady(page);
  const samples=await page.locator('visitor-village').first().evaluate((el:any)=>{
    el.setAttribute('paused','');el.setAttribute('interactive','');
    const view=el.view,app=view.app,render=app.render;let draws=0;
    let event:any=null;
    const change=()=>{event={draws,people:view.people.length,count:el.visitorCount};};
    app.render=function(...args:any[]){draws++;return render.apply(this,args);};
    el.addEventListener('village-change',change);
    const samples:any[]=[];
    try{
      for(const [name,value] of [['glow','false'],['season','autumn'],['count','37'],['effects','off'],['paused',''],['count','5001'],['count','38']]){
        draws=0;event=null;el.setAttribute(name,value);
        samples.push({name,value,draws,event,people:view.people.length,count:el.visitorCount});
      }
      draws=0;event=null;
      if(!el.inviteVisitor())throw new Error('Expected an interactive invitation');
      samples.push({name:'invite',value:'39',draws,event,people:view.people.length,count:el.visitorCount});
      return samples;
    }finally{app.render=render;el.removeEventListener('village-change',change);}
  });
  for(const sample of samples){
    expect(sample.draws,`${sample.name}=${sample.value}`).toBeLessThanOrEqual(1);
    if(sample.value==='5001')expect(sample.event).toBeNull();
    else expect(sample.event).toEqual({draws:1,people:sample.count,count:sample.count});
    expect(sample.people).toBe(sample.count);
  }
  expect(samples.at(-1)!.count).toBe(39);
});

const trackTerrainImages=async(page:Page)=>page.addInitScript(()=>{
  const Original=window.Image;(window as any).terrainImages=[];
  window.Image=new Proxy(Original,{construct(target,args){const image=Reflect.construct(target,args);(window as any).terrainImages.push(image);return image;}});
});
const terrainFinished=async(page:Page,season:string)=>page.waitForFunction(season=>(window as any).terrainImages.some((image:HTMLImageElement)=>image.src.includes(`landscape-${season}`)&&image.complete&&image.naturalWidth>0),season);

test('illustrated widget clears appearance metadata when opted out while detached',async({page})=>{
  await page.goto('/examples/blog.html');const widget=page.locator('visitor-village');await expect(widget).toHaveAttribute('data-scene-state','ready');
  await widget.evaluate(el=>{el.remove();el.removeAttribute('illustrated');document.body.append(el);});
  await expect(widget).toHaveAttribute('data-scene-state','default');await expect(widget).not.toHaveAttribute('data-scene-season');
});

test('generated blog code owns illustrated artwork cross-origin and matches the installation preview',async({page,context})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/install.html?lang=ko&season=summer');
  await page.locator('#create-code').click();const code=await page.locator('#install-code').inputValue();expect(code).toContain('illustrated');
  const preview=page.locator('visitor-village').first();await preview.evaluate(el=>{el.setAttribute('count','0');el.style.cssText='position:fixed;top:0;left:0;width:520px;height:420px;z-index:9999';});
  await expect(preview).toHaveAttribute('data-scene-season','summer');
  await expect.poll(()=>preview.locator('canvas').evaluate(el=>[(el as HTMLCanvasElement).width,(el as HTMLCanvasElement).height])).toEqual([260,210]);
  const picture=async(p:Page)=>{
    const png=await p.locator('visitor-village canvas').first().screenshot({path:test.info().outputPath(p===page?'preview.png':'blog.png'),style:'.notice,.repository,.status,.name{visibility:hidden!important}'});
    const diversity=await p.evaluate(async base64=>{const image=new Image();image.src='data:image/png;base64,'+base64;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d')!;ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,image.width,image.height).data;const colors=new Set<string>();for(let i=0;i<pixels.length;i+=64)colors.add([...pixels.slice(i,i+4)].join(','));return colors.size;},png.toString('base64'));expect(diversity).toBeGreaterThan(16);return createHash('sha256').update(png).digest('hex');
  };
  const expected=await picture(page);
  const server=createServer((_req,res)=>{res.setHeader('Content-Type','text/html');res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0"><article><h1>블로그 본문</h1>${code.replace('[##_count_today_##]','0').replace('  illustrated\n','').replace('<visitor-village\n','<visitor-village illustrated\n')}</article></body></html>`);});
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address() as {port:number};const blog=await context.newPage();const serviceAssets:string[]=[];blog.on('request',r=>{if(r.url().startsWith(appOrigin()+'/assets/'))serviceAssets.push(r.url());});
  try{await trackTerrainImages(blog);await blog.emulateMedia({reducedMotion:'reduce'});await blog.setViewportSize({width:520,height:850});await blog.goto(`http://127.0.0.1:${address.port}`);const widget=blog.locator('visitor-village');await widget.evaluate(el=>{el.style.position='fixed';el.style.top='0';el.style.left='0';});await expect(widget).toHaveAttribute('data-scene-state','ready');await blog.waitForFunction(()=>(document.querySelector('visitor-village') as any)?.ready);expect(await picture(blog)).toBe(expected);expect(serviceAssets).toEqual([]);expect(await blog.evaluate(()=>(window as any).terrainImages.filter((im:HTMLImageElement)=>im.src.startsWith('data:image/webp')).length)).toBe(1);
    await widget.evaluate(el=>el.removeAttribute('illustrated'));await expect(widget).toHaveAttribute('data-scene-state','default');expect(await picture(blog)).not.toBe(expected);await widget.evaluate(el=>el.setAttribute('illustrated',''));await expect(widget).toHaveAttribute('data-scene-state','ready');expect(await picture(blog)).toBe(expected);
    for(const season of ['spring','summer','autumn','winter','christmas']){await widget.evaluate((el,season)=>el.setAttribute('season',season),season);await expect(widget).toHaveAttribute('data-scene-season',season);}
    await widget.evaluate(el=>el.setAttribute('count','12'));expect(await widget.evaluate((el:any)=>el.visitorCount)).toBe(12);
    await widget.evaluate(el=>el.removeAttribute('illustrated'));await expect(widget).toHaveAttribute('data-scene-state','default');
    await widget.evaluate(el=>el.setAttribute('illustrated',''));await expect(widget).toHaveAttribute('data-scene-state','ready');
    await widget.evaluate((el:any)=>{(window as any).blogVillage=el;el.remove();document.body.append(el);});await expect(blog.locator('visitor-village')).toHaveAttribute('data-scene-state','ready');await blog.waitForFunction(()=>(document.querySelector('visitor-village') as any)?.ready);
    await blog.locator('visitor-village').evaluate(el=>{el.remove();el.removeAttribute('illustrated');document.body.append(el);});await expect(blog.locator('visitor-village')).toHaveAttribute('data-scene-state','default');await expect(blog.locator('visitor-village')).not.toHaveAttribute('data-scene-season');
    await blog.locator('visitor-village').evaluate(el=>el.style.cssText='display:block;width:100%;height:420px');await blog.setViewportSize({width:320,height:850});expect(await blog.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await blog.close();await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));}
});

test('playable map house signs track the scene and carry the selected season into installation',async({page})=>{
  for(const width of [320,390,1487]){
    await page.setViewportSize({width,height:1058});await page.goto('/');await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
    const world=page.locator('visitor-village').first();await expect(world).toHaveAttribute('data-scene-state','ready');
    await expect(page.locator('#guide-portrait')).toBeVisible();
    for(const name of ['#map-install','#map-guide']){
      const box=(await page.locator(name).boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(width);expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await page.locator('[data-home-season=autumn]').click();await expect(world).toHaveAttribute('data-scene-season','autumn');
    await expect(page.locator('#map-install')).toHaveAttribute('href','./install.html?season=autumn');
    if(width===1487){const box=(await page.locator('#map-install').boundingBox())!;await page.locator('#map-install').click({position:{x:box.width/2,y:box.height-20}});}else{await page.locator('#map-install').focus();await page.keyboard.press('Enter');}await expect(page).toHaveURL(/install.html\?season=autumn$/);await expect(page.locator('input[value=autumn]')).toBeChecked();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
  }
});

test('playable map ignores an obsolete terrain completion and retries a failed image on reselection',async({page})=>{
  await trackTerrainImages(page);
  let release:()=>void=()=>{},requested=false;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/landscape-spring*.webp',async route=>{requested=true;await gate;await route.continue();});
  await page.goto('/');const world=page.locator('visitor-village').first();await expect(world).toHaveAttribute('data-scene-state','ready');
  const before=(await state(page)).people;
  await page.locator('[data-home-season=spring]').click();await expect.poll(()=>requested).toBe(true);
  await page.locator('[data-home-season=autumn]').click();await expect(world).toHaveAttribute('data-scene-season','autumn');release();
  await terrainFinished(page,'spring');await expect(world).toHaveAttribute('data-scene-season','autumn');
  expect((await state(page)).people.map((p:any)=>p.id)).toEqual(before.map((p:any)=>p.id));
  let attempts=0;await page.route('**/landscape-winter*.webp',route=>++attempts===1?route.abort():route.continue());
  await page.locator('[data-home-season=winter]').click();await expect(world).toHaveAttribute('data-scene-state','fallback');await expect(page.locator('#greet')).toBeEnabled();
  expect(await page.locator('#home-title').evaluate(el=>{const rgb=getComputedStyle(el).color.match(/\d+/g)!.slice(0,3).map(Number);const lum=(a:number[])=>a.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);const a=lum(rgb),b=lum([33,73,80]);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);})).toBeGreaterThanOrEqual(4.5);
  await page.locator('[data-home-season=summer]').click();await expect(world).toHaveAttribute('data-scene-state','ready');
  await page.locator('[data-home-season=winter]').click();await expect(world).toHaveAttribute('data-scene-season','winter');expect(attempts).toBe(2);
});

test('playable map optional presentation survives reconnect and leaves a plain widget independent',async({page})=>{
  await page.goto('/');const world=page.locator('visitor-village').first();await expect(world).toHaveAttribute('data-scene-state','ready');
  await world.evaluate((el:any)=>{el.setAttribute('paused','');(window as any).mapElement=el;el.remove();document.querySelector('#demo')!.append(el);});
  await page.waitForFunction(()=>Boolean((window as any).mapElement.ready));await expect(page.locator('#greet')).toBeEnabled();
  await page.evaluate(()=>{const el=document.createElement('visitor-village');el.id='plain-widget';el.setAttribute('count','7');el.setAttribute('season','summer');el.style.height='240px';document.body.append(el);});
  await page.waitForFunction(()=>Boolean((document.querySelector('#plain-widget') as any)?.ready));
  expect(await page.locator('#plain-widget').evaluate((el:any)=>({count:el.visitorCount,scene:el.dataset.sceneState}))).toEqual({count:7,scene:undefined});
  await world.evaluate(el=>el.remove());await expect(page.locator('#plain-widget canvas')).toBeVisible();
});

test('playable map replays cached terrain after an image finishes while detached',async({page})=>{
  await trackTerrainImages(page);
  let release:()=>void=()=>{},requested=false;const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/landscape-spring*.webp',async route=>{requested=true;await gate;await route.continue();});
  await page.goto('/');const world=page.locator('visitor-village').first();await expect(world).toHaveAttribute('data-scene-state','ready');
  await page.locator('[data-home-season=spring]').click();await expect.poll(()=>requested).toBe(true);
  await world.evaluate((el:any)=>{(window as any).detachedMap=el;el.remove();});release();await terrainFinished(page,'spring');
  await page.evaluate(()=>document.querySelector('.world-wrap')!.append((window as any).detachedMap));
  await expect(page.locator('visitor-village').first()).toHaveAttribute('data-scene-state','ready');await expect(page.locator('visitor-village').first()).toHaveAttribute('data-scene-season','spring');
});

test('playable map explicit opt-out prevents pending terrain from restoring a default fixture',async({page})=>{
  await trackTerrainImages(page);
  let release:()=>void=()=>{},requested=false;const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/landscape-spring*.webp',async route=>{requested=true;await gate;await route.continue();});
  await page.goto('/');const world=page.locator('visitor-village').first();await expect(world).toHaveAttribute('data-scene-state','ready');
  await page.locator('[data-home-season=spring]').click();await expect.poll(()=>requested).toBe(true);
  await world.evaluate((el:any)=>{el.removeAttribute('data-map-scene');el.setSceneBackdrop(null);});release();
  await terrainFinished(page,'spring');await expect(world).toHaveAttribute('data-scene-state','default');await expect(world).not.toHaveAttribute('data-scene-season');
});

test('two map renderers sharing one image retain independent textures after replacement and removal',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/');await expect(page.locator('visitor-village').first()).toHaveAttribute('data-scene-state','ready');
  await page.evaluate(async()=>{
    const image=new Image();image.src=performance.getEntriesByType('resource').map(item=>item.name).find(url=>url.includes('landscape-summer'))!;await image.decode();
    for(const id of ['shared-first','shared-second']){const el=document.createElement('visitor-village') as any;el.id=id;el.setAttribute('count','3');el.setAttribute('season','summer');el.setAttribute('paused','');el.style.cssText=`position:fixed;top:100px;left:${id==='shared-first'?0:350}px;width:320px;height:240px;z-index:100`;el.setSceneBackdrop(image);document.body.append(el);}
  });
  await page.waitForFunction(()=>['shared-first','shared-second'].every(id=>(document.getElementById(id) as any)?.ready));
  const before=await page.locator('#shared-second canvas').screenshot({path:test.info().outputPath('shared-before.png')});
  await page.locator('#shared-first').evaluate((el:any)=>{el.setSceneBackdrop(null);el.remove();});
  expect((await page.locator('#shared-second canvas').screenshot({path:test.info().outputPath('shared-after.png')})).equals(before)).toBe(true);
});

test('game guide topic finder handles literal text, empty results and hidden hash destinations',async({page})=>{
  await page.goto('/docs/');const search=page.locator('#guide-search');await expect(search).toBeVisible();
  await search.fill('no-such-topic-9284');await expect(page.locator('#guide-empty')).toBeVisible();await expect(page.locator('.docs-content>section:visible')).toHaveCount(0);
  await page.locator('#guide-reset').click();await expect(page.locator('.docs-content>section:visible')).toHaveCount(6);await expect(search).toBeFocused();
  await search.fill('[##_count_today_##]');await expect(page.locator('#guide-empty')).toBeHidden();
  await page.locator('.docs-toc a[href="#credits"]').click();await expect(search).toBeEmpty();await expect(page.locator('#credits')).toBeInViewport();
  await expect(page.locator('.docs-toc a[href="#credits"]')).toHaveAttribute('aria-current','location');
  for(const link of await page.locator('.guide-start a').all())await expect(link).toHaveAttribute('href',/install|#configuration|#troubleshooting/);
  await page.setViewportSize({width:320,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('map HUD fits compact desktop and house signs never overlap the hero on short screens',async({page})=>{
  for(const [width,height] of [[701,900],[1024,768],[1280,720],[1440,768],[1440,850]]){
    await page.setViewportSize({width,height});await page.goto('/');await expect(page.locator('visitor-village')).toHaveAttribute('data-scene-state','ready');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    const intro=(await page.locator('.scene-intro').boundingBox())!;
    if(width>=1201){const dock=(await page.locator('.village-dock').boundingBox())!;expect(dock.y+dock.height).toBeLessThanOrEqual(height);}
    for(const sign of await page.locator('.map-sign').all()){
      const box=(await sign.boundingBox())!;
      const overlap=Math.min(intro.x+intro.width,box.x+box.width)>Math.max(intro.x,box.x)&&Math.min(intro.y+intro.height,box.y+box.height)>Math.max(intro.y,box.y);
      expect(overlap).toBe(false);
    }
  }
});

test('paused game control retains visible icon contrast on its pressed surface',async({page})=>{
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/');await expect(page.locator('#pause')).toBeEnabled();await page.locator('#pause').click();
  const contrast=await page.locator('#pause').evaluate(async button=>{
    const image=button.querySelector('img')!;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=24;canvas.height=24;const ctx=canvas.getContext('2d')!;ctx.filter=getComputedStyle(image).filter;ctx.drawImage(image,0,0,24,24);
    const pixels=ctx.getImageData(0,0,24,24).data;let foreground:number[]=[];for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255){foreground=[pixels[i],pixels[i+1],pixels[i+2]];break;}
    const background=getComputedStyle(button).backgroundColor.match(/\d+/g)!.slice(0,3).map(Number);
    const lum=(rgb:number[])=>rgb.map(c=>{c/=255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;}).reduce((n,c,i)=>n+c*[.2126,.7152,.0722][i],0);
    const a=lum(foreground),b=lum(background);return {ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),foreground,background,filter:getComputedStyle(image).filter,pressed:button.getAttribute('aria-pressed')};
  });expect(contrast.ratio).toBeGreaterThanOrEqual(3);
});

test('guide current topic follows settled bottom scrolling and clears hidden search results',async({page,request})=>{
  await page.goto('/docs/');await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight));await page.waitForTimeout(150);
  await expect(page.locator('.docs-toc a[href="#credits"]')).toHaveAttribute('aria-current','location');
  await page.locator('#guide-search').fill('nothing-matches-312');await expect(page.locator('#guide-empty')).toBeVisible();await expect(page.locator('.docs-toc a[aria-current]')).toHaveCount(0);
  await page.locator('.docs-toc a[href="#credits"]').click();await page.waitForTimeout(150);await expect(page.locator('#credits')).toBeFocused();await expect(page.locator('.docs-toc a[href="#credits"]')).toHaveAttribute('aria-current','location');
  const notice=await request.get('/licenses/pixelarticons.txt');expect(notice.status()).toBe(200);expect(await notice.text()).toContain('MIT License');
});

test('mobile homepage exposes installation before scrolling and keeps one season picker',async({page})=>{
  for(const width of [320,390]){
    await page.setViewportSize({width,height:844});await page.goto('/');
    const action=page.locator('#hero-install');await expect(action).toBeInViewport();
    await expect(page.locator('.hero-description')).toContainText('티스토리');
    await expect(page.locator('#season')).toHaveCount(0);await expect(page.locator('[data-home-season]')).toHaveCount(5);
    await expect(page.locator('#season-effects')).toBeHidden();
    await page.locator('[data-home-season=christmas]').click();await expect(page.locator('#season-effects')).toBeVisible();
    await page.locator('[data-home-season=spring]').click();await expect(page.locator('#season-effects')).toBeHidden();
    await action.click();await expect(page).toHaveURL(/install.html\?season=spring$/);
    await expect(page.locator('input[name=season][value=spring]')).toBeChecked();
  }
});

test('all installer languages create reusable code without an address and clear optional admin destinations',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.setViewportSize({width:320,height:850});
  for(const locale of ['ko','en','ja','zh-CN']){
    await page.goto(`/install.html?lang=${locale}&season=summer`);
    await expect(page.locator('#blog-url')).not.toHaveAttribute('required');
    await page.locator('#create-code').click();await expect(page.locator('#copy-title')).toBeFocused();
    const emptyCode=await page.locator('#install-code').inputValue();expect(emptyCode).toContain('season="summer"');
    await page.locator('#copy-code').click();expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(emptyCode);
    await expect(page.locator('#admin-link')).toBeHidden();await expect(page.locator('#normalized-blog')).toBeEmpty();
    await expect(page.locator('#admin-pending')).toBeVisible();await expect(page.locator('#install-error')).toBeEmpty();
    await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();
    await expect(page.locator('#install-code')).toHaveValue(emptyCode);await expect(page.locator('#admin-link')).toHaveAttribute('href','https://example.tistory.com/manage');
    await expect(page.locator('#normalized-blog')).toContainText('example.tistory.com');
    await page.locator('#blog-url').fill('');await expect(page.locator('#admin-link')).toBeHidden();
    await expect(page.locator('#install-result')).toBeHidden();await page.locator('#create-code').click();
    await expect(page.locator('#install-code')).toHaveValue(emptyCode);await expect(page.locator('#admin-link')).not.toHaveAttribute('href');
    await expect(page.locator('#normalized-blog')).toBeEmpty();await expect(page.locator('#admin-pending')).toBeVisible();
    await page.locator('#blog-url').fill('not-a-blog');await page.locator('#create-code').click();
    await expect(page.locator('#install-error')).not.toBeEmpty();await expect(page.locator('#blog-url')).toBeFocused();
    await expect(page.locator('#install-result')).toBeHidden();await expect(page.locator('#admin-link')).toBeHidden();
    await page.locator('#blog-url').fill('');await page.locator('#create-code').click();await expect(page.locator('#install-code')).toHaveValue(emptyCode);
    await expect(page.locator('#install-error')).toBeEmpty();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
});

test('optional admin address regeneration ignores an old copy and keeps blank-address fallback usable',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>new Promise<void>(resolve=>{(window as any).finishOldCopy=resolve;})}}));
  await page.goto('/install.html?lang=en');await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();
  await page.locator('#copy-code').click();await page.locator('#blog-url').fill('');await page.locator('#create-code').click();
  await page.evaluate(()=>(window as any).finishOldCopy());await expect(page.locator('#copy-state')).toBeEmpty();
  await expect(page.locator('#admin-link')).toBeHidden();await expect(page.locator('#install-code')).toHaveValue(/count="\[##_count_today_##\]"/);
  await page.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(new Error('denied'));});await page.locator('#copy-code').click();
  await expect(page.locator('#copy-state')).toHaveText('Code selected. Use your keyboard’s copy shortcut.');
  expect(await page.locator('#install-code').evaluate(el=>(el as HTMLTextAreaElement).selectionEnd-(el as HTMLTextAreaElement).selectionStart)).toBeGreaterThan(20);
});

test('service headers share geometry, menu order and responsive behavior across all pages',async({page})=>{
  for(const width of [320,390,700,701,1440]){
    await page.setViewportSize({width,height:850});
    const layouts=[];
    for(const path of ['/','/install.html?lang=ko','/docs/']){
      await page.goto(path);await page.evaluate(()=>document.fonts.ready);
      const header=page.locator('.service-header'),nav=header.locator('#project-navigation'),toggle=header.locator('#navigation-toggle');
      await expect(nav.locator('a')).toHaveText(['마을 체험','사용 문서','GitHub (새 탭)','설치하기']);
      if(width<=700){
        await expect(nav).toBeHidden();await expect(toggle).toBeVisible();
        expect((await header.boundingBox())!.height).toBe(65); // 64px row + shared 1px border.
        await toggle.click();await expect(nav.locator('a').first()).toBeFocused();
        expect(Math.abs((await nav.boundingBox())!.y-((await header.boundingBox())!.y+(await header.boundingBox())!.height))).toBeLessThanOrEqual(1);
      }else{await expect(nav).toBeVisible();await expect(toggle).toBeHidden();}
      layouts.push(await header.evaluate(el=>{
        const box=(target:Element)=>{const r=target.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100);};
        return {header:box(el),brand:box(el.querySelector('.project-brand')!),links:[...el.querySelectorAll('.project-nav>a')].map(box)};
      }));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
      if(width<=700){await page.keyboard.press('Escape');await expect(toggle).toBeFocused();await expect(nav).toBeHidden();}
    }
    expect(layouts[1]).toEqual(layouts[0]);expect(layouts[2]).toEqual(layouts[0]);
  }
  await page.setViewportSize({width:390,height:850});await page.goto('/');
  await page.locator('#navigation-toggle').click();await page.locator('#project-navigation a').first().click();
  await expect(page).toHaveURL(/#demo$/);await expect(page.locator('#project-navigation')).toBeHidden();
  await expect(page.locator('#demo')).toBeFocused();
  await page.locator('#navigation-toggle').focus();await page.setViewportSize({width:701,height:850});
  await expect(page.locator('#project-navigation a').first()).toBeFocused();
  await page.setViewportSize({width:700,height:850});
  await expect(page.locator('#navigation-toggle')).toBeFocused();await expect(page.locator('#project-navigation')).toBeHidden();
});

test('translated desktop headers keep the shared single row at the compact breakpoint',async({page})=>{
  await page.setViewportSize({width:701,height:850});
  for(const locale of ['ko','en','ja','zh-CN']){
    await page.goto(`/install.html?lang=${locale}`);await page.evaluate(()=>document.fonts.ready);
    expect((await page.locator('.service-header').boundingBox())!.height).toBe(77);
    const title=(await page.locator('.brand-title').boundingBox())!,nav=(await page.locator('#project-navigation').boundingBox())!;
    expect(nav.x-title.x-title.width).toBeGreaterThanOrEqual(20);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(701);
  }
});

test('unified village chrome connects home, installation and static guide',async({page,browser,request})=>{
  const headers=[];
  for(const path of ['/','/install.html?lang=ko','/docs/']){
    await page.goto(path);await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('.service-header .brand-mark')).toHaveAttribute('src',/tree-summer/);
    headers.push(await page.locator('.service-header').evaluate(el=>({color:getComputedStyle(el).backgroundColor,brand:getComputedStyle(el.querySelector('.brand-title')!).fontFamily})));
    const icon=await page.locator('link[rel=icon]').getAttribute('href');expect((await request.get(new URL(icon!,page.url()).href)).status()).toBe(200);
    expect(await page.locator('.service-header .install-action').evaluate(el=>getComputedStyle(el).borderRadius)).toBe('0px');
    expect(await page.locator('.service-header .install-action').evaluate(el=>{
      const style=getComputedStyle(el),luminance=(color:string)=>{
        const rgb=color.match(/[\d.]+/g)!.slice(0,3).map(Number).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
        return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
      };
      const pair=[luminance(style.color),luminance(style.backgroundColor)].sort((a,b)=>a-b);return (pair[1]+.05)/(pair[0]+.05);
    })).toBeGreaterThanOrEqual(4.5);
  }
  expect(headers[0].color).toBe('rgb(180, 227, 219)');expect(headers[1]).toEqual(headers[0]);expect(headers[2]).toEqual(headers[0]);
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:850}});
  try{
    const docs=await context.newPage();await docs.goto(`${appOrigin()}/docs/`);
    await expect(docs.locator('.service-header')).toBeVisible();await expect(docs.locator('#quick-start')).toContainText('시연');
    for(const link of await docs.locator('#project-navigation a').all()) await expect(link).toBeVisible();
    await expect(docs.locator('#navigation-toggle')).toBeHidden();
    await docs.locator('.docs-toc a[href="#credits"]').click();await expect(docs.locator('#credits')).toBeInViewport();
    expect(await docs.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test.describe('interactive homepage',()=>{
  const home=async(page:Page)=>{await page.goto('/');await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));};
  // Compositor pixels, excluding HTML feedback, prove that the sprites themselves react.
  const scenePixels=(page:Page)=>page.locator('visitor-village canvas').screenshot({style:'.scene-bottom { visibility:hidden !important; }'});
  test('puts the real scene first and carries selected season into localized installation',async({page})=>{
    await page.setViewportSize({width:1440,height:1024});await home(page);
    expect(await state(page)).toMatchObject({count:12,season:'summer'});
    const stage=await page.locator('.stage').boundingBox();expect(stage!.y).toBeLessThan(100);expect(stage!.width).toBe(1440);
    await expect(page.locator('#invite')).toBeInViewport();
    await page.getByRole('button',{name:'가을',exact:true}).click();
    expect((await state(page)).season).toBe('autumn');
    await page.locator('#home-install').click();await expect(page).toHaveURL(/install.html\?season=autumn$/);
    await expect(page.locator('input[name=season][value=autumn]')).toBeChecked();
    await page.locator('#locale-select').selectOption('en');
    await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();
    expect(await page.locator('#install-code').inputValue()).toContain('season="autumn"');
    expect(await page.locator('#install-code').inputValue()).not.toContain('count="12"');
  });
  test('invites a real guest and lets pointer and keyboard greetings change the paused canvas',async({page})=>{
    await home(page);await page.locator('#pause').click();
    const before=await state(page);await page.locator('#invite').click();
    const after=await state(page);expect(after.count).toBe(13);expect(after.people.slice(0,12)).toEqual(before.people);
    expect(after.people[12]).toMatchObject({id:12,x:.5,y:.94});
    const canvas=page.locator('visitor-village canvas'),box=(await canvas.boundingBox())!;
    const snapshot=await scenePixels(page);
    let popups=0;page.on('popup',()=>popups++);
    await canvas.click({position:{x:box.width*.5,y:box.height*.94-12}});
    await expect(page.locator('#interaction-status')).toContainText('인사');
    expect((await scenePixels(page)).equals(snapshot)).toBe(false);expect(popups).toBe(0);
    await page.locator('#greet').focus();await page.keyboard.press('Enter');
    await expect(page.locator('#interaction-status')).toContainText('인사');
    await canvas.click({position:{x:25,y:25}});expect(popups).toBe(0);
    await expect(page.locator('visitor-village a')).toHaveCount(0);
  });
  test('keeps reduced-motion feedback usable, rejects empty greetings and respects the population cap',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});await home(page);
    const before=await scenePixels(page);
    await page.locator('#greet').click();expect((await scenePixels(page)).equals(before)).toBe(false);
    await expect(page.locator('#pause')).toBeDisabled();
    await page.locator('visitor-village').evaluate(el=>el.setAttribute('count','0'));await expect(page.locator('#greet')).toBeDisabled();
    expect(await page.locator('visitor-village').evaluate((el:any)=>el.greetVisitor())).toBe(false);
    await page.locator('#invite').click();expect((await state(page)).count).toBe(1);
    await page.locator('visitor-village').evaluate(el=>el.setAttribute('count','5000'));await expect(page.locator('#invite')).toBeDisabled();
    expect(await page.locator('visitor-village').evaluate((el:any)=>el.inviteVisitor())).toBe(false);
  });
  test('keeps all controls reachable at 320px and rejects an invalid installer season',async({page})=>{
    await page.setViewportSize({width:320,height:850});await home(page);
    for(const season of ['봄','여름','가을','겨울','크리스마스'])await page.getByRole('button',{name:season,exact:true}).click();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.locator('#invite').click();expect((await state(page)).count).toBe(13);
    await page.goto('/install.html?season=%3Cscript%3E');await expect(page.locator('input[name=season][value=christmas]')).toBeChecked();
  });
  test('clears explicit greetings across opt-out, seasons, count removal and reconnect',async({page})=>{
    await page.emulateMedia({reducedMotion:'reduce'});await home(page);
    const village=page.locator('visitor-village');
    expect(await village.evaluate((el:any)=>el.greetVisitor(99))).toBe(false);
    await expect(village).toHaveAttribute('data-scene-state','ready');
    const plain=await scenePixels(page);await village.evaluate((el:any)=>el.greetVisitor(0));
    expect((await scenePixels(page)).equals(plain)).toBe(false);
    await village.evaluate(el=>el.removeAttribute('interactive'));
    expect(await village.evaluate((el:any)=>el.greetVisitor())).toBe(false);
    // Compare the same presentation; opting out also restores embedded labels.
    await village.evaluate(el=>el.setAttribute('interactive',''));
    expect((await scenePixels(page)).equals(plain)).toBe(true);
    await village.evaluate((el:any)=>{el.setAttribute('interactive','');el.greetVisitor(0);el.setAttribute('season','spring');el.setAttribute('season','summer');});
    expect((await scenePixels(page)).equals(plain)).toBe(true);
    await village.evaluate((el:any)=>{el.greetVisitor(11);el.setAttribute('count','11');el.setAttribute('count','12');});
    expect((await scenePixels(page)).equals(plain)).toBe(true);
    expect(await village.evaluate((el:any)=>{el.greetVisitor(0);el.remove();const result=el.greetVisitor();document.querySelector('.world-wrap')!.append(el);return result;})).toBe(false);
    await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
    await expect(village).toHaveAttribute('data-scene-state','ready');
    expect((await scenePixels(page)).equals(plain)).toBe(true);
  });
});

test('site pages connect the product explanation, live demo, installer and usage docs',async({page})=>{
  await waitReady(page);
  await expect(page.locator('#home-install')).toHaveAttribute('href','./install.html?season=christmas');
  await expect(page.locator('.hero-description')).toContainText('오늘 방문자 수');
  await page.locator('.project-nav a[href="#demo"]').click();await expect(page).toHaveURL(/#demo$/);
  await expect(page.locator('visitor-village').first()).toBeInViewport();
  await page.locator('[data-home-season=spring]').click();expect((await state(page)).season).toBe('spring');
  await page.locator('#home-install').click();await expect(page).toHaveURL(/install.html\?season=spring$/);
  await page.locator('#usage-docs-link').click();await expect(page).toHaveURL(/\/docs\/$/);
  await expect(page.getByRole('heading',{name:'마을 사용 문서',exact:true})).toBeVisible();
  await page.locator('.docs-toc a[href="#troubleshooting"]').click();
  await expect(page.locator('#troubleshooting')).toBeInViewport();
  await page.locator('.project-nav a[href="../index.html#demo"]').click();
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  await expect(page.locator('visitor-village').first()).toBeInViewport();
  await page.locator('.project-nav a[href="./docs/"]').click();
  await page.locator('.project-nav a[href="../install.html"]').click();await expect(page.locator('#blog-url')).toBeVisible();
});

test('usage docs serve readable HTML without JavaScript and expose the real widget contract',async({browser,request})=>{
  const response=await request.get(`${appOrigin()}/docs/`);expect(response.status()).toBe(200);
  const context=await browser.newContext({javaScriptEnabled:false});
  try{
    const page=await context.newPage();await page.goto(`${appOrigin()}/docs/`);
    await expect(page.getByRole('heading',{name:'마을 사용 문서',exact:true})).toBeVisible();
    const options=page.getByRole('table',{name:'위젯 속성'});
    await expect(options).toContainText('0~5,000');await expect(options).toContainText('60~3600');
    await expect(options).toContainText('paused="false"');
    await expect(page.locator('#visitor-count')).toContainText('동시 접속자');
    await page.locator('.docs-toc a[href="#credits"]').click();await expect(page.locator('#credits')).toBeInViewport();
    expect(await page.locator('.brand-mark').evaluate(el=>getComputedStyle(el).width)).not.toBe('auto');
  }finally{await context.close();}
});

test('installer docs navigation stays translated and preserves generated code',async({page})=>{
  await page.setViewportSize({width:320,height:850});
  await page.goto('/install.html?lang=ko');await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();
  const code=await page.locator('#install-code').inputValue();
  for(const [locale,label] of [['en','Docs (Korean)'],['ja','使い方（韓国語）'],['zh-CN','文档（韩语）'],['ko','사용 문서']]){
    await page.locator('#locale-select').selectOption(locale);
    if(await page.locator('#project-navigation').isHidden()) await page.locator('#navigation-toggle').click();
    await expect(page.locator('#usage-docs-link')).toHaveText(label);
    await expect(page.locator('#usage-docs-link')).toHaveAttribute('href','./docs/');
    await expect(page.locator('#install-code')).toHaveValue(code);
    await expect(page.locator('#check-docs-link')).toHaveAttribute('href','./docs/#troubleshooting');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    for(const link of await page.locator('.project-nav a, #locale-select').all()){
      const box=await link.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(320);
    }
  }
});

test('home and usage docs keep their navigation, tables and code within 320px',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:850});
  for(const [path,name] of [['/','home-mobile'],['/docs/','docs-mobile']]){
    await page.goto(path);await expect(page.locator('h1')).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.locator('#navigation-toggle').click();
    for(const link of await page.locator('.project-nav a').all()){
      const box=await link.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(320);
    }
    await page.screenshot({path:testInfo.outputPath(`${name}.png`),fullPage:true});
  }
});

test('automatic greetings pause, show icon balloons and release deleted or disconnected partners',async({page},testInfo)=>{
  await page.clock.install();await waitReady(page);
  const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
  await expect(village).toBeInViewport();
  await village.evaluate(el=>{el.setAttribute('season','summer');el.setAttribute('count','80');});
  await page.clock.runFor(2300);
  await expect(canvas).toHaveAttribute('aria-label',/손 인사/);
  await village.evaluate(el=>el.setAttribute('paused',''));
  // Locator screenshots also capture the wooden notice over the canvas; mask its independent timer.
  const capture=()=>canvas.screenshot({style:'.notice{visibility:hidden!important}',animations:'disabled'});
  const before=await state(page),label=await canvas.getAttribute('aria-label'),image=await capture();
  await page.clock.runFor(20_000);
  expect(await canvas.getAttribute('aria-label')).toBe(label);
  expect((await state(page)).people).toEqual(before.people);
  expect((await capture()).equals(image)).toBe(true);
  await village.evaluate(el=>el.removeAttribute('paused'));
  await page.clock.runFor(1200);
  await expect(canvas).toHaveAttribute('aria-label',/말풍선 반응/);
  await village.screenshot({path:testInfo.outputPath('social-balloons.png'),animations:'disabled'});
  await page.clock.runFor(1900);
  // Other visitors may start a new pair as the original participants finish.
  expect((await state(page)).people).not.toEqual(before.people);
  expect((await state(page)).count).toBe(80);
  await village.evaluate(el=>{el.setAttribute('paused','');el.setAttribute('count','0');el.setAttribute('count','80');});
  await expect(canvas).not.toHaveAttribute('aria-label',/손 인사|말풍선 반응/);
  await village.evaluate(el=>el.removeAttribute('paused'));await page.clock.runFor(2500);
  await expect(canvas).toHaveAttribute('aria-label',/손 인사|말풍선 반응/);
  await village.evaluate(el=>{const parent=el.parentElement!;el.remove();parent.append(el);});
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  await expect(canvas).not.toHaveAttribute('aria-label',/손 인사|말풍선 반응/);
  expect((await state(page)).count).toBe(80);
});

test('small-screen automatic greetings use one pair and clear for reduced motion',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:850});await page.clock.install();await waitReady(page);
  const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
  await expect(village).toBeInViewport();await village.evaluate(el=>el.setAttribute('count','80'));
  await page.clock.runFor(3500);
  await expect(canvas).toHaveAttribute('aria-label',/1쌍 말풍선 반응/);
  await village.screenshot({path:testInfo.outputPath('social-mobile.png'),animations:'disabled'});
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(canvas).not.toHaveAttribute('aria-label',/손 인사|말풍선 반응/);
  const before=await state(page);await page.clock.runFor(30_000);
  expect((await state(page)).people).toEqual(before.people);
  await page.emulateMedia({reducedMotion:'no-preference'});await page.clock.runFor(1000);
  await expect(canvas).not.toHaveAttribute('aria-label',/손 인사|말풍선 반응/);
  expect((await state(page)).count).toBe(80);
});

test('automatic greetings restart after reconnecting with reduced motion turned off',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.clock.install();await waitReady(page);
  const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
  await village.evaluate((el:any)=>{(window as any).detachedVillage=el;el.remove();});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>document.body.append((window as any).detachedVillage));
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  await village.scrollIntoViewIfNeeded();await expect(village).toBeInViewport();
  await village.evaluate(el=>el.setAttribute('count','80'));await page.clock.runFor(2500);
  await expect(canvas).toHaveAttribute('aria-label',/손 인사|말풍선 반응/);
});

test('automatic greeting descriptions follow the installation preview language',async({page})=>{
  await page.clock.install();await page.goto('/install.html?lang=en');
  const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  await village.scrollIntoViewIfNeeded();await expect(village).toBeInViewport();
  await village.evaluate(el=>el.setAttribute('count','80'));await page.clock.runFor(2300);
  await village.evaluate(el=>el.setAttribute('paused',''));
  for(const [locale,text] of [['en','waving'],['ja','手を振る'],['zh-CN','挥手'],['ko','손 인사']]){
    await page.locator('#locale-select').selectOption(locale);
    await expect(canvas).toHaveAttribute('aria-label',new RegExp(text));
  }
});

test('the village and demo use square corners throughout their frames and controls',async({page})=>{
  await waitReady(page);
  for(const selector of ['visitor-village .village','visitor-village .name','visitor-village .status','.page','.actions button','#visitors']){
    expect(await page.locator(selector).first().evaluate(el=>getComputedStyle(el).borderRadius)).toBe('0px');
  }
});

// Christmas behavior outside the automatic year-end period, whatever day the suite runs.
const ordinaryDecember=new Date('2026-12-10T03:00:00Z');
for(const [seed,name] of [[.1,'산타'],[.9,'루돌프']] as const) {
  test(`${name} appears temporarily as decoration without changing the visitor count`,async({page},testInfo)=>{
    await page.addInitScript(seed=>{Math.random=()=>seed;},seed);
    await page.clock.install({time:ordinaryDecember});await waitReady(page);
    const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
    const ids=(await state(page)).people.map((person:any)=>person.id);
    await expect(canvas).not.toHaveAttribute('aria-label',/산타|루돌프/);
    await page.clock.runFor(8500);
    await expect(canvas).toHaveAttribute('aria-label',new RegExp(name));
    expect((await state(page)).count).toBe(24);
    expect((await state(page)).people.map((person:any)=>person.id)).toEqual(ids);
    await village.screenshot({path:testInfo.outputPath(name==='산타'?'santa.png':'rudolph.png'),animations:'disabled'});
    await page.clock.runFor(11_000);
    await expect(canvas).not.toHaveAttribute('aria-label',/산타|루돌프/);
    expect((await state(page)).count).toBe(24);
  });
}

test('Christmas guests freeze offscreen and disappear for reduced motion or another season',async({page})=>{
  await page.addInitScript(()=>{Math.random=()=>.25;});
  await page.clock.install({time:ordinaryDecember});await waitReady(page);
  const village=page.locator('visitor-village').first(),canvas=village.locator('canvas');
  await page.clock.runFor(8500);await expect(canvas).toHaveAttribute('aria-label',/산타/);
  await village.evaluate(el=>el.style.marginTop='2200px');
  await expect(village).not.toBeInViewport();await page.clock.runFor(40_000);
  await expect(canvas).toHaveAttribute('aria-label',/산타/);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(canvas).not.toHaveAttribute('aria-label',/산타|루돌프/);
  await page.clock.runFor(20_000);await expect(canvas).not.toHaveAttribute('aria-label',/산타|루돌프/);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await village.evaluate(el=>el.style.marginTop='0');
  await expect(village).toBeInViewport();
  // Wait for visibility observers before advancing active animation time.
  await expect(village).toBeInViewport();
  await page.clock.runFor(8500);await expect(canvas).toHaveAttribute('aria-label',/산타/);
  await village.evaluate(el=>el.setAttribute('paused',''));
  const before=await state(page);
  await village.evaluate(el=>{el.setAttribute('count','37');el.style.width='320px';});
  await expect(canvas).toHaveAttribute('width','160');await page.clock.runFor(40_000);
  await expect(canvas).toHaveAttribute('aria-label',/산타/);
  expect((await state(page)).count).toBe(37);
  expect((await state(page)).people.slice(0,before.people.length)).toEqual(before.people);
  await village.evaluate(el=>el.removeAttribute('paused'));
  await page.clock.runFor(3000);await expect(canvas).not.toHaveAttribute('aria-label',/산타|루돌프/);
  await village.evaluate(el=>el.setAttribute('paused',''));
  const beforeSeason=await state(page);
  await village.evaluate(el=>el.setAttribute('season','summer'));
  await expect(canvas).not.toHaveAttribute('aria-label',/산타|루돌프/);
  expect((await state(page)).people).toEqual(beforeSeason.people);
});

test('renders the Christmas tree and exact visitor counts, including zero',async({page})=>{
  await waitReady(page);
  await expect(page.locator('visitor-village canvas')).toBeVisible();
  expect(await state(page)).toMatchObject({count:24,season:'christmas'});
  for(const count of [0,1,37,1000,5000]) {
    await page.locator('visitor-village').evaluate((el,count)=>el.setAttribute('count',String(count)),count);
    expect((await state(page)).people).toHaveLength(count);
  }
});
test('theme changes preserve characters and return immutable snapshots',async({page})=>{
  await waitReady(page);
  await page.locator('visitor-village').evaluate(el=>el.setAttribute('paused',''));
  const before=await state(page);
  for(const season of ['spring','summer','autumn','winter','christmas']) {
    await page.locator('visitor-village').evaluate((el,season)=>el.setAttribute('season',season),season);
    const after=await state(page);expect(after.season).toBe(season);expect(after.people).toEqual(before.people);
  }
  await page.locator('visitor-village').evaluate((el:any)=>{const visitors=el.getVisitors();visitors[0].x=-99;visitors.pop();});
  expect((await state(page)).people).toEqual(before.people);
});
test('invalid values report errors without replacing the valid village, then recover',async({page})=>{
  await waitReady(page);
  for(const value of ['[##_count_today_##]','-1','NaN','5001']) {
    await page.locator('visitor-village').evaluate((el,value)=>el.setAttribute('count',value),value);
    await expect(page.locator('visitor-village [role=status]')).not.toBeEmpty();
    expect((await state(page)).count).toBe(24);
  }
  await page.locator('visitor-village').evaluate(el=>el.setAttribute('count','37'));
  await expect(page.locator('visitor-village [role=status]')).toBeEmpty();expect((await state(page)).count).toBe(37);
  await page.locator('visitor-village').evaluate(el=>el.setAttribute('season','unknown'));
  expect((await state(page)).season).toBe('christmas');
});
test('public events have documented details and bubble through the host',async({page})=>{
  await waitReady(page);
  const details=await page.evaluate(()=>new Promise(resolve=>{
    document.addEventListener('village-change',(event:any)=>resolve(event.detail),{once:true});
    document.querySelector('visitor-village')!.setAttribute('count','37');
  }));
  expect(details).toMatchObject({count:37,season:'christmas',paused:false});
});
test('reduced motion stops autonomous walking',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await waitReady(page);
  const before=await state(page);await page.waitForTimeout(180);
  expect((await state(page)).people).toEqual(before.people);
});
test('multiple instances and reconnecting during initialization remain independent',async({page})=>{
  const failures:string[]=[];page.on('pageerror',error=>failures.push(error.message));
  await waitReady(page);
  await page.evaluate(()=>{
    const second=document.createElement('visitor-village');second.id='second';second.setAttribute('count','1');
    second.style.height='300px';document.body.append(second);second.remove();document.body.append(second);
  });
  await page.waitForFunction(()=>Boolean((document.querySelector('#second') as any)?.ready));
  await expect(page.locator('#second canvas')).toHaveCount(1);
  expect((await state(page)).count).toBe(24);
  expect(await page.locator('#second').evaluate((el:any)=>el.visitorCount)).toBe(1);
  await page.locator('#second').evaluate(el=>el.remove());
  await expect(page.locator('visitor-village')).toHaveCount(1);
  await page.waitForTimeout(150);expect(failures).toEqual([]);
});
test('the demo remains within a 320px screen and controls change real state',async({page})=>{
  await page.setViewportSize({width:320,height:850});await waitReady(page);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const canvas=await page.locator('visitor-village canvas').boundingBox();expect(canvas!.width).toBeLessThanOrEqual(320);
  await page.locator('[data-home-season=autumn]').click();
  expect((await state(page)).season).toBe('autumn');
  await page.getByLabel('시연 방문자 수',{exact:true}).fill('37');
  expect((await state(page)).count).toBe(37);
});
test('the built module embeds independently and resists hostile host CSS',async({page})=>{
  await page.goto('/embed-example.html');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  expect((await state(page)).count).toBe(37);
  await expect(page.locator('visitor-village canvas')).toBeVisible();
  expect(await page.locator('visitor-village canvas').evaluate(el=>getComputedStyle(el).display)).not.toBe('none');
});

test('removing attributes restores defaults without stale errors',async({page})=>{
  await waitReady(page);
  await page.locator('visitor-village').evaluate(el=>{el.setAttribute('count','invalid');el.setAttribute('season','unknown');});
  await page.locator('visitor-village').evaluate(el=>{el.removeAttribute('count');el.removeAttribute('season');});
  expect(await state(page)).toMatchObject({count:0,season:'christmas'});
  await expect(page.locator('visitor-village [role=status]')).toBeEmpty();
});
test('offscreen widgets sleep and resume without recreating visitors',async({page})=>{
  await waitReady(page);
  await page.locator('visitor-village').evaluate(el=>{el.style.visibility='hidden';el.style.marginTop='2200px';});
  await page.waitForTimeout(200);const resting=await state(page);
  await page.waitForTimeout(200);expect((await state(page)).people).toEqual(resting.people);
  await page.locator('visitor-village').evaluate(el=>{el.style.visibility='visible';el.style.marginTop='0';});
  await expect.poll(async()=>JSON.stringify((await state(page)).people)).not.toBe(JSON.stringify(resting.people));
});
test('renderer failure stays inside the widget and leaves blog content usable',async({page})=>{
  await page.addInitScript(()=>{
    HTMLCanvasElement.prototype.getContext=(()=>null) as any;
  });
  await page.goto('/embed-example.html');
  await expect(page.locator('visitor-village [role=status]')).toContainText('마을 그래픽을 시작하지 못했어요');
  await expect(page.getByText('위젯 아래 본문과 링크도 독립적으로 사용할 수 있습니다.')).toBeVisible();
});

test('unfinished numeric text preserves the last valid visitors',async({page})=>{
  await waitReady(page);
  const input=page.getByLabel('시연 방문자 수',{exact:true});
  await input.focus();await input.press('ControlOrMeta+A');await input.press('-');
  expect((await state(page)).count).toBe(24);
  await expect(page.locator('visitor-village [role=status]')).not.toBeEmpty();
  await input.fill('37');expect((await state(page)).count).toBe(37);
});
test('rapid reconnect cancels stale generations before GPU creation',async({page})=>{
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext,seen=new WeakSet<HTMLCanvasElement>();
    (window as any).__webglCreations=0;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:any,...args:any[]){
      const context=(original as any).call(this,type,...args);
      if((type==='webgl'||type==='webgl2')&&context&&!seen.has(this)){seen.add(this);(window as any).__webglCreations++;}
      return context;
    } as any;
  });
  await waitReady(page);
  await page.evaluate(()=>{
    (window as any).__webglCreations=0;
    const el=document.querySelector('visitor-village')!;
    for(let i=0;i<20;i++){el.remove();document.querySelector('.stage')!.append(el);}
  });
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  expect(await page.evaluate(()=>(window as any).__webglCreations)).toBeLessThanOrEqual(1);
  await expect(page.locator('visitor-village canvas')).toHaveCount(1);
});
test('missing Christmas image falls back to a basic tree without breaking other seasons',async({page})=>{
  await page.route('**/tree-christmas-*.png',route=>route.abort());
  await waitReady(page);
  await expect(page.locator('visitor-village canvas')).toBeVisible();
  await expect(page.locator('visitor-village [role=status]')).toContainText('기본 그림');
  await page.locator('visitor-village').evaluate(el=>el.setAttribute('season','summer'));
  expect(await state(page)).toMatchObject({count:24,season:'summer'});
  await expect(page.locator('visitor-village [role=status]')).toBeEmpty();
});
test('short host height uses the same height for the rendered village',async({page})=>{
  await waitReady(page);
  await page.locator('visitor-village').evaluate(el=>{el.style.height='60px';el.setAttribute('paused','');});
  expect(await page.locator('visitor-village canvas').evaluate(el=>el.getBoundingClientRect().height)).toBe(60);
});
test('a touch drag starting on the village scrolls the blog page',async({browser})=>{
  const context=await browser.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true});
  const page=await context.newPage();await page.goto(`${appOrigin()}/`);
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  const canvas=await page.locator('visitor-village canvas').boundingBox();
  const cdp=await context.newCDPSession(page),x=canvas!.x+canvas!.width/2,y=canvas!.y+canvas!.height*.65;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-i*20}]});await page.waitForTimeout(20);}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(20);
  expect(context.pages()).toHaveLength(1);await context.close();
});

test('wooden visitor notices show initial totals and only replay for real count changes',async({page},testInfo)=>{
  await page.clock.install();await waitReady(page);
  const village=page.locator('visitor-village').first(),notice=village.locator('.notice');
  await expect(notice).toHaveAttribute('data-open','true');
  await expect(notice).toContainText('오늘 방문 24');
  await page.clock.fastForward(3100);await expect(notice).toHaveAttribute('data-open','false');
  await village.evaluate(el=>{el.setAttribute('paused','');el.setAttribute('count','37');});
  await expect(notice).toContainText('오늘 방문 37 (+13)');
  await expect(notice).toHaveAttribute('data-open','true');
  await village.screenshot({path:testInfo.outputPath('notice-desktop.png'),animations:'disabled'});
  await page.clock.fastForward(3100);
  await village.evaluate(el=>{el.setAttribute('count','37');el.setAttribute('season','summer');});
  await expect(notice).toHaveAttribute('data-open','false');
  await village.evaluate(el=>el.setAttribute('count','10'));
  await expect(notice).toHaveAttribute('data-open','false');
  await village.evaluate(el=>el.setAttribute('count','12'));
  await expect(notice).toContainText('오늘 방문 12 (+2)');
});

test('embedded villages have no repository link or external click navigation',async({page})=>{
  await waitReady(page);
  let opened=0;page.on('popup',()=>{opened++;});
  const village=page.locator('visitor-village').first(),url=page.url();
  for(const interactive of [false,true])for(const legacy of ['', 'badge']){
    await village.evaluate((el,{interactive,legacy})=>{
      el.toggleAttribute('interactive',interactive);el.setAttribute('repository-link',legacy);el.setAttribute('paused','');
    },{interactive,legacy});
    await expect(village.locator('a')).toHaveCount(0);
    await village.locator('.village').click({position:{x:20,y:100}});
  }
  expect(opened).toBe(0);expect(page.url()).toBe(url);
  await expect(page.locator('footer a[href="https://github.com/hyunolike/pixel-visitor-village"]')).toHaveCount(1);
});

test('optional refresh shares one inert HTML read and preserves valid state on conflicting counts',async({page})=>{
  await page.clock.install();
  await page.goto('/embed-example.html');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  let reads=0,unexpected=0;
  await page.route('**/must-not-load*',route=>{unexpected++;return route.fulfill({body:''});});
  await page.route(`${appOrigin()}/`,route=>{
    reads++;
    return route.fulfill({contentType:'text/html',body:reads===2
      ?'<visitor-village count="40"></visitor-village><visitor-village count="41"></visitor-village>'
      :'<img src="/must-not-load.png"><iframe src="/must-not-load-frame"></iframe><script src="/must-not-load.js"></script><visitor-village count="40"></visitor-village>'});
  });
  await page.clock.fastForward(60_000);expect(reads).toBe(0);
  await page.locator('visitor-village').evaluate(el=>{
    el.setAttribute('paused','');el.setAttribute('refresh-interval','60');
    const second=document.createElement('visitor-village');second.id='refresh-second';
    second.setAttribute('count','37');second.setAttribute('paused','');second.setAttribute('refresh-interval','60');
    second.style.height='100px';el.after(second);
  });
  await page.waitForFunction(()=>Boolean((document.querySelector('#refresh-second') as any)?.ready));
  // Exact 59,999ms boundary is covered by fake-timer unit tests; browser setup also advances time.
  await page.clock.fastForward(30_000);expect(reads).toBe(0);
  await page.clock.fastForward(30_000);
  await expect.poll(async()=>(await state(page)).count).toBe(40);
  expect(reads).toBe(1);expect(unexpected).toBe(0);
  expect(await page.locator('#refresh-second').evaluate((el:any)=>el.visitorCount)).toBe(40);
  await page.clock.fastForward(60_000);
  await expect(page.locator('visitor-village').first().locator('[role=status]')).toContainText('마지막 숫자');
  expect((await state(page)).count).toBe(40);
  await page.clock.fastForward(120_000);
  await expect(page.locator('visitor-village').first().locator('[role=status]')).toBeEmpty();
  await page.locator('visitor-village').evaluateAll(elements=>elements.forEach(el=>el.remove()));
  const stopped=reads;await page.clock.fastForward(300_000);expect(reads).toBe(stopped);
});

test('reduced motion disables notice transitions and narrow hosts keep notices inside the village',async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:320,height:850});
  await waitReady(page);
  const village=page.locator('visitor-village').first(),notice=village.locator('.notice');
  await expect(notice).toContainText('오늘 방문 24');
  expect(await notice.evaluate(el=>getComputedStyle(el).transitionDuration)).toBe('0s');
  const outer=await village.boundingBox(),inner=await notice.boundingBox();
  expect(inner!.x).toBeGreaterThanOrEqual(outer!.x);
  expect(inner!.x+inner!.width).toBeLessThanOrEqual(outer!.x+outer!.width);
  await village.screenshot({path:testInfo.outputPath('notice-mobile.png'),animations:'disabled'});
});

test('an unresolved initial count never announces a fabricated zero and recovers with the first valid total',async({page})=>{
  await waitReady(page);
  await page.evaluate(()=>{
    const second=document.createElement('visitor-village');
    second.id='invalid-initial';second.setAttribute('count','[##_count_today_##]');
    second.style.cssText='position:fixed;top:0;left:0;width:320px;height:120px';
    document.body.append(second);
  });
  const village=page.locator('#invalid-initial');
  await page.waitForFunction(()=>Boolean((document.querySelector('#invalid-initial') as any)?.ready));
  await expect(village.locator('[role=status]')).not.toBeEmpty();
  await expect(village.locator('.notice')).toBeEmpty();
  await village.evaluate(el=>el.setAttribute('count','5'));
  await expect(village.locator('.notice')).toHaveText('오늘 방문 5');
});

test('offscreen notices combine changes since the last visible announcement without polling',async({page})=>{
  await page.clock.install();await waitReady(page);
  const village=page.locator('visitor-village').first(),notice=village.locator('.notice');
  await expect(notice).toHaveAttribute('data-open','true');
  let reads=0;
  await page.route(`${appOrigin()}/`,route=>{reads++;return route.fulfill({body:'',contentType:'text/html'});});
  await village.evaluate(el=>{el.setAttribute('refresh-interval','60');el.style.marginTop='2200px';});
  await expect(notice).toHaveAttribute('data-open','false');
  await village.evaluate(el=>{el.setAttribute('count','25');el.setAttribute('count','28');});
  await page.clock.fastForward(120_000);expect(reads).toBe(0);
  await expect(notice).toHaveAttribute('data-open','false');
  await village.evaluate(el=>el.style.marginTop='0');
  await expect(notice).toHaveAttribute('data-open','true');
  await expect(notice).toHaveText('오늘 방문 28 (+4)');
});

test('an in-flight refresh cannot overwrite a newer external count',async({page})=>{
  await page.clock.install();await page.goto('/embed-example.html');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  let complete!:(()=>Promise<void>);
  await page.route(`${appOrigin()}/`,route=>{
    complete=()=>route.fulfill({contentType:'text/html',body:'<visitor-village count="38"></visitor-village>'});
  });
  await page.locator('visitor-village').evaluate(el=>el.setAttribute('refresh-interval','60'));
  await page.clock.fastForward(60_000);await expect.poll(()=>Boolean(complete)).toBe(true);
  await page.locator('visitor-village').evaluate(el=>el.setAttribute('count','50'));
  const response=page.waitForResponse(`${appOrigin()}/`);await complete();await response;
  await page.waitForTimeout(100);expect((await state(page)).count).toBe(50);
});

test('the installer only adds automatic refresh after an explicit choice',async({page})=>{
  await page.goto('/install.html?lang=ko');
  const option=page.locator('#install-refresh');
  await expect(option).not.toBeChecked();
  await page.getByLabel('블로그 주소 (선택)',{exact:true}).fill('hyunolike.tistory.com');
  await page.locator('#create-code').click();
  expect(await page.getByLabel('티스토리 설치 코드',{exact:true}).inputValue()).not.toContain('refresh-interval');
  await page.locator('#advanced-settings summary').click();
  await option.check();
  await expect(page.getByLabel('티스토리 설치 코드',{exact:true})).toBeHidden();
  await page.locator('#create-code').click();
  expect(await page.getByLabel('티스토리 설치 코드',{exact:true}).inputValue()).toContain('refresh-interval="60"');
});

test('an initially invalid placeholder recovers to a genuine zero total',async({page})=>{
  await page.goto('/embed-example.html');
  await page.locator('visitor-village').evaluate(el=>{
    const replacement=document.createElement('visitor-village');
    replacement.id='zero-recovery';replacement.setAttribute('count','[##_count_today_##]');
    replacement.style.height='420px';el.replaceWith(replacement);
  });
  const village=page.locator('#zero-recovery');
  await page.waitForFunction(()=>Boolean((document.querySelector('#zero-recovery') as any)?.ready));
  await expect(village.locator('[role=status]')).not.toBeEmpty();
  await village.evaluate(el=>el.setAttribute('count','0'));
  await expect(village.locator('[role=status]')).toBeEmpty();
  await expect(village.locator('.notice')).toHaveText('오늘 방문 0');
});

test('a decrease while hidden clears pending arrivals and establishes a new baseline',async({page})=>{
  await page.clock.install();await waitReady(page);
  const village=page.locator('visitor-village').first(),notice=village.locator('.notice');
  await expect(notice).toHaveAttribute('data-open','true');
  await village.evaluate(el=>el.style.marginTop='2200px');
  await expect(notice).toHaveAttribute('data-open','false');
  await village.evaluate(el=>{el.setAttribute('count','40');el.setAttribute('count','30');el.style.marginTop='0';});
  await page.waitForTimeout(100);
  expect(await notice.getAttribute('data-open')).toBe('false');
  await village.evaluate(el=>el.setAttribute('count','32'));
  await expect(notice).toHaveText('오늘 방문 32 (+2)');
});

test('resuming a notice after Korean midnight never replays yesterday arrival delta',async({page})=>{
  await page.clock.install({time:new Date('2026-11-24T14:59:00Z')});await waitReady(page);
  const village=page.locator('visitor-village').first(),notice=village.locator('.notice');
  await expect(notice).toHaveAttribute('data-open','true');
  await village.evaluate(el=>el.setAttribute('count','25'));
  await expect(notice).toHaveText('오늘 방문 25 (+1)');
  await village.evaluate(el=>el.style.marginTop='2200px');
  await expect(notice).toHaveAttribute('data-open','false');
  await page.clock.setSystemTime(new Date('2026-11-24T15:01:00Z'));
  await village.evaluate(el=>el.style.marginTop='0');
  await expect(notice).toHaveAttribute('data-open','true');
  await expect(notice).toHaveText('최근 확인 25');
  await village.evaluate(el=>el.setAttribute('count','25'));
  await expect(notice).toHaveText('오늘 방문 25');
});

for(const reading of ['pending','expired','updated while detached'] as const){
  test(`reconnecting after Korean midnight preserves the reading date: ${reading}`,async({page})=>{
    await page.clock.install({time:new Date('2026-11-24T14:59:00Z')});await waitReady(page);
    const village=page.locator('visitor-village').first(),notice=village.locator('.notice');
    await village.evaluate(el=>el.setAttribute('count','25'));
    await expect(notice).toHaveText('오늘 방문 25 (+1)');
    if(reading==='expired'){
      await page.clock.fastForward(3100);await expect(notice).toHaveAttribute('data-open','false');
    }
    await village.evaluate(el=>{
      (window as any).__detachedVillage=el;(window as any).__detachedVillageParent=el.parentElement;el.remove();
    });
    await page.clock.setSystemTime(new Date('2026-11-24T15:01:00Z'));
    await page.evaluate(updated=>{
      const el=(window as any).__detachedVillage;
      if(updated)el.setAttribute('count','3');
      (window as any).__detachedVillageParent.append(el);
    },reading==='updated while detached');
    await page.waitForFunction(()=>Boolean((document.querySelector('#demo visitor-village') as any)?.ready));
    if(reading==='expired')await expect(notice).toHaveAttribute('data-open','false');
    else{
      await expect(notice).toHaveAttribute('data-open','true');
      await expect(notice).toHaveText(reading==='pending'?'최근 확인 25':'오늘 방문 3');
    }
    if(reading!=='updated while detached'){
      await village.evaluate(el=>el.setAttribute('count','25'));
      await expect(notice).toHaveText('오늘 방문 25');
      await expect(notice).toHaveAttribute('data-open','true');
    }
  });
}

test('short hosts keep actual input error text inside the visible village',async({page})=>{
  await waitReady(page);
  const village=page.locator('visitor-village').first(),status=village.locator('[role=status]');
  await village.evaluate(el=>{el.style.width='320px';el.style.height='60px';el.setAttribute('count','5001');});
  await expect(status).not.toBeEmpty();
  await expect.poll(async()=>{
    const outer=await village.boundingBox(),inner=await status.boundingBox();
    return Boolean(outer&&inner&&inner.y>=outer.y&&inner.y+inner.height<=outer.y+outer.height);
  }).toBe(true);
  expect(await status.evaluate(el=>el.scrollHeight<=el.clientHeight)).toBe(true);
});

test('the distribution module loads from a different blog origin',async({page})=>{
  const server=createServer((_request,response)=>{
    response.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
    response.end(`<!doctype html><html lang="ko"><head><meta charset="utf-8"></head><body><h1>다른 출처의 블로그</h1><script type="module" src="${appOrigin()}/widget/visitor-village.js"></script><visitor-village count="1,234" season="christmas" style="display:block;height:420px"></visitor-village></body></html>`);
  });
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  try {
    const address=server.address();if(!address||typeof address==='string')throw new Error('Test server address missing');
    const blogOrigin=`http://127.0.0.1:${address.port}`;
    await page.goto(blogOrigin);
    await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
    expect(new URL(page.url()).origin).toBe(blogOrigin);
    expect(await state(page)).toMatchObject({count:1234,season:'christmas'});
    await expect(page.locator('visitor-village canvas')).toBeVisible();
  } finally {await new Promise<void>(resolve=>server.close(()=>resolve()));}
});

test('the installer generates deployed code and an owner admin link without claiming installation',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/install.html?lang=ko');
  await page.getByLabel('블로그 주소 (선택)',{exact:true}).fill('example.tistory.com/entry/hello');
  await page.locator('#create-code').click();
  const code=await page.getByLabel('티스토리 설치 코드',{exact:true}).inputValue();
  expect(code).toContain(`src="${appOrigin()}/widget/visitor-village.js"`);
  expect(code).toContain('count="[##_count_today_##]"');
  await expect(page.getByRole('link',{name:'내 블로그 관리자 열기'})).toHaveAttribute('href','https://example.tistory.com/manage');
  await expect(page.getByText('주소 입력만으로 설치되지는 않습니다.',{exact:false})).toBeVisible();
  await page.getByRole('button',{name:'코드 복사',exact:true}).click();
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
  await page.getByLabel('블로그 주소 (선택)',{exact:true}).fill('javascript:alert(1)');
  await expect(page.getByLabel('티스토리 설치 코드',{exact:true})).toBeHidden();
  await page.locator('#create-code').click();
  await expect(page.getByRole('alert')).not.toBeEmpty();
});

test('installation languages preserve the generated code, selected season and focus', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/install.html?lang=en&from=blog#setup');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('#blog-url').fill('example.tistory.com/entry/welcome');
  await page.locator('input[name="season"][value="spring"]').check();
  await page.locator('#advanced-settings summary').click();
  await page.locator('#install-refresh').check();
  await page.locator('#create-code').click();
  const snippet = await page.locator('#install-code').inputValue();
  expect(snippet).toContain('count="[##_count_today_##]"');
  expect(snippet).toContain('season="spring"');
  expect(snippet).toContain('refresh-interval="60"');
  for (const lang of ['ja', 'zh-CN', 'ko', 'en']) {
    await page.locator('#locale-select').focus();
    await page.locator('#locale-select').selectOption(lang);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('#locale-select')).toBeFocused();
    await expect(page.locator('#blog-url')).toHaveValue('example.tistory.com/entry/welcome');
    await expect(page.locator('input[name="season"][value="spring"]')).toBeChecked();
    await expect(page.locator('#install-refresh')).toBeChecked();
    await expect(page.locator('#install-code')).toHaveValue(snippet);
    await expect(page.locator('#admin-link')).toHaveAttribute('href', 'https://example.tistory.com/manage');
    expect(page.url()).toContain('from=blog');
    expect(page.url()).toContain('#setup');
  }
  await page.locator('#copy-code').click();
  await expect(page.locator('#copy-state')).toHaveText('Code copied.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(snippet);
  await page.locator('#locale-select').selectOption('ja');
  await expect(page.locator('#copy-state')).toHaveText('コードをコピーしました。');
  await page.goto('/install.html');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
});

for (const [lang, heading, invalidError, unsafeError] of [
  ['ko', '블로그에 마을 설치하기', '올바른 블로그 주소를 입력해 주세요. 예: myblog.tistory.com', '계정 정보나 포트가 없는 http 또는 https 블로그 주소를 사용해 주세요.'],
  ['en', 'Install your village', 'Enter a valid blog address, such as myblog.tistory.com.', 'Use an HTTP or HTTPS blog address without account details or a port.'],
  ['ja', 'ブログに村を設置', '正しいブログアドレスを入力してください。例：myblog.tistory.com', 'アカウント情報やポート番号を含まないHTTPまたはHTTPSのアドレスを使用してください。'],
  ['zh-CN', '把村庄放到博客中', '请输入有效的博客地址，例如 myblog.tistory.com。', '请使用不含账号信息或端口号的 HTTP 或 HTTPS 博客地址。'],
] as const) {
  test(`installer ${lang} translates validation and fits a 320px screen`, async ({page}) => {
    await page.setViewportSize({width: 320, height: 780});
    await page.goto(`/install.html?lang=${lang}`);
    await expect(page.getByRole('heading', {level: 1})).toHaveText(heading);
    await page.locator('#blog-url').fill('http://%');await page.locator('#create-code').click();
    await expect(page.locator('#install-error')).toHaveText(invalidError);
    await expect(page.locator('#blog-url')).toBeFocused();
    await expect(page.locator('#blog-url')).toHaveAttribute('aria-invalid', 'true');
    await page.locator('#blog-url').fill('https://user:secret@example.com');await page.locator('#create-code').click();
    await expect(page.locator('#install-error')).toHaveText(unsafeError);
    await page.locator('#blog-url').fill('');
    await page.locator('#create-code').click();
    await expect(page.locator('#copy-title')).toBeFocused();
    expect(await page.locator('#install-code').inputValue()).toContain('count="[##_count_today_##]"');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (lang !== 'ko') await expect(page.locator('#menu-original')).toBeVisible();
  });
}

test('installer preview changes all five seasons without recreating characters and localizes notices', async ({page}, testInfo) => {
  await page.setViewportSize({width: 1440, height: 1100});
  await page.goto('/install.html?lang=en');
  await page.waitForFunction(() => (document.querySelector('#preview-village') as any)?.ready);
  await page.locator('#preview-pause').click();
  await expect(page.locator('#preview-pause')).toHaveAttribute('aria-pressed', 'true');
  const people = await page.locator('#preview-village').evaluate(el => (el as any).getVisitors());
  for (const season of ['spring', 'summer', 'autumn', 'winter', 'christmas']) {
    await page.locator(`input[name="season"][value="${season}"]`).check();
    await expect.poll(() => page.locator('#preview-village').evaluate(el => (el as any).season)).toBe(season);
    expect(await page.locator('#preview-village').evaluate(el => (el as any).getVisitors())).toEqual(people);
  }
  await page.locator('#preview-village').evaluate(el => el.setAttribute('count', '25'));
  await expect(page.locator('#preview-village .notice')).toContainText('Today’s visitors: 25');
  await page.locator('#locale-select').selectOption('ja');
  await expect(page.locator('#preview-village .notice')).toContainText('今日の訪問者 25人');
  await expect(page.locator('#preview-village a')).toHaveCount(0);
  await page.locator('#locale-select').selectOption('ko');
  await page.locator('#preview-village').evaluate(el => el.setAttribute('count', '24'));
  await page.locator('#preview-pause').click();
  await expect(page.locator('#preview-village .notice')).toHaveCSS('opacity', '0');
  await page.screenshot({path: testInfo.outputPath('install-desktop.png'), fullPage: true});
  await page.setViewportSize({width: 390, height: 844});
  await page.locator('#locale-select').selectOption('en');
  await page.screenshot({path: testInfo.outputPath('install-mobile.png'), fullPage: true});
});

test('installer translates existing errors and survives blocked storage', async ({page}) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('blocked'); };
    Storage.prototype.setItem = () => { throw new Error('blocked'); };
  });
  await page.goto('/install.html?lang=en');
  await page.locator('#blog-url').fill('http://%');
  await page.locator('#create-code').click();
  await page.locator('#locale-select').selectOption('zh-CN');
  await expect(page.locator('#install-error')).toHaveText('请输入有效的博客地址，例如 myblog.tistory.com。');
  await page.locator('#blog-url').fill('https://user:secret@example.com');
  await page.locator('#create-code').click();
  await expect(page.locator('#install-error')).toHaveText('请使用不含账号信息或端口号的 HTTP 或 HTTPS 博客地址。');
  await expect(page.locator('#install-result')).toBeHidden();
});

test('installer clipboard fallback is translated and stale copy completion is ignored', async ({page}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value: {writeText: () => Promise.reject(new Error('denied'))}});
  });
  await page.goto('/install.html?lang=en');
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('#create-code').click();
  await page.locator('#copy-code').click();
  await expect(page.locator('#copy-state')).toHaveText('Code selected. Use your keyboard’s copy shortcut.');
  expect(await page.locator('#install-code').evaluate(el => (el as HTMLTextAreaElement).selectionEnd - (el as HTMLTextAreaElement).selectionStart)).toBeGreaterThan(20);
  await page.locator('#locale-select').selectOption('ja');
  await expect(page.locator('#copy-state')).toHaveText('コードを選択しました。キーボードのコピー操作を行ってください。');
  await page.evaluate(() => {
    (navigator.clipboard as any).writeText = () => new Promise<void>(resolve => { (window as any).completeCopy = resolve; });
  });
  await page.locator('#copy-code').click();
  await page.locator('#advanced-settings summary').click();
  await page.locator('#install-refresh').check();
  await page.evaluate(() => (window as any).completeCopy());
  await expect(page.locator('#install-result')).toBeHidden();
  await expect(page.locator('#copy-state')).toBeEmpty();
});

test('installer renderer failure leaves code creation usable and offers a localized retry', async ({page}) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = (() => null) as any; });
  await page.goto('/install.html?lang=en');
  await expect(page.locator('#preview-retry')).toBeVisible();
  await expect(page.locator('#preview-message')).toContainText('You can still create your install code.');
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('#create-code').click();
  const snippet = await page.locator('#install-code').inputValue();
  await page.locator('#locale-select').selectOption('ja');
  await page.locator('#preview-retry').click();
  await expect(page.locator('#preview-message')).toContainText('設置コードは引き続き作成できます。');
  await expect(page.locator('#install-code')).toHaveValue(snippet);
});

test('installer respects reduced motion in its live preview', async ({page}) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.goto('/install.html?lang=en');
  await page.waitForFunction(() => (document.querySelector('#preview-village') as any)?.ready);
  await expect(page.locator('#preview-pause')).toBeDisabled();
  const people = await page.locator('#preview-village').evaluate(el => (el as any).getVisitors());
  await page.waitForTimeout(150);
  expect(await page.locator('#preview-village').evaluate(el => (el as any).getVisitors())).toEqual(people);
  await expect(page.locator('#preview-tip')).toContainText('reduced motion');
});

test('installer retries a failed graphics module without losing form values', async ({page}) => {
  let blocked = false;
  await page.route('**/assets/visitor-village-*.js', route => {
    if (!blocked) { blocked = true; return route.abort('failed'); }
    return route.continue();
  });
  await page.goto('/install.html?lang=en');
  await expect(page.locator('#preview-retry')).toBeVisible();
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('input[name="season"][value="winter"]').check();
  await page.locator('#create-code').click();
  const snippet = await page.locator('#install-code').inputValue();
  await page.locator('#preview-retry').click();
  await expect.poll(() => page.locator('#preview-village').evaluateAll(elements => Boolean((elements[0] as any)?.ready))).toBe(true);
  await expect(page.locator('#install-code')).toHaveValue(snippet);
  await expect(page.locator('#blog-url')).toHaveValue('example.tistory.com');
});

test('installer settings and code generation work with the keyboard', async ({page}) => {
  await page.goto('/install.html?lang=en');
  await page.locator('input[name="season"][value="christmas"]').focus();
  await expect(page.locator('input[name="season"][value="christmas"]')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('input[name="season"][value="spring"]')).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.locator('#blog-url')).toBeFocused();
  await page.keyboard.type('example.tistory.com');
  await page.keyboard.press('Tab');
  await expect(page.locator('#create-code')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('#advanced-settings summary')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.locator('#install-refresh')).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#create-code')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#copy-title')).toBeFocused();
  expect(await page.locator('#install-code').inputValue()).toContain('season="spring"');
  expect(await page.locator('#install-code').inputValue()).toContain('refresh-interval="60"');
});

for (const motion of ['reduce', 'no-preference'] as const) {
  test(`installer canvas stays localized across frames, seasons and languages with motion ${motion}`, async ({page}) => {
    await page.emulateMedia({reducedMotion: motion});
    await page.clock.setFixedTime(ordinaryDecember);
    await page.goto('/install.html?lang=en');
    await page.waitForFunction(() => (document.querySelector('#preview-village') as any)?.ready);
    const canvas = page.locator('#preview-village canvas');
    await expect(canvas).toHaveAttribute('aria-label', 'Christmas square, 24 visitors');
    await page.waitForTimeout(100);
    await expect(canvas).toHaveAttribute('aria-label', 'Christmas square, 24 visitors');
    await page.locator('input[name="season"][value="summer"]').check();
    await expect(canvas).toHaveAttribute('aria-label', 'Summer greenery, 24 visitors');
    await page.locator('#locale-select').selectOption('ja');
    await expect(canvas).toHaveAttribute('aria-label', '夏の緑の広場, 訪問者 24人');
    await page.waitForTimeout(100);
    await expect(canvas).toHaveAttribute('aria-label', '夏の緑の広場, 訪問者 24人');
  });
}

test('design polish keeps Korean words intact and the mobile install action available', async ({page}, testInfo) => {
  await page.setViewportSize({width:375,height:667});
  await page.goto('/install.html?lang=ko');
  const wordLines=await page.locator('#page-title').evaluate(el=>{
    const node=el.firstChild!;const start=node.textContent!.indexOf('마을');
    const range=document.createRange();range.setStart(node,start);range.setEnd(node,start+2);
    return range.getClientRects().length;
  });
  expect(wordLines).toBe(1);
  const action=await page.locator('#create-code').boundingBox();
  expect(action&&action.y>=0&&action.y+action.height<=667).toBe(true);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath('install-mobile-first-screen.png')});
});

test('design polish distinguishes changed settings from an unused install form in every language',async({page})=>{
  await page.goto('/install.html?lang=ko');
  await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();
  await page.locator('input[name="season"][value="spring"]').check();
  await expect(page.locator('#settings-status')).toContainText('설정이 변경');
  await expect(page.locator('#create-code')).toHaveText('코드 다시 만들기');
  await expect(page.locator('#install-result')).toBeHidden();
  await expect(page.locator('#admin-link')).toBeHidden();
  await page.locator('#locale-select').selectOption('en');
  await expect(page.locator('#settings-status')).toContainText('Settings changed');
  await expect(page.locator('#create-code')).toHaveText('Recreate install code');
  for (const [lang, status, action] of [
    ['ja', '設定が変更されました。', '設置コードを再作成'],
    ['zh-CN', '设置已更改', '重新生成安装代码'],
  ]) {
    await page.locator('#locale-select').selectOption(lang);
    await expect(page.locator('#settings-status')).toContainText(status);
    await expect(page.locator('#create-code')).toHaveText(action);
  }
  await page.locator('#blog-url').fill('javascript:alert(1)');
  await page.locator('#create-code').click();
  await expect(page.locator('#settings-status')).toContainText('设置已更改');
  await expect(page.locator('#install-result')).toBeHidden();
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('#create-code').click();
  await expect(page.locator('#settings-status')).toBeEmpty();
  expect(await page.locator('#install-code').inputValue()).toContain('season="spring"');
});

test('design polish keeps enabled advanced settings and their warning visible when collapsed',async({page},testInfo)=>{
  await page.setViewportSize({width:375,height:667});
  await page.goto('/install.html?lang=ko');
  await expect(page.locator('#advanced-settings')).not.toHaveAttribute('open');
  await expect(page.locator('#refresh-warning')).toBeHidden();
  await expect(page.locator('#install-refresh')).toHaveAccessibleDescription('마을이 화면에 보일 때 같은 블로그의 HTML을 읽습니다.');
  await page.locator('#advanced-settings summary').click();
  await page.locator('#install-refresh').check();
  await expect(page.locator('#install-refresh')).toHaveAccessibleDescription(/검증하지 않았습니다/);
  await page.locator('#advanced-settings summary').click();
  await expect(page.locator('#refresh-enabled')).toBeVisible();
  await expect(page.locator('#refresh-warning')).toBeVisible();
  await expect(page.locator('#refresh-warning')).toContainText('검증하지 않았습니다');
  await page.locator('#locale-select').selectOption('en');
  await expect(page.locator('#refresh-enabled')).toHaveText('Auto-check on');
  await expect(page.locator('#refresh-warning')).toContainText('has not been verified');
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('#create-code').click();
  await expect(page.locator('#copy-title')).toBeFocused();
  expect(await page.locator('#create-code').evaluate(el=>getComputedStyle(el.parentElement!).position)).toBe('static');
  await page.locator('#copy-code').focus();
  const copy=await page.locator('#copy-code').boundingBox();
  expect(copy!.y).toBeGreaterThanOrEqual(0);expect(copy!.y+copy!.height).toBeLessThanOrEqual(667);
  await page.locator('input[name="season"][value="spring"]').check();
  expect(await page.locator('#create-code').evaluate(el=>getComputedStyle(el.parentElement!).position)).toBe('fixed');
  await page.locator('#advanced-settings summary').focus();
  const summary=await page.locator('#advanced-settings summary').boundingBox();
  const action=await page.locator('#create-code').boundingBox();
  expect(summary!.y+summary!.height).toBeLessThanOrEqual(action!.y);
  await page.locator('#refresh-warning').evaluate(el=>el.scrollIntoView({block:'center'}));
  const warning=await page.locator('#refresh-warning').boundingBox();
  expect(warning!.y).toBeGreaterThanOrEqual(0);
  expect(warning!.y+warning!.height).toBeLessThanOrEqual(action!.y);
  await page.screenshot({path:testInfo.outputPath('install-mobile-dirty-warning.png')});
});

test('design polish keeps readable brand and controls across installation and immersive homepage',async({page},testInfo)=>{
  const metrics=async()=>page.locator('.brand-mark').evaluate(el=>({
    width:getComputedStyle(el).width,height:getComputedStyle(el).height,shape:getComputedStyle(el).clipPath,
  }));
  for(const width of [1440,520,375]){
    await page.setViewportSize({width,height:1000});
    await page.goto('/install.html?lang=ko');const installMark=await metrics();
    await page.goto('/');const homeMark=await metrics();expect(parseFloat(homeMark.width)).toBeGreaterThanOrEqual(parseFloat(installMark.width));expect(parseFloat(homeMark.height)).toBeGreaterThanOrEqual(parseFloat(installMark.height));
    await expect(page.locator('.brand-mark')).toHaveAttribute('src',/tree-summer/);
    for(const control of ['#pause','#visitors']) expect(await page.locator(control).evaluate(el=>el.getBoundingClientRect().height)).toBe(48);
    expect((await page.locator('[data-home-season=summer]').boundingBox())!.height).toBeGreaterThanOrEqual(48);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(width===1440)await page.screenshot({path:testInfo.outputPath('demo-dark-desktop.png'),fullPage:true});
  }
});

test('installer previews omit repository navigation in every language and retain service source links',async({page})=>{
  let opened=0;page.on('popup',()=>{opened++;});
  for(const lang of ['ko','en','ja','zh']){
    await page.goto(`/install.html?lang=${lang}`);
    await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
    await expect(page.locator('#preview-village a')).toHaveCount(0);
    await page.locator('#preview-stage').click({position:{x:20,y:100}});
    await expect(page.locator('#project-navigation a[href="https://github.com/hyunolike/pixel-visitor-village"]')).toHaveCount(1);
    expect(page.url()).toContain('/install.html');
  }
  expect(opened).toBe(0);
});

test('design polish removes inactive visitor notices from the accessibility tree after a language switch',async({page})=>{
  await page.clock.install();await page.goto('/install.html?lang=ko');
  await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
  const notice=page.locator('#preview-village .notice');
  await expect(notice).toHaveAttribute('data-open','true');
  await page.clock.fastForward(3100);
  await expect(notice).toHaveAttribute('aria-hidden','true');
  await page.locator('#locale-select').selectOption('en');
  expect(await page.locator('#preview-village').ariaSnapshot()).not.toContain('오늘 방문');
});

test('design polish preserves a mobile click from address editing to advanced settings',async({page})=>{
  await page.setViewportSize({width:375,height:667});
  await page.goto('/install.html?lang=en');
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('#advanced-settings summary').click();
  await expect(page.locator('#advanced-settings')).toHaveAttribute('open','');
  await page.locator('#install-refresh').check();
  await expect(page.locator('#refresh-warning')).toBeVisible();
  await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
  await page.locator('#blog-url').fill('example.tistory.com');
  await page.locator('#preview-pause').click();
  await expect(page.locator('#preview-pause')).toHaveAttribute('aria-pressed','true');
});

test('atelier desktop prioritizes a large live village beside concise season settings',async({page})=>{
  await page.setViewportSize({width:1487,height:1058});
  await page.goto('/install.html?lang=ko');
  await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
  await expect(page.locator('#page-title')).toHaveText('블로그에 마을 설치하기');
  await expect(page.locator('.intro-copy p')).toHaveText('오늘 방문자 수만큼 픽셀 캐릭터가 마을에 모여요.');
  const settings=await page.locator('#setup').boundingBox(),preview=await page.locator('.preview-panel').boundingBox();
  expect(preview!.x).toBeGreaterThan(settings!.x+settings!.width-1);
  expect(preview!.width).toBeGreaterThan(settings!.width*1.7);
  const season=await page.locator('#install-season').boundingBox(),address=await page.locator('#blog-url').boundingBox();
  expect(season!.y+season!.height).toBeLessThan(address!.y);
  await expect(page.locator('.install-progress [aria-current="step"]')).toHaveAttribute('data-install-step','1');
  await expect(page.locator('#install-instructions')).not.toHaveAttribute('open');
});

test('atelier mobile keeps the header compact and the actual preview before settings',async({page})=>{
  await page.setViewportSize({width:375,height:667});await page.goto('/install.html?lang=ko');
  await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
  expect((await page.locator('.site-header').boundingBox())!.height).toBeLessThanOrEqual(80);
  const preview=await page.locator('#preview-stage').boundingBox(),settings=await page.locator('#setup').boundingBox();
  expect(preview!.y).toBeLessThan(settings!.y);expect(preview!.y+preview!.height).toBeLessThanOrEqual(595);
  const create=await page.locator('#create-code').boundingBox();expect(create!.y+create!.height).toBeLessThanOrEqual(667);
  expect(await page.locator('#preview-stage').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('#setup')!)&Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
});

test('atelier menu stays accessible in four languages and returns focus on Escape',async({page})=>{
  await page.setViewportSize({width:320,height:780});
  for(const locale of ['ko','en','ja','zh-CN']){
    await page.goto(`/install.html?lang=${locale}`);
    await page.evaluate(()=>document.fonts.ready);
    await expect(page.locator('#project-navigation')).toBeHidden();
    expect((await page.locator('#navigation-toggle').boundingBox())!.height).toBeLessThanOrEqual(48);
    for(const step of await page.locator('.install-progress li').all()) expect(await step.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
    await page.locator('#navigation-toggle').click();
    await expect(page.locator('#project-navigation')).toBeVisible();
    const headerBox=(await page.locator('.site-header').boundingBox())!,menuBox=(await page.locator('#project-navigation').boundingBox())!;
    expect(Math.abs(menuBox.y-headerBox.y-headerBox.height)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(()=>scrollY)).toBe(0);
    await expect(page.locator('#project-navigation')).toBeInViewport();
    await expect(page.locator('#navigation-toggle')).toHaveAttribute('aria-expanded','true');
    await expect(page.locator('#project-navigation a').first()).toBeFocused();
    await page.keyboard.press('Tab');await expect(page.locator('#project-navigation a').nth(1)).toBeFocused();
    await expect(page.locator('#project-navigation a[href*=github]')).toHaveAccessibleName(/GitHub.+/);
    await page.keyboard.press('Escape');
    await expect(page.locator('#navigation-toggle')).toBeFocused();await expect(page.locator('#project-navigation')).toBeHidden();
    expect((await page.locator('.site-header').boundingBox())!.height).toBeLessThanOrEqual(80);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.locator('#navigation-toggle').click();await page.locator('#usage-docs-link').click();
  await expect(page.getByRole('heading',{name:'마을 사용 문서',exact:true})).toBeVisible();
});

test('atelier code handoff tracks preparation and copying without claiming installation',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/install.html?lang=ko');
  await expect(page.locator('#copy-step')).toBeHidden();
  await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();
  await expect(page.locator('.preview-panel #copy-step')).toBeVisible();await expect(page.locator('#copy-title')).toBeFocused();
  await expect(page.locator('.install-progress [aria-current="step"]')).toHaveAttribute('data-install-step','2');
  await expect(page.locator('#install-instructions')).toHaveAttribute('open','');
  await page.locator('#install-instructions summary').click();await page.locator('#locale-select').selectOption('en');
  await expect(page.locator('#install-instructions')).not.toHaveAttribute('open');
  await page.locator('#copy-code').click();
  await expect(page.locator('.install-progress [aria-current="step"]')).toHaveAttribute('data-install-step','3');
  expect(await page.evaluate(()=>navigator.clipboard.readText())).toContain('count="[##_count_today_##]"');
  await page.locator('input[name=season][value=spring]').check();
  await expect(page.locator('#install-result')).toBeHidden();await expect(page.locator('#copy-step')).toBeVisible();
  await expect(page.locator('.install-progress [aria-current="step"]')).toHaveAttribute('data-install-step','1');
  await expect(page.locator('#settings-status')).toContainText('Settings changed');
});


test('atelier field boundaries retain non-text contrast on light and dark surfaces',async({page})=>{
  for(const [path,selector] of [['/install.html?lang=ko','#blog-url'],['/','#visitors']]){
    await page.goto(path);
    const ratio=await page.locator(selector).evaluate(el=>{
      const style=getComputedStyle(el);
      const luminance=(color:string)=>{
        const rgb=color.match(/[\d.]+/g)!.slice(0,3).map(Number).map(c=>c/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
        return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
      };
      const pair=[luminance(style.borderTopColor),luminance(style.backgroundColor)].sort((a,b)=>a-b);
      return (pair[1]+.05)/(pair[0]+.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(3);
  }
});


test('cozy art retries a failed monument for a new village without losing either visitor total',async({page})=>{
  let requests=0;
  await page.addInitScript(()=>{(window as any).artErrors=[];document.addEventListener('village-error',(event:any)=>{if(['tree','monument'].includes(event.detail.attribute))(window as any).artErrors.push(event.detail);});});
  await page.route('**/tistory-monument-*.png',route=>{requests++;return requests===1?route.abort():route.continue();});
  await page.goto('/');await page.waitForFunction(()=>(document.querySelector('visitor-village') as any)?.ready);
  await expect(page.locator('visitor-village').first().locator('[role=status]')).toContainText('기본 그림');
  await page.evaluate(()=>{const village=document.createElement('visitor-village');village.id='cozy-second';village.setAttribute('count','37');village.style.cssText='display:block;height:420px';document.body.append(village);});
  await page.waitForFunction(()=>(document.querySelector('#cozy-second') as any)?.ready);
  expect(await page.evaluate(()=>(window as any).artErrors[0].attribute)).toBe('monument');
  expect(requests).toBe(2);expect(await page.locator('visitor-village').first().evaluate(el=>(el as any).visitorCount)).toBe(12);
  expect(await page.locator('#cozy-second').evaluate(el=>(el as any).visitorCount)).toBe(37);await expect(page.locator('#cozy-second [role=status]')).toBeEmpty();
});

test('cozy seasonal artwork failure remains localized while code creation and counting work',async({page})=>{
  await page.addInitScript(()=>{(window as any).artErrors=[];document.addEventListener('village-error',(event:any)=>{if(['tree','monument'].includes(event.detail.attribute))(window as any).artErrors.push(event.detail);});});
  await page.route('**/tree-summer-*.png',route=>route.abort());await page.goto('/install.html?lang=ja');await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
  await expect(page.locator('#preview-village [role=status]')).toBeEmpty();await page.locator('input[name=season][value=summer]').check();
  await expect(page.locator('#preview-village [role=status]')).toContainText('代わりの絵');
  expect(await page.evaluate(()=>(window as any).artErrors)).toEqual([expect.objectContaining({attribute:'tree',message:expect.stringContaining('代わりの絵')})]);
  expect(await page.locator('#preview-village').evaluate(el=>(el as any).visitorCount)).toBe(24);
  await page.locator('#blog-url').fill('example.tistory.com');await page.locator('#create-code').click();expect(await page.locator('#install-code').inputValue()).toContain('season="summer"');
  await page.locator('input[name=season][value=winter]').check();await expect(page.locator('#preview-village [role=status]')).toBeEmpty();
});

test('cozy shared artwork survives removal of a neighboring widget',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');await page.waitForFunction(()=>(document.querySelector('visitor-village') as any)?.ready);
  await page.evaluate(()=>{const village=document.createElement('visitor-village');village.id='cozy-survivor';village.setAttribute('count','0');village.setAttribute('season','summer');village.setAttribute('paused','');village.setAttribute('glow','false');village.style.cssText='display:block;width:320px;height:420px';document.body.append(village);});
  await page.waitForFunction(()=>(document.querySelector('#cozy-survivor') as any)?.ready);
  const before=await page.locator('#cozy-survivor').evaluate(el=>{el.setAttribute('season','summer');return el.shadowRoot!.querySelector('canvas')!.toDataURL();});
  expect(before.length).toBeGreaterThan(5000);
  const after=await page.evaluate(()=>{document.querySelector('visitor-village')!.remove();const village=document.querySelector('#cozy-survivor')!;village.setAttribute('season','summer');return village.shadowRoot!.querySelector('canvas')!.toDataURL();});
  await expect(page.locator('#cozy-survivor [role=status]')).toBeEmpty();expect(after).toBe(before);
});


test('cozy mobile renderer keeps every visitor sprite inside the actual canvas',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for(const width of [320,375]){
    await page.setViewportSize({width,height:780});await page.goto('/install.html?lang=ko');await page.waitForFunction(()=>(document.querySelector('#preview-village') as any)?.ready);
    await page.locator('#preview-village').evaluate(el=>el.setAttribute('count','5000'));
    const overflow=await page.locator('#preview-village').evaluate(el=>{const view=(el as any).view,{width,height}=view.app.screen;return view.people.map((sprite:any,id:number)=>({id,b:sprite.getBounds()})).filter(({b}:any)=>b.minX<-.001||b.maxX>width+.001||b.minY<-.001||b.maxY>height+.001).map(({id}:any)=>id);});
    expect(overflow).toEqual([]);expect(await page.locator('#preview-village').evaluate(el=>(el as any).visitorCount)).toBe(5000);
  }
});

test('installed pixelfx seasons use one bounded layer with reduced, pause and off controls',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/examples/blog.html');
  const widget=page.locator('visitor-village'),canvas=widget.locator('canvas');
  await expect(canvas).toHaveAttribute('data-effects','reduced');
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const season of ['spring','summer','autumn','winter','christmas']){
    await widget.evaluate((el,season)=>el.setAttribute('season',season),season);
    await expect(canvas).toHaveAttribute('data-effects',season);
  }
  await widget.evaluate(el=>el.setAttribute('paused',''));
  await expect(canvas).toHaveAttribute('data-effects','paused');
  const options={style:'.notice,.repository,.status,.name{visibility:hidden!important}'};
  const withEffects=await canvas.screenshot(options);
  await widget.evaluate(el=>el.setAttribute('effects','off'));
  await expect(canvas).toHaveAttribute('data-effects','off');
  expect(await canvas.screenshot(options)).not.toEqual(withEffects);
  await page.setViewportSize({width:320,height:850});
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await widget.evaluate(el=>{el.removeAttribute('paused');el.removeAttribute('effects')});
  await expect(canvas).toHaveAttribute('data-effects','christmas');
  await page.emulateMedia({reducedMotion:'reduce'});await expect(canvas).toHaveAttribute('data-effects','reduced');
});

test('installed arrival sparkle consumes count readings across pause, replay and Korean midnight',async({page})=>{
  await page.clock.setFixedTime(new Date('2026-11-27T03:00:00Z'));
  await page.goto('/examples/blog.html');const widget=page.locator('visitor-village'),canvas=widget.locator('canvas');
  await expect(canvas).toHaveAttribute('data-effects','summer');await expect(canvas).toHaveAttribute('data-arrival','idle');
  await widget.evaluate(el=>el.setAttribute('count','13'));await expect(canvas).toHaveAttribute('data-arrival','active');
  await widget.evaluate(el=>el.setAttribute('count','bad'));await expect(widget.locator('.status')).toBeVisible();
  await widget.evaluate(el=>el.setAttribute('count','13'));
  await widget.evaluate(el=>{el.remove();document.querySelector('figure')!.prepend(el)});
  await expect(canvas).toHaveAttribute('data-arrival','idle');
  await widget.evaluate(el=>el.setAttribute('paused',''));await widget.evaluate(el=>el.setAttribute('count','14'));
  await expect(canvas).toHaveAttribute('data-arrival','idle');await widget.evaluate(el=>el.removeAttribute('paused'));
  await expect(canvas).toHaveAttribute('data-arrival','idle');
  await widget.evaluate(el=>el.setAttribute('count','0'));await expect(canvas).toHaveAttribute('data-arrival','idle');
  await widget.evaluate(el=>el.setAttribute('count','1'));await expect(canvas).toHaveAttribute('data-arrival','active');
  await page.clock.setFixedTime(new Date('2026-11-27T15:00:01Z'));
  await widget.evaluate(el=>el.setAttribute('count','2'));await expect(canvas).toHaveAttribute('data-arrival','idle');
  await widget.evaluate(el=>el.setAttribute('count','3'));await expect(canvas).toHaveAttribute('data-arrival','active');
  await expect(canvas).toHaveAttribute('data-arrival','idle',{timeout:4000});
});

test('standalone widget retains the complete pixelfx license and loads without optional art',async({page})=>{
  const module=await(await page.request.get('/widget/visitor-village.js')).text();
  expect(module.includes('Copyright (c) 2026 Patch')).toBe(true);expect(module.includes('Copyright (c) 2026 Hugo Duprez')).toBe(true);
  expect(module.includes('THE SOFTWARE IS PROVIDED "AS IS"')).toBe(true);
  const fxSource='data:image/png;base64,'+readFileSync(new URL('../src/assets/effects/village-fx.png',import.meta.url)).toString('base64');
  await page.addInitScript((source)=>{
    const NativeImage=window.Image;
    window.Image=new Proxy(NativeImage,{construct(target,args){const image=Reflect.construct(target,args) as HTMLImageElement;const descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')!;Object.defineProperty(image,'src',{set(value:string){if(value===source&&!(window as any).allowEffects)queueMicrotask(()=>image.dispatchEvent(new Event('error')));else descriptor.set!.call(image,value)},get(){return descriptor.get!.call(image)}});return image}});
  },fxSource);
  await page.goto('/examples/blog.html');const widget=page.locator('visitor-village');
  await expect(widget.locator('canvas')).toHaveAttribute('data-effects','fallback');
  expect(await widget.evaluate(el=>(el as HTMLElementTagNameMap['visitor-village']).visitorCount)).toBe(12);
  await widget.evaluate(el=>el.setAttribute('effects','off'));await expect(widget.locator('canvas')).toHaveAttribute('data-effects','off');
  await page.evaluate(()=>{(window as any).allowEffects=true;const second=document.createElement('visitor-village');second.id='fx-retry';second.setAttribute('count','2');second.style.cssText='display:block;width:100%;height:300px';document.querySelector('figure')!.prepend(second);});
  await expect(page.locator('#fx-retry canvas')).toHaveAttribute('data-effects','christmas');
  await widget.last().evaluate(el=>el.remove());
  await expect(page.locator('#fx-retry canvas')).toHaveAttribute('data-effects','christmas');
});

test('suppressed offscreen readings never celebrate when suppression ends before reveal',async({page})=>{
  for(const mode of ['paused','effects','reduced']){
    await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/examples/blog.html');
    const widget=page.locator('visitor-village'),canvas=widget.locator('canvas');
    await expect(canvas).toHaveAttribute('data-effects','summer');
    await widget.evaluate(el=>el.style.display='none');await expect(canvas).toHaveAttribute('data-effects','paused');
    if(mode==='reduced')await page.emulateMedia({reducedMotion:'reduce'});
    else await widget.evaluate((el,mode)=>el.setAttribute(mode,mode==='effects'?'off':''),mode);
    await widget.evaluate(el=>el.setAttribute('count','13'));
    if(mode==='reduced')await page.emulateMedia({reducedMotion:'no-preference'});
    else await widget.evaluate((el,mode)=>el.removeAttribute(mode),mode);
    await widget.evaluate(el=>el.style.display='block');await expect(canvas).toHaveAttribute('data-effects','summer');
    expect(await canvas.getAttribute('data-arrival')).toBe('idle');
  }
});

test('a held optional effects image does not block the core village or allocate after detach',async({page})=>{
  const fxSource='data:image/png;base64,'+readFileSync(new URL('../src/assets/effects/village-fx.png',import.meta.url)).toString('base64');
  await page.addInitScript(source=>{
    const NativeImage=window.Image;(window as any).heldEffects=[];
    window.Image=new Proxy(NativeImage,{construct(target,args){const image=Reflect.construct(target,args) as HTMLImageElement;const descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')!;Object.defineProperty(image,'src',{set(value:string){if(value===source&&!(window as any).releaseEffects)(window as any).heldEffects.push([image,value]);else descriptor.set!.call(image,value)},get(){return descriptor.get!.call(image)}});return image}});
  },fxSource);
  await page.goto('/examples/blog.html');const widget=page.locator('visitor-village');
  await expect(widget.locator('canvas')).toHaveAttribute('data-effects','fallback');
  await widget.evaluate(el=>{(window as any).detachedEffectsWidget=el;el.remove()});
  await page.evaluate(()=>{(window as any).releaseEffects=true;for(const [image,source]of(window as any).heldEffects)image.src=source;const next=document.createElement('visitor-village');next.setAttribute('count','2');next.style.cssText='display:block;height:300px';document.querySelector('figure')!.prepend(next)});
  await expect(page.locator('visitor-village canvas')).toHaveAttribute('data-effects','christmas');
  expect(await page.evaluate(()=>({ready:(window as any).detachedEffectsWidget.ready,canvases:(window as any).detachedEffectsWidget.shadowRoot.querySelectorAll('canvas').length}))).toEqual({ready:false,canvases:0});
});

test('a per-instance effect texture copy failure leaves a working basic village',async({page})=>{
  await page.addInitScript(()=>{
    const draw=CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage=function(...args:any[]){
      if(this.canvas.width===512&&this.canvas.height===376&&args[0] instanceof HTMLCanvasElement&&!(window as any).effectCopyFailed){(window as any).effectCopyFailed=true;throw new Error('Synthetic optional copy failure')}
      return (draw as any).apply(this,args);
    };
  });
  await page.goto('/examples/blog.html');const widget=page.locator('visitor-village');
  await expect(widget.locator('canvas')).toHaveAttribute('data-effects','fallback');
  await expect.poll(()=>page.evaluate(()=>(window as any).effectCopyFailed)).toBe(true);
  expect(await widget.evaluate(el=>(el as HTMLElementTagNameMap['visitor-village']).visitorCount)).toBe(12);
  await expect(widget.locator('.status')).toBeEmpty();
});

test('two loaded effects instances retain live independent textures after neighbor disposal',async({page})=>{
  await page.goto('/examples/blog.html');const first=page.locator('visitor-village').first();
  await expect(first.locator('canvas')).toHaveAttribute('data-effects','summer');
  await page.evaluate(()=>{const el=document.createElement('visitor-village');el.id='second-effects';el.setAttribute('count','0');el.setAttribute('season','spring');el.style.cssText='position:fixed;left:0;top:0;width:520px;height:420px;z-index:9999';document.body.append(el)});
  const second=page.locator('#second-effects'),canvas=second.locator('canvas');await expect(canvas).toHaveAttribute('data-effects','spring');
  await second.evaluate(el=>el.setAttribute('paused',''));await expect(canvas).toHaveAttribute('data-effects','paused');
  const options={style:'.notice,.repository,.status,.name{visibility:hidden!important}'},before=await canvas.screenshot(options);
  await first.evaluate(el=>el.remove());await second.evaluate(el=>el.setAttribute('effects','off'));
  const without=await canvas.screenshot(options);expect(without).not.toEqual(before);
  await second.evaluate(el=>el.removeAttribute('effects'));expect(await canvas.screenshot(options)).toEqual(before);
});

// Isolate the actual tree overlay in compositor screenshots. Existing weather and
// whole-tree glow are detached so they cannot make a missing twinkle test pass.
const prepareTreeLights=async(page:Page)=>{
  await page.goto('/examples/blog.html');
  const widget=page.locator('visitor-village');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  await widget.evaluate((el:any)=>{el.setAttribute('paused','');el.setAttribute('count','0');el.setAttribute('season','christmas');});
  await expect(widget).toHaveAttribute('data-scene-season','christmas');
  await widget.evaluate((el:any)=>{
    const view=el.view;
    for(const layer of [view.glow,view.weather,view.effectLayer])layer.removeFromParent();
    view.effects.elapsed=0;view.renderOnce();
  });
  return widget;
};
const treePicture=(page:Page)=>page.locator('visitor-village canvas').first().screenshot({style:'.notice,.repository,.status,.name{visibility:hidden!important}'});
const setTreeTime=async(page:Page,time:number)=>page.locator('visitor-village').first().evaluate((el:any,time)=>{el.view.effects.elapsed=time;el.view.renderOnce();},time);

test('Christmas tree bulbs change real standalone pixels and honor effect suppression',async({page})=>{
  const widget=await prepareTreeLights(page);
  const initial=await treePicture(page);
  await setTreeTime(page,1.2);const lit=await treePicture(page);
  expect(lit).not.toEqual(initial);
  await widget.evaluate(el=>el.setAttribute('effects','off'));
  const off=await treePicture(page);expect(off).not.toEqual(lit);
  await setTreeTime(page,2.4);expect(await treePicture(page)).toEqual(off);
  await widget.evaluate(el=>el.removeAttribute('effects'));
  await setTreeTime(page,1.2);expect(await treePicture(page)).toEqual(lit);
  await widget.evaluate(el=>el.setAttribute('glow','false'));expect(await treePicture(page)).toEqual(off);
  await widget.evaluate(el=>el.removeAttribute('glow'));expect(await treePicture(page)).toEqual(lit);
  await page.emulateMedia({reducedMotion:'reduce'});expect(await treePicture(page)).toEqual(off);
  await page.emulateMedia({reducedMotion:'no-preference'});expect(await treePicture(page)).toEqual(lit);
  for(const season of ['spring','summer','autumn','winter']){
    await widget.evaluate((el,season)=>el.setAttribute('season',season),season);
    await expect(widget).toHaveAttribute('data-scene-season',season);
    const still=await treePicture(page);await setTreeTime(page,1.2);
    expect(await treePicture(page)).toEqual(still);
  }
});

test('Christmas tree lights follow actual tree geometry and freeze on pause and offscreen',async({page})=>{
  const widget=await prepareTreeLights(page);
  for(const width of [320,390,1000]){
    await page.setViewportSize({width,height:900});
    for(const illustrated of [true,false]){
      await widget.evaluate((el,illustrated)=>el.toggleAttribute('illustrated',illustrated),illustrated);
      await expect(widget).toHaveAttribute('data-scene-state',illustrated?'ready':'default');
      const bounds=await widget.evaluate((el:any)=>{const v=el.view,b=v.treeLights.getBounds(),t=v.tree;return {inside:b.minX>=t.x-t.width/2-.01&&b.maxX<=t.x+t.width/2+.01&&b.minY>=t.y-t.height-.01&&b.maxY<=t.y+.01,depth:v.treeLights.parent===v.objects&&v.treeLights.zIndex>t.zIndex&&v.treeLights.zIndex<t.zIndex+.01};});
      expect(bounds).toEqual({inside:true,depth:true});
      const before=await treePicture(page);await page.waitForTimeout(120);expect(await treePicture(page)).toEqual(before);
    }
  }
  await widget.evaluate(el=>{el.style.height='60px';el.setAttribute('count','24');});
  await expect.poll(()=>widget.locator('canvas').evaluate(el=>(el as HTMLCanvasElement).height)).toBe(30);
  expect(await widget.evaluate((el:any)=>{const b=el.view.treeLights.getBounds(),s=el.view.app.screen;return b.minX>=0&&b.maxX<=s.width&&b.minY>=0&&b.maxY<=s.height;})).toBe(true);
  await widget.evaluate(el=>{el.style.height='420px';el.setAttribute('count','0');el.removeAttribute('paused');});
  await expect(widget.locator('canvas')).toHaveAttribute('data-effects','christmas');
  const elapsed=()=>widget.evaluate((el:any)=>el.view.effects.elapsed);
  const start=await elapsed();await expect.poll(elapsed).toBeGreaterThan(start);
  await widget.evaluate(el=>el.setAttribute('paused',''));const paused=await elapsed();
  await page.waitForTimeout(120);expect(await elapsed()).toBe(paused);
  await widget.evaluate(el=>{el.style.display='none';el.removeAttribute('paused');});
  await expect(widget.locator('canvas')).toHaveAttribute('data-effects','paused');
  const hidden=await elapsed();await page.waitForTimeout(120);expect(await elapsed()).toBe(hidden);
  await widget.evaluate(el=>el.style.display='block');await expect.poll(elapsed).toBeGreaterThan(hidden);
});

for(const failed of ['effects','tree'] as const){
  test(`Christmas tree lights handle a failed ${failed} image without losing the village`,async({page})=>{
    const filename=failed==='effects'?'effects/village-fx.png':'cozy/tree-christmas.png';
    const source='data:image/png;base64,'+readFileSync(new URL('../src/assets/'+filename,import.meta.url)).toString('base64');
    await page.addInitScript(source=>{
      const NativeImage=window.Image;
      window.Image=new Proxy(NativeImage,{construct(target,args){const image=Reflect.construct(target,args) as HTMLImageElement,descriptor=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src')!;Object.defineProperty(image,'src',{set(value:string){if(value===source)queueMicrotask(()=>image.dispatchEvent(new Event('error')));else descriptor.set!.call(image,value)},get(){return descriptor.get!.call(image)}});return image}});
    },source);
    const widget=await prepareTreeLights(page);
    const before=await treePicture(page);await setTreeTime(page,1.2);const after=await treePicture(page);
    if(failed==='effects'){
      await expect(widget.locator('canvas')).toHaveAttribute('data-effects','fallback');
      expect(after).not.toEqual(before);
    }else{
      expect(after).toEqual(before);
      expect(await widget.evaluate((el:any)=>el.view.assetErrorAttribute)).toBe('tree');
    }
    expect(await widget.evaluate((el:any)=>({ready:el.ready,count:el.visitorCount}))).toEqual({ready:true,count:0});
  });
}

test('Christmas tree lights survive neighbor disposal and reconnect without duplicate overlays',async({page})=>{
  const first=(await prepareTreeLights(page)).first();
  await page.evaluate(()=>{const el=document.createElement('visitor-village');el.id='tree-neighbor';el.setAttribute('count','0');el.setAttribute('season','christmas');el.setAttribute('illustrated','');el.setAttribute('paused','');el.style.cssText='position:fixed;left:0;top:0;width:520px;height:420px;z-index:9999';document.body.append(el);});
  const neighbor=page.locator('#tree-neighbor'),canvas=neighbor.locator('canvas');
  await expect(neighbor).toHaveAttribute('data-scene-state','ready');
  await expect.poll(()=>neighbor.evaluate((el:any)=>Boolean(el.ready))).toBe(true);
  const snapshot=async()=>{
    await neighbor.evaluate((el:any)=>{const view=el.view;for(const layer of [view.glow,view.weather,view.effectLayer])layer.removeFromParent();view.effects.elapsed=1.2;view.renderOnce();});
    return canvas.screenshot({style:'.notice,.repository,.status,.name{visibility:hidden!important}'});
  };
  const before=await snapshot();
  await first.evaluate(el=>el.remove());expect(await snapshot()).toEqual(before);
  await neighbor.evaluate(el=>{el.remove();document.body.append(el);});
  await expect.poll(()=>neighbor.evaluate((el:any)=>Boolean(el.ready))).toBe(true);
  expect(await snapshot()).toEqual(before);
  expect(await neighbor.evaluate((el:any)=>el.view.objects.children.filter((child:any)=>child===el.view.treeLights).length)).toBe(1);
});

test('native Tistory screenshot fixture twinkles as a standalone widget on a different blog origin',async({page})=>{
  const response=await page.request.get('/examples/tistory.html');expect(response.status()).toBe(200);
  const fixture=(await response.text()).replace('src="../widget/visitor-village.js"',`src="${appOrigin()}/widget/visitor-village.js"`);
  expect(fixture).not.toContain(' illustrated');expect(fixture).not.toContain('data-map-scene');
  const server=createServer((_request,response)=>{response.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});response.end(fixture);});
  await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));
  const requested:string[]=[];page.on('request',request=>{if(request.url().startsWith(appOrigin()+'/assets/'))requested.push(request.url())});
  try{
    const {port}=server.address() as {port:number};await page.setViewportSize({width:704,height:1000});
    await page.goto(`http://127.0.0.1:${port}/`);
    await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
    const widget=page.locator('visitor-village');
    expect(await widget.evaluate((el:any)=>el.view.sceneBackdrop)).toBeNull();
    expect(await widget.evaluate((el:any)=>({count:el.visitorCount,season:el.season,illustrated:el.hasAttribute('illustrated')}))).toEqual({count:6,season:'christmas',illustrated:false});
    const box=(await widget.boundingBox())!;expect(box.width).toBe(300);expect(box.height).toBe(420);
    await expect(widget.locator('.repository')).toHaveCount(0);
    await widget.evaluate((el:any)=>{el.setAttribute('paused','');const v=el.view;for(const layer of [v.glow,v.weather,v.effectLayer])layer.removeFromParent();v.effects.elapsed=0;v.renderOnce();});
    const before=await treePicture(page);await setTreeTime(page,1.2);const after=await treePicture(page);expect(after).not.toEqual(before);
    await widget.evaluate(el=>el.setAttribute('glow','false'));expect(await treePicture(page)).not.toEqual(after);
    for(const width of [320,390]){await page.setViewportSize({width,height:900});await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);}
    expect(requested).toEqual([]);
  }finally{await new Promise<void>(resolve=>server.close(()=>resolve()));}
});

const openYearEnd=async(page:Page,time:string,{illustrated=false,width=1024}={})=>{
  await page.clock.install({time:new Date(time)});
  await page.setViewportSize({width,height:900});
  await page.goto('/examples/tistory.html');
  await page.waitForFunction(()=>Boolean((document.querySelector('visitor-village') as any)?.ready));
  const widget=page.locator('visitor-village');
  if(illustrated){await widget.evaluate(el=>el.setAttribute('illustrated',''));await expect(widget).toHaveAttribute('data-scene-state','ready');}
  return widget;
};
const skyState=(widget:ReturnType<Page['locator']>)=>widget.evaluate((el:any)=>({sky:el.view.sky.visible,firework:Boolean(el.view.fireworks.current),sign:Boolean(el.view.yearSign),name:el.shadowRoot.querySelector('.name').textContent}));

test('year end counts down, turns at Korean midnight while open and ends after January 1',async({page})=>{
  const widget=await openYearEnd(page,'2026-12-31T14:59:30Z'),canvas=widget.locator('canvas');
  await expect(widget.locator('.name')).toHaveText('새해까지 1일');
  await expect(canvas).toHaveAttribute('aria-label',/새해까지 1일/);
  expect((await skyState(widget)).sky).toBe(false);
  // Fake frames may arrive slower than real ones, so allow extra active time.
  for(let i=0;i<8&&(await skyState(widget)).name!=='새해 복 많이 받으세요';i++)await page.clock.runFor(10_000);
  expect(await skyState(widget)).toMatchObject({sky:true,sign:true,name:'새해 복 많이 받으세요'});
  await expect(canvas).toHaveAttribute('aria-label',/새해 복 많이 받으세요 2027/);
  expect(await widget.evaluate((el:any)=>el.visitorCount)).toBe(6);
  await page.clock.setSystemTime(new Date('2027-01-01T15:00:01Z'));
  await page.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));
  expect(await skyState(widget)).toMatchObject({sky:false,name:'크리스마스 광장'});
});

test('New Year shows fireworks and only the sheep guest without changing visitors',async({page})=>{
  await page.addInitScript(()=>{Math.random=()=>.1;});
  const widget=await openYearEnd(page,'2027-01-01T03:00:00Z'),canvas=widget.locator('canvas');
  let fired=false,sheep=false;
  for(let i=0;i<60&&!(fired&&sheep);i++){
    await page.clock.runFor(500);
    fired||=(await skyState(widget)).firework;
    const label=(await canvas.getAttribute('aria-label'))!;
    expect(label).not.toMatch(/산타|루돌프/);sheep||=label.includes('양 (새해 장식)');
  }
  expect({fired,sheep}).toEqual({fired:true,sheep:true});
  expect(await widget.evaluate((el:any)=>el.visitorCount)).toBe(6);
});

test('New Year decorations honor holiday, effects, reduced motion and other seasons',async({page})=>{
  const widget=await openYearEnd(page,'2027-01-01T03:00:00Z');
  await widget.evaluate(el=>el.setAttribute('paused',''));
  const setBurst=()=>widget.evaluate((el:any)=>{el.view.fireworks.setEnabled(true);el.view.fireworks.burst={x:.5,y:.5,color:0,age:.7};el.view.renderOnce();});
  await setBurst();expect(await skyState(widget)).toMatchObject({sky:true,firework:true});
  await page.clock.runFor(5000);expect((await skyState(widget)).firework).toBe(true);
  await widget.evaluate(el=>el.setAttribute('effects','off'));
  expect(await skyState(widget)).toMatchObject({sky:true,firework:false,name:'새해 복 많이 받으세요'});
  await widget.evaluate(el=>el.removeAttribute('effects'));await setBurst();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect.poll(()=>skyState(widget)).toMatchObject({sky:true,firework:false});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await widget.evaluate(el=>el.setAttribute('holiday','off'));
  expect(await skyState(widget)).toMatchObject({sky:false,firework:false,name:'크리스마스 광장'});
  await widget.evaluate(el=>el.removeAttribute('holiday'));expect((await skyState(widget)).sky).toBe(true);
  await widget.evaluate(el=>el.setAttribute('season','winter'));
  expect(await skyState(widget)).toMatchObject({sky:false,firework:false,name:'눈이 쌓인 겨울 광장'});
});

test('New Year sky stays inside native, illustrated and short widgets and survives reconnect',async({page},testInfo)=>{
  const widget=await openYearEnd(page,'2027-01-01T03:00:00Z');
  await widget.evaluate(el=>{el.setAttribute('paused','');(el.parentElement as HTMLElement).style.width='calc(100% - 32px)';el.style.height='420px';});
  for(const width of [320,390,1000])for(const illustrated of [false,true]){
    await page.setViewportSize({width,height:900});
    await widget.evaluate((el,on)=>el.toggleAttribute('illustrated',on),illustrated);
    if(illustrated)await expect(widget).toHaveAttribute('data-scene-state','ready');
    else expect(await widget.evaluate((el:any)=>el.view.sceneBackdrop)).toBeNull();
    await expect.poll(()=>widget.evaluate((el:any)=>el.view.app.screen.width===Math.round(el.clientWidth/2))).toBe(true);
    await widget.evaluate((el:any)=>{el.closeNotice();el.view.fireworks.setEnabled(true);el.view.fireworks.burst={x:.12,y:.5,color:0,age:.8};el.view.renderOnce();});
    const bounds=await widget.evaluate((el:any)=>{const b=el.view.sky.getBounds(),s=el.view.app.screen;return {inside:b.minX>=0&&b.maxX<=s.width&&b.minY>=0&&b.maxY<=s.height*.34,sign:Boolean(el.view.yearSign)};});
    expect(bounds).toEqual({inside:true,sign:true});
    await widget.screenshot({path:testInfo.outputPath(`new-year-${width}-${illustrated?'illustrated':'native'}.png`),style:'.notice{visibility:hidden!important}.name{visibility:visible!important}'});
  }
  await widget.evaluate(el=>{el.style.height='60px';});
  await expect.poll(()=>widget.evaluate((el:any)=>el.view.yearSign)).toBeNull();
  await widget.evaluate(el=>{el.style.height='420px';const parent=el.parentElement!;el.remove();parent.append(el);});
  await expect.poll(()=>widget.evaluate((el:any)=>Boolean(el.ready))).toBe(true);
  expect(await skyState(widget)).toMatchObject({sky:true,sign:true,name:'새해 복 많이 받으세요'});
});

test('more visitors today light more tree bulbs in the real widget',async({page})=>{
  const widget=await prepareTreeLights(page);await setTreeTime(page,1.2);
  const four=await treePicture(page);
  const instructions=()=>widget.evaluate((el:any)=>el.view.treeLights.context.instructions.length);
  const few=await instructions();
  await widget.evaluate(el=>el.setAttribute('count','100'));await setTreeTime(page,1.2);
  expect(await instructions()).toBeGreaterThan(few);
  // The change must be legible, not merely present: compare only the tree overlay's own pixels.
  const overlayArea=(count:number)=>widget.evaluate((el:any,count)=>{el.setAttribute('count',String(count));el.view.effects.elapsed=1.2;el.view.renderOnce();const v=el.view,p=v.app.renderer.extract.pixels({target:v.treeLights}).pixels;let lit=0;for(let i=3;i<p.length;i+=4)if(p[i]>120)lit++;return lit;},count);
  const small=await overlayArea(0);expect(await overlayArea(100)).toBeGreaterThan(small*2.5);
  await widget.evaluate(el=>el.setAttribute('count','0'));await setTreeTime(page,1.2);
  expect(await instructions()).toBe(few);expect(await treePicture(page)).toEqual(four);
});

test('removing one New Year widget never breaks the remaining widget',async({page})=>{
  const failures:string[]=[];page.on('pageerror',error=>failures.push(error.message));
  await openYearEnd(page,'2027-01-01T03:00:00Z');
  await page.evaluate(()=>{const second=document.createElement('visitor-village');second.id='second';second.setAttribute('count','1');second.style.height='300px';document.body.append(second);});
  await page.waitForFunction(()=>Boolean((document.querySelector('#second') as any)?.ready));
  const redraw=()=>page.locator('visitor-village').first().evaluate((el:any)=>{
    el.setAttribute('paused','');const view=el.view;
    try{for(const burst of [null,{x:.5,y:.5,color:0,age:.7},null,{x:.2,y:.5,color:1,age:.7}]){view.fireworks.setEnabled(true);view.fireworks.burst=burst;view.treeLights.visible=true;el.setAttribute('count',burst?'100':'0');view.renderOnce();}}
    catch(error){return String(error);}
    return '';
  });
  expect(await redraw()).toBe('');
  await page.locator('#second').evaluate(el=>el.remove());
  expect(await redraw()).toBe('');await page.clock.runFor(500);
  expect(failures).toEqual([]);
});
