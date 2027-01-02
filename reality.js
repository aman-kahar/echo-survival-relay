// Reality Break systems. The arena remains playable throughout each event.
let reality=null;
const realityRoutes=[
 {id:"safe",name:"RECOVERY",color:[.18,.95,.65]},
 {id:"power",name:"CHARGE",color:[.32,.65,1]},
 {id:"chaos",name:"RISK BONUS",color:[1,.35,.65]}
];
const realityEvents=["blackout","gravity","collapse","rift","invasion","bridge"];
const realityBosses=["Mirror","Gravity Warden","Phantom","Timekeeper","Rift Tyrant","Null Colossus","Hunter Prime","Storm Warden","Phase Breaker","Eraser"];
function realityStart(){
 let route=reality?.route||"safe";
 reality={route,age:0,event:"calm",eventT:8,eventIndex:0,record:[],sampleT:0,
  ghost:null,friend:null,portals:[],open:false,patches:[],moving:[],deck:null,
  perfect:0,focusT:0,lastGround:true,wasAir:false,landingPulse:false,
  boss:runType==="staged"?(stage%10===0?realityBosses[(Math.floor(stage/10)-1)%realityBosses.length]:null):(stage%4===0?realityBosses[(Math.floor(stage/4)-1)%realityBosses.length]:null),
  eventOrder:[],routeT:0,beatT:0,beat:0,decoys:[],shake:0,
  memory:null,memoryT:30,lastAction:null,lastAim:null,plates:null,spawnT:12,
  openAt:18,floatY:0,floatV:0,echoTask:false};
 reality.eventOrder=route==="power"?["bridge","gravity"]:route==="chaos"?["invasion","collapse","rift"]:["bridge"];
 if(reality.boss)reality.eventT=4;
 if(stage===1){reality.eventT=3;reality.openAt=15;reality.eventOrder=["gravity","bridge"]}
 if(runType==="staged"&&stage%4===2)reality.eventOrder=["collapse","gravity","bridge"];
 if(runType==="staged"&&stage%4===3)reality.eventOrder=["rift","blackout","invasion"];
 if(route==="safe")hp=Math.min(100+mods.armor*20,hp+20);
 if(route==="power"){charge=Math.min(100,charge+45);adv.rare=8}
 if(route==="chaos"){charge=100;adv.over=8}
}
function realityClearEvent(){
 if(!reality)return;
 for(let b of reality.moving){let i=blocks.indexOf(b);if(i>=0)blocks.splice(i,1)}
 reality.moving=[];
 if(reality.deck){let i=decks.indexOf(reality.deck);if(i>=0)decks.splice(i,1);reality.deck=null}
 reality.patches=[];reality.ghost=null;reality.plates=null;navDirty=true;
}
function realityEvent(){
 let r=reality;realityClearEvent();
 // The opening is calm. Later events rotate through a shuffled set.
 if(!r.eventOrder.length)r.eventOrder=shuffleTasks(realityEvents.slice());
 let kind=r.eventOrder.pop();
 if(r.eventIndex%2===0){
  if(r.boss==="Gravity Warden")kind="gravity";
  if(r.boss==="Phantom"||r.boss==="Mirror")kind="rift";
  if(r.boss==="Timekeeper")kind="collapse"
 }
 r.event=kind;r.eventT=r.route==="chaos"?8:r.route==="safe"?12:10;r.eventIndex++;
 if(kind==="collapse"){
  for(let i=0;i<3;i++){
   let p=safePoint(player.x+rand(-11,11),player.z+rand(-11,11));
   r.patches.push({x:p.x,z:p.z,r:2.5+Math.min(2,stage*.1)});
  }
 }
 if(kind==="rift"){
  let frames=r.record.slice(-Math.min(80,r.record.length));
  if(frames.length>8){
   r.ghost={frames,index:0,t:0,hitCD:1};
   r.plates={player:safePoint(player.x+facing.x*4,player.z+facing.z*4),
    echo:frames[Math.floor(frames.length/2)],held:0,done:false}
  }
 }
 if(kind==="bridge"){
  let p=safePoint(player.x+facing.x*7,player.z+facing.z*7);
  r.deck={x:p.x,z:p.z,w:5,d:4,y:.05};decks.push(r.deck);
 }
 if(kind==="gravity"){
  let p=safePoint(player.x+facing.x*6,player.z+facing.z*6);
  r.deck={x:p.x,z:p.z,w:5,d:5,y:2.8};decks.push(r.deck)
 }
 if(kind==="collapse"||kind==="bridge"){
  // Temporary cover changes routes without trapping the player.
  for(let i=0;i<15;i++){
   let p=safePoint(player.x+rand(-12,12),player.z+rand(-12,12));
   if(dist(p,player)<4||occupied(p.x,p.z,3,1.2,1)||overlapsRect(p.x,p.z,3,1.2,1))continue;
   let b=[p.x,p.z,3,2,1.2];blocks.push(b);r.moving.push(b);navDirty=true;break
  }
 }
 if(kind==="rift"&&r.boss==="Phantom"){
  r.decoys=Array.from({length:3},()=>safePoint(player.x+rand(-8,8),player.z+rand(-8,8)))
 }else r.decoys=[];
 if(kind==="invasion"){
  for(let i=0;i<Math.min(4,1+Math.floor(stage/3));i++){
   let n=enemies.length;addEnemy(n);enemies[enemies.length-1].faction=1;
  }
 }
 if(r.boss==="Gravity Warden")r.eventT=8;
 let names={blackout:"BLACKOUT - follow the glow",gravity:"GRAVITY FLIP - jump higher",
  collapse:"FLOOR COLLAPSE - leave the marked areas",rift:"TIME RIFT - avoid your past",
  invasion:"HUNTER INVASION - rival group incoming",bridge:"BRIDGE RISE - a platform appeared"};
 banner(names[kind]);sfx("danger");
}
function realityPortals(){
 let r=reality;r.open=true;r.portals=[];
 // Pick three separated, walkable exits around the current position.
 for(let i=0;i<3;i++){
  let a=playerFace+(i-1)*2.1,p=safePoint(player.x+Math.cos(a)*10,player.z+Math.sin(a)*10);
  r.portals.push({...p,...realityRoutes[i]});
 }
 banner("RIFTS OPEN · CHOOSE A BONUS WITH G");flowNotice("RECOVERY · +20 HEALTH   CHARGE · +45 AND DAMAGE UP   RISK BONUS · FULL CHARGE, TOUGHER HUNTERS",4);sfx("stage");
}
function realityTick(dt){
 let r=reality;if(!r||practiceActive)return;
 if(r.event==="gravity"||r.floatY>0){
  let accel=r.event==="gravity"?18:-18;
  r.floatV+=accel*dt;r.floatY+=r.floatV*dt;
  if(r.floatY>=3.8){
   r.floatY=3.8;r.floatV=0;
   if(r.landingPulse){r.landingPulse=false;novaBurst();flowNotice("CEILING PULSE",1.5)}
  }
  if(r.floatY<=0){r.floatY=0;r.floatV=0}
 }
 r.age+=dt;r.eventT-=dt;r.sampleT-=dt;r.focusT=Math.max(0,r.focusT-dt);
 r.shake=Math.max(0,r.shake-dt);
 r.spawnT-=dt;
 if(!mirrorRun&&r.spawnT<=0){
  if(enemies.length<Math.min(10,2+Math.floor(stage/2)))addEnemy(enemies.length);
  r.spawnT=12
 }
 r.beatT-=dt;
 if(r.beatT<=0){
  let notes=[110,146.83,164.81,130.81],intense=r.event!=="calm"||!!r.boss;
  tone(notes[r.beat%4],.16,"triangle",intense?.012:.007,notes[r.beat%4]*.98);
  if(intense&&r.beat%2===0)tone(220,.09,"sine",.006,180);
  r.beat++;r.beatT=intense?.42:.75
 }
 if(r.deck&&r.event==="bridge")r.deck.y=Math.min(1.8,r.deck.y+dt*1.5);
 if(!mirrorRun&&runType==="endless"&&r.age>=35){
  r.age=0;stage++;pressure=stage;
  r.boss=stage%4===0?realityBosses[(Math.floor(stage/4)-1)%realityBosses.length]:null;
  for(let b of enemies)if(b.bossName){
   b.bossName=null;b.boss=false;b.shield=null;b.maxHp=90;b.hp=Math.min(90,b.hp)
  }
  if(r.boss)realitySpawnBoss();
  else if(enemies.length<10)addEnemy(enemies.length);
  charge=Math.min(100,charge+15);flowNotice("RIFT LEVEL "+stage,3);
 }
 if(r.sampleT<=0){
  r.record.push({x:player.x,z:player.z,face:playerFace,aimX:r.lastAim?.x,aimZ:r.lastAim?.z,y:jumpHeight(),action:r.lastAction,t:total});
  r.lastAction=null;r.lastAim=null;
  if(r.record.length>320)r.record.shift();r.sampleT=.1;
 }
 if(r.eventT<=0)realityEvent();
 r.memoryT-=dt;
 if(r.memoryT<=0){
  let frames=r.record.slice(-80);
  if(frames.length>8)r.memory={frames,index:0,t:0,life:8,cast:-1,hitCD:1};
  r.memoryT=30;flowNotice("YOUR PAST IS HERE",3)
 }
 if(r.memory){
  let m=r.memory;m.life-=dt;m.t+=dt;m.hitCD-=dt;
  if(m.t>=.1){m.t=0;m.index=(m.index+1)%m.frames.length}
  let p=m.frames[m.index];
  if(p.action&&m.cast!==m.index&&r.boss==="Mirror"){
   m.cast=m.index;realityEchoCast(p)
  }
  if(dist(player,p)<.9&&jumpT<=0&&m.hitCD<=0){damage(12,p);m.hitCD=2}
  if(m.life<=0)r.memory=null
 }
 if(!r.echoTask&&!mirrorRun&&!r.open&&r.age>=r.openAt)realityPortals();
 if(r.event==="collapse"){
  for(let p of r.patches)if(Math.abs(player.x-p.x)<p.r&&Math.abs(player.z-p.z)<p.r&&r.eventT<7&&jumpT<=0&&inv<=0){
   damage(18,p);if(mode!=="playing")return
  }
 }
 if(r.ghost){
  let g=r.ghost;g.t+=dt;g.hitCD=Math.max(0,g.hitCD-dt);
  if(g.t>=.1){g.t=0;g.index=(g.index+1)%g.frames.length}
  let p=g.frames[g.index];
  if(r.boss==="Mirror"&&p.action&&g.cast!==g.index){g.cast=g.index;realityEchoCast(p)}
  if(dist(player,p)<1&&jumpT<=0&&g.hitCD<=0){damage(14,p);g.hitCD=2}
  if(r.plates&&!r.plates.done){
   let q=r.plates;
   q.held=dist(player,q.player)<2?1.5:Math.max(0,q.held-dt);
   if(q.held>0&&dist(p,q.echo)<1.5){
    q.done=true;charge=Math.min(100,charge+35);adv.shieldT=Math.max(adv.shieldT,4);
    flowNotice("ECHO SWITCH LINKED - SHIELD + CHARGE",3);sfx("stage")
   }
  }
 }
 if(r.friend){
  let friend=r.friend;friend.life-=dt;friend.echoHitCD=Math.max(0,(friend.echoHitCD||0)-dt);
  let paused=Math.min(dt,Math.max(0,friend.stagger||0));friend.stagger=Math.max(0,(friend.stagger||0)-dt);friend.life+=paused;friend.t+=dt-paused;
  if(friend.t>=.1){friend.t=0;friend.index=(friend.index+1)%friend.frames.length}
  let p=friend.frames[friend.index],rewindTrial=["staged","endless"].includes(runType)?expState?.main?.rewindMission:null;
  let task=["staged","endless"].includes(runType)&&expState?.main?.type==="echoLink"?expState.main:null;
  let baitTarget=task?echoBaitTarget(task):null;
  if(friend.stagger<=0){
  if(rewindTrial?.active&&rewindTrial.awaitingEcho&&rewindTrial.type==="echoStrike"&&rewindTrial.target&&!rewindTrial.target.dead&&!rewindTrial.echoHit&&echoArcFrameHitsTarget(p,rewindTrial.target)){
   rewindTrial.echoHit=true;rewindTrial.echoDamageWindow=true;
   damageEcho(rewindTrial.target,Math.max(60,rewindTrial.target.hp||0),"arc");
   rewindTrial.echoDamageWindow=false;
   flowNotice("YOUR ECHO REPLAYED ARC STRIKE",1.6);banner("ECHO STRIKE · YOUR PAST ATTACKS");sfx("clone")
  }
  if(rewindTrial?.active&&rewindTrial.awaitingEcho&&rewindTrial.type==="echoVolley"&&!rewindTrial.echoHit&&p.action==="KeyF"){
   let targets=(rewindTrial.targets||[]).filter(target=>!target.dead),inRange=echoArcFrameHitsTargets(p,targets);
   if(inRange){rewindTrial.echoHit=true;rewindTrial.echoDamageWindow=true;for(let target of targets)damageEcho(target,Math.max(62,target.hp||0),"arc");rewindTrial.echoDamageWindow=false;rewindTrial.targetDefeated=rewindTrial.targets.every(target=>target.dead);flowNotice(rewindTrial.targetDefeated?"YOUR ECHO'S ARC CLEARED THE GROUP":"YOUR ECHO HIT THE HUNTER GROUP",1.8);banner(rewindTrial.targetDefeated?"ECHO ATTACK · GROUP DEFEATED":"ECHO ATTACK · REPLAYED ARC");sfx("clone")}
  }
  if(rewindTrial?.active&&rewindTrial.awaitingEcho&&rewindTrial.type==="echoBreak")campaignEchoMissionWallHit(rewindTrial,p);
  if(rewindTrial?.active&&rewindTrial.type==="strike"&&rewindTrial.awaitingEcho&&rewindTrial.target&&!rewindTrial.target.dead&&!rewindTrial.echoHit&&dist(rewindTrial.target,p)<3.2){
   rewindTrial.echoHit=true;rewindTrial.target.stun=Math.max(rewindTrial.target.stun||0,3.5);rewindTrial.target.faceTarget=Math.atan2(p.z-rewindTrial.target.z,p.x-rewindTrial.target.x);
   flowNotice("YOUR ECHO TAGGED THE TARGET · ARC STRIKE",2.2);banner("ECHO TAG · FINISH WITH ARC STRIKE");sfx("shield")
  }
   if(rewindTrial?.active&&rewindTrial.awaitingEcho){
    let gate=rewindTrial.gates[rewindTrial.echoProgress];
    if(gate&&Math.hypot(p.x-gate.x,p.z-gate.z)<1.9){
     rewindTrial.echoProgress++;flowNotice("YOUR ECHO COPIED GATE "+rewindTrial.echoProgress+" / "+rewindTrial.gates.length,1.1);sfx("near");
     if(rewindTrial.type==="echoHold"){rewindTrial.echoPlateHeld=true;rewindTrial.echoPlateUntil=total+(rewindTrial.plateSeconds||4.5);flowNotice("ECHO HOLDING VIOLET · REACH CYAN",1.8);banner("YOUR ECHO IS HOLDING THE SWITCH")}
    }
   }
   if(task?.cloneLesson&&task.linkArmed&&baitTarget){
    // The marked Hunter follows the replay so its distraction is visible.
    let d=dist(baitTarget,p)||.001;
    if(d>2.4&&!coverBetween(baitTarget,p)){
     move(baitTarget,(p.x-baitTarget.x)/d*Math.min(d-2.4,8*dt),(p.z-baitTarget.z)/d*Math.min(d-2.4,8*dt),.42);
     baitTarget.faceTarget=Math.atan2(p.z-baitTarget.z,p.x-baitTarget.x)
    }
    if(dist(baitTarget,p)<=2.6){
     task.replayTriggered=true;task.linkArmed=false;baitTarget.echoWaiting=false;baitTarget.echoBaitHit=true;
     baitTarget.stun=12;baitTarget.wind=0;baitTarget.lunge=0;
     if(expState.stats)expState.stats.distractions++;
     floaters.push({x:baitTarget.x,z:baitTarget.z,y:2.2,text:"DISTRACTED",life:1.5,color:"#c49aff"});
     flowNotice("HUNTER DISTRACTED · ARC STRIKE",2);sfx("clone")
    }
   }
   friend.hitT=(friend.hitT||0)-dt;
   if(friend.hitT<=0){
    let e=enemies.find(v=>!v.dead&&v!==baitTarget&&!(rewindTrial?.active&&(rewindTrial.type==="echoStrike"&&v===rewindTrial.target||rewindTrial.type==="echoVolley"&&rewindTrial.targets?.includes(v)))&&dist(v,p)<3&&!coverBetween(p,v));
    if(e){damageEcho(e,20,"pulse");friend.hitT=.8}
   }
   if(task?.linkArmed&&!task.cloneLesson&&baitTarget&&Math.hypot(p.x-task.q.x,p.z-task.q.z)<1.9&&dist(baitTarget,p)<2.4){
    task.replayTriggered=true;task.linkArmed=false;task.linkHold=0;
    baitTarget.echoWaiting=false;baitTarget.echoBaitHit=true;baitTarget.stun=5.2;
    baitTarget.wind=0;baitTarget.lunge=0;
    if(expState.stats)expState.stats.distractions++;
    attackFx.push({kind:"ring",x:task.q.x,z:task.q.z,r:4,life:.55,max:.55,c:violet});
    banner("TRAP SPRUNG · ARC STRIKE THE VIOLET HUNTER");sfx("shield");
    r.friend=null
   }
  }
  if(r.friend&&r.friend.life<=0){
    if(task?.linkArmed){task.linkArmed=false;task.linkHold=0;banner(task.cloneLesson?"HUNTER LOST SIGHT OF YOUR ECHO · REWIND AGAIN":"ECHO MISSED THE TRAP · RECORD THE ROUTE AGAIN")}
   if(rewindTrial?.active&&rewindTrial.awaitingEcho){
    rewindTrial.awaitingEcho=false;
    if(rewindTrial.echoProgress>=rewindTrial.gates.length){
     rewindTrial.awaitingEcho=false;
     if(rewindTrial.type==="strike"){
      if(rewindTrial.targetDefeated)campaignCompleteRewindMission(expState.main,rewindTrial);
      else{banner("ECHO TAG COMPLETE · ARC STRIKE THE GOLD HUNTER");flowNotice("YOUR PAST OPENED THE SHOT · FINISH THE HUNTER",2)}
     }else if(["echoStrike","echoBreak","echoVolley"].includes(rewindTrial.type)){
      if(rewindTrial.targetDefeated)campaignCompleteRewindMission(expState.main,rewindTrial);
      else{rewindTrial.playerProgress=0;rewindTrial.echoProgress=0;rewindTrial.echoHit=false;rewindTrial.startedAt=total;banner("ECHO DID NOT FINISH THE JOB · RECORD AGAIN");flowNotice(rewindTrial.type==="echoStrike"?"PASS THE MARKER, RECORD ARC ON THE HUNTER, THEN REWIND":rewindTrial.type==="echoBreak"?"PASS THE MARKER, RECORD ARC ON THE BARRIER, THEN REWIND":"RECORD ARC NEAR THE HUNTER GROUP, THEN REWIND",2)}
     }else if(rewindTrial.type==="echoHold"){
      rewindTrial.playerProgress=0;rewindTrial.echoProgress=0;rewindTrial.echoPlateHeld=false;rewindTrial.echoPlateUntil=0;rewindTrial.startedAt=total;banner("SWITCH TIMED OUT · SEND YOUR ECHO AGAIN");flowNotice("CROSS VIOLET, REWIND, THEN REACH THE CYAN SWITCH",2)
     }else campaignCompleteRewindMission(expState.main,rewindTrial)
    }else{
     rewindTrial.playerProgress=0;rewindTrial.echoProgress=0;rewindTrial.startedAt=total;
     rewindTrial.powerUsedAt=0;rewindTrial.echoHit=false;
     if(["echoStrike","echoBreak","echoVolley","echoHold"].includes(rewindTrial.type)){
      rewindTrial.echoPlateHeld=false;rewindTrial.echoPlateUntil=0;banner("YOUR ECHO MISSED THE MARKER · RECORD AGAIN");flowNotice(rewindTrial.type==="echoStrike"?"PASS THE MARKER, RECORD ARC ON THE HUNTER, THEN REWIND":rewindTrial.type==="echoBreak"?"PASS THE MARKER, RECORD ARC ON THE BARRIER, THEN REWIND":rewindTrial.type==="echoVolley"?"RECORD ARC NEAR THE HUNTER GROUP, THEN REWIND":"CROSS VIOLET, REWIND, THEN REACH CYAN",2)
   }else{banner("YOUR ECHO MISSED THE GATES · RECORD AGAIN");flowNotice("CROSS EVERY CYAN GATE, RETURN TO START, THEN REWIND",2)}
    }
   }
   r.friend=null
  }
 }
 let airborne=jumpT>0||adv.wallY>.15;
 if(airborne)r.wasAir=true;
 if(!airborne&&r.wasAir){
  if(r.landingPulse){r.landingPulse=false;novaBurst();flowNotice("LANDING PULSE",1.5)}
  r.wasAir=false
 }
 // During invasion, rival factions target each other as well as the player.
 if(r.event==="invasion"){
  for(let e of enemies){
   if(!e.faction||e.dead)continue;
   e.duelT=(e.duelT||0)-dt;
   if(e.duelT>0)continue;e.duelT=1.8;
   let target=enemies.find(v=>!v.faction&&!v.dead&&dist(v,e)<3&&!coverBetween(e,v));
   if(target)damageEcho(target,18,"rival")
  }
 }
}
function realityInteract(){
 let r=reality;if(!r||!r.open)return false;
 let p=r.portals.find(v=>dist(player,v)<2.1);
 if(!p)return false;
 realityClearEvent();
 if(runType==="staged"){
  meta.unlocked=Math.max(meta.unlocked,Math.min(100,stage+1));
  meta.stars[stage]=Math.max(meta.stars[stage]||0,1+(!expState.hurt?1:0)+(p.id==="chaos"?1:0));
  saveMeta()
 }
 score+=300;charge=Math.min(100,charge+10);
 r.route=p.id;stage++;pressure=stage;campaignStart=stage;
 if(runType==="staged"&&stage>100){stage=100;endRun(true);return true}
 let entry=safePoint(0,8);player.x=entry.x;player.z=entry.z;
 moveVelocity={x:0,z:0};inv=2;
 beginStage();captureCheckpoint();flowNotice(p.name+" ROUTE",2.5);
 return true
}
function realityBossAttack(b){
 let r=reality;if(!r||!b.bossName)return false;
 let staged=runType==="staged",warn=staged?3:1.4;
 if(b.bossName==="Mirror"){
  let recent=r.record.slice(-40).reverse(),p=recent.find(f=>f.action)||recent[0];
  if(p){
   if(p.action==="KeyE"||p.action==="KeyR"||p.action==="KeyX"){
    if(hazards.length<12)hazards.push({type:"ring",x:p.x,z:p.z,age:0,warn,life:staged?6:5,speed:4,hit:false,near:false})
   }else realityEchoCast(p);
   burst(p.x,p.z,violet,12)
  }
 }else if(b.bossName==="Gravity Warden"){
  hazards.push({type:"ring",x:b.x,z:b.z,age:0,warn,life:staged?7:6,speed:4,hit:false,near:false})
 }else if(b.bossName==="Phantom"){
  r.decoys=Array.from({length:3},()=>safePoint(player.x+rand(-7,7),player.z+rand(-7,7)));
  if(hazards.length<12)hazards.push({type:"burst",x:player.x,z:player.z,r:2,age:0,warn:staged?3:1.7,life:staged?3.8:2.2,hit:false,near:false})
 }else{
  let p=r.record[Math.max(0,r.record.length-40)]||player;
  if(hazards.length<12)hazards.push({type:"ring",x:p.x,z:p.z,age:0,warn:staged?3:1.5,life:staged?6:5,speed:4.5,hit:false,near:false});
  realityClearEvent();r.eventT=2
 }
 sfx("warn");return true
}
function realityEchoCast(p){
 let staged=runType==="staged",warn=staged?3:1.4;
 if(hazards.length<12)hazards.push({type:"burst",x:p.x+Math.cos(p.face)*2,z:p.z+Math.sin(p.face)*2,
  r:1.6,age:0,warn,life:staged?3.8:1.9,hit:false,near:false})
}
function realityAction(code){
 if(!reality||practiceActive)return;
 if(code==="Space"&&reality.event==="gravity"&&cool.jump<=0){
  reality.floatV=-8;cool.jump=.65;setCue("Gravity kick");sfx("jump")
 }
 if(["KeyF","KeyE","KeyR","KeyX"].includes(code))reality.lastAction=code;
 if(code==="KeyX"&&charge>=100&&portals.length>=2){
  let i=portals.findIndex(p=>dist(p,player)<3.5);
  if(i>=0){
   let p=portals[(i+1)%portals.length];
   if(!blocked(p.x,p.z,.5)){player.x=p.x;player.z=p.z;moveVelocity={x:0,z:0};inv=1;flowNotice("PORTAL NOVA",2)}
  }
 }
}
function realityRender(){
 let r=reality;if(!r||practiceActive)return;
 for(let p of r.portals){
  circle(p.x,p.z,1.65,p.color,.12,32);
  for(let i=0;i<8;i++){
   let a=i*Math.PI/4+total*.4;
   box(p.x+Math.cos(a)*1.4,1.2+Math.sin(a*2)*.25,p.z+Math.sin(a)*1.4,.2,.55,.2,p.color,.8)
  }
 }
 for(let p of r.patches){
  let active=r.eventT<7,c=active?pink:gold;
  circle(p.x,p.z,p.r,c,.12,32);
  for(let j=-2;j<=2;j++)box(p.x+j*p.r/3,.035,p.z,.12,.04,p.r*1.3,c,.55);
 }
 if(r.ghost){
  let p=r.ghost.frames[r.ghost.index];
  bot(p.x,p.z,terrainY(p.x,p.z)+p.y+.03,pink,.95,p.face,0,0,false,"hologram","echo");
  circle(p.x,p.z,.85,pink,.14,18)
 }
 if(r.memory){
  let p=r.memory.frames[r.memory.index];
  bot(p.x,p.z,terrainY(p.x,p.z)+p.y+.03,pink,.95,p.face,0,0,false,"hologram","echo");
  circle(p.x,p.z,1.05,pink,.15,24)
 }
 if(r.event==="gravity"){
  for(let i=0;i<8;i++){
   let a=i*Math.PI/4;
   box(player.x+Math.cos(a)*4,5.4,player.z+Math.sin(a)*4,.2,.12,.7,violet,.8)
  }
 }
 for(let p of r.decoys){
  bot(p.x,p.z,terrainY(p.x,p.z)+.03,violet,1,playerFace,0,0,false,"hologram","echo");
  circle(p.x,p.z,1,violet,.12,18)
 }
 if(r.plates&&!r.plates.done){
  circle(r.plates.player.x,r.plates.player.z,1.5,cyan,.13,24);
  circle(r.plates.echo.x,r.plates.echo.z,1.2,pink,.13,24)
 }
 if(r.friend){
  let p=r.friend.frames[r.friend.index];
  circle(p.x,p.z,.95,violet,.11,20);
  if(r.friend.echoWardHits>0)circle(p.x,p.z,1.35,cyan,.16,28);
  else if(r.friend.stagger>0)circle(p.x,p.z,1.3,pink,.16,24);
  if(fxBudget>.5)for(let i=1;i<=6;i++){
   let q=r.friend.frames[Math.max(0,r.friend.index-i*3)];
   box(q.x,terrainY(q.x,q.z)+q.y+.09,q.z,.17,.08,.17,i%2?cyan:violet,.9-i*.1)
  }
  bot(p.x,p.z,terrainY(p.x,p.z)+p.y+.03,violet,.9,p.face,0,0,false,"hologram","echo")
 }
}
function realityOverlay(cam,aspect,c,w,h){
 let r=reality;if(!r||practiceActive||mode!=="playing")return;
 c.font="bold 11px Consolas,monospace";c.textAlign="center";
 for(let v of r.portals){
  let p=projectPoint(cam,aspect,v.x,terrainY(v.x,v.z)+2,v.z);
  if(!p||p.x<0||p.x>w||p.y<0||p.y>h)continue;
  let label=v.id==="safe"?"RECOVERY · +20 HEALTH":v.id==="power"?"CHARGE · +45 · DAMAGE UP":"RISK BONUS · FULL CHARGE · TOUGHER HUNTERS";
  let width=Math.min(248,Math.max(112,c.measureText(label).width+14));
  c.fillStyle="#091322";c.fillRect(p.x-width/2,p.y-12,width,16);
  c.fillStyle=v.id==="safe"?"#64f0ac":v.id==="power"?"#82bdff":"#ff79ad";
  c.fillText(label,p.x,p.y)
 }
}
