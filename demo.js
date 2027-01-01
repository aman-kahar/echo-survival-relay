// Guided journey through the existing relay and Convergence encounters.
let demoRun=null;
const demoNames=["First Contact","Moving Rescue","Orb Circuit","Echo Convergence"];
function demoOpen(){
 initAudio();
 let best=0;try{best=Number(localStorage.getItem("echo-demo-best")||0)}catch{}
 $("demoBest").textContent=best?"Personal best · "+best:"No completed run yet";
 $("demoIntro").showModal();
}
function demoBegin(){
 if($("demoIntro").open)$("demoIntro").close();
 if($("relayDialog").open)$("relayDialog").close();
 demoRun={stage:0,trained:false,lessonTime:0,score:0,time:0,results:[]};
 runType="mirror";
 document.body.classList.add("demoActive");
 demoStageStart();
}
function demoStageStart(){
 let d=demoRun;
 if(d.stage===0&&!d.trained){startRun()}
 else if(d.stage===3){convergenceStart()}
 else{
  // A fixed introduction leads into a moving barrier and then a linked signal.
  relayCourses=relayTrials.map(t=>({...t}));
  if(d.stage===1){
   relayCourses[1]={...relayCourses[1],gate:{phase:1,speed:1},
    rescueStyle:1,rescueSpeed:1.55,rescuePhase:1};
  }
  if(d.stage===2){
   relayCourses[2]={...relayCourses[2],sync:{x:-.5,z:11},
    gate:{phase:2,speed:1.2}};
  }
  relayStart(d.stage);
 }
 demoHud();
}
function demoTraining(){return !!demoRun&&demoRun.stage===0&&!demoRun.trained}
function demoTrainingFinish(){
 demoRun.lessonTime=mirrorRun?.time||0;demoRun.trained=true;
 // The final training gate may be cleared during Slide. End the training
 // movement state before switching into Relay so it cannot keep applying
 // slide speed or pose after Mirror Run stops ticking.
 mirrorRun=null;slideT=0;slideCooldown=0;moveVelocity={x:0,z:0};
 demoStageStart();setCue("Training complete · record at the pink switch");
}
function demoHud(){
 let d=demoRun;if(!d||mode!=="playing"||practiceActive)return;
 $("demoProgress").hidden=false;
 $("demoProgress").textContent="DEMO  "+(d.stage+1)+" / 4 · "+demoNames[d.stage];
 if(demoTraining()&&mirrorRun){
  let need=["Run to the gate","Jump through with Space","Dash through with Shift","Slide through with Z or Ctrl"][mirrorRun.ring%4];
  $("expObjective").textContent="MOVEMENT TRAINING";
  $("expDetail").textContent=need+" · Gate "+Math.min(mirrorRun.ring+1,mirrorRun.rings.length)+"/"+mirrorRun.rings.length;
  $("coachHint").textContent=need;
 }
}
function demoStageComplete(){
 let d=demoRun,r=relayMode,t=r.time+(d.stage===0?d.lessonTime:0);
 let score=d.stage===3?r.score:1000+Math.max(0,1500-Math.floor(t*20));
 d.score+=score;d.time+=t;d.results.push({score,time:t});
 r.completed=true;mode="relayComplete";releaseMouse();keys={};virtualKeys.clear();
 $("relayResultTitle").textContent=d.stage===3?"Demo complete":demoNames[d.stage]+" complete";
 let result="Chapter score "+score+" · Time "+t.toFixed(1)+"s · Total "+d.score;
 if(d.stage===3){
  let best=d.score;
  try{
   best=Math.max(d.score,Number(localStorage.getItem("echo-demo-best")||0));
   localStorage.setItem("echo-demo-best",String(best));
  }catch{}
  result="Total score "+d.score+" · Time "+d.time.toFixed(1)+"s · Personal best "+best;
 }
 $("relayResultText").textContent=result;
 let details=$("demoResults");details.hidden=d.stage!==3;details.replaceChildren();
 if(d.stage===3){
  d.results.forEach((entry,i)=>{
   let item=document.createElement("li");
   item.textContent=demoNames[i]+" · "+entry.score+" pts · "+entry.time.toFixed(1)+"s";
   details.append(item);
  });
 }
 $("relayNext").textContent=d.stage===3?"Replay demo":"Next chapter →";
 $("relayDialog").showModal();sfx("stage");
}
function demoAdvance(){
 $("relayDialog").close();
 if(demoRun.stage===3){demoBegin();return}
 demoRun.stage++;demoStageStart();
}
function demoRender(){
 if(!demoRun||mode!=="playing"||demoTraining())return;
 // Ground-level lights frame the route without blocking movement.
 for(let x=-13;x<=32;x+=8){
  for(let z of [-3.5,17]){
   box(x,.055,z,1.8,.06,.1,cyan,.65);
   box(x+1.15,.055,z,.25,.06,.1,gold,.7);
  }
 }
}
