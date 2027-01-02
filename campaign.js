// Staged campaign progression, chapter maps, level selection and saved resume.
let campaignSelected=1;
let campaignCheckpointT=0;
const campaignMapVersion=16;
const campaignBasicLevels=10;
const campaignPowerLessonVersion=10;
const campaignChapterRules=[
 {type:"echoLink",name:"Echo Foundations",detail:"Record a short route, rewind, and let your Echo distract a Hunter so you can strike."},
 {type:"evade",name:"Movement and Timing",detail:"Learn Dash, Jump, and Slide against clearly marked warning blasts."},
 {type:"breach",name:"Barriers and Routes",detail:"Use your movement and attacks to reach and break marked barriers."},
 {type:"hunt",name:"Hunter Tracking",detail:"Follow the marker, read Hunter behavior, and attack when it is safe."},
 {type:"echoLink",name:"Echo Switches",detail:"Use a recorded Echo to hold one switch while you reach another."},
 {type:"powerhunt",name:"Group Combat",detail:"Use different familiar attacks to handle groups of Hunters."},
 {type:"counterhunt",name:"Shield Counters",detail:"Read each shield symbol, use its matching power, then strike the Hunter."},
 {type:"streak",name:"Timed Pressure",detail:"Keep moving and defeat each marked Hunter before the timer expires."},
 {type:"ambush",name:"Ambush Routes",detail:"Follow changing markers, handle enemy groups, and choose safe routes through hazards."},
 {type:"eliminate",name:"Echo Mastery",detail:"Combine the Echo, movement, attacks, and learned enemy counters in the chapter finale."}
];
const campaignTaskPatterns=[
 ["echoLink","evade","evade","breach","hunt","eliminate","ambush","counterhunt","hunt","eliminate"],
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
// Each ten-level world teaches a different use for the Echo. The first level
// combines Rewind, distraction, and Arc Strike; later worlds open with a route
// lesson. Every decade then remixes barriers, switches, Hunters, and groups.
// Route lessons from levels 11 onward also teach that decade's movement power.
const campaignEchoMissionPatterns=[
 ["strike","route","echoStrike","echoBreak","echoHold","echoVolley","echoStrike","echoBreak","echoHold","echoVolley"],
 ["route","echoStrike","echoBreak","echoVolley","echoHold","strike","echoStrike","echoBreak","echoVolley","echoHold"],
 ["route","echoBreak","echoStrike","echoHold","echoVolley","echoBreak","echoVolley","echoStrike","echoHold","echoVolley"],
 ["route","echoStrike","echoVolley","echoBreak","echoHold","echoStrike","echoBreak","echoVolley","echoHold","echoVolley"],
 ["route","echoHold","echoStrike","echoBreak","echoVolley","echoHold","echoBreak","echoStrike","echoVolley","echoHold"],
 ["route","echoVolley","echoStrike","echoBreak","echoHold","echoVolley","echoBreak","echoStrike","echoHold","echoVolley"],
 ["route","echoStrike","echoHold","echoVolley","echoBreak","echoStrike","echoVolley","echoHold","echoBreak","echoVolley"],
 ["route","echoHold","echoBreak","echoVolley","echoStrike","echoHold","echoVolley","echoBreak","echoStrike","echoHold"],
 ["route","echoVolley","echoBreak","echoStrike","echoHold","echoVolley","echoStrike","echoBreak","echoHold","echoVolley"],
 ["route","echoStrike","echoBreak","echoHold","echoVolley","echoStrike","echoBreak","echoHold","echoStrike","echoVolley"]
];
const campaignOpeningGoals=[1,2,2,2,1,3,2,3,2,4];
function campaignRewindSeconds(level){return Math.min(6,3+Math.floor(Math.max(0,level-1)/25))}
function campaignRewindGateCount(level){return Math.min(5,1+Math.floor(Math.max(0,level-1)/10))}
function campaignRewindPower(level){return level<=10?null:["dash","jump","slide","arc"][Math.floor((level-11)/10)%4]}
function campaignRewindPowerName(id){return ({dash:"Dash",jump:"Jump",slide:"Slide",arc:"Arc Strike",pulse:"Stun Pulse",slow:"Time Field",nova:"Nova Burst",gravity:"Gravity Pull",ultimateSkill:"Timeline Break"})[id]||""}
function campaignEchoMissionType(level){
 let n=clamp(Math.floor(Number(level)||1),1,100)-1;
 return campaignEchoMissionPatterns[Math.floor(n/10)][n%10]
}
function campaignPowerLessons(level){
 let lessons={
  1:["rewind","arc"],2:["rewind","dash"],3:["rewind","jump"],4:["rewind","slide"],5:["rewind","slow"],
  6:["rewind","nova"],7:["rewind"],8:["rewind","pulse"],9:["rewind","ultimateSkill"],10:["rewind"]
 };
 return (lessons[level]||["rewind"]).slice()
}
function campaignRequiredTaskPower(level,type,lessons=campaignPowerLessons(level)){
 if(level===6&&type==="eliminate")return "nova";
 if(level===7&&type==="ambush")return "gravity";
 if(type==="breach"&&lessons.includes("pulse"))return "pulse";
 return null
}
function campaignObjectiveGoal(level,type,within,difficulty){
 if(level>=1&&level<=campaignOpeningGoals.length)return campaignOpeningGoals[level-1];
 return ({sequence:3,salvage:2,scan:7,sync:2,surge:8,
  survey:Math.min(5,2+Math.floor(within/3)),supply:Math.min(5,2+Math.floor(within/3)),patrol:Math.min(5,2+Math.floor(within/3)),intercept:1,branch:1,
  breach:2+Math.floor(within/2),eliminate:3+Math.floor(within/2),
  gates:3+Math.floor(within/2),hunt:1+Math.floor(within/4),evade:2+Math.floor(within/3),
  hold:8+Math.floor(difficulty/2),ambush:3+Math.floor(within/2),powerhunt:3+Math.floor(within/5),
  streak:3+Math.floor(within/2),counterhunt:2+Math.floor(within/2),
  echoLink:1+Math.floor(within/3)})[type]??1
}
function campaignPendingManeuverLesson(o){
 if(!o)return null;
 campaignSyncPowerLessons(o,Number(o.campaignLevel)||stage);
 return (o.powerLessons||[]).find(id=>["dash","jump","slide"].includes(id)&&!o.powerLessonUsed?.[id])||null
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
 o.requiredTaskPower=campaignRequiredTaskPower(level,o.type,expected);
}
function campaignChapterRule(chapter){return campaignChapterRules[clamp(chapter|0,0,campaignChapterRules.length-1)]}
function campaignIsSignatureLevel(level){return [0,3,6,9].includes((level-1)%10)}
function campaignChapter(level){return Math.floor((level-1)/10)}
function campaignLevelUnlocked(level){return level<=meta.unlocked}
function campaignEndlessUnlocked(){campaignNormalize();return meta.unlocked>campaignBasicLevels}
function campaignThreatGap(level,o){
 let base=Math.max(1.8,3.4-Math.floor((level-1)/20)*.2);
 if(o?.type==="streak")return Math.max(1.8,base-.25);
 if(o?.requiredTaskPower==="nova"||o?.type==="powerhunt")return Math.max(1.2,base-.8);
 if(["eliminate","counterhunt"].includes(o?.type))return Math.max(1.4,base-.55);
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
 let echoNames={route:"Echo Route",strike:"Hunter Feint",echoStrike:"Echo Takedown",echoBreak:"Echo Breach",echoHold:"Echo Switch",echoVolley:"Echo Assault"};
 let taskNames={echoLink:"Echo Bait",evade:"Blast Dodge",breach:"Barrier Break",hunt:"Marked Hunt",eliminate:"Hunter Sweep",ambush:"Hunter Ambush",counterhunt:"Shield Break",powerhunt:"Power Trial",streak:"Rapid Hunt",sequence:"Switch Order",survey:"Ring Scan",gates:"Gate Run",salvage:"Core Run",patrol:"Relay Patrol",sync:"Switch Sync",surge:"Charge Hold",intercept:"Beacon Chase",branch:"Route Choice",hold:"Ring Hold",supply:"Supply Run",scan:"Signal Scan"};
 let echo=echoNames[campaignEchoMissionType(level)]||"Echo Route",task=taskNames[campaignObjectiveType(level)]||"Arena Trial";
 return echo+" · "+task;
}
function campaignObjectiveType(level){
 let chapter=campaignChapter(level),within=(level-1)%10;
 return campaignTaskPatterns[chapter][within]
}
function campaignObjectivePreview(level){
 let chapter=campaignChapter(level),type=campaignObjectiveType(level),within=(level-1)%10;
 let difficulty=Math.min(12,1+Math.floor((level-1)/8));
 let powerLessons=campaignPowerLessons(level),goal=campaignObjectiveGoal(level,type,within,difficulty);
 return {type,difficulty,goal,step:0,started:false,progress:0,kinds:[],powerLessons,powerLessonUsed:{},requiredTaskPower:campaignRequiredTaskPower(level,type,powerLessons)}
}
function campaignEchoMissionAction(level){
 let type=campaignEchoMissionType(level),rewind=touchDevice?"tap Rewind":"press C to Rewind",arc=touchDevice?"tap Arc Strike":"use Arc Strike (F)";
 if(type==="route"){
  let power=campaignRewindPower(level),powerText=power?" Use "+campaignRewindPowerName(power)+(touchDevice?"":" ("+({dash:"Shift",jump:"Space",slide:"Z",arc:"F"}[power]||"")+")")+" once along the way.":"";
  return "Cross each marker, return to the blue ring, then "+rewind+"."+powerText
 }
 if(type==="strike")return "Cross the marker, return to the blue ring, then "+rewind+". "+arc+" the Hunter while your Echo distracts it.";
 if(type==="echoStrike")return "Cross cyan, get close to the gold Hunter, "+arc+", then "+rewind+". Your Echo repeats the hit.";
 if(type==="echoBreak")return "Cross cyan, get close to the violet barrier, "+arc+", then "+rewind+". Your Echo repeats the hit.";
 if(type==="echoHold")return "Run through violet, "+rewind+", then reach cyan while your Echo holds violet.";
 return "Cross cyan, "+arc+" near the marked group, then "+rewind+". Your Echo repeats the attack."
}
function campaignLevelBrief(level){
 let task=campaignObjectivePreview(level),echo=campaignEchoMissionAction(level),main=level===1?"":quickObjectiveAction(task);
 return main?"ECHO TASK · "+echo+"\nMAIN TASK · "+main:"ECHO TASK · "+echo
}
function campaignObjectiveReady(o){
 if(!o||!Number.isFinite(Number(o.goal))||Number(o.goal)<=0||Number(o.progress||0)+1e-6<Number(o.goal))return false;
 if(o.rewindMission?.active&&!o.rewindMission.done)return false;
 if(runType==="staged"){
  campaignSyncPowerLessons(o,Number(o.campaignLevel)||stage);
  if(o.powerLessons.includes("rewind")&&!o.rewindMission?.done)return false;
  if(o.powerLessons.some(id=>id!=="rewind"&&!o.powerLessonUsed?.[id]))return false;
  if(o.lessonTrial||enemies.some(e=>!e.dead&&e.lessonEcho&&e.lessonTaskId===o.taskId))return false;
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
 $("campaignGoal").textContent=campaignLevelBrief(campaignSelected);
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
 let rewind=main?.rewindMission;
 if(rewind?.type==="echoVolley"&&rewind.active){
  rewind.targets=(state.enemies||[]).filter(e=>e.rewindMissionTarget&&e.rewindMissionId===rewind.level);
  rewind.target=rewind.targets[0]||null;
  if(!rewind.targets.length&&!rewind.targetDefeated){rewind.type="route";rewind.kind="Route";rewind.awaitingEcho=false;rewind.playerProgress=0;rewind.echoProgress=0;rewind.startedAt=state.total||0}
 }
 if(["strike","echoStrike"].includes(rewind?.type)&&rewind.active){
  let target=(state.enemies||[]).find(e=>e.rewindMissionTarget&&e.rewindMissionId===rewind.level);
  if(target){rewind.target=target;target.rewindMissionStationary=true;target.stun=Math.max(target.stun||0,30);target.attackCD=Math.max(target.attackCD||0,30);target.specialCD=Math.max(target.specialCD||0,30)}
  else if(!rewind.targetDefeated){rewind.type="route";rewind.kind="Route";rewind.target=null;rewind.awaitingEcho=false;rewind.echoHit=false;rewind.playerProgress=0;rewind.echoProgress=0;rewind.startedAt=state.total||0;rewind.powerUsedAt=0}
 }
 for(let enemy of state.enemies||[])if(enemy.lessonEcho&&!enemy.dead){enemy.rewindMissionStationary=true;enemy.stun=Math.max(enemy.stun||0,30);enemy.attackCD=Math.max(enemy.attackCD||0,30);enemy.specialCD=Math.max(enemy.specialCD||0,30)}
 if(rewind?.type==="echoBreak"&&rewind.active&&rewind.wall?.block){
  let b=rewind.wall.block,linked=blocksByPosition.get(b[0]+","+b[1]);
  if(linked)rewind.wall.block=linked;
  else if(!rewind.wall.broken){rewind.type="route";rewind.kind="Route";rewind.wall=null;rewind.awaitingEcho=false;rewind.playerProgress=0;rewind.echoProgress=0;rewind.startedAt=state.total||0}
 }
 if(state.reality)state.reality.moving=(state.reality.moving||[]).map(b=>blocksByPosition.get(b[0]+","+b[1])||b)
}
function campaignMigrateCheckpointMap(state,level){
 let layout=campaignBuildMap(campaignChapter(level),state.player||player),preserved=[];
 for(let wall of state.expState?.main?.walls||[])if(!wall.broken&&wall.block)preserved.push(wall.block);
 let echoWall=state.expState?.main?.rewindMission?.wall;if(echoWall&&!echoWall.broken&&echoWall.block)preserved.push(echoWall.block);
 for(let block of state.reality?.moving||[])preserved.push(block);
 preserved=[...new Set(preserved)];
 layout=layout.filter(b=>preserved.every(p=>Math.abs(b[0]-p[0])>=(b[2]+p[2])/2+.25||Math.abs(b[1]-p[1])>=(b[4]+p[4])/2+.25));
 for(let block of preserved)if(!layout.includes(block))layout.push(block);
 state.layout=layout;state.mapVersion=campaignMapVersion;campaignRelinkCheckpoint(state)
}
function campaignBeginLevel(level){
 document.body.classList.remove("campaignFailResult","campaignWinResult");
 campaignNormalize();
 configureWorld();expStartStage();expState.arena=null;
 expState.stats={rewinds:0,distractions:0,arcHits:0,startingKills:defeated};
 expState.campaignOpeningT=level===1?12:8;expState.campaignThreatWait=3;expState.campaignThreatIndex=0;expState.campaignHazardWait=15;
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
 // Keep the objective card, spawned task, and campaign selector on one shared
 // goal number. The opening lessons use short counts so the player can learn
 // each new action before the next world raises the pressure.
 let designedGoal=campaignObjectiveGoal(level,type,within,difficulty);
 if(level===8||level===9)charge=100;
 o.chapterSignature=type===chapterRule.type;o.chapterTier=Math.floor(within/3);
 if(type==="gates"){
  o.goal=designedGoal;o.step=0;o.progress=0;o.sites=[fieldSite(player)];
  while(o.sites.length<o.goal)o.sites.push(fieldSite(o.sites[o.sites.length-1],o.sites));
  o.p=o.sites[0]
 }else if(type==="breach"){
  let extra=(o.walls||[]).splice(designedGoal);
  for(let wall of extra){let index=blocks.indexOf(wall.block);if(index>=0)blocks.splice(index,1)}
  o.goal=o.walls.length;o.progress=0
 }else if(type==="eliminate"){
  o.goal=designedGoal;o.progress=0
 }else if(type==="hunt"){
  o.goal=designedGoal;o.progress=0
 }else if(type==="evade"){
  o.goal=designedGoal;o.progress=0
 }else if(type==="ambush"){
  o.goal=designedGoal;o.progress=0;o.ambushWave=0;o.ambushWait=.8;o.ambushSpawnFailures=0;o.group=[]
 }else if(type==="counterhunt"){
  o.goal=designedGoal;o.progress=0;o.kinds=[];o.shieldIssued=0
 }else if(type==="streak"){
  o.goal=designedGoal;o.progress=0
 }else if(type==="echoLink"){
  o.goal=designedGoal;o.progress=0;o.step=0;
  if(level===1){
   // Level 1 still teaches Rewind + Echo + Arc together, with a simple target.
   // Its dedicated Echo mission is the full win condition; avoid a second
   // overlapping bait route that would ask the player to repeat the lesson.
   o.cloneLesson=false;o.goal=1;o.p={x:player.x,z:player.z};
   o.q=safePoint(player.x+facing.x*5,player.z+facing.z*5)
  }else prepareEchoLink(o,within,true)
 }else if(type==="powerhunt"){
  o.goal=designedGoal;o.progress=0;o.kinds=[]
 }else{
  o.goal=designedGoal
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
 }else if(o.type==="echoLink"){
  if(level!==1)spawnEchoBaitTarget(o,true)
 }
 else if(!["evade","hunt","ambush"].includes(o.type))campaignSpawnEcho(true,o.p);
 campaignStartRewindMission(o,level);
 if(o.type==="evade")o.hazardT=12;
 campaignDecorateLayout();campaignCheckpointT=9;
 if(level===10){let ward=safePoint(player.x+facing.x*6,player.z+facing.z*6);adv.drops.push({x:ward.x,z:ward.z,type:"echoWard",life:75,campaignWard:true});flowNotice("OPTIONAL PICKUP · ECHO WARD PROTECTS YOUR NEXT REWIND",3.4)}
  banner(o.bossGate?"BOSS · "+objectiveText(o).toUpperCase()+" · "+reality.boss.toUpperCase():objectiveText(o).toUpperCase());sfx("stage");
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
 if(mode!=="playing")return;
 if(runType==="endless"){
  campaignCheckpointT-=dt;
  if(campaignCheckpointT<=0){captureCheckpoint();saveEndlessCheckpoint(runCheckpoint);campaignCheckpointT=9}
  if(endlessBreakUntil>Date.now())return;
  campaignRewindMissionTick(dt);return
 }
 if(runType!=="staged")return;
 let main=expState?.main;
 if(main&&!main.rewindMission)campaignStartRewindMission(main,stage);
 campaignLessonTick(dt);
 campaignDifficultyTick(dt);
 campaignRewindMissionTick(dt);
 campaignAmbientHazardTick(dt);
 if(stage!==meta.campaignResume)return;
 campaignCheckpointT-=dt;
 if(campaignCheckpointT<=0){captureCheckpoint();campaignSaveCheckpoint(runCheckpoint);campaignCheckpointT=9}
}
function campaignLessonTick(dt){
 let o=expState?.main;
 if(!o||o.cloneLesson||o.done||o.progress<o.goal)return;
 campaignSyncPowerLessons(o,stage);
 let remaining=(o.powerLessons||[]).filter(id=>!o.powerLessonUsed?.[id]);
 if(o.lessonTrial){
  let active=o.lessonTrial.type==="echo"?enemies.some(e=>!e.dead&&e.lessonTrialId===o.lessonTrial.id):hazards.some(h=>h.lessonTrialId===o.lessonTrial.id);
  if(active)return;
  o.lessonTrial=null
 }
 // A completed power can leave a live target that still needs the follow-up
 // strike. Keep waiting for that trial even when this was the final lesson;
 // once its target is gone, clear the trial so the level can finish.
 if(!remaining.length)return;
 if(enemies.some(e=>!e.dead))return;
 if(o.powerLessons.includes("rewind")&&!o.powerLessonUsed?.rewind&&o.type!=="echoLink"){
  if(!o.rewindMission?.active&&!o.rewindMission?.done)campaignStartRewindMission(o,stage);
  return
 }
 let id=(o.powerLessons||[]).find(power=>!o.powerLessonUsed?.[power]);
 o.lessonSpawnT=Math.max(0,(o.lessonSpawnT??3)-dt);
 if(o.lessonSpawnT>0)return;
 let trialId=(o.lessonTrialSerial||0)+1;o.lessonTrialSerial=trialId;
 if(id==="jump"||id==="slide"){
  let point={x:player.x,z:player.z},isJump=id==="jump";
  hazards.push({type:"burst",x:point.x,z:point.z,r:2.35,age:0,warn:2.1,life:3.05,hit:false,near:false,lessonTrialId:trialId,lessonPower:id});
  o.lessonTrial={id:trialId,type:"hazard",power:id,point,hit:false};o.lessonSpawnT=3;
  setCue(isJump?"Jump when the orange blast flashes":"Slide when the orange blast flashes");
  return
 }
 let e=campaignSpawnEcho(false);if(!e)return;
 // Power lessons should wait in a predictable place long enough for the
 // player to line up the taught move and finish the follow-up strike.
 let lessonPoint=null;
 for(let offset of [0,.25,-.25,.5,-.5,.8,-.8,Math.PI]){
  let a=playerFace+offset,p=safePoint(player.x+Math.cos(a)*3.7,player.z+Math.sin(a)*3.7);
  if(dist(player,p)>=2.8&&guideSegmentClear(player,p)&&!coverBetween(player,p)){lessonPoint=p;break}
 }
 if(lessonPoint){e.x=lessonPoint.x;e.z=lessonPoint.z}
 e.lessonEcho=true;e.shield=null;e.taskExpectedPower=null;e.taskPowerBroken=false;e.marked=true;
 e.lessonPower=id||null;e.lessonTrialId=trialId;e.lessonTaskId=o.taskId;
 e.rewindMissionStationary=true;e.stun=30;e.attackCD=30;e.specialCD=30;
 o.lessonTrial={id:trialId,type:"echo",power:id,point:{x:e.x,z:e.z},hit:false};o.lessonSpawnT=3;
 setCue("Use the shown power on the marked Hunter, then finish it")
}
function campaignAmbientHazardTick(dt){
 let e=expState,o=e?.main;
 if(!o||o.done||e.campaignOpeningT>0||o.type==="evade"||o.rewindMission?.active)return;
 if(hazards.length)return;
 e.campaignHazardWait=Math.max(0,(e.campaignHazardWait??15)-dt);
 if(e.campaignHazardWait>0)return;
 let count=1+Math.min(2,Math.floor((stage-1)/35)),made=0,target=campaignTaskTarget(o);
 let hazardType=stage<=10?"burst":stage<=20?"ring":stage<=30?"sweep":stage<=50?(Math.random()<.5?"burst":"ring"):stage<=75?(Math.random()<.5?"ring":"sweep"):["burst","ring","sweep"][Math.floor(rand(0,3))];
 for(let i=0;i<count;i++){
  let p=null;
  for(let attempt=0;attempt<24;attempt++){
   let a=rand(0,Math.PI*2),r=rand(7,12),q=safePoint(player.x+Math.cos(a)*r,player.z+Math.sin(a)*r);
   if(dist(player,q)<6||target&&dist(target,q)<3.2||hazards.some(h=>dist(h,q)<4))continue;
   p=q;break
  }
  if(p){
   let hazard={type:hazardType,age:0,warn:3.2,life:6,hit:false,near:false,campaignAmbient:true};
   if(hazardType==="burst"){hazard.x=p.x;hazard.z=p.z;hazard.r=2.15+Math.min(.9,stage*.009);hazard.life=hazard.warn+1.4}
   else if(hazardType==="ring"){hazard.x=p.x;hazard.z=p.z;hazard.speed=4.5+Math.min(2.5,stage*.025);hazard.life=hazard.warn+45/hazard.speed}
   else{hazard.axis=stage%2?"x":"z";hazard.dir=stage%4<2?1:-1;hazard.speed=7+Math.min(3,stage*.025);hazard.life=hazard.warn+(2*limit+2)/hazard.speed}
   hazards.push(hazard);made++
  }
 }
 e.campaignHazardWait=Math.max(9,17-Math.floor((stage-1)/12));
 if(made){let name=hazardType==="burst"?"BLAST ZONE":hazardType==="ring"?"SHOCKWAVE":"SWEEP BEAM";banner(made>1?name+"S · FIND A CLEAR LANE":name+" · WATCH THE WARNING, THEN DODGE");sfx("warn")}
}
function campaignStartRewindMission(o,level){
 if(!o||o.rewindMission?.active||o.rewindMission?.done)return o?.rewindMission||null;
 let type=campaignEchoMissionType(level),home={x:player.x,z:player.z},gates=[],last=home;
 let count=type==="route"?campaignRewindGateCount(level):1,base=playerFace,turn=level%2?1:-1;
 if(["echoStrike","echoBreak","echoHold","echoVolley"].includes(type)){
  let chosen=null;
  for(let offset of [0,.35,-.35,.7,-.7,1.05,-1.05,Math.PI]){
   let angle=base+offset,gate=safePoint(home.x+Math.cos(angle)*3.1,home.z+Math.sin(angle)*3.1),target=safePoint(home.x+Math.cos(angle)*6.3,home.z+Math.sin(angle)*6.3);
   if(dist(home,gate)>2.2&&dist(gate,target)>2.1&&guideSegmentClear(home,gate)&&guideSegmentClear(gate,target)){chosen={gate,target,angle};break}
  }
  chosen||={gate:safePoint(home.x+Math.cos(base)*3,home.z+Math.sin(base)*3),target:safePoint(home.x+Math.cos(base)*6,home.z+Math.sin(base)*6),angle:base};
  gates.push(chosen.gate);last=chosen.target;base=chosen.angle
 }else for(let i=0;i<count;i++){
  let step=i===0?3.1:2.05,preferred=base+(i===0?0:turn*(.5+.12*(i%2))),chosen=null;
  for(let offset of [0,.35,-.35,.7,-.7,1.05,-1.05,Math.PI]){
   let a=preferred+offset,q=safePoint(last.x+Math.cos(a)*step,last.z+Math.sin(a)*step);
   if(dist(last,q)>1.65&&(!gates.length||gates.every(g=>dist(g,q)>1.45))&&guideSegmentClear(last,q)){chosen=q;break}
  }
  chosen||=safePoint(last.x+Math.cos(preferred)*step,last.z+Math.sin(preferred)*step);gates.push(chosen);last=chosen
 }
 let power=type==="route"?campaignRewindPower(level):null;
 let kinds={route:"Route",strike:"Hunter Feint",echoStrike:"Echo Takedown",echoBreak:"Echo Breach",echoHold:"Echo Switch",echoVolley:"Echo Attack"};
 let recordSeconds=["echoBreak","echoHold","echoVolley"].includes(type)?Math.min(6,Math.max(4.8,campaignRewindSeconds(level))):type==="echoStrike"?Math.min(5.8,Math.max(4.2,campaignRewindSeconds(level))):Math.min(6.3,Math.max(campaignRewindSeconds(level),3.2+count*.55+(power?.45:0)));
 let mission={active:true,done:false,kind:kinds[type]||"Route",type,level,home,gates,playerProgress:0,echoProgress:0,awaitingEcho:false,startedAt:total,power,powerUsedAt:0,recordSeconds,echoHit:false,targetDefeated:false};
 o.rewindMission=mission;
 if(type==="strike"){
  let target=campaignSpawnEcho(false,gates[0],0);
  if(target){campaignConfigureRewindTarget(target,mission,55);target.rewindMissionStationary=true;mission.target=target}
  else{mission.type="route";mission.kind="Route"}
 }else if(type==="echoStrike"){
  let target=campaignSpawnEcho(false,last,0);
  if(target){campaignConfigureRewindTarget(target,mission,52);mission.target=target}
  else{mission.type="route";mission.kind="Route"}
 }else if(type==="echoBreak"){
  let wall=campaignCreateEchoMissionWall(last,mission);
  if(!wall){mission.type="route";mission.kind="Route"}
 }else if(type==="echoHold"){
  let side=base+Math.PI/2,plate=safePoint(home.x+Math.cos(side)*2.65,home.z+Math.sin(side)*2.65);
  if(dist(home,plate)<1.8)plate=safePoint(home.x-Math.cos(side)*2.65,home.z-Math.sin(side)*2.65);
  mission.echoPlate=gates[0];mission.playerPlate=plate;mission.echoPlateUntil=0;mission.echoPlateHeld=false;mission.plateSeconds=Math.max(2.7,4.5-Math.floor((level-1)/25)*.45)
 }else if(type==="echoVolley"){
  let countTargets=Math.min(3,2+Math.floor((level-1)/35));mission.targets=[];
  for(let i=0;i<countTargets;i++){
   let target=campaignSpawnEcho(false,last,i);
   if(target){campaignConfigureRewindTarget(target,mission,58);target.rewindMissionStationary=true;mission.targets.push(target)}
  }
  mission.target=mission.targets[0]||null;
  if(mission.targets.length<countTargets){let spawned=new Set(mission.targets);enemies=enemies.filter(target=>!spawned.has(target));mission.targets=[];mission.type="route";mission.kind="Route"}
 }
 let typeNow=mission.type,arcHint=touchDevice?"tap Arc Strike":"use Arc Strike (F)",rewindHint=touchDevice?"tap Rewind":"rewind (C)";
 let hint=typeNow==="strike"?"Run through the marker, return to the blue ring, then rewind. Strike the Hunter when your Echo distracts it.":typeNow==="echoStrike"?"Cross the marker. Get close to the marked Hunter, "+arcHint+", then "+rewindHint+". Your Echo repeats the strike.":typeNow==="echoBreak"?"Cross the marker. Get close to the marked barrier, "+arcHint+", then "+rewindHint+". Your Echo repeats the hit.":typeNow==="echoHold"?"Run through the violet switch, then rewind. Your Echo holds it while you reach the cyan switch.":typeNow==="echoVolley"?"Cross the cyan marker. Get close to the marked Hunter group, use "+arcHint+", then "+rewindHint+" so your Echo repeats the attack.":typeNow==="route"?"Follow the markers, return to the blue ring, then rewind to send your Echo along the route.":"Cross the marker, rewind, then strike the Hunter your Echo distracts.";
 flowNotice("REWIND TASK · "+hint,4);banner(mission.kind.toUpperCase()+" · RECORD YOUR MOVE")
}
function campaignConfigureRewindTarget(target,mission,hp){
 // Echo targets follow the Echo mission's recorded action. They must not keep
 // a shield requirement inherited from a simultaneous Campaign power task,
 // which would cap the replayed Arc at 1 HP and make the Echo mission stall.
 target.kind="hunter";target.shield=null;target.taskExpectedPower=null;target.taskPowerBroken=false;target.maxHp=hp;target.hp=hp;target.marked=true;target.rewindMissionTarget=true;target.rewindMissionId=mission.level;target.stun=30;target.attackCD=30;target.specialCD=30;
 if(mission.type==="echoStrike")target.rewindMissionStationary=true
}
function campaignCreateEchoMissionWall(point,mission){
 if(!point)return null;
 let spot=null;
 for(let offset of [0,.4,-.4,.8,-.8,1.2,-1.2,Math.PI]){
  let angle=playerFace+offset,q=safePoint(point.x+Math.cos(angle)*1.2,point.z+Math.sin(angle)*1.2);
  let free=!blocks.some(b=>Math.abs(b[0]-q.x)<b[2]/2+1.65&&Math.abs(b[1]-q.z)<b[4]/2+1.05);
  if(free&&dist(player,q)>4.3){spot=q;break}
 }
 if(!spot)return null;
 // This lesson records one Arc Strike. Keep the barrier within one replayed
 // Arc hit at every level so the advertised Echo action can always finish it.
 let block=[spot.x,spot.z,2.8,2.25,1.25],hp=52;
 blocks.push(block);mission.wall={x:spot.x,z:spot.z,block,hp,maxHp:hp,broken:false,echoMissionWall:true};navDirty=true;
 return mission.wall
}
function campaignEchoMissionWallHit(m,frame){
 let wall=m?.wall;
 if(!wall||wall.broken||!echoArcFrameHitsTarget(frame,wall))return false;
 wall.hp-=52;
  floaters.push({x:wall.x,z:wall.z,y:2.6,text:wall.hp<=0?"BARRIER BROKEN":"BARRIER HIT",life:.9,color:"#bda5ff"});
 if(wall.hp<=0){
  wall.broken=true;m.targetDefeated=true;m.echoProgress=1;
  let i=blocks.indexOf(wall.block);if(i>=0)blocks.splice(i,1);
  navDirty=true;relocations=[];shiftPlanned=false;burst(wall.x,wall.z,violet,26);sfx("burst");banner("YOUR ECHO BROKE THE BARRIER")
 }
 return true
}
function campaignCompleteRewindMission(o,m){
 if(!o||!m?.active||m.done)return;
 if(reality?.friend)reality.friend=null;
 m.done=true;m.active=false;m.awaitingEcho=false;
 if(practiceActive){
  practiceMark("rewind");
  let title=m.type==="echoBreak"?"Echo breach complete":m.type==="echoHold"?"Echo switch complete":m.type==="echoVolley"?"Echo attack complete":m.type==="echoStrike"?"Echo takedown complete":m.type==="strike"?"Hunter distracted":"Route copied";
  $("practicePrompt").textContent=title+". Choose another drill or load this one again.";banner(title.toUpperCase());flowNotice("YOUR PAST CHANGED THE OUTCOME",2);sfx("stage");return
 }
 if(o.type==="echoLink")o.progress=o.goal;
 markPowerLessonUsed("rewind");
 let result=m.type==="strike"?"ECHO FEINT · HUNTER DEFEATED":m.type==="echoStrike"?"ECHO TAKEDOWN · YOUR ECHO DEFEATED THE HUNTER":m.type==="echoBreak"?"ECHO BREACH · YOUR ECHO BROKE THE BARRIER":m.type==="echoHold"?"ECHO SWITCH · YOUR ECHO HELD THE SWITCH":m.type==="echoVolley"?"ECHO ATTACK · YOUR ECHO CLEARED THE HUNTER GROUP":"ECHO ROUTE COMPLETE · YOUR ECHO COPIED EVERY MARKER";
 banner(result);flowNotice(result,2.2);sfx("stage")
}
function campaignRewindMissionTick(dt){
 if(!["staged","endless"].includes(runType)||mode!=="playing")return;
 let mission=expState?.main?.rewindMission;
 if(!mission?.active||mission.done)return;
 if(["strike","echoStrike","echoBreak","echoVolley"].includes(mission.type)&&mission.echoProgress>=mission.gates.length&&mission.targetDefeated){campaignCompleteRewindMission(expState.main,mission);return}
 if(mission.type==="echoHold"&&mission.echoPlateHeld&&mission.echoPlateUntil>total&&mission.playerPlate&&dist(player,mission.playerPlate)<1.35){mission.targetDefeated=true;mission.echoProgress=mission.gates.length;campaignCompleteRewindMission(expState.main,mission);return}
 if(mission.awaitingEcho)return;
 let gate=mission.gates[mission.playerProgress];
 if(gate&&dist(player,gate)<1.65){mission.playerProgress++;flowNotice("ROUTE GATE "+mission.playerProgress+" / "+mission.gates.length,1.2);sfx("near")}
}
function campaignDifficultyTick(dt){
 let e=expState;if(!e||e.arena)return;
 e.campaignOpeningT=Math.max(0,(e.campaignOpeningT||0)-dt);
 let o=e.main,rewindTrial=!!o?.rewindMission?.active&&!o?.rewindMission?.done;
 if(!o||e.campaignOpeningT>0||["evade","hunt","ambush","echoLink"].includes(o.type)&&!rewindTrial)return;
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
 if(o.progress>=o.goal&&!rewindTrial)return;
 e.campaignThreatWait=Math.max(0,(e.campaignThreatWait??8)-dt);
 if(e.campaignThreatWait>0){
  if(e.campaignThreatWait<=3&&!e.campaignThreatWarned){e.campaignThreatWarned=true;banner("NEXT THREAT · MOVE OR FIND COVER");sfx("warn")}
  return
 }
 let needsCombatEcho=rewindTrial||["eliminate","powerhunt","streak","counterhunt"].includes(o.type)&&o.progress<o.goal;
 let spawnEcho=needsCombatEcho||e.campaignThreatIndex%3!==2;
 e.campaignThreatIndex++;
 if(spawnEcho){
  let remaining=rewindTrial?Math.min(2,stage<6?1:2):Math.max(1,o.goal-o.progress),groupSize=stage<6?1:stage<31?2:stage<71?3:4;
  let waveSize=Math.min(remaining,o.type==="powerhunt"||o.requiredTaskPower==="nova"?Math.min(2,groupSize):groupSize);
  let taskSite=["eliminate","powerhunt","streak","counterhunt"].includes(o.type)?o.p:null;
  if(rewindTrial){let a=rand(0,Math.PI*2),r=rand(7,10);taskSite=safePoint(player.x+Math.cos(a)*r,player.z+Math.sin(a)*r)}
  for(let i=0;i<waveSize;i++)campaignSpawnEcho(false,taskSite,i);
  banner(waveSize>1?"HUNTER PAIR APPROACHING":"HUNTER APPROACHING");sfx("danger")
 }else{
  let p=null;
  for(let i=0;i<32;i++){
   let a=rand(0,Math.PI*2),r=rand(7,11),candidate=safePoint(player.x+Math.cos(a)*r,player.z+Math.sin(a)*r);
   if(dist(player,candidate)>=6){p=candidate;break}
  }
  p=p||safePoint(player.x+8,player.z);
  let id=++e.campaignThreatSerial;
  let kind=stage<=10?"burst":stage<=20?"ring":stage<=30?"sweep":stage<=50?(stage%2?"burst":"ring"):stage<=75?(stage%2?"ring":"sweep"):(["burst","ring","sweep"][Math.floor(rand(0,3))]);
  let hazard={type:kind,age:0,warn:3.2,life:6,hit:false,near:false,campaignThreatId:id};
  if(kind==="burst"){hazard.x=p.x;hazard.z=p.z;hazard.r=2.35+Math.min(.65,stage*.01);hazard.life=4.6}
  else if(kind==="ring"){hazard.x=p.x;hazard.z=p.z;hazard.speed=4.5+Math.min(2.5,stage*.025);hazard.life=hazard.warn+45/hazard.speed}
  else{hazard.axis=stage%2?"x":"z";hazard.dir=stage%4<2?1:-1;hazard.speed=7+Math.min(3,stage*.025);hazard.life=hazard.warn+(2*limit+2)/hazard.speed}
  hazards.push(hazard);e.campaignThreatActive={kind:"hazard",id};
  banner((kind==="burst"?"BLAST ZONE":kind==="ring"?"SHOCKWAVE":"SWEEP BEAM")+" · WATCH THE WARNING, THEN DODGE");sfx("warn")
 }
 e.campaignThreatWait=campaignThreatGap(stage,o);e.campaignThreatWarned=false
}
function campaignSpawnEcho(opening=false,site=null,slot=0){
 if(!expState)return null;
 // Prune defeated actors before the safety cap so stale array entries never
 // leave a Campaign wave waiting for a Hunter that cannot be spawned.
 if(enemies.some(e=>e.dead))enemies=enemies.filter(e=>!e.dead);
 if(enemies.length>=24){
  let recycle=enemies.findIndex(e=>!e.boss&&!e.rival&&!e.taskGroup&&!e.lessonEcho&&!e.taskEchoId&&!e.taskExpectedPower&&e!==expState.main?.target);
  if(recycle<0)return null;
  enemies.splice(recycle,1)
 }
 addEnemy(enemies.length);let e=enemies[enemies.length-1];
 if(site&&Number.isFinite(site.x)&&Number.isFinite(site.z)){
  let angle=slot*Math.PI*2/Math.max(2,slot+1),radius=slot?1.8+slot*.45:0,p=safePoint(site.x+Math.cos(angle)*radius,site.z+Math.sin(angle)*radius);
  e.x=p.x;e.z=p.z
 }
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
  let objective=expState.main,shieldIndex=(objective.shieldIssued??objective.progress??0)%3;
  e.shield=["arc","pulse","nova"][shieldIndex];objective.shieldIssued=shieldIndex+1;e.taskExpectedPower=e.shield;
  e.taskPowerBroken=false;e.marked=true
 }
 let id=++expState.campaignThreatSerial;e.campaignThreatId=id;
 // Leave a short read window, then let the enemy show its power before it
 // spends the encounter closing into the player's space. Mission targets that
 // must stay still add their own longer stun after this spawn setup.
 e.stun=Math.max(e.stun,opening?2.8:.65);
 e.attackCD=Math.min(e.attackCD||2.8,opening?3.8:2.7);
 e.specialCD=Math.min(e.specialCD||2.5,opening?3.4:2.4);
 expState.campaignThreatActive={kind:"enemy",id};return e
}
function campaignTaskTarget(){
 let o=expState?.main;
 if(o?.rewindMission?.active&&!o.rewindMission.done){let m=o.rewindMission;if(m.type==="echoHold")return m.echoPlateHeld&&m.echoPlateUntil>total?m.playerPlate:m.playerProgress<m.gates.length?m.gates[m.playerProgress]:null;if(m.type==="echoVolley")return m.playerProgress<m.gates.length?m.gates[m.playerProgress]:m.targets?.find(e=>!e.dead)||m.target;if(["echoStrike","echoBreak"].includes(m.type))return m.playerProgress<m.gates.length?m.gates[m.playerProgress]:(m.target||m.wall);if(m.type==="strike"){if(m.echoHit&&!m.targetDefeated)return m.target;if(m.awaitingEcho)return null;if(m.playerProgress<m.gates.length)return m.gates[m.playerProgress];return dist(player,m.home)>2.6?m.home:null}return m.playerProgress<m.gates.length?m.gates[m.playerProgress]:m.home}
 if(o?.type==="ambush"&&o.started){let target=enemies.filter(e=>e.taskGroup===o.taskId&&!e.dead).sort((a,b)=>dist(a,player)-dist(b,player))[0];if(target)return target}
 if(o?.type==="breach"){let wall=(o.walls||[]).filter(w=>!w.broken).sort((a,b)=>dist(a,player)-dist(b,player))[0];if(wall)return wall}
 return o?(isFieldTask(o)?taskPoint(o):o.p):null
}
function campaignRewindPace(m){
 if(m.type==="echoHold"&&m.echoPlateHeld&&m.echoPlateUntil>total)return "YOUR ECHO HOLDS VIOLET · REACH CYAN · "+Math.max(0,m.echoPlateUntil-total).toFixed(1)+"s";
 if(m.awaitingEcho){
  if(m.type==="echoHold")return m.echoPlateHeld?"YOUR ECHO HOLDS VIOLET · REACH CYAN · "+Math.max(0,m.echoPlateUntil-total).toFixed(1)+"s":"YOUR ECHO IS REPLAYING THE VIOLET SWITCH";
   if(m.type==="strike")return "YOUR ECHO IS REPLAYING · STRIKE THE DISTRACTED HUNTER";
   if(m.type==="echoVolley")return "YOUR ECHO IS REPLAYING ARC · CLEAR THE HUNTER GROUP";
   return "YOUR ECHO IS REPLAYING YOUR ARC STRIKE"
 }
 if(m.type==="route")return m.playerProgress<m.gates.length?"CROSS MARKER "+(m.playerProgress+1)+" / "+m.gates.length:"RETURN TO START · REWIND";
 if(m.type==="strike")return m.playerProgress<m.gates.length?"CROSS THE MARKER":dist(player,m.home)>2.6?"RETURN TO THE BLUE RING":"REWIND · THEN STRIKE THE DISTRACTED HUNTER";
 if(m.type==="echoHold")return m.playerProgress<m.gates.length?"CROSS THE VIOLET SWITCH · THEN REWIND":"REWIND · REACH THE CYAN SWITCH";
 if(m.type==="echoVolley")return m.playerProgress<m.gates.length?"CROSS CYAN · RECORD ARC · REWIND":"RECORD ARC · REWIND";
 return m.playerProgress<m.gates.length?"CROSS THE CYAN MARKER · RECORD ARC":"RECORD ARC · REWIND"
}
function campaignRewindProgress(m){
  if(m.type==="echoStrike")return m.targetDefeated?"YOUR ECHO DEFEATED THE HUNTER":m.awaitingEcho?"YOUR ECHO IS ATTACKING":m.playerProgress<m.gates.length?"CROSS THE MARKER":"RECORD ARC STRIKE · REWIND";
 if(m.type==="echoBreak")return m.targetDefeated?"YOUR ECHO BROKE THE BARRIER":m.awaitingEcho?"YOUR ECHO IS ATTACKING":m.playerProgress<m.gates.length?"CROSS THE MARKER":"RECORD ARC AT THE BARRIER · REWIND";
 if(m.type==="echoHold")return m.targetDefeated?"BOTH SWITCHES ACTIVE":m.echoPlateHeld&&m.echoPlateUntil>total?"REACH CYAN · "+Math.max(0,m.echoPlateUntil-total).toFixed(1)+"s":m.awaitingEcho?"YOUR ECHO IS REPLAYING":"CROSS VIOLET · REWIND";
  if(m.type==="echoVolley")return m.targetDefeated?"YOUR ECHO CLEARED THE HUNTER GROUP":m.awaitingEcho?"YOUR ECHO IS REPLAYING ARC":"RECORD ARC · REWIND";
 if(m.type==="strike")return m.targetDefeated?"HUNTER DEFEATED":m.echoHit?"STRIKE THE DISTRACTED HUNTER":m.awaitingEcho?"YOUR ECHO IS REPLAYING":m.playerProgress<m.gates.length?"CROSS THE MARKER":dist(player,m.home)>2.6?"RETURN TO THE BLUE RING":"REWIND, THEN STRIKE THE DISTRACTED HUNTER";
 return "ROUTE MARKERS "+m.echoProgress+" / "+m.gates.length
}
function campaignRender(){
 if(runType!=="staged"||!expState||mode!=="playing")return;
 let o=expState.main,p=campaignTaskTarget(),m=o.rewindMission?.active&&!o.rewindMission.done?o.rewindMission:null;
  $("expHud").hidden=false;$("expObjective").textContent=m?({route:"COPY THE ROUTE WITH YOUR ECHO",strike:"DISTRACT THE HUNTER, THEN STRIKE",echoStrike:"DEFEAT THE HUNTER WITH YOUR ECHO",echoBreak:"BREAK THE BARRIER WITH YOUR ECHO",echoHold:"HOLD ONE SWITCH WITH YOUR ECHO",echoVolley:"DEFEAT THE HUNTER GROUP WITH YOUR ECHO"}[m.type]||"REWIND · SEND YOUR ECHO"):objectiveText(o).toUpperCase();
 $("clock").textContent=Math.floor(o.time)+"s";$("clockLabel").textContent="LEVEL TIME";
 $("expDetail").textContent=m?campaignRewindAction(o):quickObjectiveAction(o);
 let event=expState.campaignThreatActive,pace="";
 if(expState.campaignOpeningT>0)pace="SAFE START · "+Math.ceil(expState.campaignOpeningT)+"s";
 else if(m)pace=campaignRewindPace(m);
 else if(o.type==="ambush")pace=!o.started?"FOLLOW THE MARKER TO START THE AMBUSH":enemies.some(e=>e.taskGroup===o.taskId&&!e.dead)?"DEFEAT THE MARKED GROUP":"NEXT GROUP IN "+Math.max(1,Math.ceil(o.ambushWait??.85))+"s";
 else if(o.type==="evade")pace="NEXT DODGE MARK IN "+Math.ceil(Math.max(0,o.hazardT||0))+"s";
 else if(o.type==="hunt")pace=o.progress>0&&o.progress<o.goal?"NEXT TARGET IN "+Math.ceil(o.nextTargetT||0)+"s":o.target?"DEFEAT THE MARKED ENEMY":"TARGET ARRIVES AFTER SAFE START";
 else if(o.type==="echoLink")pace=o.replayTriggered?"HUNTER DISTRACTED · ARC STRIKE NOW":o.linkArmed?"YOUR ECHO IS REPLAYING · WAIT FOR THE HUNTER TO TURN":"CROSS THE MARKED TRAP, RETURN, THEN REWIND";
 else if(event?.kind==="hazard")pace="DODGE THE HAZARD";
 else if(event?.kind==="enemy")pace="DEFEAT THE ENEMY";
 else pace=expState.campaignThreatWait>0?"NEXT EVENT IN "+Math.ceil(expState.campaignThreatWait)+"s":"CLEAR THE CURRENT TASK";
 let progress=m?campaignRewindProgress(m):hudObjectiveProgress(o);
 if(o.powerLessons?.includes("rewind")&&!o.rewindMission?.active){
  let rewind=o.type==="echoLink"?(o.powerLessonUsed?.rewind?"REWIND ✓":"REWIND · PART OF THIS TASK"):
   o.rewindMission?.done?"REWIND TASK ✓":"REWIND TASK AFTER THIS TASK";
  progress=[progress,rewind].filter(Boolean).join(" · ")
 }
 $("expProgress").textContent=progress;
 $("expStatus").textContent=pace+(o.bossGate&&enemies.some(e=>e.boss&&!e.dead)?" · DEFEAT THE BOSS":"");
 let nav=$("expNav");nav.hidden=!p;
 if(p){let angle=Math.atan2(p.x-player.x,-(p.z-player.z))-camYaw;$("expNavArrow").style.transform="rotate("+angle+"rad)";$("expNavDist").textContent=Math.round(dist(player,p))+"m"}
 $("stageLabel").textContent="LEVEL";$("stage").textContent=String(stage).padStart(2,"0");
}
function campaignDecorateLayout(){
 if(runType!=="staged")return;
 let within=(stage-1)%10,chapter=campaignChapter(stage);
 // Each level gets a deterministic arrangement of additional route blockers.
 let o=expState?.main,avoid=[player,o?.p,o?.q,o?.r,...(o?.sites||[]),...(o?.walls||[]),o?.rewindMission?.wall].filter(Boolean);
 let obstacleCount=3+Math.min(6,Math.floor((stage-1)/16)),placed=0;
 for(let i=0;i<obstacleCount*4&&placed<obstacleCount;i++){
  let a=(stage*1.731+i*2.39996),r=13+((stage*7+i*11)%17);
  let x=clamp(Math.cos(a)*r,-39,39),z=clamp(Math.sin(a)*r,-39,39);
  if(Math.hypot(x,z)<10)continue;
  let w=1.8+((stage+i)%3)*.55,d=1.8+((stage*2+i)%3)*.55;
  if(avoid.every(p=>Math.hypot((p.x??p[0])-x,(p.z??p[1])-z)>4)&&!blocks.some(b=>Math.abs(b[0]-x)<b[2]/2+w/2+1&&Math.abs(b[1]-z)<b[4]/2+d/2+1)){
   blocks.push([x,z,w,1.8+Math.min(1.2,(stage-1)*.012)+(within%3)*.12,d]);placed++
  }
 }
 for(let e of enemies)if(blocked(e.x,e.z,.55)){let p=safePoint(e.x,e.z);e.x=p.x;e.z=p.z}
 navDirty=true;
}
