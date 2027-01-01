// Staged campaign progression, chapter maps, level selection and saved resume.
let campaignSelected=1;
let campaignCheckpointT=0;
const campaignMapVersion=8;
const campaignBasicLevels=10;
const campaignPowerLessonVersion=4;
const campaignChapterRules=[
 {type:"echoLink",name:"Echo trap",detail:"Lead an Echo across the pink trap, rewind your route, then strike while it is stunned."},
 {type:"evade",name:"Precision dodge",detail:"Read each warning and dodge at the last safe moment."},
 {type:"breach",name:"Barrier breach",detail:"Break the marked barriers with aimed attacks and dash impacts."},
 {type:"hunt",name:"Marked predator",detail:"Track and defeat the gold marked target."},
 {type:"echoLink",name:"Echo replay",detail:"Lead the marked Echo across pink. Rewind your route and strike when it turns violet."},
 {type:"powerhunt",name:"Power rotation",detail:"Defeat Echoes with different attacks; a repeated attack does not count twice."},
 {type:"counterhunt",name:"Shield counter",detail:"Read the shield label above each Echo. Get within 6m, use that same power to break the shield, then attack to defeat it."},
 {type:"streak",name:"Kill chain",detail:"Defeat each Echo before the chain timer expires."},
 {type:"ambush",name:"Staggered ambush",detail:"Clear the marked Echoes one at a time as they arrive."},
 {type:"eliminate",name:"Marked eliminations",detail:"Defeat the required Echo count while the threat director sends one attacker at a time."}
];
const campaignTaskPatterns=[
 ["echoLink","evade","evade","breach","hunt","eliminate","ambush","counterhunt","powerhunt","eliminate"],
 ["evade","sequence","hunt","evade","breach","eliminate","evade","survey","echoLink","evade"],
 ["breach","eliminate","gates","breach","salvage","hunt","breach","ambush","evade","breach"],
 ["hunt","evade","breach","hunt","patrol","powerhunt","hunt","streak","counterhunt","hunt"],
 ["echoLink","breach","hunt","sync","eliminate","evade","echoLink","counterhunt","powerhunt","echoLink"],
 ["powerhunt","ambush","breach","powerhunt","surge","counterhunt","powerhunt","streak","evade","powerhunt"],
 ["counterhunt","evade","eliminate","counterhunt","branch","hunt","counterhunt","powerhunt","ambush","counterhunt"],
 ["streak","counterhunt","hunt","streak","survey","powerhunt","streak","breach","ambush","streak"],
 ["ambush","powerhunt","breach","ambush","intercept","evade","ambush","counterhunt","streak","ambush"],
 ["eliminate","evade","hunt","eliminate","supply","powerhunt","eliminate","counterhunt","sync","eliminate"]
];
const campaignMissionTitles=[
 ["The Echo Loop","Last Second","Over the Burst","Break the Pier","Marked Predator","Nova Trial","Dockside Ambush","Shield Signal","Change the Rhythm","Rift Warden"],
 ["Thin Ice","Relay Sequence","Whiteout Hunter","Icefall Dodge","Frozen Bulkhead","Cold Front","Blue Ice Dash","Survey the Drift","Echo in the Blizzard","The Last Safe Shelf"],
 ["Heatline Breach","Ashfall","Crossfire Gates","Furnace Wall","Core Recovery","Cinder Hunt","Break the Kiln","Ashfall Ambush","Magma Warning","Ember Titan"],
 ["Marked in the Canopy","Rootline Dodge","Thorn Barrier","Green Stalker","Secure the Grove","Power Cycle","Hunter Among Vines","Chain Reaction","Shield Bloom","Verdant Warden"],
 ["Violet Echo","Fracture the Wall","Rift Hunter","Twin Signal","Nullpoint","Riftstep","Your Past Returns","Counter the Rift","Violet Sequence","Echo Sovereign"],
 ["Solar Strike","Furnace Ambush","Break the Crucible","Power Circuit","Stabilize the Flare","Mirror Shield","Reactor Rhythm","Burning Chain","Solar Eclipse","Foundry Warden"],
 ["Deep Shield","Pressure Drop","Silent Depths","Breach Protocol","Choose a Path","Abyssal Hunter","Counterpressure","Power Rotation","Hull Ambush","The Deep Warden"],
 ["Crystal Chain","Shard Shield","The Prism Hunter","Keep the Chain","Survey the Vault","Prismatic Powers","Shard Rush","Break the Geode","Crystal Ambush","Vault Keeper"],
 ["Storm Front","Five Volt Finish","Break the Grid","Lightning Ambush","Catch the Signal","Safe Passage","Eye of the Storm","Match the Charge","Stormchain","Tempest Warden"],
 ["Last Stand","Horizon Dodge","Last Hunter","Hold the Line","Supply Route","Master the Arsenal","Final Defense","Shieldfall","Two Worlds, One Signal","The Last Echo"]
];
function campaignMissionTitle(level){return campaignMissionTitles[campaignChapter(level)][(level-1)%10]}
function campaignRewindSeconds(level){return Math.min(6,3+Math.floor(Math.max(0,level-1)/25))}
function campaignPowerLessons(level){
 let lessons={
  1:["rewind","arc"],2:["rewind","dash"],3:["rewind","jump","slide"],4:["rewind","pulse"],5:["rewind","slow"],
  6:["rewind","nova"],7:["rewind","gravity"],8:["rewind","ultimateSkill"],9:["rewind","arc","pulse","nova"],10:["rewind","arc"]
 };
 return (lessons[level]||["rewind"]).slice()
}
function campaignPowerAttackKinds(level=100){
 let kinds=["arc","dash"];
 if(level>=4)kinds.push("pulse");
 if(level>=6)kinds.push("nova");
 if(level>=8)kinds.push("ultimate");
 return kinds
}
function campaignSyncPowerLessons(o,level,reset=false){
 if(!o)return;
 let expected=campaignPowerLessons(level),same=!reset&&o.campaignPowerLessonVersion===campaignPowerLessonVersion&&
  Array.isArray(o.powerLessons)&&o.powerLessons.length===expected.length&&o.powerLessons.every((id,i)=>id===expected[i]);
 let used=same&&o.powerLessonUsed&&typeof o.powerLessonUsed==="object"?o.powerLessonUsed:{};
 o.campaignLevel=level;o.campaignPowerLessonVersion=campaignPowerLessonVersion;
 o.powerLessons=expected;o.powerLessonUsed=Object.fromEntries(expected.filter(id=>used[id]).map(id=>[id,true]));
 o.requiredTaskPower=o.type==="breach"&&expected.includes("pulse")?"pulse":o.type==="eliminate"&&level===6?"nova":null;
}
function campaignChapterRule(chapter){return campaignChapterRules[clamp(chapter|0,0,campaignChapterRules.length-1)]}
function campaignIsSignatureLevel(level){return [0,3,6,9].includes((level-1)%10)}
function campaignChapter(level){return Math.floor((level-1)/10)}
function campaignLevelUnlocked(level){return level<=meta.unlocked}
function campaignEndlessUnlocked(){campaignNormalize();return meta.unlocked>campaignBasicLevels}
function campaignThreatGap(level,o){
 let base=Math.max(8,12-Math.floor((level-1)/20));
 if(o?.type==="streak")return Math.max(5.5,base-3);
 if(o?.requiredTaskPower==="nova"||o?.type==="powerhunt")return Math.max(2.5,base-9);
 if(["eliminate","counterhunt"].includes(o?.type))return Math.max(6.5,base-2);
 return base
}
function campaignBuildMap(chapter,origin=player){
 if(chapter===0)return initialBlocks.filter(([x,z,w,h,d])=>
  !(Math.abs(x-origin.x)<w/2+1.8&&Math.abs(z-origin.z)<d/2+1.8)
 ).map(b=>b.slice());
 let layout=[];
 function add(x,z,w,d,h=2.6){
  x=Math.round(x*10)/10;z=Math.round(z*10)/10;
  if(Math.abs(x)+w/2>43||Math.abs(z)+d/2>43)return;
  if(Math.hypot(x-origin.x,z-origin.z)<Math.max(5,Math.hypot(w,d)*.48))return;
  // Keep the existing sunken stair route open in every chapter.
  if(x+w/2>-20&&x-w/2<-8&&z+d/2>-41&&z-d/2<-25)return;
  if(layout.some(b=>Math.abs(b[0]-x)<(b[2]+w)/2+.8&&Math.abs(b[1]-z)<(b[4]+d)/2+.8))return;
  layout.push([x,z,w,h,d])
 }
 if(chapter===1){
  // Cryo Reach: broken ice shelves form long lanes with shifting crossovers.
  for(let row=0;row<5;row++){
   let z=-30+row*15,gate=((row*2+1)%7)-3;
   for(let col=-3;col<=3;col++)if(Math.abs(col-gate)>0){
    add(col*10+(row%2?2:-2),z,8,1.8,2.8+(row+col+6)%3*.35)
   }
  }
  for(let x of [-40,40])for(let z of [-20,0,20])add(x,z,2.2,7,3.4)
 }else if(chapter===2){
  // Ember Basin: separated rock islands form three broken rings.
  for(let ring=0;ring<3;ring++){
   let count=7+ring*3,radius=12+ring*11;
   for(let i=0;i<count;i++){
    let a=2*Math.PI*i/count+ring*.31;
    let size=3.2+(i+ring)%3*1.1;
    add(Math.cos(a)*radius,Math.sin(a)*radius,size,size*.8,2.5+(i%3)*.45)
   }
  }
 }else if(chapter===3){
  // Verdant Circuit: staggered groves create several winding paths.
  for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++){
   if((row*2+col+12)%5===0||(Math.abs(row)<=1&&Math.abs(col)<=1))continue;
   let x=col*14+(row%2?3:-3),z=row*14+((col+2)%2?2:-2);
   add(x,z,3.2+(col+row+8)%3,3.4+(row*2+col+10)%3,3.2+(col-row+8)%3*.4)
  }
  for(let a=0;a<8;a++){
   let t=a*Math.PI/4;add(Math.cos(t)*8,Math.sin(t)*8,2.1,2.1,4.2)
  }
 }else if(chapter===4){
  // Violet Rift: broken square rings with alternating entrances.
  for(let ring=0;ring<3;ring++){
   let r=12+ring*12;
   for(let p=-2;p<=2;p++){
    let t=p*8;
    if(Math.abs(t-(ring%2?0:16))>5)add(t,r,7,2,3.2);
    if(Math.abs(t+(ring%2?16:0))>5)add(t,-r,7,2,3.2);
    if(Math.abs(t-(ring%2?16:0))>5)add(r,t,2,7,3.2);
    if(Math.abs(t+(ring%2?0:16))>5)add(-r,t,2,7,3.2)
   }
  }
 }else if(chapter===5){
  // Solar Foundry: factory lanes, crossbeams and tall machine cores.
  for(let z of [-32,-20,20,32])for(let x of [-30,-18,-6,6,18,30]){
   if(Math.abs(x)<8&&Math.abs(z)<22)continue;
   add(x,z,9,2.1,2.3+(Math.abs(x/6+z/10)%3)*.4)
  }
  for(let x of [-36,-24,24,36])for(let z of [-27,-9,9,27])add(x,z,2.2,8,3.4)
  for(let x of [-14,14])for(let z of [-14,14])add(x,z,4.2,4.2,5)
 }else if(chapter===6){
  // Abyss Station: broad bulkheads frame a central transit channel.
  for(let x of [-34,-22,-10,10,22,34])for(let z of [-34,-17,17,34]){
   if(Math.abs(x)<=10&&Math.abs(z)<=17)continue;
   add(x,z,3.2,10,3.8+(Math.abs(x+z)%3)*.35)
  }
  for(let z of [-28,28])for(let x of [-27,-9,9,27])add(x,z,10,2.5,4.4)
 }else if(chapter===7){
  // Crystal Vault: tall crystal clusters linked by narrow crossbars.
  for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++){
   if((row+col+10)%4===0)continue;
   let x=col*15+(row%2?3:-3),z=row*15;
   if(Math.abs(x)<10&&Math.abs(z)<10)continue;
   let h=3.6+((row*3+col+20)%4)*.55;
   add(x,z,1.8,1.8,h);add(x+4.2,z,3.5,1.1,h*.72)
  }
 }else if(chapter===8){
  // Storm Grid: checkerboard pylons leave broad diagonal crossings.
  for(let row=-3;row<=3;row++)for(let col=-3;col<=3;col++){
   if((row+col+14)%2===0||Math.abs(row-col)<=1)continue;
   let x=col*11,z=row*11;
   add(x,z,3.3,3.3,3.1+((row-col+14)%4)*.5)
  }
  for(let n=-2;n<=2;n++){
   add(n*12,38,8,1.8,2.4);add(-38,n*12,1.8,8,2.4)
  }
 }else{
  // Last Horizon: stepped causeways and open plazas between massive slabs.
  for(let arm=0;arm<4;arm++){
   let flip=arm%2?1:-1;
   for(let i=0;i<4;i++){
    let d=13+i*8,x=flip*d,z=(arm<2?1:-1)*(d*.55);
    add(x,z,8.5,2.4,3.8+(i%2)*.7);
    add(z,x,2.4,8.5,3.8+((i+1)%2)*.7)
   }
  }
  for(let x of [-30,30])for(let z of [-30,30])add(x,z,7,7,4.8)
 }
 return layout
}
function campaignLevelName(level){
 let chapter=campaignChapter(level),within=(level-1)%10+1;
 return worlds[chapter][0]+" · "+String(within).padStart(2,"0")+" · "+campaignMissionTitle(level);
}
function campaignObjectiveType(level){
 let chapter=campaignChapter(level),within=(level-1)%10;
 return campaignTaskPatterns[chapter][within]
}
function campaignObjectivePreview(level){
 let chapter=campaignChapter(level),type=campaignObjectiveType(level),within=(level-1)%10;
 let difficulty=Math.min(12,1+Math.floor((level-1)/8));
 let multi=Math.min(5,2+Math.floor(within/3));
 let goal=({sequence:3,salvage:2,scan:7,sync:2,surge:8,
  survey:multi,supply:multi,patrol:multi,intercept:1,branch:1,
  breach:2+Math.floor(within/2),eliminate:3+Math.floor(within/2),
  gates:3+Math.floor(within/2),hunt:1+Math.floor(within/4),evade:2+Math.floor(within/3),
  hold:8+Math.floor(difficulty/2),ambush:3+Math.floor(within/2),powerhunt:3+Math.floor(within/5),
  streak:3+Math.floor(within/2),counterhunt:2+Math.floor(within/2),
  echoLink:1+Math.floor(within/3)})[type]??1;
 return {type,difficulty,goal,step:0,started:false,progress:0,kinds:[],powerLessons:campaignPowerLessons(level),powerLessonUsed:{}}
}
function campaignObjectiveReady(o){
 if(!o||!Number.isFinite(Number(o.goal))||Number(o.goal)<=0||Number(o.progress||0)+1e-6<Number(o.goal))return false;
 if(runType==="staged"){
  campaignSyncPowerLessons(o,Number(o.campaignLevel)||stage);
  if(o.powerLessons.some(id=>!o.powerLessonUsed?.[id]))return false;
 }
 if(o.type==="gates"&&Number(o.step||0)<o.goal)return false;
 if(o.type==="breach"&&(!Array.isArray(o.walls)||o.walls.length===0||o.walls.length<o.goal||o.walls.some(w=>!w.broken)))return false;
 if(o.type==="hunt"&&(!o.target||!o.target.dead))return false;
 if(o.type==="ambush"&&(!o.started||enemies.some(e=>e.taskGroup===o.taskId&&!e.dead)))return false;
 if(o.type==="powerhunt"&&new Set(o.kinds||[]).size<o.goal)return false;
 if(o.type==="counterhunt"&&enemies.some(e=>!e.dead&&e.taskExpectedPower&&!e.taskPowerBroken))return false;
 if(o.type==="echoLink"&&(o.linkArmed||enemies.some(e=>e.taskEchoId===o.taskId&&!e.dead)))return false;
 if(o.bossGate&&enemies.some(e=>e.boss&&!e.dead))return false;
 return true
}
function campaignNormalize(){
 meta.stars=meta.stars&&typeof meta.stars==="object"?meta.stars:{};
 for(let level=1;level<=100;level++)meta.stars[level]=clamp(Math.floor(Number(meta.stars[level]))||0,0,3);
 // Older testing builds exposed every mission. Rebuild access only from the
 // consecutive cleared levels so test unlocks cannot bypass campaign gates.
 let unlocked=1;while(unlocked<100&&meta.stars[unlocked]>0)unlocked++;
 meta.unlocked=unlocked;
 meta.campaignResume=clamp(Math.floor(Number(meta.campaignResume))||1,1,meta.unlocked);
 meta.campaignBosses=meta.campaignBosses&&typeof meta.campaignBosses==="object"?meta.campaignBosses:{};
}
function campaignOpenSelect(){
 campaignNormalize();
 campaignSelected=clamp(meta.campaignResume,1,meta.unlocked);
 let dialog=$("campaignDialog");
 if(!dialog.open)dialog.showModal();
 campaignRenderSelect();
}
function campaignCheckpointInfo(){
 try{
  let saved=JSON.parse(localStorage.getItem("echo-campaign-checkpoint")||"null");
  let objective=saved?.state?.expState?.main;
  return saved?.type==="staged"&&saved.stage===meta.campaignResume&&objective&&
   (Number(objective.time)>=1||Number(objective.progress)>0)?saved:null
 }catch{return null}
}
function campaignBrowseWorld(chapter){
 if(chapter<0||chapter>9)return;
 let first=chapter*10+1;
 if(!campaignLevelUnlocked(first))return;
 campaignSelected=first;campaignRenderSelect()
}
function campaignRenderSelect(){
 campaignNormalize();
 let grid=$("campaignGrid"),chapter=campaignChapter(campaignSelected),checkpoint=campaignCheckpointInfo();
 grid.replaceChildren();
 $("campaignProgress").textContent="Unlocked through level "+meta.unlocked+" · clear a level to unlock the next";
 $("campaignChapterNumber").textContent="WORLD "+String(chapter+1).padStart(2,"0")+" / 10";
 $("campaignChapterName").textContent=worlds[chapter][0];
 $("campaignChapterPrev").disabled=chapter===0;
 $("campaignChapterNext").disabled=chapter===9||!campaignLevelUnlocked((chapter+1)*10+1);
 $("campaignChapterPrev").onclick=()=>campaignBrowseWorld(chapter-1);
 $("campaignChapterNext").onclick=()=>campaignBrowseWorld(chapter+1);
 for(let level=chapter*10+1;level<=chapter*10+10;level++){
  let b=document.createElement("button");b.type="button";b.className="campaignLevel";
  b.textContent=String(level).padStart(2,"0");
  let locked=!campaignLevelUnlocked(level);
  b.disabled=locked;b.classList.toggle("selected",level===campaignSelected);
  b.classList.toggle("signature",campaignIsSignatureLevel(level));
  b.classList.toggle("resume",level===meta.campaignResume);
  b.title=campaignLevelName(level);
  b.setAttribute("aria-label","Level "+level+" · "+campaignLevelName(level)+(locked?" · Locked":""));
  b.setAttribute("aria-pressed",String(level===campaignSelected));
  b.onclick=()=>{if(!locked){campaignSelected=level;campaignRenderSelect()}};
  grid.append(b)
 }
 let preview=campaignObjectivePreview(campaignSelected);
 $("campaignSelectedLabel").textContent="LEVEL "+String(campaignSelected).padStart(2,"0")+" · "+campaignLevelName(campaignSelected);
 $("campaignGoal").textContent=quickObjectiveAction(preview);
 let resume=!!checkpoint&&campaignSelected===meta.campaignResume;
 $("campaignLaunch").textContent=(resume?"Resume level ":"Start level ")+campaignSelected+" →";
 $("campaignContinue").hidden=!resume;
 $("campaignContinue").textContent="Restart"
}
function campaignStartSelected(){
 if(campaignSelected===meta.campaignResume&&campaignCheckpointInfo())campaignContinue();
 else campaignLaunchLevel(campaignSelected)
}
function campaignLaunchLevel(level){
 campaignNormalize();
 if(!campaignLevelUnlocked(level))return;
 campaignSelected=level;campaignStart=level;stage=level;runType="staged";
 if($("campaignDialog").open)$("campaignDialog").close();
 startRun();
}
function campaignContinue(){
 campaignNormalize();
 let saved=null;
 try{
  saved=JSON.parse(localStorage.getItem("echo-campaign-checkpoint"),(k,v)=>v&&Array.isArray(v.__echoSet)?new Set(v.__echoSet):v&&v.__echoNumber==="Infinity"?Infinity:v&&v.__echoNumber==="-Infinity"?-Infinity:v)
 }catch{}
 let objective=saved?.state?.expState?.main;
 if(saved&&saved.type==="staged"&&saved.state&&saved.stage===meta.campaignResume&&objective&&(Number(objective.time)>=1||Number(objective.progress)>0)){
  if((saved.mapVersion||saved.state.mapVersion)!==campaignMapVersion){
   localStorage.removeItem("echo-campaign-checkpoint");
   campaignLaunchLevel(saved.stage);return
  }
  campaignRelinkCheckpoint(saved.state);
  if($("campaignDialog").open)$("campaignDialog").close();
  runType="staged";campaignStart=saved.stage;stage=saved.stage;runCheckpoint=saved.state;
  restoreCheckpoint(true);return;
 }
 campaignLaunchLevel(meta.campaignResume)
}
function campaignRelinkCheckpoint(state){
 let blocksByPosition=new Map((state.layout||[]).map(b=>[b[0]+","+b[1],b]));
 let main=state.expState?.main;
 for(let wall of main?.walls||[]){let b=wall.block;if(b)wall.block=blocksByPosition.get(b[0]+","+b[1])||b}
 if(state.reality)state.reality.moving=(state.reality.moving||[]).map(b=>blocksByPosition.get(b[0]+","+b[1])||b)
}
function campaignMigrateCheckpointMap(state,level){
 let layout=campaignBuildMap(campaignChapter(level),state.player||player),preserved=[];
 for(let wall of state.expState?.main?.walls||[])if(!wall.broken&&wall.block)preserved.push(wall.block);
 for(let block of state.reality?.moving||[])preserved.push(block);
 preserved=[...new Set(preserved)];
 layout=layout.filter(b=>preserved.every(p=>Math.abs(b[0]-p[0])>=(b[2]+p[2])/2+.25||Math.abs(b[1]-p[1])>=(b[4]+p[4])/2+.25));
 for(let block of preserved)if(!layout.includes(block))layout.push(block);
 state.layout=layout;state.mapVersion=campaignMapVersion;campaignRelinkCheckpoint(state)
}
function campaignBeginLevel(level){
 campaignNormalize();
 configureWorld();expStartStage();expState.arena=null;
 expState.stats={rewinds:0,distractions:0,arcHits:0,startingKills:defeated};
 expState.campaignOpeningT=level===1?12:8;expState.campaignThreatWait=3;expState.campaignThreatIndex=0;
 expState.campaignThreatSerial=0;expState.campaignThreatActive=null;expState.campaignThreatWarned=false;
 // Staged threats come from the campaign director, not independent reality timers.
 reality.eventT=Infinity;reality.spawnT=Infinity;reality.memoryT=Infinity;
 let chapter=campaignChapter(level),within=(level-1)%10;
 endlessDirector=newDirector();endlessDirector.opening=[];endlessDirector.completed=chapter+Math.floor(within/3);
 let type=campaignObjectiveType(level);
 let difficulty=Math.min(12,1+Math.floor((level-1)/8));
 let o=nextEndlessObjective(type,difficulty,within);
 let chapterRule=campaignChapterRule(chapter);
 o.difficulty=difficulty;o.campaignWithin=within;o.chapterRule=chapterRule.name;
 campaignSyncPowerLessons(o,level,true);
 o.requiredTaskPower=type==="breach"&&o.powerLessons.includes("pulse")?"pulse":null;
 if(level===8||level===9)charge=100;
 o.chapterSignature=type===chapterRule.type;o.chapterTier=Math.floor(within/3);
 if(type==="gates"){
  o.goal=3+Math.floor(within/2);o.step=0;o.progress=0;o.sites=[fieldSite(player)];
  while(o.sites.length<o.goal)o.sites.push(fieldSite(o.sites[o.sites.length-1],o.sites));
  o.p=o.sites[0]
 }else if(type==="breach"){
  o.goal=o.walls.length;o.progress=0
 }else if(type==="eliminate"){
  o.goal=3+Math.floor(within/2);o.progress=0
 }else if(type==="hunt"){
  o.goal=1+Math.floor(within/4);o.progress=0
 }else if(type==="evade"){
  o.goal=2+Math.floor(within/3);o.progress=0
 }else if(type==="ambush"){
  o.goal=3+Math.floor(within/2);o.progress=0
 }else if(type==="counterhunt"){
  o.goal=2+Math.floor(within/2);o.progress=0;o.kinds=[]
 }else if(type==="streak"){
  o.goal=3+Math.floor(within/2);o.progress=0
 }else if(type==="echoLink"){
  o.goal=1+Math.floor(within/3);o.progress=0;o.step=0;prepareEchoLink(o,within,true);
  if(level===1){
   // The first encounter teaches the clone without requiring a timed trap route.
   o.cloneLesson=true;o.goal=1;o.p={x:player.x,z:player.z};
   o.q=safePoint(player.x+facing.x*5,player.z+facing.z*5)
  }
 }else if(type==="powerhunt"){
  o.goal=3+Math.floor(within/5);o.progress=0;o.kinds=[]
 }
 o.bossGate=within===9;
  expState.main=o;expState.completed=false;setTaskSupportPowers(o,level);
 stageTime=Infinity;spawnT=Infinity;reinforceT=Infinity;cycleT=Infinity;
 hazards=[];enemies=[];flowT=0;
 if(o.bossGate){
  reality.boss=realityBosses[chapter%realityBosses.length];realitySpawnBoss();
  let boss=enemies[enemies.length-1];boss.stun=8;boss.attackCD=12;boss.specialCD=18;
  if(o.type==="counterhunt"){boss.taskExpectedPower="arc";boss.taskPowerBroken=false;boss.marked=true}
  // Echo Link bosses still need a separate bait target for their objective.
  if(o.type==="echoLink")spawnEchoBaitTarget(o,true);
 }else if(o.type==="echoLink")spawnEchoBaitTarget(o,true);
 else if(!["evade","hunt","ambush"].includes(o.type))campaignSpawnEcho(true);
 if(o.type==="evade")o.hazardT=12;
 campaignDecorateLayout();campaignCheckpointT=9;
  banner(o.bossGate?"BOSS · "+campaignLevelName(level).toUpperCase()+" · "+reality.boss.toUpperCase():campaignLevelName(level).toUpperCase()+" · "+objectiveText(o).toUpperCase());sfx("stage");
 meta.campaignResume=Math.max(meta.campaignResume,level);
 saveMeta();
}
function campaignOnComplete(level,stars){
 campaignNormalize();
 meta.stars[level]=Math.max(meta.stars[level]||0,stars);
 campaignNormalize();
 if(level>=meta.campaignResume)meta.campaignResume=Math.min(meta.unlocked,level+1);
 if(level%10===0){
  let chapter=String(campaignChapter(level)+1);
  if(!meta.campaignBosses[chapter]){
   meta.campaignBosses[chapter]=true;meta.xp+=500;
   banner("CHAPTER "+chapter+" BOSS DEFEATED · +500 BONUS XP",3)
  }
 }
 try{
  let saved=JSON.parse(localStorage.getItem("echo-campaign-checkpoint")||"null");
  if(saved?.stage===level)localStorage.removeItem("echo-campaign-checkpoint")
 }catch{}
 saveMeta();campaignRenderSelect()
}
function campaignSaveCheckpoint(state){
 if(runType!=="staged"||stage!==meta.campaignResume)return;
 try{
  let encoded=JSON.stringify({type:"staged",stage,mapVersion:campaignMapVersion,state},(k,v)=>v instanceof Set?{__echoSet:[...v]}:typeof v==="number"&&!Number.isFinite(v)?{__echoNumber:String(v)}:v);
  if(encoded.length<4_500_000)localStorage.setItem("echo-campaign-checkpoint",encoded);
 }catch{}
}
function campaignCheckpointTick(dt){
 if(runType!=="staged"||mode!=="playing")return;
 campaignLessonTick(dt);
 campaignDifficultyTick(dt);
 if(stage!==meta.campaignResume)return;
 campaignCheckpointT-=dt;
 if(campaignCheckpointT<=0){captureCheckpoint();campaignSaveCheckpoint(runCheckpoint);campaignCheckpointT=9}
}
function campaignLessonTick(dt){
 let o=expState?.main;
 if(!o||o.cloneLesson||o.done||o.progress<o.goal||!(o.powerLessons||[]).some(id=>!o.powerLessonUsed?.[id]))return;
 // A completed objective must still provide a target for an unfinished power lesson.
 if(enemies.some(e=>!e.dead))return;
 o.lessonSpawnT=Math.max(0,(o.lessonSpawnT??3)-dt);
 if(o.lessonSpawnT>0)return;
 let e=campaignSpawnEcho(false);if(!e)return;
 e.lessonEcho=true;e.shield=null;e.taskExpectedPower=null;e.taskPowerBroken=false;e.marked=true;
 e.lessonPower=(o.powerLessons||[]).find(id=>!o.powerLessonUsed?.[id])||null;
 e.stun=5;e.attackCD=9;o.lessonSpawnT=3;
 banner("PRACTICE ECHO · USE THE HIGHLIGHTED POWER")
}
function campaignDifficultyTick(dt){
 let e=expState;if(!e||e.arena)return;
 e.campaignOpeningT=Math.max(0,(e.campaignOpeningT||0)-dt);
 let o=e.main;if(!o||e.campaignOpeningT>0||["evade","hunt","ambush","echoLink"].includes(o.type))return;
 if(o.bossGate&&enemies.some(v=>v.boss&&!v.dead))return;
 let event=e.campaignThreatActive;
 if(event){
  let ongoing=event.kind==="enemy"?enemies.some(v=>v.campaignThreatId===event.id&&!v.dead):
   event.kind==="hazard"?hazards.some(h=>h.campaignThreatId===event.id):false;
  if(ongoing)return;
  e.campaignThreatActive=null;e.campaignThreatWait=campaignThreatGap(stage,o);e.campaignThreatWarned=false;return
 }
 // Old checkpoints or mission-specific spawns may still have a live threat.
 if(enemies.some(v=>!v.dead)||hazards.length)return;
 if(o.progress>=o.goal)return;
 e.campaignThreatWait=Math.max(0,(e.campaignThreatWait??8)-dt);
 if(e.campaignThreatWait>0){
  if(e.campaignThreatWait<=3&&!e.campaignThreatWarned){e.campaignThreatWarned=true;banner("NEXT THREAT · MOVE OR FIND COVER");sfx("warn")}
  return
 }
 let needsCombatEcho=["eliminate","powerhunt","streak","counterhunt"].includes(o.type)&&o.progress<o.goal;
 let spawnEcho=needsCombatEcho||e.campaignThreatIndex%3!==2;
 e.campaignThreatIndex++;
 if(spawnEcho){
  let waveSize=o.type==="powerhunt"||o.requiredTaskPower==="nova"?2:1;
  for(let i=0;i<waveSize;i++)campaignSpawnEcho(false);
  banner(waveSize>1?"ECHO PAIR APPROACHING":"ONE ECHO APPROACHING");sfx("danger")
 }else{
  let p=null;
  for(let i=0;i<32;i++){
   let a=rand(0,Math.PI*2),r=rand(7,11),candidate=safePoint(player.x+Math.cos(a)*r,player.z+Math.sin(a)*r);
   if(dist(player,candidate)>=6){p=candidate;break}
  }
  p=p||safePoint(player.x+8,player.z);
  let id=++e.campaignThreatSerial;
  hazards.push({type:"burst",x:p.x,z:p.z,r:2.35+Math.min(.65,stage*.01),age:0,warn:3,life:3.7,hit:false,near:false,campaignThreatId:id});
  e.campaignThreatActive={kind:"hazard",id};banner("SINGLE HAZARD · 3 SECONDS TO MOVE");sfx("warn")
 }
 e.campaignThreatWait=campaignThreatGap(stage,o);e.campaignThreatWarned=false
}
function campaignSpawnEcho(opening=false){
 if(!expState||enemies.length>=24)return null;
 addEnemy(enemies.length);let e=enemies[enemies.length-1];
 e.role=0;
 // Campaign often has one enemy at a time, so the array index alone repeats Hunters.
 let types=stage<5?["hunter"]:stage<11?["hunter","tank"]:stage<21?["hunter","tank","blink"]:["hunter","tank","blink","ranged"];
 e.kind=types[(expState.campaignThreatSerial||0)%types.length];
 e.shield=e.kind==="tank"?"arc":null;
 e.maxHp=(e.kind==="tank"?135:100)+Math.min(75,(stage-1)*.85);e.hp=e.maxHp;
 if(expState.main?.requiredTaskPower==="nova"){
  e.kind="hunter";e.shield=null;e.maxHp=60;e.hp=e.maxHp
 }
 if(expState.main?.type==="counterhunt"){
  e.shield=["arc","pulse","nova"][expState.main.progress%3];e.taskExpectedPower=e.shield;
  e.taskPowerBroken=false;e.marked=true
 }
 let id=++expState.campaignThreatSerial;e.campaignThreatId=id;
 e.stun=Math.max(e.stun,opening?8:2.4);e.attackCD=Math.max(e.attackCD,opening?12:7);e.specialCD=Math.max(e.specialCD||0,opening?18:12);
 expState.campaignThreatActive={kind:"enemy",id};return e
}
function campaignTaskTarget(){
 let o=expState?.main;
 return o?(isFieldTask(o)?taskPoint(o):o.p):null
}
function campaignRender(){
 if(runType!=="staged"||!expState||mode!=="playing")return;
 let o=expState.main,p=campaignTaskTarget(),chapter=campaignChapter(stage);
 $("expHud").hidden=false;$("expObjective").textContent=objectiveText(o).toUpperCase();
 $("clock").textContent=Math.floor(o.time)+"s";$("clockLabel").textContent="MISSION TIME";
 $("expDetail").textContent=quickObjectiveAction(o);
 let event=expState.campaignThreatActive;
 let pace=expState.campaignOpeningT>0?"SAFE START · "+Math.ceil(expState.campaignOpeningT)+"s":
  o.type==="ambush"?"AMBUSH · ONE ECHO AT A TIME":o.type==="evade"?"NEXT DODGE MARK IN "+Math.ceil(Math.max(0,o.hazardT||0))+"s":
  o.type==="hunt"?(o.progress>0&&o.progress<o.goal?"NEXT TARGET IN "+Math.ceil(o.nextTargetT||0)+"s":o.target?"HUNT · DEFEAT THE GOLD MARKED ECHO":"TARGET ARRIVES AFTER SAFE START"):
  o.type==="echoLink"?(o.replayTriggered?"ECHO TRAPPED · ARC STRIKE NOW":o.linkArmed?"ECHO COPY IS PLAYING · WAIT FOR VIOLET":"CROSS PINK · RETURN CYAN · REWIND"):
  event?.kind==="hazard"?"DODGE THE SINGLE HAZARD":event?.kind==="enemy"?"ONE ECHO · NEXT EVENT AFTER CLEAR":
  expState.campaignThreatWait>0?"NEXT EVENT IN "+Math.ceil(expState.campaignThreatWait)+"s":"CLEAR THE CURRENT THREAT";
 let progress=hudObjectiveProgress(o);
 if(o.powerLessons?.includes("rewind")){
  let rewind=o.powerLessonUsed?.rewind?"REWIND ✓":(touchDevice?"REWIND 0/1 · MOVE "+campaignRewindSeconds(stage)+"s":"REWIND C · 0/1 · MOVE "+campaignRewindSeconds(stage)+"s");
  progress=[progress,rewind].filter(Boolean).join(" · ")
 }
 $("expProgress").textContent=progress;
 let rule=campaignChapterRule(chapter);
 let signature="CHAPTER "+String(chapter+1).padStart(2,"0")+" · "+rule.name+(o.chapterSignature?" · SIGNATURE TIER "+(o.chapterTier+1)+"/4":"");
 signature+=" · ";
 $("expStatus").textContent=signature+pace+(o.bossGate&&enemies.some(e=>e.boss&&!e.dead)?" · CHAPTER BOSS ACTIVE":"");
 let nav=$("expNav");nav.hidden=!p;
 if(p){let angle=Math.atan2(p.x-player.x,-(p.z-player.z))-camYaw;$("expNavArrow").style.transform="rotate("+angle+"rad)";$("expNavDist").textContent=Math.round(dist(player,p))+"m"}
 $("stageLabel").textContent="LEVEL";$("stage").textContent=String(stage).padStart(2,"0");
}
function campaignDecorateLayout(){
 if(runType!=="staged")return;
 let within=(stage-1)%10,chapter=campaignChapter(stage);
 // Each level gets a deterministic arrangement of additional route blockers.
 let o=expState?.main,avoid=[player,o?.p,o?.q,o?.r,...(o?.sites||[]),...(o?.walls||[])].filter(Boolean);
 for(let i=0;i<3+chapter%3;i++){
  let a=(stage*1.731+i*2.39996),r=13+((stage*7+i*11)%17);
  let x=clamp(Math.cos(a)*r,-39,39),z=clamp(Math.sin(a)*r,-39,39);
  if(Math.hypot(x,z)<10)continue;
  let w=1.8+((stage+i)%3)*.55,d=1.8+((stage*2+i)%3)*.55;
  if(avoid.every(p=>Math.hypot((p.x??p[0])-x,(p.z??p[1])-z)>4)&&!blocks.some(b=>Math.abs(b[0]-x)<b[2]/2+w/2+1&&Math.abs(b[1]-z)<b[4]/2+d/2+1))
   blocks.push([x,z,w,1.8+(within%4)*.2,d])
 }
 for(let e of enemies)if(blocked(e.x,e.z,.55)){let p=safePoint(e.x,e.z);e.x=p.x;e.z=p.z}
 navDirty=true;
}
