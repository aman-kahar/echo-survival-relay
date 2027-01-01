// Relay Trials use the same arena, movement, camera and renderer as Echo Protocol.
let relayMode = null;
const relayTrials = [
 {name:"Launch Relay", pad:{x:-5,z:1}, launch:{x:4,z:8}, land:{x:19,z:8}, exit:{x:27,z:8}},
 {name:"Moving Rescue", pad:{x:-4,z:13}, launch:{x:4,z:8}, land:{x:19,z:8}, exit:{x:28,z:8}},
 {name:"Orb Circuit", pad:{x:-6,z:1}, launch:{x:4,z:8}, land:{x:19,z:8}, exit:{x:28,z:8}}
];
let relayCourses=null,relayRunNumber=0;
function relayTrial(index){return (relayCourses||relayTrials)[index]}
function relayNewCourses(){
 try{relayRunNumber=Number(localStorage.getItem("echo-relay-runs")||0)||0}catch{}
 let run=relayRunNumber++;
 try{localStorage.setItem("echo-relay-runs",String(relayRunNumber))}catch{}
 // Keep the first visit easy to learn. Later runs vary the route reproducibly.
 if(run===0){relayCourses=relayTrials.map(t=>({...t}));return}
 let seed=run>>>0;
 function random(){
  seed=(seed+0x6D2B79F5)>>>0;
  let n=seed;n=Math.imul(n^(n>>>15),n|1);
  n^=n+Math.imul(n^(n>>>7),n|61);
  return ((n^(n>>>14))>>>0)/4294967296;
 }
 relayCourses=relayTrials.map((base,i)=>{
  let lane=5.5+random()*5,pad={x:-8+random()*5,z:1.2+random()*13.6};
  let launch={x:4,z:lane},land={x:19,z:lane},exit={x:26+random()*4,z:lane+(random()-.5)*3};
  let sync=i===2&&run%2===1?{x:-.5,z:lane+(lane<8?3:-3)}:null;
  return {...base,pad,launch,land,exit,sync,
   gate:i>0?{phase:random()*Math.PI*2,speed:.85+random()*.45}:null,
   rescuePhase:random()*Math.PI*2,rescueSpeed:1.3+random()*.65,rescueStyle:Math.floor(random()*3)};
 });
}
function relayClear(){
 relayMode=null;
 $("relayRewindBtn").hidden=true;
 document.body.classList.remove("relayActive");
}
function relayPrepareArena(){
 startRun();
 mirrorRun=null; realityClearEvent(); reality=null; expState=null;
 enemies=[]; hazards=[]; milestones=[]; relocations=[];
 spawnT=reinforceT=cycleT=stageTime=Infinity;
 // Clear only the trial corridor in the existing arena.
 for(let i=blocks.length-1;i>=0;i--){
  let [x,z,w,h,d]=blocks[i];
  if(x+w/2>-15&&x-w/2<33&&z+d/2>-5&&z-d/2<18)blocks.splice(i,1);
 }
 navDirty=true;
 player={x:-11,z:8};playerFace=steerYaw=0;
 lookYaw=camYaw=moveBasis=Math.PI/2;camMotion={v:0,dir:1};
 playerTurn={v:0,dir:1};facing={x:1,z:0};inputSig="";moveVelocity={x:0,z:0};
}
function relayStart(index=0){
 if(!demoRun&&(index===0||!relayCourses))relayNewCourses();
 relayPrepareArena();
 blocks.push([11.5,8,2.2,2.7,15]);navDirty=true;
 relayMode={index, time:0, sampleT:0, frames:[], echo:null, powered:false,
  orb:-1, syncReady:false, flight:-1, height:0, rescued:false, completed:false};
 let course=relayTrial(index);
 if(course.gate){
  relayMode.gate=[24.8,course.land.z,.65,1.45,2.2];
  blocks.push(relayMode.gate);
 }
 document.body.classList.add("relayActive");
 relayMode.frames.push(relayFrame());
 relayHud();setCue(touchDevice?"Relay Trials · stand on the pink pad, then tap Rewind":"Relay Trials · stand on the pink pad, then press C");
 captureMouse();
}
function relayFrame(){return {x:player.x,z:player.z,face:playerFace,y:jumpHeight()+(relayMode?.height||0)}}
function relayRewind(){
 let r=relayMode;if(!r||r.completed)return;
 if(r.convergence){convergenceRewind();return}
 if(dist(player,relayTrial(r.index).pad)>1.7){setCue(touchDevice?"Stand on the pink pad to rewind":"Stand on the pink pad to rewind (C)");return}
 if(r.frames.length<3){setCue("Move for a moment before rewinding");return}
 let frames=r.frames.concat([relayFrame()]);
 r.echo={frames,t:0,p:frames[0]};
 r.powered=false;r.orb=-1;r.syncReady=false;r.flight=-1;r.height=0;r.rescued=false;r.landed=false;
 let p=frames[0];player.x=p.x;player.z=p.z;playerFace=steerYaw=p.face;
 facing={x:Math.cos(p.face),z:Math.sin(p.face)};
 moveVelocity={x:0,z:0};jumpT=0;dashT=0;airBase=0;
 r.frames=[relayFrame()];r.sampleT=0;
 sfx("dash");setCue("Echo replaying · reach the launch pad");
}
function relayRescuePoint(r){
 let t=relayTrial(r.index),a=r.time*(t.rescueSpeed||1.6)+(t.rescuePhase||0),z=t.land.z;
 if(t.rescueStyle===1)return {x:22.5+Math.cos(a)*1.5,z:z+Math.sin(a)*3.8};
 if(t.rescueStyle===2)return {x:22.5+Math.sin(a*1.4)*1.2,z:z+Math.sin(a)*3.5};
 return {x:22.5+Math.sin(a*.5)*1.2,z:z+Math.sin(a)*4};
}
function relayTick(dt){
 if(relayMode?.convergence){convergenceTick(dt);return}
 let r=relayMode,t=relayTrial(r.index);r.time+=dt;
 if(r.gate){
  let z=t.land.z+Math.sin(r.time*t.gate.speed+t.gate.phase)*2.7;
  // Let the sliding barrier wait if its next position would overlap the player.
  if(Math.abs(player.x-r.gate[0])>r.gate[2]/2+.48||
     Math.abs(player.z-z)>r.gate[4]/2+.48)r.gate[1]=z;
 }
 if(r.echo){
  let e=r.echo;e.t+=dt*1.8/.08;
  let i=Math.min(Math.floor(e.t),e.frames.length-1),a=e.frames[i],b=e.frames[Math.min(i+1,e.frames.length-1)],f=e.t-Math.floor(e.t);
  e.p={x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:a.y+(b.y-a.y)*f,face:a.face+Math.atan2(Math.sin(b.face-a.face),Math.cos(b.face-a.face))*f};
  if(dist(e.p,t.pad)<1.55&&!r.powered&&r.orb<0){
   if(r.index===2){r.orb=0;setCue("Orb travelling to launcher")}
   else{r.powered=true;sfx("near");setCue("Launcher powered")}
  }
 }
 if(r.orb>=0&&!r.powered){
  // On some circuits the orb pauses at a second plate until the player links it.
  if(t.sync&&!r.syncReady&&r.orb>=.55){
   r.orb=.55;
   if(dist(player,t.sync)<1.55){r.syncReady=true;sfx("near");setCue("Signal linked")}
  }else r.orb+=dt/1.4;
  if(r.orb>=1){r.orb=1;r.powered=true;sfx("near");setCue("Orb connected · launcher ready")}
 }
 if(r.powered&&r.flight<0&&dist(player,t.launch)<1.45){
  r.flight=0;r.from={x:player.x,z:player.z};dashT=0;jumpT=0;moveVelocity={x:0,z:0};sfx("dash");
 }
 if(r.flight>=0){
  r.flight+=dt/1.15;let f=Math.min(1,r.flight);
  player.x=r.from.x+(t.land.x-r.from.x)*f;player.z=r.from.z+(t.land.z-r.from.z)*f;
  playerFace=steerYaw=0;facing={x:1,z:0};r.height=Math.sin(Math.PI*f)*3.8;
  if(f===1){r.flight=-1;r.height=0;r.powered=false;r.orb=-1;r.landed=true;setCue(r.index===1?"Catch the moving light":"Reach the gold exit")}
 }
 if(r.index===1&&r.landed&&!r.rescued&&dist(player,relayRescuePoint(r))<1.55){
  r.rescued=true;sfx("near");setCue("Light rescued · reach the exit");
 }
 if(r.landed&&(r.index!==1||r.rescued)&&dist(player,t.exit)<1.65){
  if(demoRun){demoStageComplete();return}
  r.completed=true;mode="relayComplete";releaseMouse();keys={};virtualKeys.clear();
  $("relayResultTitle").textContent=t.name+" complete";
  $("relayResultText").textContent=r.index===2?"All three trials complete.":"Continue to the next trial.";
  $("relayNext").textContent=r.index===2?"Play again":"Next trial →";
  $("relayDialog").showModal();sfx("stage");return;
 }
 r.sampleT+=dt;
 if(r.sampleT>=.08){r.sampleT%=.08;r.frames.push(relayFrame());if(r.frames.length>751)r.frames.shift()}
}
function relayTarget(){
 if(relayMode?.convergence)return convergenceTarget();
 let r=relayMode,t=relayTrial(r.index);
 if(!r.powered&&!r.landed){
  if(t.sync&&r.orb>=0&&!r.syncReady)return t.sync;
  return r.echo?t.launch:t.pad;
 }
 if(!r.landed)return t.launch;
 if(r.index===1&&!r.rescued)return relayRescuePoint(r);
 return t.exit;
}
function relayHud(){
 if(relayMode?.convergence){convergenceHud();return}
 let r=relayMode;if(!r||mode!=="playing")return;
 let t=relayTrial(r.index),hint=!r.echo?(touchDevice?"Stand on the pink pad, then tap Rewind.":"Stand on the pink pad, then press C."):!r.powered&&!r.landed?(t.sync&&!r.syncReady?(r.orb>=0?"Reach the gold signal plate.":"Follow your Echo to the signal plate."):r.orb>=0?"Wait at the launcher.":"Step on the cyan launcher."):r.index===1&&!r.rescued?"Follow the gold light.":"Follow the gold arrow to exit.";
 $("expHud").hidden=false;$("expObjective").textContent="TRIAL "+(r.index+1)+" / 3 · "+t.name;
 $("relayRewindBtn").hidden=dist(player,t.pad)>1.7;$("relayRewindBtn").textContent=touchDevice?"TAP · REWIND":"C · Rewind";
 $("expDetail").textContent=hint;$("expInteract").hidden=true;$("expNav").hidden=false;
 let target=relayTarget(),angle=Math.atan2(target.x-player.x,-(target.z-player.z))-camYaw;
 $("expProgress").textContent="NEXT TARGET · "+Math.round(dist(player,target))+"m";
 $("expNavArrow").style.transform="rotate("+angle+"rad)";
 $("expNavDist").textContent=Math.round(dist(player,target))+"m";
 $("stage").textContent=(r.index+1)+" / 3";$("stageLabel").textContent="TRIAL";
 $("clockLabel").textContent="TRIAL TIME";$("clock").textContent=Math.floor(r.time)+"s";
 $("coachHint").textContent=hint;
}
function relayRender(){
 if(relayMode?.convergence){convergenceRender();return}
 let r=relayMode;if(!r||mode!=="playing")return;
 let t=relayTrial(r.index);
 function marker(p,c,y=.1){
  circle(p.x,p.z,1.35,c,y,28);
  box(p.x,y+.035,p.z,.65,.07,.65,c,1);
 }
 marker(t.pad,pink);marker(t.launch,r.powered?cyan:steel);
 if(t.sync)marker(t.sync,r.syncReady?cyan:gold);
 if(r.gate){
  let [x,z,w,h,d]=r.gate;
  box(x,h+.06,z,w+.06,.1,d+.06,gold,.9);
 }
 marker(t.exit,gold);
 box(t.exit.x,1.35,t.exit.z,.16,2.5,.16,gold,1);
 if(r.powered||r.flight>=0){
  for(let i=1;i<16;i++){
   let f=i/16,x=t.launch.x+(t.land.x-t.launch.x)*f;
   box(x,.2+Math.sin(Math.PI*f)*3.8,t.launch.z,.13,.13,.13,cyan,1);
  }
 }
 if(r.echo){
  let e=r.echo,p=e.p,frameIndex=Math.floor(e.t);
  for(let i=1;i<=5;i++){
   let q=e.frames[Math.max(0,frameIndex-i*4)];if(!q)continue;
   box(q.x,terrainY(q.x,q.z)+q.y+.1,q.z,.16,.08,.16,i%2?cyan:violet,.78-i*.1)
  }
  bot(p.x,p.z,terrainY(p.x,p.z)+p.y+.05,violet,1,p.face,0,0,false,"hologram","echo");
  circle(p.x,p.z,.9,violet,terrainY(p.x,p.z)+.1,20);
  circle(p.x,p.z,.56,cyan,terrainY(p.x,p.z)+.12,12)
 }
 if(r.orb>=0){
  let f=Math.min(1,r.orb),a=t.pad,b=t.launch,q=f;
  if(t.sync){
   if(f<.55){b=t.sync;q=f/.55}else{a=t.sync;q=(f-.55)/.45}
  }
  let x=a.x+(b.x-a.x)*q,z=a.z+(b.z-a.z)*q;
  box(x,1.2+Math.sin(Math.PI*f)*1.5,z,.42,.42,.42,gold,1);
 }
 if(r.index===1&&r.landed&&!r.rescued){
  let p=relayRescuePoint(r);marker(p,gold);box(p.x,1.2,p.z,.5,.8,.5,gold,1);
 }
}
