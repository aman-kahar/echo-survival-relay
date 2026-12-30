// Personal best replay: a short ghost of the player's opening route.
let bestEchoReplay={score:0,route:[]},runEchoRoute=[],runEchoTarget=0,runEchoNextSample=0,lastRunXp=0;
try{
 const saved=JSON.parse(localStorage.getItem("echo-survival-best-echo-v1")||"null");
 if(saved&&Number.isFinite(saved.score)&&Array.isArray(saved.route)){
  bestEchoReplay={score:Math.max(0,Math.floor(saved.score)),route:saved.route.slice(0,121).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)&&Number.isFinite(p.face))}
 }
}catch{}

const startRunWithBestEcho=startRun;
startRun=function(){
 startRunWithBestEcho();
 runEchoRoute=[];runEchoTarget=bestEchoReplay.score;runEchoNextSample=0
};

const tickWithBestEcho=tick;
tick=function(dt){
 tickWithBestEcho(dt);
 if(mode!=="playing"||runType!=="endless"||practiceActive||total>24||total+1e-4<runEchoNextSample)return;
 runEchoRoute.push({x:+player.x.toFixed(2),z:+player.z.toFixed(2),face:+playerFace.toFixed(3)});
 runEchoNextSample+=.2
};

const saveRunWithBestEcho=saveRun;
saveRun=function(){
 let before=meta.xp;
 if(!expRunSaved&&!practiceActive&&runType==="endless"&&score>bestEchoReplay.score&&runEchoRoute.length>=8){
  bestEchoReplay={score:Math.floor(score),route:runEchoRoute.slice(0,121)};
  try{localStorage.setItem("echo-survival-best-echo-v1",JSON.stringify(bestEchoReplay))}catch{}
 }
 saveRunWithBestEcho();lastRunXp=Math.max(0,meta.xp-before)
};

const renderWithBestEcho=render;
render=function(){
 renderWithBestEcho();
 let tag=$("bestEchoTag"),route=bestEchoReplay.route;
 if(!tag)return;
 if(mode!=="playing"||runType!=="endless"||practiceActive||route.length<2||total>24){tag.hidden=true;return}
 let at=clamp(total/.2,0,route.length-1),index=Math.floor(at),a=route[index],b=route[Math.min(index+1,route.length-1)],mix=at-index;
 let x=a.x+(b.x-a.x)*mix,z=a.z+(b.z-a.z)*mix,face=a.face+Math.atan2(Math.sin(b.face-a.face),Math.cos(b.face-a.face))*mix;
 if(blocked(x,z,.55)){tag.hidden=true;return}
 let ground=terrainY(x,z),aspect=canvas.width/Math.max(1,canvas.height),cam=followCamera();
 gl.uniform3f(U.eye,cam.x,cam.y,cam.z);gl.uniform2f(U.angle,cam.yaw,cam.pitch);gl.uniform1f(U.aspect,aspect);
 circle(x,z,1.08,violet,ground+.1,12);
 box(x,ground+.68,z,.6,1.22,.5,violet,.55,0,Math.PI/2-face);
 box(x,ground+1.38,z,.54,.4,.52,violet,.8,0,Math.PI/2-face);
 let point=projectPoint(cam,aspect,x,ground+2.15,z);
 if(!point||point.x<48||point.x>canvas.clientWidth-48||point.y<25||point.y>canvas.clientHeight-20){tag.hidden=true;return}
 tag.textContent="BEST ECHO · "+bestEchoReplay.score;
 tag.style.left=point.x+"px";tag.style.top=point.y+"px";tag.hidden=false
};

const endRunWithBestEcho=endRun;
endRun=function(win){
 let target=runEchoTarget,finalScore=Math.floor(score),isEndless=runType==="endless";
 endRunWithBestEcho(win);
 if(isEndless&&mode==="end"){
  let note=target>0?(finalScore>=target?"Best Echo beaten by "+(finalScore-target)+" points.":"Best Echo target: "+target+" · "+(target-finalScore)+" points to beat."):bestEchoReplay.score>0?"Best Echo record set at "+bestEchoReplay.score+" points.":"Keep playing to record your first Best Echo.";
  $("desc").textContent+=" "+note+" XP earned: "+lastRunXp+"."
 }
};
