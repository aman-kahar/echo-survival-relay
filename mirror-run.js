// A single guided run lasting approximately five minutes.
let mirrorRun=null;
function mirrorStart(){
 let best=0;try{best=Number(localStorage.getItem("mirror-run-best")||0)}catch{}
 mirrorRun={time:0,phase:0,phaseT:0,visited:false,echoSeen:false,
  boss:null,won:false,escape:null,split:[],best,
  scoreStart:0,lastMark:0,trail:[],noticeT:0,held:0,link:0,bonus:false,
  initialized:false,slideCD:0,bossPhase:0,route:"safe"};
 mirrorSites()
}
const mirrorPhases=[
 ["Movement","Follow the cyan rings through the arena."],
 ["Echo trail","Stand on the cyan switch as your Echo crosses the pink switch."],
 ["Choose a route","Approach a colored rift and press G."],
 ["Mirror","Use your powers to defeat Mirror. Then enter the gold exit."]
];
function mirrorMenuRecord(){
 let best=0;try{best=Number(localStorage.getItem("mirror-run-best")||0)}catch{}
 $("record").textContent=best?"BEST TIME · "+best.toFixed(1)+"s":"BEST TIME · No finish yet"
}
function mirrorSites(){
 let m=mirrorRun;
 if(m.phase===0){
  m.rings=[[0,-3],[15,-12],[-3,-22],[-22,-10],[-13,16],[8,21],
   [28,14],[32,-10],[18,-30],[-2,-36],[-30,-24],[-34,5]]
   .map(([x,z])=>safePoint(x,z));
  m.ring=0
 }else if(m.phase===1){
  m.switch=safePoint(9,-1);
  let frames=reality.record.slice(-100);
  if(frames.length<2)frames=[{x:player.x,z:player.z,face:playerFace,y:0},{x:player.x,z:player.z,face:playerFace,y:0}];
  m.echoFrames=frames;m.echoIndex=0;m.echoT=0;
  m.echoSwitch=frames[Math.floor(frames.length/2)];
  reality.memory=null;reality.event="calm";reality.eventT=Infinity;
  reality.floatY=0;reality.floatV=0;
 }else if(m.phase===2){
  reality.event="calm";reality.eventT=Infinity;
  m.routes=realityRoutes.map((r,i)=>({...r,...safePoint(player.x+(i-1)*7,player.z-8)}));
 }else if(m.phase===3){
  m.boss=null;m.escape=null;
  let turn=m.route==="power"?1:m.route==="chaos"?2:0;
  blocks.splice(0,blocks.length,...initialBlocks.map(([x,z,w,h,d])=>{
   for(let j=0;j<turn;j++){let t=x;x=-z;z=t;let v=w;w=d;d=v}
   return [x,z,w,h,d]
  }).filter(([x,z,w,h,d])=>Math.abs(x-player.x)>w/2+1.5||Math.abs(z-player.z)>d/2+1.5));
  expState.arena.walls=[];navDirty=true;realityClearEvent();
  reality.event="calm";reality.eventT=Infinity
 }
}
function mirrorNext(){
 if(demoTraining()&&mirrorRun.phase===0){demoTrainingFinish();return}
 let m=mirrorRun;m.split.push(m.time);m.phase++;m.phaseT=0;
 realityClearEvent();hazards=[];enemies=[];inv=2;
 if(m.phase>3){mirrorFinish();return}
 mirrorSites();
 flowNotice(mirrorPhases[m.phase][0],3);sfx("stage")
}
function mirrorTick(dt){
 let m=mirrorRun;if(!m||practiceActive||mode!=="playing"||m.won)return;
 m.time+=dt;m.phaseT+=dt;
 m.slideCD=Math.max(0,m.slideCD-dt);
 if(!m.initialized){
  m.initialized=true;enemies=[];hazards=[];
  mirrorSites();
  reality.eventOrder=["bridge","gravity"];reality.eventT=8;
  flowNotice("MIRROR RUN - FOLLOW THE CYAN RINGS",3)
 }
 if(!m.rings)mirrorSites();
 if(m.phase===0){
  let need=m.ring%4,ready=need===0||need===1&&jumpT>0||
   need===2&&dashT>0||need===3&&slideT>0;
  if(dist(player,m.rings[m.ring])<2&&ready){
   m.ring++;sfx("near");score+=150;
   if(m.ring>=m.rings.length)mirrorNext()
  }
 }else if(m.phase===1){
  m.echoT+=dt;
  if(m.echoT>=.1){m.echoT=0;m.echoIndex=(m.echoIndex+1)%m.echoFrames.length}
  let p=m.echoFrames[m.echoIndex];
  m.held=dist(player,m.switch)<2?2:Math.max(0,m.held-dt);
  if(m.held>0&&dist(p,m.echoSwitch)<2.5){
   charge=100;adv.shieldT=5;m.bonus=true;mirrorNext()
  }
 }else if(m.phase===2){
  // Route selection is deliberate and remains open until the player chooses.
 }else if(m.phase===3){
  if(!m.boss){
   enemies=[];hazards=[];reality.boss="Mirror";
   realitySpawnBoss();m.boss=enemies[enemies.length-1];
   let strength=m.route==="chaos"?420:m.route==="power"?300:320;
   m.boss.maxHp=strength;m.boss.hp=strength;m.boss.specialCD=3;
   reality.eventT=5;reality.boss="Mirror";
   flowNotice("MIRROR IS HERE",3)
  }
  if(!m.boss.dead&&m.boss.hp<m.boss.maxHp*.5&&m.bossPhase===0){
   m.bossPhase=1;m.boss.specialCD=1.5;
   m.boss.shield="arc";
   flowNotice("MIRROR ADAPTS - FASTER REPLAYS",3);sfx("danger")
  }
  if(m.boss.dead&&!m.escape){
   m.escape=safePoint(player.x+5,player.z-5);
   charge=100;flowNotice("MIRROR DEFEATED - EXIT OPEN",3);sfx("stage")
  }
  if(m.escape&&dist(player,m.escape)<2.2)mirrorNext()
 }
}
function mirrorSlide(){
 let m=mirrorRun;if(!m||practiceActive||m.slideCD>0||slideT>0||mode!=="playing")return;
 playerSlide();m.slideCD=slideCooldown
}
function mirrorBossMove(e,dt){
 let m=mirrorRun;if(!m||m.phase!==3||e!==m.boss||e.stun>0||!reality?.record.length)return false;
 let p=reality.record[Math.max(0,reality.record.length-24)],d=dist(e,p);
 if(d>1.5&&!coverBetween(e,p)){
  let speed=m.bossPhase?3.4:2.3;
  move(e,(p.x-e.x)/d*dt*speed,(p.z-e.z)/d*dt*speed,.42);
  e.faceTarget=p.face
 }
 return false
}
function mirrorFinish(){
 let m=mirrorRun;m.won=true;
 if(!m.best||m.time<m.best){m.best=m.time;try{localStorage.setItem("mirror-run-best",String(m.time))}catch{}}
 mode="mirrorEnd";releaseMouse();keys={};arcHeld=false;arcFiring=false;
 panel("mirrorEnd","Mirror<br><em>escaped</em>","Time "+m.time.toFixed(1)+"s · Best "+m.best.toFixed(1)+"s.","Main menu");
 $("primary").onclick=()=>returnToMenu();
 let retry=document.createElement("button");retry.className="choice";retry.textContent="Run again";retry.onclick=()=>{startRun();captureMouse()};
 $("upgrade").hidden=false;$("upgrade").append(retry);
 $("modes").hidden=true;$("controlSelect").hidden=false;
 $("record").textContent="SCORE · "+Math.floor(score)+" / ENTER TO RESTART";
 sfx("stage")
}
function mirrorInteract(){
 if(mirrorRun?.phase===1&&mirrorRun.phaseT>=15&&dist(player,mirrorRun.switch)<2.5){
  charge=100;adv.shieldT=5;mirrorNext();return true
 }
 if(mirrorRun?.phase===2){
  let p=mirrorRun.routes.find(v=>dist(player,v)<2.5);
  if(!p)return false;
  mirrorRun.route=p.id;
  if(p.id==="safe")hp=Math.min(100+mods.armor*20,hp+30);
  if(p.id==="power"){charge=100;adv.rare=12}
  if(p.id==="chaos"){charge=100;adv.over=12;score+=1000}
  mirrorNext();return true
 }
 if(!mirrorRun||mirrorRun.phase!==3||!mirrorRun.escape)return false;
 if(dist(player,mirrorRun.escape)<3){mirrorNext();return true}return false
}
function mirrorRender(){
 let m=mirrorRun;if(!m||practiceActive||mode!=="playing")return;
 function ring(p,c){if(p){circle(p.x,p.z,1.7,c,.15,32);box(p.x,.08,p.z,.35,.12,.35,c,.9)}}
 // Repeating illuminated architecture gives the arena a recognizable skyline.
 for(let radius of [6,18,32]){
  for(let i=0;i<48;i++){
   let a=i*Math.PI*2/48,c=i%4===0?cyan:steel;
   box(Math.cos(a)*radius,.025,Math.sin(a)*radius,.12,.035,.65,c,i%4===0?.55:.08,0,-a)
  }
 }
 for(let side of [-1,1])for(let k=-36;k<=36;k+=12){
  let x=side*44,z=k;
  box(x,2.8,z,.8,5.6,.8,steel,.15);
  box(x,5.65,z,1.15,.18,1.15,cyan,.8);
  box(x,2.8,z+.42,.18,4.8,.04,cyan,.9);
  x=k;z=side*44;
  box(x,2.8,z,.8,5.6,.8,steel,.15);
  box(x,5.65,z,1.15,.18,1.15,violet,.8);
  box(x+.42,2.8,z,.04,4.8,.18,violet,.9)
 }
 if(m.phase===0&&m.rings){
  let p=m.rings[m.ring];ring(p,cyan);
  if(p){
   for(let side of [-1,1]){
    box(p.x+side*1.9,1.2,p.z,.18,2.4,.18,cyan,.8);
    box(p.x+side*1.9,.2,p.z,.45,.3,.45,steel,.3)
   }
   box(p.x,2.45,p.z,3.95,.12,.14,cyan,.8)
  }
 }
 if(m.phase===1){
  ring(m.switch,cyan);ring(m.echoSwitch,pink);
  let p=m.echoFrames[m.echoIndex];bot(p.x,p.z,terrainY(p.x,p.z)+(p.y||0)+.03,pink,.95,p.face,0,0,false,"hologram","echo")
 }
 if(m.phase===2)for(let p of m.routes){ring(p,p.color);box(p.x,1,p.z,.3,1.7,.3,p.color,1)}
 if(m.phase===3)ring(m.escape,gold)
 if(slideT>0){
  for(let i=1;i<=5;i++)box(player.x-facing.x*i*.35,.12,player.z-facing.z*i*.35,
   .18,.05,.18,cyan,.8)
 }
}
function mirrorOverlay(cam,aspect,c,w,h){
 let m=mirrorRun;if(!m||mode!=="playing")return;
 c.textAlign="center";c.font="bold 12px Consolas,monospace";
 if(m.phase===0&&m.rings){
  let p=m.rings[m.ring];if(!p)return;
  let s=projectPoint(cam,aspect,p.x,2.8,p.z);
  if(s&&s.x>0&&s.x<w&&s.y>0&&s.y<h){
   c.fillStyle="#0a1729";c.fillRect(s.x-30,s.y-14,60,18);
   c.fillStyle="#8ef4ff";c.fillText(["RUN","JUMP","DASH","SLIDE"][m.ring%4],s.x,s.y)
  }
  return
 }
 if(m.phase!==2)return;
 for(let r of m.routes){
  let p=projectPoint(cam,aspect,r.x,2.1,r.z);if(!p||p.x<0||p.x>w||p.y<0||p.y>h)continue;
  c.fillStyle="#0a1729";c.fillRect(p.x-36,p.y-13,72,17);
  c.fillStyle=r.id==="safe"?"#64f0ac":r.id==="power"?"#82bdff":"#ff79ad";
  c.fillText(r.name,p.x,p.y)
 }
}
function mirrorHud(){
 let m=mirrorRun,active=!!m&&!practiceActive&&mode==="playing";
 $("expHud").classList.toggle("mirrorActive",active);
 if(!active)return false;
 $("expHud").hidden=false;$("expNav").hidden=true;
 $("expObjective").textContent="MIRROR RUN · "+(m.phase+1)+"/4 · "+mirrorPhases[m.phase][0];
 $("expProgress").textContent=m.phase===0?"GATE "+Math.min(m.rings.length,(m.ring||0)+1)+" / "+m.rings.length:"SECTION "+(m.phase+1)+" / 4";
 for(let i=0;i<4;i++){
  let el=$("mirrorStep"+i);if(el)el.className=i<=m.phase?"lit":""
 }
 $("expDetail").textContent=m.phase===0?"Follow the cyan rings. Gate "+Math.min(m.rings.length,(m.ring||0)+1)+" of "+m.rings.length:
  m.phase===1?(m.phaseT>=15?(touchDevice?"Tap Sync when close.":"Press G at cyan switch to sync"):"Stay on the cyan switch; wait for your Echo"):
  m.phase===2?(touchDevice?"Choose a rift and tap it.":"Choose a rift and press G."):
  m.escape?"Follow the gold arrow to exit.":"Defeat Mirror with Arc, Pulse, or Nova.";
 let interact=null,interactText="";
 if(m.phase===1&&m.phaseT>=15&&dist(player,m.switch)<2.5){interact=m.switch;interactText=touchDevice?"TAP · SYNC":"G · SYNC"}
 if(m.phase===2){interact=m.routes?.slice().sort((a,b)=>dist(a,player)-dist(b,player))[0]||null;if(interact&&dist(player,interact)<2.5)interactText=(touchDevice?"TAP · ":"G · ")+interact.name.toUpperCase();else interact=null}
 $("expInteract").hidden=!interact;$("expInteract").textContent=interactText;
 let p=m.phase===0?m.rings?.[m.ring]:m.phase===1?m.switch:m.phase===2?m.routes?.slice().sort((a,b)=>dist(a,player)-dist(b,player))[0]:m.escape||m.boss;
 if(p){$("expNav").hidden=false;$("expNavArrow").style.transform="rotate("+(Math.atan2(p.x-player.x,-(p.z-player.z))-camYaw)+"rad)";$("expNavDist").textContent=Math.round(dist(p,player))+"m"}
 if(m.phase===1&&m.phaseT>=15&&dist(player,m.switch)<2.5){
  $("expInteract").hidden=false;$("expInteract").textContent=touchDevice?"TAP · SYNC ECHO":"G · Sync Echo"
 }
 if(m.phase===2){
  let near=m.routes.find(v=>dist(player,v)<2.5);
  if(near){$("expInteract").hidden=false;$("expInteract").textContent=touchDevice?"TAP · "+near.name:"G · "+near.name}
 }
 return true
}
