// A cooperative encounter in the existing Echo Protocol arena.
const convergenceSites={
 a:{x:-5,z:1},b:{x:1,z:13},exit:{x:29,z:8}
};
function convergenceStart(){
 relayPrepareArena();
 let walls=[[11.5,4.25,2.2,2.7,7.5],[11.5,11.75,2.2,2.7,7.5]];
 blocks.push(...walls);navDirty=true;
 relayMode={convergence:true,index:3,phase:"record",time:0,sampleT:0,
  frames:[],echo:null,hold:0,open:0,walls,gates:[],score:0,completed:false};
 relayMode.frames.push(relayFrame());
 document.body.classList.add("relayActive");
 convergenceHud();setCue("Echo Convergence · Record at the pink switch");captureMouse();
}
function convergenceRewind(){
 let r=relayMode;
 if(r.phase==="escape"||r.completed)return;
 if(dist(player,convergenceSites.a)>1.7){setCue("Stand on the pink switch to rewind");return}
 if(r.frames.length<3){setCue("Move for a moment before rewinding");return}
 // Keep the replay short enough that a retry never requires a long wait.
 let frames=r.frames.slice(-100).concat([relayFrame()]);
 while(frames.length>2&&dist(frames[0],frames[1])<.02)frames.shift();
 let p=frames[0];
 r.echo={frames,t:0,p};r.phase="sync";r.hold=0;
 player.x=p.x;player.z=p.z;playerFace=steerYaw=p.face;
 facing={x:Math.cos(p.face),z:Math.sin(p.face)};
 moveVelocity={x:0,z:0};jumpT=0;dashT=0;airBase=0;
 r.frames=[relayFrame()];r.sampleT=0;
 sfx("dash");setCue("Echo replaying · reach the blue switch");
}
function convergenceTick(dt){
 let r=relayMode,s=convergenceSites;r.time+=dt;
 if(r.phase==="sync"&&r.echo){
  let e=r.echo;e.t=Math.min(e.frames.length-1,e.t+dt*1.8/.08);
  let i=Math.floor(e.t),a=e.frames[i],b=e.frames[Math.min(i+1,e.frames.length-1)],f=e.t-i;
  e.p={x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,y:a.y+(b.y-a.y)*f,
   face:a.face+Math.atan2(Math.sin(b.face-a.face),Math.cos(b.face-a.face))*f};
  if(dist(e.p,s.a)<1.55){
   if(r.hold===0&&!r.holding){r.hold=7;r.holding=true;sfx("near")}
   r.hold=Math.max(0,r.hold-dt);
   if(dist(player,s.b)<1.55&&r.hold>0){
    r.phase="escape";r.syncBonus=Math.round(r.hold*80);
    sfx("stage");setCue("Switches linked · escape route opening");
   }else if(r.hold<=0){
    r.phase="record";r.echo=null;r.holding=false;
    setCue("Signal faded · return to the pink switch to retry");
   }
  }
 }
 if(r.phase==="escape"){
  r.open=Math.min(1,r.open+dt/1.6);
  let ease=r.open*r.open*(3-2*r.open);
  r.walls[0][1]=4.25-10*ease;r.walls[1][1]=11.75+10*ease;
  if(r.open>=.8&&!r.gates.length){
   r.gates=[[19,8,.8,1.5,2.5],[24,8,.8,1.5,2.5]];
   blocks.push(...r.gates);navDirty=true;
  }
  for(let j=0;j<r.gates.length;j++){
   let g=r.gates[j],z=8+Math.sin(r.time*(1.05+j*.2)+j*2.4)*3.1;
   if(Math.abs(player.x-g[0])>g[2]/2+.5||Math.abs(player.z-z)>g[4]/2+.5)g[1]=z;
  }
  if(r.open>=1&&dist(player,s.exit)<1.65){
   r.completed=true;r.phase="complete";
   r.score=1000+r.syncBonus+Math.max(0,1500-Math.floor(r.time*20));
   if(demoRun){demoStageComplete();return}
   let best=r.score;try{
    best=Number(localStorage.getItem("echo-convergence-best")||0);
    if(r.score>best){best=r.score;localStorage.setItem("echo-convergence-best",String(best))}
   }catch{}
   mode="relayComplete";releaseMouse();keys={};virtualKeys.clear();
   $("relayResultTitle").textContent="Echo Convergence complete";
   $("relayResultText").textContent="Score "+r.score+" · Time "+r.time.toFixed(1)+"s · Best "+best;
   $("relayNext").textContent="Replay encounter";
   $("relayDialog").showModal();sfx("stage");return;
  }
 }
 if(r.phase==="record"||r.phase==="sync"){
  r.sampleT+=dt;
  if(r.sampleT>=.08){r.sampleT%=.08;r.frames.push(relayFrame());if(r.frames.length>100)r.frames.shift()}
 }
}
function convergenceTarget(){
 let r=relayMode;
 return r.phase==="record"?convergenceSites.a:r.phase==="sync"?convergenceSites.b:convergenceSites.exit;
}
function convergenceHud(){
 let r=relayMode;if(!r||mode!=="playing")return;
 let hint=r.phase==="record"?(touchDevice?"Stand on the pink switch and tap Rewind to send your Echo.":"Stand on the pink switch and press C to send your Echo."):
  r.phase==="sync"?(r.holding?"Reach the blue switch · Echo signal "+r.hold.toFixed(1)+"s":"Reach the blue switch while your Echo activates the pink one."):
  r.open<1?"The switches are linked. The wall is opening.":"Pass the sliding barriers and reach the gold exit.";
 $("expHud").hidden=false;$("expObjective").textContent="ECHO CONVERGENCE · "+(r.phase==="record"?"RECORD":r.phase==="sync"?"COOPERATE":"ESCAPE");
 $("expDetail").textContent=hint;$("expInteract").hidden=true;
 $("relayRewindBtn").hidden=r.phase==="escape"||dist(player,convergenceSites.a)>1.7;
 let p=convergenceTarget(),angle=Math.atan2(p.x-player.x,-(p.z-player.z))-camYaw;
 $("expNav").hidden=false;$("expNavArrow").style.transform="rotate("+angle+"rad)";
 $("expNavDist").textContent=Math.round(dist(player,p))+"m";
 $("stageLabel").textContent="ENCOUNTER";$("stage").textContent="01";
 $("clockLabel").textContent="TIME";$("clock").textContent=Math.floor(r.time)+"s";
 $("coachHint").textContent=hint;
}
function convergenceRender(){
 let r=relayMode;if(!r||mode!=="playing")return;
 let s=convergenceSites;
 function plate(p,c){circle(p.x,p.z,1.45,c,.1,32);box(p.x,.13,p.z,.8,.1,.8,c,1)}
 plate(s.a,r.holding?cyan:pink);plate(s.b,r.phase==="escape"?cyan:steel);
 box(s.b.x,.2,s.b.z,.7,.12,.7,cyan,1);
 plate(s.exit,gold);box(s.exit.x,1.35,s.exit.z,.16,2.5,.16,gold,1);
 for(let g of r.gates){let [x,z,w,h,d]=g;box(x,h+.06,z,w,.1,d,gold,.9)}
 if(r.echo){let p=r.echo.p;bot(p.x,p.z,terrainY(p.x,p.z)+p.y+.05,violet,1,p.face,0,0,false,"hologram","echo");circle(p.x,p.z,.9,violet,.1,20);circle(p.x,p.z,.56,cyan,.12,12)}
}
