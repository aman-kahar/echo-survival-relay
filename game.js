"use strict";
const $=id=>document.getElementById(id), canvas=$("world");
const gl=canvas.getContext("webgl",{antialias:true,alpha:false});
if(!gl){
 document.body.classList.add("webglUnavailable");
 $("eyebrow").textContent="GRAPHICS SUPPORT NEEDED";
 $("title").innerHTML="WebGL<br><em>unavailable</em>";
 $("desc").textContent="This browser or device could not start WebGL graphics. Update the browser, enable hardware acceleration, and try again.";
 $("controlSelect").hidden=true;$("modes").hidden=true;$("primary").hidden=true;$("tutorialStart").hidden=true;$("expMenuBtn").hidden=true;
 throw Error("WebGL unavailable")
}
const vs=`attribute vec3 p; attribute vec3 n; uniform vec3 center,size; uniform mediump vec3 eye; uniform float turn,tilt; uniform vec2 angle; uniform float aspect; varying mediump vec3 world,normal; varying mediump vec2 localXZ; varying mediump float depth;
void main(){localXZ=p.xz;float ct=cos(turn),st=sin(turn),cx=cos(tilt),sx=sin(tilt);vec3 v=p*size;v=vec3(v.x,cx*v.y-sx*v.z,sx*v.y+cx*v.z);vec3 nn=vec3(n.x,cx*n.y-sx*n.z,sx*n.y+cx*n.z);world=center+vec3(ct*v.x+st*v.z,v.y,-st*v.x+ct*v.z);normal=vec3(ct*nn.x+st*nn.z,nn.y,-st*nn.x+ct*nn.z);float sy=sin(angle.x),cy=cos(angle.x),sp=sin(angle.y),cp=cos(angle.y);vec3 d=world-eye;float x=dot(d,vec3(cy,0.,sy));float y=dot(d,vec3(-sy*sp,cp,cy*sp));float z=dot(d,vec3(sy*cp,sp,-cy*cp));depth=z;gl_Position=vec4(x*1.55/aspect,y*1.55,1.002*z-.2,z);}`;
const fs=`precision mediump float;uniform vec3 tint,eye,shadePos,atmosphere;uniform float glow,grid,surfaceKind,sceneTime;varying mediump vec3 world,normal;varying mediump vec2 localXZ;varying mediump float depth;
float grain(vec2 p){return fract(sin(dot(mod(p,64.),vec2(12.9898,78.233)))*437.13);}
void main(){
 if(grid>3.5){
  float edge=max(abs(localXZ.x),abs(localXZ.y));
  gl_FragColor=vec4(.015,.025,.045,(1.-smoothstep(.32,.5,edge))*.42);return;
 }
 vec3 n=normalize(normal),lightDir=normalize(vec3(.4,1.,.3)),viewDir=normalize(eye-world);
 if(grid>.5&&grid<1.5){
  float detailFade=1.-smoothstep(8.,20.,depth);
  n=normalize(n+vec3(sin(world.x*8.+world.z*3.),0.,cos(world.z*9.-world.x*2.))*.045*detailFade);
 }
 float diffuse=max(dot(n,lightDir),0.);
 float hemi=.27+.13*(n.y*.5+.5);
 float rough=.42+.12*sin(world.x*2.1+world.z*1.7);
 float spec=pow(max(dot(n,normalize(lightDir+viewDir)),0.),mix(48.,12.,rough));
 vec3 c=tint*(hemi+.48*diffuse+glow)+vec3(.32,.43,.53)*spec*(1.-min(glow,.9))*.38;
 if(grid>.5&&grid<1.5){
  vec2 uv=abs(fract(world.xz*.5)-.5);
  float line=smoothstep(.475,.495,max(uv.x,uv.y));
  float detail=grain(floor(world.xz*9.));
  float fade=1.-smoothstep(9.,22.,depth);
  c*=.96+.08*detail*fade+.035*sin(world.x*1.7)*sin(world.z*1.3);
  float pattern=sin(world.x*2.3+world.z*1.1)*sin(world.z*2.7);
  if(surfaceKind==1.)pattern=sin(world.z*5.+sin(world.x*1.4));
  else if(surfaceKind==2.)pattern=sin(length(world.xz)*3.+sin(world.x));
  else if(surfaceKind==3.)pattern=sin(world.x*2.)*cos(world.z*2.);
  else if(surfaceKind==4.)pattern=cos(length(world.xz)*3.);
  else if(surfaceKind==5.)pattern=sin(world.x*5.)*sin(world.z*5.);
  else if(surfaceKind==6.)pattern=sin(world.x*3.+world.z*.5);
  else if(surfaceKind==7.)pattern=cos(world.x*3.+world.z*3.);
  else if(surfaceKind==8.)pattern=sin(world.z*4.)*cos(world.x);
  else if(surfaceKind==9.)pattern=sin(world.x*1.4-world.z*1.4);
  c*=1.+pattern*.07*fade;
  c+=vec3(.025,.105,.14)*line;
  vec2 shadow=(world.xz-shadePos.xz)/vec2(.65,.8);
  float contact=(1.-smoothstep(.45,1.4,length(shadow)))*(1.-smoothstep(.1,1.2,abs(world.y-shadePos.y)));
  c*=1.-.48*contact;
 }
 if(grid>2.5){
  float scan=.5+.5*sin(world.y*42.-sceneTime*6.);
  c*=.67+.33*scan;
  c+=tint*.12*scan;
 }
 float fog=1.-exp(-max(depth,0.)*.019);
 gl_FragColor=vec4(mix(c,atmosphere,fog),1.);
}`;
function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
let prog=gl.createProgram();gl.attachShader(prog,shader(gl.VERTEX_SHADER,vs));gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
let verts=[],norms=[];
const faces=[
[[1,0,0],[[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[.5,-.5,.5]]],
[[-1,0,0],[[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-.5,-.5,-.5]]],
[[0,1,0],[[-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5]]],
[[0,-1,0],[[-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5]]],
[[0,0,1],[[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[-.5,-.5,.5]]],
[[0,0,-1],[[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[.5,-.5,-.5]]]];
for(let [n,f] of faces)for(let i of [0,1,2,0,2,3]){verts.push(...f[i]);norms.push(...n)}
// A shared rounded-edge cube for armor and structural panels.
const bevelStart=verts.length/3;
for(let [axis,f] of faces){
 let fixed=axis.findIndex(v=>v!==0),u=(fixed+1)%3,v=(fixed+2)%3;
 function corner(a,b){
  let p=[0,0,0];p[fixed]=axis[fixed]*.5;p[u]=a;p[v]=b;
  let inner=p.map(x=>Math.max(-.43,Math.min(.43,x))),delta=p.map((x,i)=>x-inner[i]);
  let len=Math.hypot(...delta)||1,n=delta.map(x=>x/len);
  return [inner.map((x,i)=>x+n[i]*.07),n]
 }
 let cuts=[-.5,-.43,.43,.5];
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
  let q=[corner(cuts[a],cuts[b]),corner(cuts[a+1],cuts[b]),corner(cuts[a+1],cuts[b+1]),corner(cuts[a],cuts[b+1])];
  for(let i of [0,1,2,0,2,3]){verts.push(...q[i][0]);norms.push(...q[i][1])}
 }
}
const bevelCount=verts.length/3-bevelStart;
for(let [name,data] of [["p",verts],["n",norms]]){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);let a=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0)}
let U={};for(let n of ["center","size","eye","angle","aspect","tint","glow","grid","turn","tilt","shadePos","atmosphere","surfaceKind","sceneTime"])U[n]=gl.getUniformLocation(prog,n);
function box(x,y,z,w,h,d,c,g=0,grid=0,turn=0,tilt=0){gl.uniform1f(U.turn,turn);gl.uniform1f(U.tilt,tilt);gl.uniform3f(U.center,x,y,z);gl.uniform3f(U.size,w,h,d);gl.uniform3fv(U.tint,reality?.event==="blackout"&&!practiceActive&&g<.5?c.map(v=>v*.18):c);gl.uniform1f(U.glow,g);gl.uniform1f(U.grid,grid);gl.drawArrays(gl.TRIANGLES,grid===4?12:grid===2||grid===3?bevelStart:0,grid===4?6:grid===2||grid===3?bevelCount:36)}
function renderContactShadows(){
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 for(let [x,z,w,h,d] of blocks){
  if(Math.hypot(x-player.x,z-player.z)>30||terrainY(x,z)!==0)continue;
  box(x-h*.16,.045,z-h*.12,w+1.1+h*.32,.01,d+1.1+h*.24,dark,0,4)
 }
 for(let e of enemies)if(!e.dead&&Math.hypot(e.x-player.x,e.z-player.z)<20)
  box(e.x-.15,terrainY(e.x,e.z)+.045,e.z-.1,1.35,.01,1.55,dark,0,4);
 let y=terrainY(player.x,player.z);
 box(player.x-.17,y+.046,player.z-.12,1.55,.01,1.75,dark,0,4);
 gl.depthMask(true);gl.disable(gl.BLEND)
}
gl.enable(gl.DEPTH_TEST);
const cyan=[.13,.85,1],pink=[1,.16,.38],violet=[.59,.28,1],dark=[.11,.18,.28],steel=[.19,.28,.39],gold=[1,.68,.19];
const blocks=[[-10,-9,3,2.4,3],[9,-10,3,2.7,3],[-12,4,3,2,4],[12,4,3,2,4],[-6,11,3,2.3,3],[7,12,3,2.5,3],[0,-5,3,1.6,3],
 [-23,-22,4,2.6,4],[0,-24,4,2.2,3],[22,-22,4,2.6,4],
 [-24,-7,3,2.2,5],[24,-7,3,2.4,5],[-24,16,4,2.4,4],[24,16,4,2.4,4],
 [-14,24,4,2.2,3],[1,25,4,2.2,3],[15,24,4,2.2,3],
 [-41,-40,5,3,4],[-24,-42,4,2.5,5],[-7,-41,4,2.5,4],[12,-42,5,3,4],[36,-40,4,2.6,5],
 [-43,-24,4,2.8,5],[-42,-5,5,2.5,4],[-43,15,4,2.8,5],[-40,36,5,2.8,4],
 [-24,42,4,2.5,5],[-5,41,5,3,4],[15,42,4,2.5,5],[38,40,5,3,4],
 [43,-23,4,2.8,5],[42,-4,5,2.5,4],[43,16,4,2.8,5],
 [-33,-32,3,2,3],[30,-32,3,2,3],[-33,31,3,2,3],[32,30,3,2,3],
 [-34,3,3,2,4],[34,3,3,2,4],[5,-33,4,2,3],[5,34,4,2,3]];
const limit=51, orange=[1,.36,.08];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), rand=(a,b)=>a+Math.random()*(b-a);
function isTouchBack(x,z){return z>.08&&Math.abs(x)<Math.max(.18,z*.65)}
const initialBlocks=blocks.map(b=>b.slice());
let practiceActive=false,practiceSnapshot=null,practiceUI=null,practiceReturn="menu",practiceGoals=new Set(),practiceSpawnT=0;
let practiceWalls=[],practiceBeacon=null,practiceHazardIndex=0,practiceHazardT=0,practiceGates=[],practiceGateIndex=0,practicePlatform=null,practiceRewindMission=null;
let runRecord=0,recordCelebrated=false;
let adv=null;
function resetAdvanced(){adv={kills:0,chainT:0,over:0,combos:0,comboT:0,wallT:0,wallY:0,wallLock:0,wallKick:false,portalT:0,portalInside:false,zone:"",drops:[],history:[],histT:0,usage:{arc:0,pulse:0,nova:0},rare:0,shieldT:0,echoWardT:0,echoWardSpawnAt:0,rewindFx:0}}
resetAdvanced();
let defeated=0,dashHits=new Set(),attackFx=[],floaters=[];
let endlessGate=25,hudPanel="",mouseUiReleased=false;
// Keep the optional field views in one responsive, dismissible panel.
const fieldViews={map:document.querySelector(".mapbox"),details:document.querySelector(".right"),help:$("fieldHelp")};
for(let view of Object.values(fieldViews)){
 $("fieldPanelBody").append(view);
 view.hidden=true
}
function closeMoreMenu(){
 $("mobileMoreMenu").hidden=true;
 $("mobileMoreBtn").setAttribute("aria-expanded","false")
}
function setHudPanel(name){
 if(name==="powers")return;
 hudPanel=hudPanel===name?"":name;
 for(let [key,cls,id] of [["map","hudMap","hudMapBtn"],["details","hudDetails","hudDetailsBtn"],["help","hudHelp","hudHelpBtn"]]){
  document.body.classList.toggle(cls,hudPanel===key);
  $(id).setAttribute("aria-pressed",String(hudPanel===key));
  fieldViews[key].hidden=hudPanel!==key
 }
 $("fieldPanel").hidden=!hudPanel;
 document.body.classList.toggle("fieldViewOpen",!!hudPanel);
 $("coach").hidden=!!hudPanel;
 if(hudPanel==="help"){
  $("fieldHelpMove").textContent=touchDevice?"Drag anywhere on the left half to move. Pull down to backpedal; use the right half with a second finger to look.":"WASD / arrow keys move. S / Down backpedals without turning.";
  $("fieldHelpLook").textContent=touchDevice?"Tap power buttons while moving. The four main powers stay at the right edge.":"Click the arena to capture mouse look. Press Tab to release it for HUD buttons; click the arena to capture again."
 }
 if(hudPanel){
  $("fieldPanelTitle").textContent=({map:"Map",details:"Stats",help:"Help"})[hudPanel];
  keys={};virtualKeys.clear();clearTouchControls();arcHeld=false;arcFiring=false;
  mouseUiReleased=true;document.body.classList.add("uiCursor");releaseMouse();drawMap();fitFieldPanel()
 }
 closeMoreMenu();
 $("closeHudPanelBtn").hidden=!hudPanel
}
function fitFieldPanel(){
 let panel=$("fieldPanel");
 if(!touchDevice||panel.hidden)return;
 let available=Math.max(1,Math.min(innerHeight,window.visualViewport?.height||innerHeight)-64);
 panel.style.setProperty("--field-fit",String(Math.min(1,available/Math.max(1,panel.offsetHeight))))
}
window.addEventListener("resize",fitFieldPanel);
window.visualViewport?.addEventListener("resize",fitFieldPanel);
function resetHudPanel(){
 if(hudPanel)setHudPanel(hudPanel);
 closeMoreMenu()
}
$("hudMapBtn").onclick=()=>setHudPanel("map");
$("hudPowersBtn").onclick=()=>setHudPanel("powers");
$("hudDetailsBtn").onclick=()=>setHudPanel("details");
$("hudHelpBtn").onclick=()=>setHudPanel("help");
$("mobileMoreBtn").onclick=()=>{
 let open=$("mobileMoreMenu").hidden;
 if(open&&hudPanel)setHudPanel(hudPanel);
 $("mobileMoreMenu").hidden=!open;
 $("mobileMoreBtn").setAttribute("aria-expanded",String(open))
};
$("mobileMapBtn").onclick=()=>setHudPanel("map");
$("mobileStatsBtn").onclick=()=>setHudPanel("details");
$("mobileHelpBtn").onclick=()=>setHudPanel("help");
$("closeHudPanelBtn").onclick=()=>{if(hudPanel)setHudPanel(hudPanel)};
$("fieldPanelClose").onclick=()=>{if(hudPanel)setHudPanel(hudPanel)};
$("mobileFullscreenBtn").onclick=()=>{toggleMobileFullscreen();$("mobileMoreMenu").hidden=true;$("mobileMoreBtn").setAttribute("aria-expanded","false")};
$("fullscreenBtn").onclick=toggleMobileFullscreen;
async function toggleMobileFullscreen(){
 if(document.fullscreenElement){try{await document.exitFullscreen()}catch{};return}
 try{await document.documentElement.requestFullscreen({navigationUI:"hide"})}catch{try{await document.documentElement.requestFullscreen()}catch{}}
 if(touchDevice)try{await screen.orientation?.lock?.("landscape")}catch{}
}
function syncFullscreenButtons(){let label=document.fullscreenElement?"⛶ Exit fullscreen":"⛶ Fullscreen";$("fullscreenBtn").textContent=label;$("mobileFullscreenBtn").textContent=document.fullscreenElement?"Exit fullscreen":"Fullscreen"}
document.addEventListener("fullscreenchange",syncFullscreenButtons);
let arcFiring=false,arcHeld=false,arcRepeat=0,arcPointerId=null,runCheckpoint=null,checkpointMark=0,damageDirT=0,damageAngle=0;
let renderScale=1,frameAverage=1/60,fxBudget=1;
let moveVelocity={x:0,z:0},keyLookVelocity=0,keyPitchVelocity=0,lookInputT=0,steerYaw=Math.atan2(-12,22),steerRate=0;
const mobileUA=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent||"")||
 (navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
// maxTouchPoints alone misclassifies touch laptops as phones and removes their
// mouse controls. Prefer the primary pointer type plus a real mobile UA.
const touchDevice=Boolean(window.matchMedia?.("(pointer: coarse)")?.matches||mobileUA);
let controlStyle=touchDevice?"buttons":"mouse",virtualKeys=new Map(),buttonLookWasActive=false,touchMove={x:0,z:0},touchMovePointer=null,touchLookPointer=null,touchLookPoint={x:0,y:0},touchOrigin={x:0,y:0};
let touchLookHold=0,touchDirectionAngle=null;
let touchSteer={x:0,z:0},touchLookPending={x:0,y:0};
let camYaw=Math.atan2(-12,22),lookYaw=camYaw,moveBasis=camYaw,inputSig="",camMotion={v:0,dir:1},playerFace=-Math.PI/2,playerTurn={v:0,dir:1},boom=1,cameraDt=0,stride=0,walkBlend=0,travel=0,footprints=[],footT=0,tryingMove=false,cue="",cueT=0,milestones=[],milestoneT=0,collected=0,reinforceT=12,orbiting=false,orbitX=0,orbitY=0,mouseLastX=0,mouseLastY=0,mouseHasPoint=false,lookPitch=.4,camPitch=.4,mouseLocked=false,hadLock=false,manualView=false,mouseLookPendingX=0,mouseLookPendingY=0,pressure=1,cycleT=11,relocations=[],relocateCount=0,shiftPlanned=false;
let mode="menu",runType="endless",stage=1,score=0,best=0,stageTime=24,total=0,hp=100,combo=1,comboTime=0;
let resultTransitionTimer=0,resultTransitionToken=0;
let endlessBreakTimer=0,endlessBreakUntil=0;
function isEndlessRun(){return runType==="endless"&&!practiceActive&&!relayMode}
function maxHealth(){let base=isEndlessRun()?150+Math.min(100,Math.floor(Math.max(0,stage-1)/5)*10):100;return base+(mods.armor||0)*20}
function cancelEndlessTaskBreak(){if(endlessBreakTimer){clearInterval(endlessBreakTimer);endlessBreakTimer=0}endlessBreakUntil=0;let screen=$("endlessTaskBreak");if(screen)screen.hidden=true}
function startEndlessTaskBreak(healed=0){
 cancelEndlessTaskBreak();let screen=$("endlessTaskBreak");if(!screen)return;
 let countdown=$("endlessBreakCountdown"),heal=$("endlessBreakHeal");
 heal.hidden=healed<=0;heal.textContent=healed>0?"Health +"+healed:"";
 let end=Date.now()+4000;endlessBreakUntil=end;screen.hidden=false;
 let update=()=>{let left=Math.max(0,end-Date.now());countdown.textContent=left>0?"Keep moving · next task in "+Math.ceil(left/1000)+"s":"Next task ready";if(left<=0){cancelEndlessTaskBreak();setCue("New task · go");hud()}};
 update();endlessBreakTimer=setInterval(update,100)
}
const supportPowerChoices=[
 {id:"pulse",name:"Stun pulse",detail:"Stun nearby Hunters for a moment.",code:"KeyE"},
 {id:"slow",name:"Time field",detail:"Slow nearby Hunters and hazards.",code:"KeyQ"},
 {id:"nova",name:"Nova burst",detail:"Damage nearby Hunters and briefly stun them.",code:"KeyR"},
 {id:"gravity",name:"Gravity pull",detail:"Pull visible Hunters close and interrupt them.",code:"KeyB"},
 {id:"ultimateSkill",name:"Timeline break",detail:"Spend full charge to stop threats.",code:"KeyX"}
];
let selectedSupportPowers=[];
let player={x:0,z:8},enemies=[],hazards=[],particles=[],keys={},cool={},jumpT=0,jumpDuration=.9,airBase=0,doubleUsed=false,dashT=0,slideT=0,slideCooldown=0,dashDir={x:0,z:-1},facing={x:0,z:-1},inv=0,slowT=0,charge=0,mods={},spawnT=0,eventT=0,flowT=0,flow=[],last=0,visualT=0,muted=false,audio=null,overlayKind="menu";
try{best=Number(localStorage.getItem("echo-survival-best")||0);muted=localStorage.getItem("echo-survival-muted")==="1"}catch{}
function save(){try{localStorage.setItem("echo-survival-best",String(best));localStorage.setItem("echo-survival-muted",muted?"1":"0")}catch{}}
function initAudio(){
 if(!audio){try{let Audio=window.AudioContext||window.webkitAudioContext;if(Audio)audio=new Audio()}catch{}}
 if(!audio)return Promise.resolve(false);
 if(audio.state==="suspended"||audio.state==="interrupted"){
  try{return audio.resume().then(()=>audio.state==="running").catch(()=>false)}catch{return Promise.resolve(false)}
 }
 return Promise.resolve(audio.state==="running")
}
// Browsers require a user gesture before audio can start.
function unlockGameAudio(){if(!muted)initAudio()}
document.addEventListener("pointerdown",unlockGameAudio,true);
document.addEventListener("keydown",unlockGameAudio,true);

function tone(freq,dur=.12,type="sine",vol=.045,end=freq,ui=false){vol*=ui?(meta.uiVolume??.7):(meta.sfxVolume??.8);if(vol<=0||muted||!audio||audio.state!=="running")return;let t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,end),t+dur);g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur+.02)}
function sfx(name){switch(name){
case "click":tone(440,.1,"sine",.035,600,true);break;
case "warn":tone(340,.12,"triangle",.025,440);break;
case "danger":tone(100,.24,"sawtooth",.035,55);break;
case "dash":tone(180,.16,"triangle",.05,800);break;
case "jump":tone(350,.16,"sine",.04,660);break;
case "pulse":tone(450,.24,"triangle",.05,90);break;
case "shield":tone(320,.34,"sine",.05,120);break;
case "clone":tone(560,.32,"sine",.04,300);break;
case "blink":tone(260,.14,"sawtooth",.035,980);break;
case "slow":tone(650,.4,"sine",.045,190);break;
case "hit":tone(160,.3,"sawtooth",.06,55);break;
case "near":tone(800,.1,"sine",.035,1100);break;
case "stage":tone(440,.2,"triangle",.045,660);setTimeout(()=>tone(660,.27,"triangle",.045,990),120);break;
case "arc":tone(720,.18,"triangle",.045,240);break;
case "burst":tone(130,.3,"sawtooth",.035,520);break;
case "nova":tone(220,.5,"triangle",.07,880);break;
default:tone(440,.1,"sine",.035,600);
}}
function soundLabel(){$("sound").textContent=muted?"♪ Sound off":"♪ Sound on"}
$("sound").onclick=()=>{muted=!muted;if(!muted){initAudio().then(ok=>{if(ok&&!muted)sfx("click")})}soundLabel();save()};soundLabel();
function blocked(x,z,r=.38){return Math.abs(x)>limit-r||Math.abs(z)>limit-r||blocks.some(([a,b,w,h,d])=>Math.abs(x-a)<w/2+r&&Math.abs(z-b)<d/2+r)}
// Solid cover blocks effects along a 3D segment between two points.
function coverBetween(a,b,ay=1,by=1,ignore=null){
 let from=[a.x,ay,a.z],to=[b.x,by,b.z];
 return blocks.some(b=>{
  if(b===ignore)return false;
  let [x,z,w,h,d]=b;
  let lo=[x-w/2+.025,.025,z-d/2+.025],hi=[x+w/2-.025,h-.025,z+d/2-.025],enter=0,exit=1;
  for(let axis=0;axis<3;axis++){
   let v=to[axis]-from[axis];
   if(Math.abs(v)<1e-8){if(from[axis]<lo[axis]||from[axis]>hi[axis])return false;continue}
   let t1=(lo[axis]-from[axis])/v,t2=(hi[axis]-from[axis])/v;
   if(t1>t2){let tmp=t1;t1=t2;t2=tmp}
   enter=Math.max(enter,t1);exit=Math.min(exit,t2);
   if(enter>=exit)return false
  }
  return exit>0&&enter<1
 })
}
// Keep Arc replay validation identical in Campaign, Endless, and Practice.
// A mission barrier must not count as cover against the attack recorded for
// that same barrier; unrelated arena cover still blocks the replay.
const arcStrikeRange=8,arcStrikeMinDot=Math.cos(Math.PI*40/180);
function arcFrameAim(frame){
 if(Number.isFinite(frame?.aimX)&&Number.isFinite(frame?.aimZ)){
  let n=Math.hypot(frame.aimX,frame.aimZ)||1;return {x:frame.aimX/n,z:frame.aimZ/n}
 }
 if(Number.isFinite(frame?.face))return {x:Math.cos(frame.face),z:Math.sin(frame.face)};
 return null
}
function arcFrameFacingTarget(frame,target,range=arcStrikeRange){
 let dx=target.x-frame.x,dz=target.z-frame.z,d=Math.hypot(dx,dz);
 if(d<1.15)return true;
 if(d>=range)return false;
 let aim=arcFrameAim(frame);return !!aim&&(dx*aim.x+dz*aim.z)/d>=arcStrikeMinDot
}
function echoArcFrameHitsTarget(frame,target,range=arcStrikeRange){
 if(!frame||!target||frame.action!=="KeyF"||!arcFrameFacingTarget(frame,target,range))return false;
 return !coverBetween(frame,target,1,1,target.echoMissionWall?target.block:null)
}
function echoArcFrameHitsTargets(frame,targets,range=arcStrikeRange){
 let live=(targets||[]).filter(target=>!target.dead);
 return live.length>0&&live.every(target=>echoArcFrameHitsTarget(frame,target,range))
}
function hazardCovered(h,p){
 let source=h.type==="sweep"?(h.axis==="x"?{x:-h.dir*limit,z:p.z}:{x:p.x,z:-h.dir*limit}):h;
 return coverBetween(source,p,.45,.85)
}
function playerInCover(){
 return enemies.some(e=>dist(e,player)<14&&coverBetween(e,player))||
  hazards.some(h=>h.age>=h.warn&&Math.abs(hazardGap(h,player))<2&&hazardCovered(h,player))
}
function move(o,dx,dz,r=.38){
 function allowed(x,z){
  if(o===player&&expState?.secretRoom&&dist({x,z},expState.room)>2.8)return false;
  let stair=x>=-19.5&&x<=-8.5&&z>=-40.5&&z<=-25.5;
  return (!blocked(x,z,r)||(o===player&&phaseT>0&&Math.abs(x)<=limit-r&&Math.abs(z)<=limit-r))&&(o!==player||terrainY(x,z)<=terrainY(o.x,o.z)+jumpHeight()+adv.wallY+(stair?1.05:.65))
 }
 if(allowed(o.x+dx,o.z))o.x+=dx;
 if(allowed(o.x,o.z+dz))o.z+=dz
}
function burst(x,z,c,n=12){n=Math.min(Math.ceil(n*fxBudget),Math.max(0,450-particles.length));for(let i=0;i<n;i++)particles.push({x,z,y:.4,vx:rand(-3,3),vz:rand(-3,3),vy:rand(1,5),life:rand(.3,.75),c})}
function setCue(text,seconds=1.6){cue=text;cueT=seconds}
function checkPersonalBest(){
 if(practiceActive||recordCelebrated||runRecord<=0||score<=runRecord)return;
 recordCelebrated=true;banner("NEW PERSONAL BEST! · KEEP GOING");eventT=4;
 tone(523,.16,"triangle",.055,659);
 setTimeout(()=>tone(659,.16,"triangle",.055,784),130);
 setTimeout(()=>tone(784,.3,"triangle",.055,1046),260);
 burst(player.x,player.z,gold,28);setCue("Personal best! Keep going",3)
}
// One transient message lane keeps the HUD from showing the same event twice.
function banner(s){$("banner").textContent="";eventT=2.1;flowNotice(s,2.1)}
function threatLevel(){return runType==="endless"?stage:stage+pressure-1}
function threatName(){let t=threatLevel();return t<3?"I · LOW":t<5?"II · RISING":t<8?"III · HIGH":t<11?"IV · CRITICAL":"V · EXTREME"}
function turnAngle(current,target,state,dt,omega=7,maxSpeed=5){
 let delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));
 // Keep a stable turning direction when the target is directly behind.
 if(Math.abs(Math.abs(delta)-Math.PI)<.025)delta=Math.abs(delta)*(state.v?Math.sign(state.v):state.dir);
 if(Math.abs(delta)<.0001&&Math.abs(state.v)<.001){state.v=0;return current}
 state.v=clamp(state.v+(omega*omega*delta-2*omega*state.v)*dt,-maxSpeed,maxSpeed);
 let step=state.v*dt;
 if(step*delta>0&&Math.abs(step)>Math.abs(delta)){state.v=0;return current+delta}
 if(Math.abs(step)>.0001)state.dir=Math.sign(step);
 return current+step
}
function desiredHunters(){
 if(runType==="endless")return Math.min(24,1+Math.floor(stage/2));
 return Math.min(24,1+Math.floor((total+.1)/12)+Math.floor((stage-1)/3))
}
function progressEndless(dt){}
function advanceEndlessTask(){
 let before=endlessPhase();stage++;pressure=stage;cycleT=Infinity;shiftPlanned=false;relocations=[];
 if(stage%5===0)endlessDirector.bossPending=true;
 let after=endlessPhase();banner("ENDLESS LEVEL "+stage+" · NEW TASK");
 if(after!==before)flowNotice("ENDLESS PHASE · "+after.name.toUpperCase()+" TASKS",2.2);
 sfx("stage")
}
function addEnemy(i){
 let pts=[];
 for(let j=0;j<8;j++){let a=j*Math.PI/4;pts.push([clamp(player.x+Math.cos(a)*12,-limit+2,limit-2),clamp(player.z+Math.sin(a)*12,-limit+2,limit-2)])}
 if(i>=8)for(let j=0;j<35;j++){let a=rand(0,Math.PI*2),r=rand(13,24);pts.unshift([clamp(player.x+Math.cos(a)*r,-limit+2,limit-2),clamp(player.z+Math.sin(a)*r,-limit+2,limit-2)])}
 let order=i<8?pts.slice(i).concat(pts.slice(0,i)):pts;
 let valid=order.filter(([x,z])=>!blocked(x,z,.55)&&dist({x,z},player)>7&&enemies.every(e=>dist(e,{x,z})>1.8));
 let [x,z]=valid[0]||order.filter(([a,b])=>!blocked(a,b,.55)).sort((a,b)=>dist({x:b[0],z:b[1]},player)-dist({x:a[0],z:a[1]},player))[0]||[-16,-16];
 enemies.push({x,z,shield:!practiceActive&&threatLevel()>=6&&Math.random()<.22?["arc","pulse","nova"][Math.floor(rand(0,3))]:null,hp:90,maxHp:90,boss:false,dead:false,hitT:0,stun:1.2,phase:rand(0,6),face:0,faceTarget:0,turnState:{v:0,dir:1},wind:0,lunge:0,attackCD:rand(3,6),role:i%3});decorateEnemy(enemies[enemies.length-1],i)
}
function beginStage(){
 if(runType==="staged"){campaignBeginLevel(stage);return}
 checkpointMark=0;configureWorld();realityStart();reality.echoTask=true;
 reality.eventT=Infinity;reality.memoryT=Infinity;reality.spawnT=Infinity;reality.openAt=Infinity;
 endlessDirector=newDirector();endlessDirector.opening=["breach"];endlessDirector.recent=["eliminate"];
 endlessDirector.issued=1;endlessDirector.completed=0;
 expState={main:null,risk:null,rest:0,secretFound:true,hurt:false,completed:false,
  secretRoom:false,arena:null,openingT:3.5};
 let first=nextEndlessObjective("eliminate",1);first.goal=1;first.progress=0;first.started=true;first.spawnCD=2.8;
  expState.main=first;setTaskSupportPowers(first,1);
 stageTime=Infinity;spawnT=Infinity;reinforceT=Infinity;cycleT=Infinity;
 hazards=[];enemies=[];flowT=0;
 banner("FIRST HUNTER · DEFEAT IT");sfx("stage")
}
function applySelectedSupportPowers(){
 for(let option of supportPowerChoices){let button=$(option.id);button.hidden=!selectedSupportPowers.includes(option.id)}
 let group=document.querySelector(".supportGroup");if(group)group.hidden=selectedSupportPowers.length===0;
 $("expPowers").hidden=true
}
function supportPowerIdsForTask(o,level=stage){
 if(isEndlessRun())return supportPowerChoices.map(v=>v.id);
 if(runType==="staged"&&level<=10){
  return ({1:[],2:[],3:[],4:["pulse"],5:["slow"],6:["pulse","slow","nova"],7:["gravity"],8:["pulse","nova","ultimateSkill"],9:["pulse","nova","ultimateSkill"],10:["pulse","nova","gravity","ultimateSkill"]})[level]||[]
 }
 let profiles={echoLink:["pulse"],evade:["slow"],breach:["pulse","nova"],eliminate:["pulse","nova","gravity"],hunt:["gravity","pulse"],powerhunt:["pulse","nova","gravity","ultimateSkill"],counterhunt:["pulse","slow","nova"],streak:["pulse","nova"],ambush:["gravity","nova","pulse"],gates:["slow","gravity"],sequence:["slow"],survey:["slow"],supply:["gravity"],patrol:["pulse","gravity"],sync:["slow","pulse"],salvage:["gravity","pulse"],intercept:["slow","nova"],hold:["pulse","slow"]};
 let ids=(profiles[o?.type]||["pulse","slow"]).slice();
 if(o?.bossGate||level%10===0)ids=["pulse","nova","gravity","ultimateSkill"];
 if(o?.type==="counterhunt"&&!o?.bossGate)return ["pulse","nova"];
 let cap=runType==="endless"?Math.min(4,2+Math.floor(Math.max(0,level-1)/6)):Math.min(4,1+Math.floor(((level-1)%10)/3));
 return ids.slice(0,cap)
}
function setTaskSupportPowers(o,level=stage){selectedSupportPowers=supportPowerIdsForTask(o,level);applySelectedSupportPowers()}
function markPowerLessonUsed(id){
 let o=expState?.main;
 let rewindMission=runType==="staged"?o?.rewindMission:null;
 if(rewindMission?.active&&!rewindMission.done&&rewindMission.power===id&&total>=rewindMission.startedAt){
  rewindMission.powerUsedAt=total;
  flowNotice("REWIND ROUTE · "+campaignRewindPowerName(id).toUpperCase()+" RECORDED",1.5)
 }
 let actionCode=({arc:"KeyF",dash:"ShiftLeft",jump:"Space",slide:"KeyZ"})[id];
 if(actionCode&&reality)reality.lastAction=actionCode;
 if(runType!=="staged"||!o)return;
 campaignSyncPowerLessons(o,stage);
 if(!o.powerLessons.includes(id))return;
 if(o.lessonTrial?.type==="echo"&&o.lessonTrial.power===id&&!o.lessonTrial.hit)return;
 if(id==="rewind"&&o.type!=="echoLink"&&!o.rewindMission?.done)return;
 o.powerLessonUsed||={};if(o.powerLessonUsed[id])return;
 o.powerLessonUsed[id]=true;if(o.lessonTrial?.power===id)o.lessonTrial.used=true;
 let name=({rewind:"Rewind + Echo",arc:"Arc Strike",dash:"Dash",jump:"Jump",slide:"Slide",pulse:"Stun Pulse",slow:"Time Field",nova:"Nova Burst",gravity:"Gravity Pull",ultimateSkill:"Timeline Break"})[id]||id;
 setCue("Power lesson complete · "+name)
}
function powerLessonInstruction(o){
 if(o?.requiredTaskPower==="pulse")return touchDevice?"Follow orange marks. Tap Stun Pulse to break each barrier.":"Follow orange marks. Break each barrier with Stun Pulse (E).";
 if(o?.requiredTaskPower==="nova")return touchDevice?"Defeat the Hunters with Nova Burst.":"Defeat the Hunters with Nova Burst (R).";
 let remaining=(o?.powerLessons||[]).filter(id=>!o.powerLessonUsed?.[id]);
 if(!remaining.length&&!(o?.lessonTrial?.type==="echo"&&o.lessonTrial.hit))return "";
 let names=({rewind:"Rewind + Echo",arc:"Arc Strike",dash:"Dash",jump:"Jump",slide:"Slide",pulse:"Stun Pulse",slow:"Time Field",nova:"Nova Burst",gravity:"Gravity Pull",ultimateSkill:"Timeline Break"});
 let keys={rewind:"C",arc:"F",dash:"Shift",jump:"Space",slide:"Z",pulse:"E",slow:"Q",nova:"R",gravity:"B",ultimateSkill:"X"};
 let id=o?.lessonTrial?.power||(o?.type==="evade"?campaignPendingManeuverLesson(o):null)||remaining[0],trial=o?.lessonTrial;
 // Level 2 teaches Dash with a marked Hunter after the dodge objective. Keep
 // the blast wording only for the actual evade task/hazard trial; an Echo
 // combat trial must explain the Dash → Arc Strike sequence instead.
 if(o?.type==="evade"&&trial?.type!=="echo"){
  if(trial?.type==="hazard"&&trial.hit)return "Nice dodge. Move clear and watch for the next warning circle.";
  let move=id==="dash"?"Dash through it":id==="jump"?"Jump over it":id==="slide"?"Slide through it":"Move clear of it";
  let key=id==="dash"?" (Shift)":id==="jump"?" (Space)":id==="slide"?" (Z)":"";
  return "Dodge the orange warning circles. When one turns red, "+move+key+".";
 }
 if(trial?.type==="hazard"&&trial.hit)return "Good dodge. Wait for the blast to fade before the next lesson.";
 if(trial?.type==="echo"&&trial.hit){
  if(id==="dash")return touchDevice?"Dash landed. Finish the stunned Hunter with Arc Strike.":"Dash landed. Finish the stunned Hunter with Arc Strike (F).";
  if(id==="gravity")return touchDevice?"Gravity Pull worked. Finish the pulled Hunter with Arc Strike.":"Gravity Pull worked. Finish the pulled Hunter with Arc Strike (F).";
  if(id==="slow")return "Good. You hit the Hunter inside your Time Field. Finish it before the field fades.";
  return "Power hit confirmed. Finish the marked Hunter to complete this lesson.";
 }
 if(id==="dash")return touchDevice?"Dash into the marked Hunter to interrupt it, then finish it with Arc Strike.":"Dash into the marked Hunter (Shift) to interrupt it, then finish it with Arc Strike (F).";
 if(id==="jump")return touchDevice?"Stay near the orange warning circle. Jump as it flashes to dodge the blast.":"Stay near the orange warning circle. Jump (Space) as it flashes to dodge the blast.";
 if(id==="slide")return touchDevice?"Stay near the orange warning circle. Slide as it flashes to pass the blast safely.":"Stay near the orange warning circle. Slide (Z) as it flashes to pass the blast safely.";
 if(id==="arc")return touchDevice?"Face the marked Hunter and tap Arc Strike to hit it, then finish it.":"Face the marked Hunter and use Arc Strike (F) to hit it, then finish it.";
 if(id==="pulse")return touchDevice?"Get close to the marked Hunter. Tap Stun Pulse to interrupt it, then strike.":"Get close to the marked Hunter. Use Stun Pulse (E) to interrupt it, then strike.";
 if(id==="slow")return touchDevice?"Use Time Field near the marked Hunter, then hit it before the field fades.":"Use Time Field (Q) near the marked Hunter, then hit it before the field fades.";
 if(id==="nova")return touchDevice?"Get close to the marked Hunter and use Nova Burst to hit it.":"Get close to the marked Hunter and use Nova Burst (R) to hit it.";
 if(id==="gravity")return touchDevice?"Pull the marked Hunter toward you, then finish it with Arc Strike.":"Pull the marked Hunter with Gravity Pull (B), then finish it with Arc Strike (F).";
 if(id==="ultimateSkill")return touchDevice?"Get near the marked Hunter and use Timeline Break to hit it.":"Get near the marked Hunter and use Timeline Break (X) to hit it.";
 if(id==="rewind"){
  let seconds=runType==="staged"?campaignRewindSeconds(stage):3;
  return touchDevice?`Move for ${seconds} seconds, then tap Rewind to send your Echo along that route.`:`Move for ${seconds} seconds, then press C to rewind and send your Echo along that route.`
 }
 if(!trial&&o?.progress>=o?.goal){
  if(id==="dash")return touchDevice?"Get ready. A marked Hunter is coming; dash into it, then finish it with Arc Strike.":"Get ready. A marked Hunter is coming; dash into it (Shift), then finish it with Arc Strike (F).";
  if(id==="jump"||id==="slide")return "Get ready. An orange blast will appear; "+(id==="jump"?"jump":"slide")+" when it flashes.";
  return "Get ready. A marked Hunter is coming; use "+names[id]+(touchDevice?"":" ("+keys[id]+")")+" on it."
 }
 return "Use "+names[id]+(touchDevice?"":" ("+keys[id]+")")
}
function cancelResultTransition(){
 if(resultTransitionTimer)clearTimeout(resultTransitionTimer);
 resultTransitionTimer=0;resultTransitionToken++;
 let screen=$("resultInterstitial");if(screen){screen.hidden=true;screen.classList.remove("resultWin","resultFail")}
}
function showResultTransition(kind,title,detail,next){
 cancelResultTransition();let token=resultTransitionToken;
 mode="resultTransition";releaseMouse();keys={};virtualKeys.clear();arcHeld=false;arcFiring=false;arcRepeat=0;
 clearTouchControls();document.body.classList.remove("campaignFailResult","campaignWinResult","runFailResult","runWinResult");
 $("overlay").hidden=true;$("hud").hidden=true;$("expHud").hidden=true;$("pause").hidden=true;$("mobileBriefing").hidden=true;
 let screen=$("resultInterstitial");screen.classList.toggle("resultWin",kind==="win");screen.classList.toggle("resultFail",kind==="fail");
 $("resultEyebrow").textContent=kind==="win"?"LEVEL COMPLETE":"LEVEL FAILED";
 $("resultTitle").textContent=title;$("resultDetail").textContent=detail;
 $("resultGlyph").textContent=kind==="win"?"◈":"×";screen.hidden=false;
 let reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 resultTransitionTimer=setTimeout(()=>{if(token!==resultTransitionToken)return;resultTransitionTimer=0;screen.hidden=true;screen.classList.remove("resultWin","resultFail");next()},reduced?220:1350)
}
function startRun(){if(runType==="endless")clearEndlessCheckpoint();cancelEndlessTaskBreak();cancelResultTransition();document.body.classList.remove("campaignFailResult","campaignWinResult","runFailResult","runWinResult");selectedSupportPowers=[];applySelectedSupportPowers();relayClear();mirrorRun=null;realityClearEvent();reality=null;resetFlowPlay();arcFiring=false;runCheckpoint=null;checkpointMark=0;campaignCheckpointT=9;arcHeld=false;arcRepeat=0;arcPointerId=null;endlessDirector=newDirector();resetHudPanel();peakCombo=1;nextRoute=null;expRunSaved=false;expState=null;phaseT=0;cloneT=0;evolution=false;steerYaw=Math.atan2(-12,22);steerRate=0;moveVelocity={x:0,z:0};keyLookVelocity=0;keyPitchVelocity=0;lookInputT=0;resetAdvanced();initAudio();runRecord=best;recordCelebrated=false;blocks.splice(0,blocks.length,...initialBlocks.map(b=>b.slice()));navDirty=true;pressure=1;endlessGate=25;cycleT=runType==="endless"?Infinity:11;relocations=[];relocateCount=0;shiftPlanned=false;camYaw=Math.atan2(-12,22);lookYaw=camYaw;moveBasis=camYaw;inputSig="";camMotion={v:0,dir:1};playerFace=lookYaw-Math.PI/2;steerYaw=playerFace;playerTurn={v:0,dir:1};boom=1;stride=0;walkBlend=0;travel=0;footprints=[];footT=0;tryingMove=false;cue="";cueT=0;milestones=[];milestoneT=0;collected=0;reinforceT=12;facing={x:Math.cos(playerFace),z:Math.sin(playerFace)};orbiting=false;manualView=controlStyle==="buttons";buttonLookWasActive=false;virtualKeys.clear();clearTouchControls();lookPitch=.4;camPitch=.4;stage=runType==="staged"?campaignStart:1;score=0;total=0;defeated=0;dashHits.clear();attackFx=[];floaters=[];hp=100;combo=1;comboTime=0;charge=0;inv=3.5;slowT=0;jumpT=0;jumpDuration=.9;airBase=0;doubleUsed=false;dashT=0;slideT=0;slideCooldown=0;player={x:0,z:8};enemies=[];hazards=[];particles=[];keys={};cool={dash:0,jump:0,pulse:0,slow:0,arc:0,nova:0,gravity:0,rewind:0};mods={speed:0,armor:0,dash:0,pulse:0,field:0,score:0,power:0};mods[classes[meta.playerClass][2]]++;hp=maxHealth();charge=isEndlessRun()?100:0;mode="playing";$("overlay").hidden=true;$("hud").hidden=false;beginStage();if(runType==="mirror")setTaskSupportPowers({type:"eliminate"},stage);if(runType==="mirror")mirrorStart();captureCheckpoint();campaignSaveCheckpoint(runCheckpoint);if(isEndlessRun())saveEndlessCheckpoint(runCheckpoint);milestoneT=runType==="endless"?18:Infinity;hud();if(runType==="staged")showBriefing(expState.main)}
const endlessCheckpointKey="echo-endless-checkpoint";
function clearEndlessCheckpoint(){try{localStorage.removeItem(endlessCheckpointKey)}catch{}}
function saveEndlessCheckpoint(state){
 if(runType!=="endless"||!state)return;
 try{
  let snapshot=structuredClone(state),targetIndex=snapshot.expState?.main?.target?snapshot.enemies.indexOf(snapshot.expState.main.target):-1;
  let record={type:"endless",version:1,savedAt:Date.now(),stage:snapshot.stage,score:snapshot.score,task:snapshot.expState?.main?.type||"",mainTargetIndex:targetIndex,state:snapshot};
  let encoded=JSON.stringify(record,(k,v)=>v instanceof Set?{__echoSet:[...v]}:typeof v==="number"&&!Number.isFinite(v)?{__echoNumber:String(v)}:v);
  if(encoded.length<4_500_000)localStorage.setItem(endlessCheckpointKey,encoded)
 }catch(error){console.warn("Could not save Endless checkpoint",error)}
}
function endlessCheckpointInfo(){
 try{
  let saved=JSON.parse(localStorage.getItem(endlessCheckpointKey)||"null",(k,v)=>v&&Array.isArray(v.__echoSet)?new Set(v.__echoSet):v&&v.__echoNumber==="Infinity"?Infinity:v&&v.__echoNumber==="-Infinity"?-Infinity:v);
  let state=saved?.state;
  if(saved?.type!=="endless"||saved.version!==1||!state?.player||!Array.isArray(state.layout)||!Array.isArray(state.enemies)||!state.expState?.main)return null;
  if(Number.isInteger(saved.mainTargetIndex)&&saved.mainTargetIndex>=0)state.expState.main.target=state.enemies[saved.mainTargetIndex]||null;
  campaignRelinkCheckpoint(state);return saved
 }catch{return null}
}
function resumeEndlessCheckpoint(){
 let saved=endlessCheckpointInfo();if(!saved)return false;
 runType="endless";campaignStart=1;stage=saved.stage||1;runCheckpoint=saved.state;
 restoreCheckpoint(true);return true
}
function openEndlessResumeDialog(){
 let saved=endlessCheckpointInfo();if(!saved)return false;
 let task=({evade:"Blast Dodge",hunt:"Marked Hunt",eliminate:"Hunter Sweep",ambush:"Hunter Ambush",breach:"Barrier Break",echoLink:"Echo Bait",powerhunt:"Power Trial",streak:"Rapid Hunt",gates:"Gate Run",hold:"Ring Hold"})[saved.task]||"Current task";
 $("endlessResumeSummary").textContent="Checkpoint · Stage "+String(saved.stage||1).padStart(2,"0")+" · "+task+" · Score "+String(Math.floor(saved.score||0)).padStart(6,"0");
 $("endlessResumeDialog").showModal();return true
}
function typedGameTitle(){
 let word=(text,offset)=>Array.from(text,(c,i)=>'<span class="titleLetter" style="--letter:'+(i+offset)+'">'+c+'</span>').join("");
 return '<span class="titleEcho" aria-hidden="true">'+word("Echo",0)+'</span><br><em class="titleSurvival" aria-hidden="true">'+word("Survival",4)+'</em>'
}
function updateStartButton(){if(mode==="menu"||mode==="end"){
 let locked=!campaignEndlessUnlocked(),endless=document.querySelector('[data-mode="endless"]'),note=$("endlessLockNote");
 if(locked&&runType==="endless")runType="staged";
 if(endless){endless.disabled=locked;endless.setAttribute("aria-disabled",String(locked));endless.classList.toggle("locked",locked)}
 if(note)note.hidden=!locked;
 for(let option of document.querySelectorAll("[data-mode]")){
  let selected=option.dataset.mode===runType;option.classList.toggle("selected",selected);option.setAttribute("aria-pressed",String(selected))
 }
 let button=$("primary");button.hidden=false;button.disabled=false;button.onclick=primaryAction;
 button.textContent=runType==="staged"?"Choose Campaign →":endlessCheckpointInfo()?"Resume or start Endless →":"Start Endless →"
}}
function panel(kind,title,desc,button){$("mobileBriefing").hidden=true;document.body.classList.remove("compactPlay");document.body.dataset.overlay=kind;resetHudPanel();$("expHud").hidden=true;$("pause").hidden=true;overlayKind=kind;$("overlay").hidden=false;$("hud").hidden=true;$("title").innerHTML=(kind==="menu"||kind==="end")&&title==="Echo<br><em>Survival</em>"?typedGameTitle():title;
 if(kind==="menu"||kind==="end")$("title").setAttribute("aria-label","Echo Survival");else $("title").removeAttribute("aria-label");
 $("desc").textContent=desc;$("primary").textContent=button;$("primary").hidden=false;$("modes").hidden=kind!=="menu"&&kind!=="end";$("controlSelect").hidden=kind!=="menu"&&kind!=="end";$("upgrade").hidden=true;$("upgrade").classList.remove("upgradeScreen");$("upgrade").replaceChildren();$("record").textContent="PERSONAL BEST · "+String(best).padStart(6,"0");if(kind==="menu"||kind==="end")updateStartButton()}
function endRun(win,failed=false){
 if(demoRun||relayMode){returnToMenu();$("desc").textContent="That run ended. Choose a mode and start again when you’re ready.";return}
 relayClear();if(practiceActive){exitPractice();return}
 if(mirrorRun){
  mode="mirrorRetry";releaseMouse();keys={};arcHeld=false;arcFiring=false;
  panel("mirrorRetry","Run<br><em>ended</em>","Time "+mirrorRun.time.toFixed(1)+"s. Choose what to do next.","Main menu");
  $("primary").onclick=()=>returnToMenu();
  let retry=document.createElement("button");retry.className="choice";retry.textContent="Retry Mirror Run";retry.onclick=()=>{startRun();captureMouse()};
  $("upgrade").hidden=false;$("upgrade").append(retry);$("modes").hidden=true;$("controlSelect").hidden=true;return
 }
 let showFinal=()=>finishRunPanel(win);
 if(win||failed){showResultTransition(win?"win":"fail",win?"CAMPAIGN COMPLETE":"RUN FAILED",win?"You cleared all 100 campaign levels.":"Your run has ended. You can start again from the menu.",showFinal);return}
 showFinal()
}
function finishRunPanel(win){
 document.body.classList.remove("campaignFailResult","campaignWinResult","runFailResult","runWinResult");
 saveRun();mode="end";seedMenuPreviewEnemies();releaseMouse();best=Math.max(best,Math.floor(score));save();sfx(win?"stage":"hit");
 let resultTitle=win?"YOU WIN<br><em>Run complete</em>":"RUN ENDED<br><em>Try again</em>";
 panel("end",resultTitle,win?"Campaign complete · Score "+Math.floor(score)+".":"Score "+Math.floor(score)+". Choose a mode to play again.","");
 $("record").textContent="PERSONAL BEST · "+best;$("modes").hidden=false;$("controlSelect").hidden=false;updateStartButton();
 if(runType==="staged"){$("modes").hidden=true;$("controlSelect").hidden=true;$("primary").textContent="Choose level →";$("primary").onclick=endCampaignToChooser;let menu=document.createElement("button");menu.className="choice";menu.textContent="Return to main menu";menu.onclick=returnToMenu;$("upgrade").hidden=false;$("upgrade").append(menu)}
}
const upgrades=[
["speed","Thrusters","+12% movement speed"],["armor","Phase plating","+20 maximum integrity and heal"],["dash","Quick drive","20% shorter dash cooldown"],["pulse","Wide pulse","+1.5 stun radius"],["field","Long field","+1 second time field"],["score","High voltage","+20% score gain"],["power","Power amplifier","+15% power damage"]];
// End the current mission and reopen the campaign selector without losing the selected level.
function endCampaignToChooser(){
 let level=stage;
 if(mode==="playing"||mode==="paused")endRun(false);
 returnToMenu();runType="staged";
 for(let q of document.querySelectorAll("[data-mode]")){
  let selected=q.dataset.mode==="staged";q.classList.toggle("selected",selected);q.setAttribute("aria-pressed",String(selected))
 }
 updateStartButton();campaignOpenSelect();
 if(campaignLevelUnlocked(level)){campaignSelected=level;campaignRenderSelect()}
}
function returnToMenu(){
 cancelEndlessTaskBreak();
 cancelResultTransition();
 document.body.classList.remove("campaignFailResult","campaignWinResult","runFailResult","runWinResult");
 document.body.classList.remove("demoActive");
 cancelRunEntry();
 if($("demoIntro").open)$("demoIntro").close();
 if($("relayDialog").open)$("relayDialog").close();
 if(relayMode)relayClear();
 demoRun=null;
 if(practiceActive){practiceActive=false;practiceSnapshot=null;practiceUI=null;$("practicePanel").hidden=true}
 realityClearEvent();reality=null;mirrorRun=null;expState=null;enemies=[];hazards=[];
 keys={};virtualKeys.clear();arcHeld=false;arcFiring=false;arcRepeat=0;
 mode="menu";releaseMouse();seedMenuPreviewEnemies();
 runType="endless";for(let q of document.querySelectorAll("[data-mode]")){let selected=q.dataset.mode===runType;q.classList.toggle("selected",selected);q.setAttribute("aria-pressed",String(selected))}
 panel("menu","Echo<br><em>Survival</em>","Move, Rewind to send your Echo along your recent route, then strike the Hunter while it is distracted. Tanks have shields; Blink Hunters teleport; Ranged Hunters mark the floor.","Start Endless →");
 // Always restore the branded home title when leaving a run, practice, or dialog.
 $("title").innerHTML=typedGameTitle();$("title").setAttribute("aria-label","Echo Survival");
 $("modes").hidden=false;$("controlSelect").hidden=false;$("primary").onclick=primaryAction;
}
function chooseUpgrade(){
 let nextLevel=Math.min(100,stage+1);
 showResultTransition("win","LEVEL "+String(stage).padStart(2,"0")+" COMPLETE","Level cleared. Get ready for the next level.",()=>showUpgradeChoices(nextLevel))
}
function continueAfterLevel(nextLevel,upgradeId=null){
 if(upgradeId){mods[upgradeId]++;if(upgradeId==="armor")hp+=20;inv=Math.max(inv,3.5)}
 stage=runType==="staged"?nextLevel:stage+1;pressure=stage;campaignStart=stage;mode="playing";
 $("overlay").hidden=true;$("hud").hidden=false;enemies=[];beginStage();captureCheckpoint();campaignSaveCheckpoint(runCheckpoint);hud();relayHud();
 if(runType==="staged")showBriefing(expState.main);else captureMouse()
}
function showUpgradeChoices(nextLevel){
 mode="upgrade";releaseMouse();keys={};arcHeld=false;arcFiring=false;
 document.body.classList.remove("campaignFailResult","campaignWinResult","runFailResult","runWinResult");
 best=Math.max(best,Math.floor(score));save();
 panel("upgrade",runType==="staged"?"LEVEL "+String(stage).padStart(2,"0")+" COMPLETE":"WAVE CLEARED","Choose an upgrade to carry forward, or continue without one.","");
 let selectedUpgradeId=null;
 $("primary").hidden=false;$("primary").textContent=runType==="staged"?"Next level →":"Next wave →";$("primary").onclick=()=>continueAfterLevel(nextLevel,selectedUpgradeId);$("upgrade").hidden=false;
 $("upgrade").classList.add("upgradeScreen");
 let heading=document.createElement("div");heading.className="upgradeSectionHead";
 let label=document.createElement("b");label.textContent=runType==="staged"?"OPTIONAL UPGRADE FOR LEVEL "+String(nextLevel).padStart(2,"0"):"OPTIONAL RUN UPGRADE";
 let help=document.createElement("span");help.textContent="Select a card, then press Next. Or continue without an upgrade.";heading.append(label,help);$("upgrade").append(heading);
 let cards=document.createElement("div");cards.className="upgradeChoices";$("upgrade").append(cards);
 let pool=shuffleTasks(upgrades.slice()).slice(0,3);
 for(let [id,name,desc] of pool){let b=document.createElement("button");b.type="button";b.className="upcard";b.setAttribute("aria-pressed","false");b.innerHTML="<b>"+name+"</b><span>"+desc+"</span><span>Upgrade rank "+(mods[id]+1)+" · continue to level "+nextLevel+"</span>";b.onclick=()=>{selectedUpgradeId=selectedUpgradeId===id?null:id;for(let card of cards.children){let active=card.dataset.upgrade===selectedUpgradeId;card.classList.toggle("selected",active);card.setAttribute("aria-pressed",String(active))}b.dataset.upgrade=id;let active=selectedUpgradeId===id;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active));help.textContent=active?"Upgrade selected. Press Next to continue.":"Select a card, then press Next. Or continue without an upgrade.";$("primary").textContent=active?"Apply upgrade & continue →":runType==="staged"?"Next level →":"Next wave →"};b.dataset.upgrade=id;cards.append(b)}
 if(runType==="staged"){
  let replayRow=document.createElement("div");replayRow.className="replayLevelRow";
  let replayCopy=document.createElement("div"),replayTitle=document.createElement("b"),replayNote=document.createElement("span");
  replayTitle.textContent="Replay this level";replayNote.textContent="Restart Level "+String(stage).padStart(2,"0")+" from the beginning.";replayCopy.append(replayTitle,replayNote);
  let replay=document.createElement("button");replay.type="button";replay.className="replayLevelButton";replay.textContent="Replay level";replay.setAttribute("aria-label","Replay campaign level "+stage);replay.onclick=()=>campaignLaunchLevel(stage);
  replayRow.append(replayCopy,replay);$("upgrade").append(replayRow)
 }
 // This screen can be taller than the home menu on short landscape displays.
 // Fit it synchronously after its dynamic content is in place so Next never
 // briefly lands below the visible viewport while the observer waits for RAF.
 fitMenuScreens?.()
}
function pause(){arcFiring=false;arcHeld=false;arcRepeat=0;if(mode!=="playing")return;virtualKeys.clear();clearTouchControls();mode="paused";releaseMouse();keys={};panel("paused",practiceActive?"Practice<br><em>paused</em>":"Run<br><em>paused</em>","Resume when you’re ready.","Resume →");let b=document.createElement("button");b.className="choice";b.textContent=practiceActive?"Exit practice":runType==="staged"?"End run · Choose level":"End run";b.onclick=()=>practiceActive?exitPractice():runType==="staged"?endCampaignToChooser():endRun(false);$("upgrade").hidden=false;$("upgrade").append(b);
 if(!practiceActive){
  let menu=document.createElement("button");menu.className="choice";menu.textContent="Return to main menu";menu.onclick=returnToMenu;$("upgrade").append(menu);
 }
 if(mirrorRun&&!practiceActive){
  let retry=document.createElement("button");retry.className="choice";retry.textContent="Restart demo";
  retry.textContent="Restart Mirror Run";retry.onclick=()=>{startRun();captureMouse()};$("upgrade").append(retry)
 }
}
let runEntryFrame=0;
function cancelRunEntry(){
 if(runEntryFrame)cancelAnimationFrame(runEntryFrame);runEntryFrame=0;
 $("runEntry").hidden=true;document.body.classList.remove("enteringRun")
}
function finishRunEntry(){
 cancelRunEntry();if(mode!=="entry")return;
 mode="playing";$("hud").hidden=false;$("pause").hidden=false;
 hud();relayHud();captureMouse()
}
function beginRunEntry(){
 cancelRunEntry();releaseMouse();keys={};virtualKeys.clear();clearTouchControls();
 mode="entry";$("overlay").hidden=true;$("mobileBriefing").hidden=true;$("hud").hidden=true;$("pause").hidden=true;
 let entry=$("runEntry"),reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
 $("entryType").textContent=runType==="staged"?"CAMPAIGN · LEVEL "+String(stage).padStart(2,"0"):"ENDLESS RUN";
 $("entryTitle").textContent=runType==="staged"?"Level "+String(stage).padStart(2,"0")+" · "+objectiveText(expState?.main):"Rift opening";
 entry.hidden=false;document.body.classList.add("enteringRun");
 let elapsed=0,previous=0,duration=reduced?300:1500;
 function step(now){
  if(mode!=="entry")return;
  if(previous&&!(touchDevice&&innerHeight>innerWidth))elapsed+=Math.min(80,now-previous);
  previous=now;
  if(elapsed>=duration){finishRunEntry();return}
  runEntryFrame=requestAnimationFrame(step)
 }
 runEntryFrame=requestAnimationFrame(step)
}
function primaryAction(){
 initAudio();
 if((mode==="menu"||mode==="end")&&runType==="endless"&&!campaignEndlessUnlocked()){
  runType="staged";updateStartButton();campaignOpenSelect();return
 }
 if((mode==="menu"||mode==="end")&&runType==="staged"){campaignOpenSelect();return}
 initAudio();
 if((mode==="menu"||mode==="end")&&runType==="endless"){if(openEndlessResumeDialog())return;startRun();beginRunEntry();return}
 if(mode==="paused"){mode="playing";$("overlay").hidden=true;$("hud").hidden=false;$("pause").hidden=false;hud();relayHud();captureMouse();return}if(mode==="checkpoint"){restoreCheckpoint();return}
 if(mode==="briefing"){$("mobileBriefing").hidden=true;beginRunEntry();return}
 if(mode==="mirrorRetry"||mode==="mirrorEnd"){returnToMenu();return}
 startRun();captureMouse()}
$("primary").onclick=primaryAction;
for(let b of document.querySelectorAll("[data-mode]"))b.onclick=()=>{
 runType=b.dataset.mode;
 for(let q of document.querySelectorAll("[data-mode]")){q.classList.toggle("selected",q===b);q.setAttribute("aria-pressed",String(q===b))}
 updateStartButton();sfx("click")
};
$("helpBtn").onclick=openTutorial;
$("tutorialStart").onclick=openTutorial;
$("guidedDemo").onclick=()=>{closeTutorial();demoOpen()};
$("demoClose").onclick=()=>$("demoIntro").close();
$("demoCancel").onclick=()=>$("demoIntro").close();
$("demoStart").onclick=demoBegin;
$("relayHome").onclick=returnToMenu;
$("relayNext").onclick=()=>{
 if(demoRun){demoAdvance();return}
 if(relayMode?.convergence){convergenceStart();return}
 if(relayMode&&relayMode.index<2){relayStart(relayMode.index+1);return}
 returnToMenu()
};
$("relayDialog").addEventListener("cancel",e=>{e.preventDefault();returnToMenu()});
$("pause").onclick=()=>{if(mode==="paused")$("primary").click();else pause()};
 // Combat feedback and continuous encounters
let flowPlay={streak:0,streakT:0,hitT:0,killT:0,noticeT:0,notice:"",encounterT:0,rival:null};
let lastFlowHudNotice="";
function resetFlowPlay(){
 flowPlay={streak:0,streakT:0,hitT:0,killT:0,noticeT:0,notice:"",encounterT:0,rival:null};lastFlowHudNotice=""
}
function flowNotice(text,t=2){
 flowPlay.notice=text;flowPlay.noticeT=t
}
function flowHit(e,killed){
 if(practiceActive)return;
 flowPlay.hitT=.12;
 if(!killed)return;
 flowPlay.killT=.35;flowPlay.streak++;flowPlay.streakT=5;
 let n=flowPlay.streak;
 if([3,5,8].includes(n)||n>8&&n%5===0){
  let label=n===3?"TRIPLE":n===5?"RAMPAGE":n===8?"UNSTOPPABLE":"STREAK";
   flowNotice(label+" · "+n+" HUNTERS");
  charge=Math.min(100,charge+12);hp=Math.min(maxHealth(),hp+5);
  attackFx.push({kind:"ring",x:e.x,z:e.z,r:4,life:.45,max:.45,c:gold});
  tone(700,.18,"triangle",.04,1000)
 }
}
function flowTick(dt){
 if(relayMode)return;
 for(let k of ["streakT","hitT","killT","noticeT","encounterT"])flowPlay[k]=Math.max(0,flowPlay[k]-dt);
 if(flowPlay.streakT<=0)flowPlay.streak=0;
 if(practiceActive)return;
 let rival=flowPlay.rival;
 if(rival?.dead){
  flowPlay.rival=null;flowNotice("RIVAL DEFEATED · BONUS CHARGE",2.5);
  charge=Math.min(100,charge+25);adv.over=Math.max(adv.over,5)
 }
 if(stage<3||flowPlay.encounterT>0||flowPlay.rival||expState?.risk||expState?.secretRoom)return;
 // Introduce one recognizable elite at a time, with a clear reward.
 let e=enemies.find(v=>!v.dead&&!v.boss&&!v.marked&&dist(v,player)<18);
 if(!e){flowPlay.encounterT=5;return}
 e.rival=true;e.marked=true;e.shield=null;e.maxHp+=45+Math.min(100,stage*4);e.hp=e.maxHp;
 flowPlay.rival=e;flowPlay.encounterT=45;
  flowNotice("RIVAL HUNTER · GOLD MARKER",3);
 sfx("danger")
}
function flowHud(){
 let show=mode==="playing"&&!practiceActive;
 $("combatFeedback").hidden=!show||flowPlay.noticeT<=0;
 $("combatReticle").hidden=!show||flowPlay.hitT<=0&&flowPlay.killT<=0;
 if(show){
  $("combatFeedback").textContent=flowPlay.notice;
  if(flowPlay.noticeT>0&&flowPlay.notice!==lastFlowHudNotice){let node=$("combatFeedback");node.classList.remove("flowToastIn");void node.offsetWidth;node.classList.add("flowToastIn");lastFlowHudNotice=flowPlay.notice}
  $("combatReticle").className=flowPlay.killT>0?"kill":"hit"
 }
}

function shieldPowerLabel(id){
 let labels=touchDevice?{arc:"Arc Strike",pulse:"Stun Pulse",nova:"Nova Burst",ultimate:"Timeline Break",dash:"Dash",jump:"Jump",slide:"Slide",gravity:"Gravity Pull",slow:"Time Field",rewind:"Rewind"}:
  {arc:"Arc Strike (F / click)",pulse:"Stun Pulse (E)",nova:"Nova Burst (R)",ultimate:"Timeline Break (X)",dash:"Dash (Shift)",jump:"Jump (Space)",slide:"Slide (Z)",gravity:"Gravity Pull (B)",slow:"Time Field (Q)",rewind:"Rewind (C)"};
 return labels[id]||String(id||"matching power").toUpperCase()
}
function taskShieldBlocksPower(e,kind){return !!(e.taskExpectedPower&&!e.taskPowerBroken&&kind!==e.taskExpectedPower)}
function campaignAmbushNeedsGravity(e,o=expState?.main){
 return runType==="staged"&&stage===7&&o?.type==="ambush"&&o.requiredTaskPower==="gravity"&&e?.taskGroup===o.taskId&&!e.gravityPulled
}
function campaignRewindTargetNeedsEcho(e){
 let m=["staged","endless"].includes(runType)?expState?.main?.rewindMission:null;
 return !!(m?.active&&(["strike","echoStrike"].includes(m.type)&&m.target===e||m.type==="echoVolley"&&m.targets?.includes(e)))
}
function damageEcho(e,amount,kind){
 if(e.dead)return false;
 if(e.taskEchoId&&e.echoWaiting&&!e.echoBaitHit){
  if(total-(e.baitHintT??-10)>1.4){e.baitHintT=total;flowNotice("MOVE THROUGH THE MARKED TRAP, RETURN TO THE BLUE RING, THEN REWIND",1.6);setCue("Move through the marked trap first")}
  return false
 }
 let lesson=runType==="staged"&&expState?.main?.cloneLesson&&e.taskEchoId===expState.main.taskId?expState.main:null;
 if(lesson&&e.echoBaitHit&&kind==="arc")markPowerLessonUsed("arc");
 let resisted=false;
 if(e.shield){
  if(taskShieldBlocksPower(e,kind)||(!e.taskPowerBroken&&kind!==e.shield&&kind!=="ultimate")){
   amount*=.4;resisted=true;
   if(total-(e.shieldNoticeT??-10)>1.2){e.shieldNoticeT=total;let match=shieldPowerLabel(e.shield);flowNotice("SHIELD HOLDS · USE "+match+" TO BREAK IT",1.8);setCue(match+" breaks this shield")}
  }else{
   if(e.taskExpectedPower&&kind===e.taskExpectedPower)e.taskPowerBroken=true;
  e.shield=null;banner(String(kind).toUpperCase()+" SHIELD BROKEN");if(e.taskExpectedPower)flowNotice("SHIELD BROKEN · FINISH THE HUNTER",1.7);sfx("shield");charge=Math.min(100,charge+8)
  }
 }
  if(adv.over>0||adv.rare>0)amount*=1.3;
 if(kind==="arc"&&(dashT>0||jumpT>0||adv.wallT>0)){
  amount*=adv.wallT>0?2:1.6;comboPower("AERIAL / DASH ARC")
 }
 if(kind==="dash"&&dashT>0)comboPower("DASH IMPACT");
 if(!practiceActive&&["arc","pulse","nova","dash"].includes(kind)){
  if(e.lastPower&&e.lastPower!==kind&&total-e.lastPowerTime<1.2){
   amount*=1.25;flowNotice("POWER COMBO - BONUS DAMAGE",1.2);
   attackFx.push({kind:"ring",x:e.x,z:e.z,r:2,life:.25,max:.25})
  }
  e.lastPower=kind;e.lastPowerTime=total
 }
 amount=Math.round(amount*(1+(mods.power||0)*.15));
 if(lesson&&!lesson.powerLessonUsed?.arc)amount=Math.min(amount,Math.max(0,e.hp-1));
 if(runType==="staged"&&e.taskExpectedPower&&!e.taskPowerBroken)amount=Math.min(amount,Math.max(0,e.hp-1));
 if(campaignAmbushNeedsGravity(e)){
  amount=Math.min(amount,Math.max(0,e.hp-1));
  if(total-(e.gravityHintT??-10)>1.25){e.gravityHintT=total;flowNotice("GRAVITY PULL (B) FIRST · THEN STRIKE",1.5);setCue("Pull this marked Hunter before attacking")}
 }
 if(campaignRewindTargetNeedsEcho(e)&&(kind!=="arc"||expState.main.rewindMission.type==="strike"&&!expState.main.rewindMission.echoHit||["echoStrike","echoVolley"].includes(expState.main.rewindMission.type)&&!expState.main.rewindMission.echoDamageWindow)){
  amount=Math.min(amount,Math.max(0,e.hp-1));
  if(total-(e.rewindStrikeHintT??-10)>1.5){e.rewindStrikeHintT=total;let m=expState.main.rewindMission,hint=m.type==="echoStrike"?"REWIND SO YOUR ECHO CAN REPLAY THE ARC STRIKE":m.type==="echoVolley"?"RECORD ARC NEAR THE GROUP, THEN REWIND":"LET YOUR ECHO TAG THIS TARGET FIRST";flowNotice(hint,1.7);setCue(hint)}
 }
 let practiceMission=practiceRewindMission,practiceTargets=practiceMission?.target===e||practiceMission?.targets?.includes(e);
 let practiceEchoCanDamage=practiceMission?.type==="strike"?practiceMission.echoHit:practiceMission?.echoDamageWindow;
 if(practiceActive&&practiceMission?.active&&practiceTargets&&(kind!=="arc"||!practiceEchoCanDamage)){
  amount=Math.min(amount,Math.max(0,e.hp-1));
  if(total-(e.rewindStrikeHintT??-10)>1.5){e.rewindStrikeHintT=total;let hint=practiceMission.echoHit?"YOUR ECHO MUST REPLAY THE ARC STRIKE":"REWIND AND LET YOUR ECHO REPLAY THE ATTACK";flowNotice(hint,1.7);setCue(hint)}
 }
 let activeCampaignLesson=expState?.main?.lessonTrial;
 let campaignTrial=runType==="staged"&&e.lessonEcho&&activeCampaignLesson&&activeCampaignLesson.id===e.lessonTrialId?activeCampaignLesson:null;
 let lessonKind=kind==="ultimate"?"ultimateSkill":kind;
 let lessonPowerHit=!!campaignTrial&&(e.lessonPower===lessonKind||e.lessonPower==="slow"&&slowT>0);
 if(campaignTrial&&!campaignTrial.hit){
  let allowed=lessonPowerHit&&(e.lessonPower!=="gravity"||e.gravityPulled);
  if(!allowed){amount=Math.min(amount,Math.max(0,e.hp-1));if(!campaignTrial.hintShown){campaignTrial.hintShown=true;setCue(powerLessonInstruction(expState.main))}}
 }
 if(amount>0&&kind==="arc"&&expState?.stats)expState.stats.arcHits++;
 e.hp=Math.max(0,(e.hp??90)-amount);e.hitT=.18;
 if(campaignTrial&&!campaignTrial.hit&&lessonPowerHit&&amount>0&&(e.lessonPower!=="gravity"||e.gravityPulled)){
  campaignTrial.hit=true;markPowerLessonUsed(e.lessonPower)
 }
 if(!(e.reactionCD>0)){e.reactionCD=.55;e.reactionT=.14}
 floaters.push({x:e.x,z:e.z,y:e.boss?2.6:1.8,text:(resisted?"RESIST · ":"")+"−"+amount,life:.8,color:resisted?"#ffc879":"#b4f6ff"});
 flowHit(e,e.hp<=0);
 if(e.hp<=0){
  if(practiceActive&&practiceMission?.active&&practiceTargets&&kind==="arc"&&practiceEchoCanDamage){
   practiceMission.targetDefeated=practiceMission.type==="echoVolley"?practiceMission.targets.every(target=>target.dead):true;flowNotice("ECHO TAG CONFIRMED · TARGET DEFEATED",1.8)
  }
  if(practiceActive&&e.practiceTarget)practiceMark("hit");
  e.dead=true;defeated++;recordTaskKill(kind,e);adv.kills++;adv.chainT=4;
  if(adv.kills>=3){adv.over=6;adv.kills=0;banner("OVERDRIVE · SPEED + POWER");sfx("nova")}
  if(e.rival)adv.drops.push({x:e.x,z:e.z,type:"fury",life:25});
  if(e.boss||Math.random()<.12)adv.drops.push({x:e.x,z:e.z,type:e.boss?"legacy":["over","shield","charge","fury","echoWard"][Math.floor(rand(0,5))],life:35});
  combo=Math.min(8,combo+1);comboTime=4;
  let reward=Math.floor(120*combo*(1+mods.score*.2)*(e.boss?4:1));score+=reward;charge=Math.min(100,charge+12);
  burst(e.x,e.z,e.boss?gold:violet,e.boss?40:18);
  floaters.push({x:e.x,z:e.z,y:2.2,text:e.boss?"LEGACY DESTROYED":"DESTROYED",life:1,color:"#ffda65"});
  floaters.push({x:e.x,z:e.z,y:2.75,text:"+"+reward,life:.9,color:"#8ff5ff"});
  tone(620,.16,"triangle",.045,1100)
 }
 return true
}
function clearDefeated(){enemies=enemies.filter(e=>!e.dead)}
function beginArcHold(){
 if(mode!=="playing"||arcHeld)return;
 arcHeld=true;arcStrike();arcFiring=true;arcRepeat=.18
}
function attackDirection(){
 return controlStyle==="mouse"?{x:Math.sin(lookYaw),z:-Math.cos(lookYaw)}:{x:Math.cos(playerFace),z:Math.sin(playerFace)}
}
function arcStrike(sustained=false){
 let aim=attackDirection();
 if(reality){reality.lastAction="KeyF";reality.lastAim=aim}
 if(expState?.main?.rewindMission?.active&&expState.main.rewindMission.power==="arc")markPowerLessonUsed("arc");
 adv.usage.arc++;let wallHit=hitTaskWalls("arc",arcStrikeRange,sustained?24:40,true,aim);
 let fx=aim.x,fz=aim.z,hits=0;
 for(let e of enemies){
  let d=dist(e,player),dot=((e.x-player.x)*fx+(e.z-player.z)*fz)/(d||1);
  if(!e.dead&&d<arcStrikeRange&&(d<1.15||dot>=arcStrikeMinDot)&&!coverBetween(player,e)){
   if(damageEcho(e,sustained?30:55,"arc"))hits++
  }
 }
 attackFx.push({kind:"arc",x:player.x,z:player.z,face:playerFace,aimX:aim.x,aimZ:aim.z,range:arcStrikeRange,halfAngle:Math.PI*50/180,life:.3,max:.3});
 let covered=enemies.some(e=>!e.dead&&dist(e,player)<arcStrikeRange&&dotTo(player,e,fx,fz)>=arcStrikeMinDot&&coverBetween(player,e));
 if((hits||wallHit)&&!expState?.main?.cloneLesson)markPowerLessonUsed("arc");
 let activeEchoBreach=expState?.main?.rewindMission?.active&&expState.main.rewindMission.type==="echoBreak";
 setCue(activeEchoBreach?"Violet barrier · record Arc Strike, then Rewind (C)":expState?.main?.requiredTaskPower&&expState.main.requiredTaskPower!=="arc"?"Orange task barriers need Stun Pulse (E)":hits?"Arc strike · "+hits+" hit":wallHit?"Arc strike · barrier hit":covered?"Obstacle blocks Arc · move around it":enemies.some(e=>!e.dead&&dist(e,player)<arcStrikeRange)?"Turn view toward a Hunter · F / click":"No Hunter in Arc range");
 if(!sustained||Math.random()<.5)sfx("arc");clearDefeated()
}
function dotTo(a,b,fx,fz){let d=dist(a,b)||1;return ((b.x-a.x)*fx+(b.z-a.z)*fz)/d}
function novaBurst(){
 let wallHit=hitTaskWalls("nova",5.5,65),hits=0;
 for(let e of enemies)if(!e.dead&&dist(e,player)<5.5&&!coverBetween(player,e)){if(damageEcho(e,70,"nova")){e.stun=2;hits++}}
 attackFx.push({kind:"ring",x:player.x,z:player.z,r:5.5,life:.4,max:.4});
 let covered=enemies.some(e=>!e.dead&&dist(e,player)<5.5&&coverBetween(player,e));
 if((hits||wallHit)&&!expState?.main?.cloneLesson)markPowerLessonUsed("nova");
 setCue(expState?.main?.requiredTaskPower&&expState.main.requiredTaskPower!=="nova"?"Marked barriers need Stun Pulse (E)":hits?"Nova burst · "+hits+" hit":wallHit?"Nova burst · barrier hit":covered?"Obstacle blocks Nova · move around it":enemies.some(e=>!e.dead)?"Move closer to a Hunter · R":"No Hunter in range");
 sfx("burst");clearDefeated();return hits>0||wallHit
}
const tutorialPages=[
 {title:"Your task",body:"<p>Choose <b>Endless</b> for an evolving run with rising pressure, or <b>Campaign</b> for 100 levels across ten worlds. Read the task card and follow its marker.</p><p>Use your Echo to distract Hunters, break marked barriers, dodge hazards, and defeat the chapter boss every tenth level.</p>"},
 {title:"Movement",body:"<ul><li><b>Desktop:</b> WASD or arrow keys move; S or Down moves backward. Click the arena or Capture mouse look for continuous camera rotation. Press Tab to release the cursor for menus, or Esc to pause. You can click powers or use their key labels.</li><li><b>Mobile:</b> drag on the left side to move, use a second finger on the field to look, and tap powers while moving.</li></ul>"},
 {title:"Powers",body:"<ul><li>Hold <b>F</b> for Arc Strike. <b>E</b> stuns nearby Hunters, <b>R</b> damages nearby Hunters, <b>Q</b> slows Hunters and hazards, and <b>B</b> pulls visible Hunters closer.</li><li><b>C</b> rewinds your recent route and sends your Echo along it. Use this to distract a Hunter or replay an attack. <b>X</b> spends full charge. Use E in the air for a landing pulse.</li></ul>"},
 {title:"Read each task",body:"<ul><li>The task card shows what to do and your progress. Follow its arrow and distance. Press <b>G</b> only when an interaction prompt appears.</li><li>For Hunter shields, read the power symbol above the Hunter. Get close, use that power to break its shield, then finish it with Arc Strike (F/click), Stun Pulse (E), or Nova Burst (R).</li><li>Rewind is used in every Campaign level. Run the shown route, then press C (or tap Rewind) to send your Echo along it. Later levels ask you to record longer or include an attack.</li></ul>"}
];
let tutorialIndex=0,tutorialReturn="menu",tutorialOpen=false;
function showTutorialPage(){
 let p=tutorialPages[tutorialIndex],body=p.body;
 if(touchDevice){
  if(p.title==="Powers")body="<ul><li>Tap or hold <b>Arc Strike</b> to hit the Hunter in front. Tap <b>Stun Pulse</b> to interrupt nearby Hunters, <b>Nova Burst</b> to damage nearby Hunters, <b>Time Field</b> to slow Hunters and hazards, or <b>Gravity Pull</b> to pull a visible Hunter closer.</li><li>Tap <b>Rewind</b> to send an Echo along your recent route. Use it to distract a Hunter or replay an attack. Tap <b>Timeline Break</b> when its charge is full. Tap Stun Pulse in the air for a landing pulse.</li></ul>";
  body=body.replace("Hold <b>F</b> for Arc Strike.","Tap or hold <b>Arc Strike</b>.")
   .replace("Press <b>G</b> only when an interaction prompt appears.","Tap the on-screen <b>Interact</b> prompt when it appears.")
   .replace("Arc Strike (F/click), Stun Pulse (E), or Nova Burst (R).","Arc Strike, Stun Pulse, or Nova Burst.")
   .replace("then press C (or tap Rewind)","then tap Rewind");
 }else body=body.replace("press C (or tap Rewind)","press C");
 $("tutorialTitle").textContent=p.title;$("tutorialBody").innerHTML=body;
 $("guidedDemo").hidden=tutorialReturn!=="menu"&&tutorialReturn!=="end";
 $("tutorialStep").textContent="STEP "+(tutorialIndex+1)+" / "+tutorialPages.length;
 $("tutorialBar").style.width=((tutorialIndex+1)/tutorialPages.length*100)+"%";
 $("tutorialBack").disabled=tutorialIndex===0;$("tutorialNext").textContent=tutorialIndex===tutorialPages.length-1?"Finish":"Next →"
}
function openTutorial(){
 if(tutorialOpen)return;
 tutorialOpen=true;tutorialReturn=mode;tutorialIndex=0;
 mode="tutorial";keys={};virtualKeys.clear();releaseMouse();$("hud").hidden=true;$("expHud").hidden=true;document.body.classList.remove("compactPlay");resetHudPanel();
 $("startPractice").hidden=practiceActive;showTutorialPage();$("tutorialDialog").showModal()
}
function closeTutorial(){
 if(!tutorialOpen)return;
 tutorialOpen=false;$("tutorialDialog").close();mode=tutorialReturn;keys={};
 if(mode==="playing"){$("hud").hidden=false;hud();captureMouse()}
}
$("tutorialClose").onclick=closeTutorial;
$("tutorialBack").onclick=()=>{if(tutorialIndex>0){tutorialIndex--;showTutorialPage()}};
$("tutorialNext").onclick=()=>{if(tutorialIndex===tutorialPages.length-1)closeTutorial();else{tutorialIndex++;showTutorialPage()}};
$("tutorialDialog").addEventListener("cancel",e=>{e.preventDefault();closeTutorial()});
$("tutorialDialog").addEventListener("close",()=>{if(tutorialOpen)closeTutorial()});
const practiceTasks=[
 ["move","Move forward and turn"],["back","Backpedal without turning"],["jump","Jump and double jump"],["dash","Dash through a target"],
 ["slide","Slide under pressure"],["gates","Pass through the gate sequence"],["platform","Reach the raised platform"],
 ["arc","Arc strike"],["rewind","Rewind, let your Echo tag a target, then Arc Strike"],["pulse","Stun pulse"],
 ["slow","Time field"],["nova","Nova burst"],["gravity","Gravity pull"],["ultimate","Timeline break"],
 ["hit","Defeat a training enemy"],["dodge","Dodge a marked hazard"],["breach","Break the practice barrier"],["interact","Reach the marker · press G / tap Interact"]
];
function renderPracticeGoals(){
 $("practiceGoals").innerHTML=practiceTasks.map(([id,label])=>'<li class="'+(practiceGoals.has(id)?"done":"")+'">'+label+'</li>').join("");
 if($("practicePanel").classList.contains("isCompact")&&!$("practicePanel").classList.contains("expanded"))$("practiceToggle").textContent="Goals · "+practiceGoals.size+"/"+practiceTasks.length
}
function practiceMark(id){
 if(!practiceActive||practiceGoals.has(id))return;
 practiceGoals.add(id);renderPracticeGoals();
 if(practiceGoals.size===practiceTasks.length){banner("PRACTICE GOALS COMPLETE");sfx("stage")}
}
function addPracticeTarget(x,z,kind="hunter",i=enemies.length){
 addEnemy(i);
 let e=enemies[enemies.length-1];
 e.x=x;e.z=z;e.kind=kind;e.role=i%3;e.practiceTarget=true;e.marked=true;e.stun=0;e.attackCD=5;e.specialCD=20;
 e.hp=e.maxHp=kind==="tank"?150:100;e.dead=false;e.shield=kind==="tank"?"arc":null;
 e.faceTarget=Math.atan2(player.z-z,player.x-x);e.face=e.faceTarget
}
function practiceSpot(forward,lateral){
 let fx=Math.cos(playerFace),fz=Math.sin(playerFace),rx=-fz,rz=fx;
 let offsets=[lateral,lateral-1.25,lateral+1.25,lateral-2.5,lateral+2.5];
 for(let d of [forward,forward+1.5,forward-1.5,forward+3])for(let side of offsets){
  let q={x:player.x+fx*d+rx*side,z:player.z+fz*d+rz*side};
  if(Math.abs(q.x)>limit-2||Math.abs(q.z)>limit-2||blocked(q.x,q.z,.58))continue;
  if(enemies.some(e=>!e.dead&&dist(e,q)<2.1))continue;
  return q
 }
 return safePoint(player.x+fx*forward+rx*lateral,player.z+fz*forward+rz*lateral)
}
function practiceRewindTick(dt){
 let mission=practiceRewindMission,friend=reality?.friend;
 if(!practiceActive||!mission?.active)return;
 if(mission.type==="echoHold"&&mission.echoPlateHeld&&mission.echoPlateUntil>total&&mission.playerPlate&&dist(player,mission.playerPlate)<1.35){mission.targetDefeated=true;mission.echoProgress=mission.gates.length;campaignCompleteRewindMission({type:"practice"},mission);return}
 if(mission.echoProgress>=mission.gates.length&&mission.targetDefeated){
  campaignCompleteRewindMission({type:"practice"},mission);return
 }
 if(!friend)return;
 friend.life-=dt;friend.t=(friend.t||0)+dt;
 if(friend.t>=.1){friend.t=0;friend.index=Math.min(friend.frames.length-1,(friend.index||0)+1)}
 let frame=friend.frames[friend.index||0];
 if(mission.awaitingEcho&&frame){
  if(mission.type==="echoStrike"&&mission.target&&!mission.target.dead&&!mission.echoHit&&echoArcFrameHitsTarget(frame,mission.target)){mission.echoHit=true;mission.echoDamageWindow=true;damageEcho(mission.target,Math.max(60,mission.target.hp||0),"arc");mission.echoDamageWindow=false;flowNotice("YOUR ECHO REPLAYED ARC STRIKE",1.6);banner("ECHO STRIKE · YOUR PAST ATTACKS");sfx("clone")}
  if(mission.type==="echoVolley"&&!mission.echoHit&&frame.action==="KeyF"){
   let inRange=echoArcFrameHitsTargets(frame,mission.targets);
  if(inRange){mission.echoHit=true;mission.echoDamageWindow=true;for(let target of mission.targets)damageEcho(target,Math.max(62,target.hp||0),"arc");mission.echoDamageWindow=false;mission.targetDefeated=mission.targets.every(target=>target.dead);flowNotice(mission.targetDefeated?"YOUR ECHO'S ARC CLEARED THE GROUP":"YOUR ECHO HIT THE HUNTER GROUP",1.8);banner(mission.targetDefeated?"ECHO ATTACK · GROUP DEFEATED":"ECHO ATTACK · REPLAYED ARC");sfx("clone")}
  }
  if(mission.type==="echoBreak")campaignEchoMissionWallHit(mission,frame);
  let gate=mission.gates[mission.echoProgress];
  if(gate&&Math.hypot(frame.x-gate.x,frame.z-gate.z)<1.9){
   mission.echoProgress++;flowNotice("ECHO TAGGED GATE "+mission.echoProgress+" / "+mission.gates.length,1.4);sfx("near");
   if(mission.type==="echoHold"){mission.echoPlateHeld=true;mission.echoPlateUntil=total+(mission.plateSeconds||4.5);$("practicePrompt").textContent="Your Echo is holding violet. Run to the cyan switch before it fades.";flowNotice("ECHO HOLDING VIOLET · REACH CYAN",1.8);banner("YOUR ECHO IS HOLDING THE SWITCH")}
   if(mission.type==="strike"&&mission.target&&!mission.target.dead){mission.echoHit=true;mission.target.stun=Math.max(mission.target.stun||0,3.5);$("practicePrompt").textContent=touchDevice?"Your Echo distracted the Hunter. Tap Arc Strike to finish it.":"Your Echo distracted the Hunter. Press F or click Arc Strike to finish it.";flowNotice("YOUR ECHO TAGGED THE HUNTER · ARC STRIKE",2);banner("ECHO TAG · FINISH WITH ARC STRIKE");sfx("shield")}
  }
 }
 if(friend.life<=0){
  if(mission.awaitingEcho){
   mission.awaitingEcho=false;
   if(mission.echoProgress>=mission.gates.length){
    if(mission.type==="route"){campaignCompleteRewindMission({type:"practice"},mission)}
    else if(mission.type==="strike"&&mission.targetDefeated){campaignCompleteRewindMission({type:"practice"},mission)}
     else if(mission.type==="strike"){$("practicePrompt").textContent=touchDevice?"Your Echo distracted the Hunter. Tap Arc Strike to finish it.":"Your Echo distracted the Hunter. Press F or click Arc Strike to finish it.";flowNotice("HUNTER DISTRACTED · ARC STRIKE NOW",2);setCue("Arc Strike the marked Hunter to finish the Rewind drill")}
    else if(mission.type==="echoHold"){$("practicePrompt").textContent="Your Echo is holding violet. Run to cyan before the timer ends.";flowNotice("REACH THE CYAN SWITCH",1.8)}
    else if(mission.targetDefeated){campaignCompleteRewindMission({type:"practice"},mission)}
    else{mission.playerProgress=0;mission.echoProgress=0;mission.echoHit=false;mission.startedAt=total;$("practicePrompt").textContent="The Echo missed its action. Record the marked move again, then rewind.";flowNotice("RECORD THE ACTION AGAIN · THEN REWIND",1.8)}
   }else{mission.playerProgress=0;mission.echoProgress=0;mission.echoHit=false;mission.startedAt=total;$("practicePrompt").textContent="Echo missed the marker. Cross it, return home, and rewind again.";flowNotice("ECHO MISSED THE MARK · RECORD THE ROUTE AGAIN",2)}
  }
  reality.friend=null
 }
}
function updatePractice(dt){
 charge=100;for(let k in cool)cool[k]=Math.min(cool[k],.8);
 if(reality){reality.sampleT=(reality.sampleT||0)-dt;if(reality.sampleT<=0){reality.record.push({x:player.x,z:player.z,hp,jump:jumpHeight(),face:playerFace,aimX:reality.lastAim?.x,aimZ:reality.lastAim?.z,action:reality.lastAction,t:total});reality.lastAction=null;reality.lastAim=null;if(reality.record.length>320)reality.record.shift();reality.sampleT=.1}}
 practiceRewindTick(dt);
 $("practiceInteract").hidden=dist(player,practiceBeacon)>=2.5;
 practiceSpawnT-=dt;
 if(practiceSpawnT<=0&&enemies.filter(e=>!e.dead&&e.practiceTarget).length<4){
  practiceSpawnT=1;
  let kinds=["hunter","tank","blink","ranged"],kind=kinds[Math.floor(rand(0,kinds.length))],a=rand(0,Math.PI*2),r=rand(7,10);
  let p=safePoint(player.x+Math.cos(a)*r,player.z+Math.sin(a)*r);
  if(dist(p,player)>5&&enemies.every(e=>e.dead||dist(e,p)>3))addPracticeTarget(p.x,p.z,kind)
 }
 practiceHazardT-=dt;
 let gate=practiceGates[practiceGateIndex];
 if(gate&&dist(player,gate)<1.65){
  practiceGateIndex++;banner("GATE "+practiceGateIndex+" / "+practiceGates.length);
  if(practiceGateIndex>=practiceGates.length)practiceMark("gates")
 }
 let rewindGate=practiceRewindMission?.gates?.[practiceRewindMission.playerProgress];
 if(rewindGate&&!practiceRewindMission.awaitingEcho&&dist(player,rewindGate)<1.65){let m=practiceRewindMission;m.playerProgress++;let line=m.type==="route"?(touchDevice?"Marker recorded. Return to the blue ring, then tap Rewind.":"Marker recorded. Return to the blue ring, then press C."):m.type==="echoStrike"||m.type==="echoBreak"?(touchDevice?"Marker passed. Get close and tap Arc Strike, then tap Rewind.":"Marker passed. Get close and use Arc Strike (F), then rewind."):m.type==="echoVolley"?(touchDevice?"Marker passed. Get close to the group, use Arc Strike, then rewind.":"Marker passed. Get close to the group, use Arc Strike (F), then rewind."):m.type==="echoHold"?(touchDevice?"Marker passed. Tap Rewind, then reach cyan while your Echo holds violet.":"Marker passed. Rewind, then reach cyan while your Echo holds violet."):(touchDevice?"Marker recorded. Return to the ring and tap Rewind.":"Marker recorded. Return to the ring and press C.");$("practicePrompt").textContent=line;flowNotice("REWIND PRACTICE · "+line.toUpperCase(),1.6);sfx("near")}
 if(practicePlatform&&Math.abs(player.x-practicePlatform.x)<=practicePlatform.w/2&&Math.abs(player.z-practicePlatform.z)<=practicePlatform.d/2&&Math.abs(terrainY(player.x,player.z)-practicePlatform.y)<.25)practiceMark("platform");
 if(practiceHazardT<=0){
  practiceHazardT=5.5;
  let type=["burst","ring","sweep"][practiceHazardIndex++%3],a=rand(0,Math.PI*2),p=safePoint(player.x+Math.cos(a)*6,player.z+Math.sin(a)*6);
  let h={type,age:0,warn:3,hit:false,near:false,life:8,practiceHazard:true};
  if(type==="burst"){h.x=p.x;h.z=p.z;h.r=2.2;h.life=3.8}
  else if(type==="ring"){h.x=p.x;h.z=p.z;h.speed=7;h.life=9.5}
  else{h.axis=Math.random()<.5?"x":"z";h.dir=Math.random()<.5?1:-1;h.speed=9;h.life=15}
  hazards.push(h);banner("TRAINING HAZARD · "+type.toUpperCase())
 }
}
function practiceLoadEchoDrill(level=3){
 if(!practiceActive)return;
 let old=practiceRewindMission,oldTargets=new Set([old?.target,...(old?.targets||[])].filter(Boolean));
 enemies=enemies.filter(e=>!oldTargets.has(e)&&!e.rewindMissionTarget);
 if(old?.wall?.block){let i=blocks.indexOf(old.wall.block);if(i>=0)blocks.splice(i,1);navDirty=true}
 adv.drops=adv.drops.filter(drop=>!drop.practiceWard);
 let wardPoint=practiceSpot(4.2,-5.5);adv.drops.push({...wardPoint,type:"echoWard",life:Infinity,practiceWard:true});
 reality.friend=null;reality.record=[];adv.history=[];adv.histT=0;
 let lesson={type:"echoLink",goal:1,progress:0,taskId:++endlessDirector.serial};
 let drill=Math.max(1,Math.min(6,Number(level)||3)),campaignDrillLevel=drill===1?2:drill===2?1:drill;
 // Practice keeps its fixed beginner order even if Campaign's first level is
 // tuned to combine the Echo feint and Arc Strike into its opening mission.
 campaignStartRewindMission(lesson,campaignDrillLevel);
 practiceRewindMission=lesson.rewindMission;
 for(let target of [practiceRewindMission?.target,...(practiceRewindMission?.targets||[])])if(target){target.practiceTarget=true;target.rewindMissionStationary=true;target.stun=40;target.attackCD=60;target.specialCD=60}
 practiceGoals.delete("rewind");renderPracticeGoals();
 let names={route:"Copy the route",strike:"Distract, then strike",echoStrike:"Echo takedown",echoBreak:"Echo breach",echoHold:"Echo switch",echoVolley:"Echo attack"};
 $("practicePrompt").textContent=campaignRewindAction(lesson)||"Follow the marker, return to the ring, and rewind to send your Echo.";
 banner("ECHO DRILL · "+(names[practiceRewindMission?.type]||"COPY THE ROUTE").toUpperCase());hud()
}
function startPractice(){
 if(!tutorialOpen||practiceActive)return;
 practiceReturn=tutorialReturn;
 // Clone the live simulation together so shared references in Sets stay intact.
 practiceSnapshot=structuredClone({relayMode,mirrorRun,reality,deckLayout:decks,flowPlay,endlessDirector,peakCombo,nextRoute,expState,expCooldowns,phaseT,cloneT,evolution,expRunSaved,campaignStart,endlessGate,steerYaw,steerRate,moveVelocity,keyLookVelocity,keyPitchVelocity,lookInputT,player,enemies,hazards,particles,keys,cool,jumpT,jumpDuration,airBase,doubleUsed,dashT,slideT,slideCooldown,dashDir,facing,inv,slowT,charge,mods,spawnT,eventT,flowT,flow,visualT,stage,score,best,stageTime,total,hp,combo,comboTime,camYaw,lookYaw,moveBasis,inputSig,camMotion,playerFace,playerTurn,boom,cameraDt,stride,walkBlend,travel,footprints,footT,tryingMove,cue,cueT,milestones,milestoneT,collected,reinforceT,lookPitch,camPitch,pressure,cycleT,relocations,relocateCount,shiftPlanned,defeated,dashHits,attackFx,floaters,layout:blocks,adv,overlayKind,runRecord,recordCelebrated,manualView,buttonLookWasActive,practiceWalls,practiceBeacon,practiceHazardIndex,practiceHazardT,practiceSpawnT,practiceGates,practiceGateIndex,practicePlatform,practiceRewindMission,selectedSupportPowers});
 practiceUI={banner:$("banner").textContent,overlayKind:document.body.dataset.overlay||"menu",overlayHidden:$("overlay").hidden,title:$("title").innerHTML,desc:$("desc").textContent,primary:$("primary").textContent,primaryHidden:$("primary").hidden,modesHidden:$("modes").hidden,controlsHidden:$("controlSelect").hidden,upgradeHidden:$("upgrade").hidden,upgradeNodes:Array.from($("upgrade").childNodes||[]),record:$("record").textContent};
 tutorialOpen=false;$("tutorialDialog").close();
 startRun();practiceActive=true;realityStart();practiceGoals=new Set();practiceSpawnT=2;practiceHazardT=4;practiceHazardIndex=0;
 // Staged mode setup can show its mission briefing; practice always enters the live arena.
 cancelRunEntry();mode="playing";$("overlay").hidden=true;$("mobileBriefing").hidden=true;$("hud").hidden=false;$("pause").hidden=false;$("expHud").hidden=true;
 enemies=[];
 for(let [i,[kind,forward,lateral]] of [["hunter",5,-4.2],["tank",5.4,-1.4],["blink",5.4,1.4],["ranged",7.2,4.2]].entries()){
  let p=practiceSpot(forward,lateral);addPracticeTarget(p.x,p.z,kind,i)
 }
 practiceWalls=[];let wallPos=practiceSpot(4,7),wall=[wallPos.x,1.2,wallPos.z,2.6,1.25];blocks.push(wall);practiceWalls.push({x:wallPos.x,z:wallPos.z,block:wall,hp:120,maxHp:120,broken:false});navDirty=true;
 practiceGates=[practiceSpot(7,-4.2),practiceSpot(10,0),practiceSpot(13,4.2)];practiceGateIndex=0;
 $("practiceDrill").value="3";practiceLoadEchoDrill(3);
 let platformPos=practiceSpot(8,8);practicePlatform={...platformPos,w:4.5,d:4,y:1.4,practicePlatform:true};decks.push(practicePlatform);
 let fx=Math.cos(playerFace),fz=Math.sin(playerFace);practiceBeacon=safePoint(player.x+fx*13,player.z+fz*13);
 selectedSupportPowers=supportPowerChoices.map(v=>v.id);applySelectedSupportPowers();
 hazards=[];milestones=[];spawnT=Infinity;reinforceT=Infinity;stageTime=Infinity;cycleT=Infinity;charge=100;eventT=0;$("banner").textContent="";
 document.body.classList.toggle("practiceMode",true);document.body.classList.add("compactPlay");$("practicePanel").hidden=false;
 $("practicePanel").classList.toggle("isCompact",touchDevice);$("practicePanel").classList.remove("expanded");
 $("practiceToggle").setAttribute("aria-expanded",String(!touchDevice));renderPracticeGoals();
 $("practiceInteract").hidden=true;mouseHasPoint=false;mouseLookPendingX=0;mouseLookPendingY=0;
 banner("PRACTICE · REWIND TO TAG AN ECHO, THEN ARC STRIKE");hud();captureMouse();syncMobileLayout()
}
function exitPractice(){
 if(!practiceActive||!practiceSnapshot)return;
 mode="practiceExit";hadLock=false;mouseLocked=false;releaseMouse();
 let s=practiceSnapshot,ui=practiceUI;
 ({relayMode,mirrorRun,reality,flowPlay,endlessDirector,peakCombo,nextRoute,expState,expCooldowns,phaseT,cloneT,evolution,expRunSaved,campaignStart,endlessGate,steerYaw,steerRate,moveVelocity,keyLookVelocity,keyPitchVelocity,lookInputT,player,enemies,hazards,particles,keys,cool,jumpT,jumpDuration,airBase,doubleUsed,dashT,slideT,slideCooldown,dashDir,facing,inv,slowT,charge,mods,spawnT,eventT,flowT,flow,visualT,stage,score,best,stageTime,total,hp,combo,comboTime,camYaw,lookYaw,moveBasis,inputSig,camMotion,playerFace,playerTurn,boom,cameraDt,stride,walkBlend,travel,footprints,footT,tryingMove,cue,cueT,milestones,milestoneT,collected,reinforceT,lookPitch,camPitch,pressure,cycleT,relocations,relocateCount,shiftPlanned,defeated,dashHits,attackFx,floaters,adv,overlayKind,runRecord,recordCelebrated,manualView,buttonLookWasActive,practiceWalls,practiceBeacon,practiceHazardIndex,practiceHazardT,practiceSpawnT,practiceGates,practiceGateIndex,practicePlatform,practiceRewindMission,selectedSupportPowers}=s);
 decks.splice(0,decks.length,...s.deckLayout);blocks.splice(0,blocks.length,...s.layout);navDirty=true;last=0;keys={};virtualKeys.clear();
 practiceActive=false;practiceSnapshot=null;practiceUI=null;practiceGoals.clear();
 document.body.classList.toggle("practiceMode",false);document.body.classList.toggle("relayActive",!!relayMode);$("practicePanel").hidden=true;applySelectedSupportPowers();
 $("title").innerHTML=ui.title;$("desc").textContent=ui.desc;$("primary").textContent=ui.primary;$("primary").hidden=ui.primaryHidden;
 $("modes").hidden=ui.modesHidden;$("controlSelect").hidden=ui.controlsHidden;$("upgrade").hidden=ui.upgradeHidden;$("upgrade").replaceChildren(...ui.upgradeNodes);$("record").textContent=ui.record;
 $("banner").textContent=ui.banner;document.body.dataset.overlay=ui.overlayKind||"menu";$("overlay").hidden=ui.overlayHidden;mode=practiceReturn;$("hud").hidden=mode!=="playing";$("pause").hidden=mode!=="playing";$("expHud").hidden=true;
 if(mode==="playing"){hud();relayHud();captureMouse()}else document.body.classList.remove("compactPlay")
}
$("startPractice").onclick=startPractice;
$("practiceToggle").onclick=()=>{
 let panel=$("practicePanel"),expanded=panel.classList.toggle("expanded");
 $("practiceToggle").setAttribute("aria-expanded",String(expanded));
 $("practiceToggle").textContent=expanded?"Practice goals":"Goals · "+practiceGoals.size+"/"+practiceTasks.length;
};
$("exitPractice").onclick=exitPractice;
$("practiceLoadDrill").onclick=()=>practiceLoadEchoDrill($("practiceDrill").value);
$("practiceInteract").onclick=expInteract;
function jumpHeight(){
 if(!practiceActive&&reality&&(reality.event==="gravity"||reality.floatY>0))return reality.floatY;
 let t=clamp(jumpT/jumpDuration,0,1);
 return airBase*t+4*t*(1-t)*(reality?.event==="gravity"?4.2:zoneAt(player.x,player.z)?.type==="low"?2.8:zoneAt(player.x,player.z)?.type==="heavy"?.85:1.5)
}
function playerSlide(){
 if(!isEndlessRun()&&slideCooldown>0){setCue("Slide recharging · "+Math.ceil(slideCooldown)+"s");return}
 slideT=.48;slideCooldown=isEndlessRun()?0:1;inv=Math.max(inv,.28);practiceMark("slide");setCue("Slide");sfx("dash");burst(player.x,player.z,cyan,9)
}
function action(code){if(mode!=="playing")return;
 if(/^Digit[1-4]$/.test(code)){let option=supportPowerChoices.find(v=>v.id===selectedSupportPowers[Number(code.slice(5))-1]);if(option)action(option.code);return}
 if(/^Digit[5-8]$/.test(code))return;
 let supportOption=supportPowerChoices.find(v=>v.code===code);
 if(supportOption&&!selectedSupportPowers.includes(supportOption.id))return;
 if(code==="ControlLeft"||code==="ControlRight"||code==="KeyZ"){if(mirrorRun&&!practiceActive)mirrorSlide();else playerSlide();return}
 if(code==="KeyG"){expInteract();return}
 if(code==="KeyC"){if(relayMode){relayRewind();return}rewindTime();return}
 
 if(code==="KeyE")adv.usage.pulse++;
 if(code==="KeyR")adv.usage.nova++;
 let skill=({ShiftLeft:"dash",ShiftRight:"dash",Space:"jump",KeyE:"pulse",KeyQ:"slow",KeyF:"arc",KeyR:"nova",KeyB:"gravity"})[code];
 if(!isEndlessRun()&&skill&&cool[skill]>0&&!(code==="Space"&&jumpT>0&&!doubleUsed)){setCue(skill[0].toUpperCase()+skill.slice(1)+" recharging · "+Math.ceil(cool[skill])+"s");return}
 realityAction(code);
 if(code==="Space"&&reality?.event==="gravity"&&!practiceActive)return;
 if(code==="KeyX"&&!isEndlessRun()&&charge<100){setCue("Timeline charge · "+Math.floor(charge)+"%");return}
 if(practiceActive){
  let goal=({ShiftLeft:"dash",ShiftRight:"dash",Space:"jump",KeyF:"arc",KeyE:"pulse",KeyR:"nova",KeyQ:"slow",KeyB:"gravity",KeyX:"ultimate"})[code];
  if(goal)practiceMark(goal)
 }
 let dx=facing.x,dz=facing.z;
 if((code==="ShiftLeft"||code==="ShiftRight")&&(isEndlessRun()||cool.dash<=0)){cool.dash=isEndlessRun()?0:Math.max(.75,1*Math.pow(.8,mods.dash));dashT=.25;if(reality?.event==="gravity"&&jumpT<=0){reality.floatV=14}dashHits.clear();for(let w of expState?.arena?.walls||expState?.main?.walls||[])w.dashHit=false;dashDir={x:dx,z:dz};inv=Math.max(inv,.4);setCue("Dash");sfx("dash");burst(player.x,player.z,cyan,6)}
if(code==="Space"){
 if(adv.wallT>0&&!adv.wallKick){
  airBase=jumpHeight()+adv.wallY;jumpDuration=.85;jumpT=.85;doubleUsed=false;adv.wallKick=true;adv.wallT=0;adv.wallY=0;
  comboPower("WALL KICK");setCue("Wall kick");sfx("jump");return
 }
  if(jumpT>0&&!doubleUsed){airBase=jumpHeight();jumpDuration=.75;jumpT=.75;doubleUsed=true;setCue("Double jump");sfx("jump");burst(player.x,player.z,cyan,8)}
  else if(jumpT<=0&&(isEndlessRun()||cool.jump<=0)){airBase=0;jumpDuration=zoneAt(player.x,player.z)?.type==="low"?1.25:.9;jumpT=jumpDuration;doubleUsed=false;cool.jump=isEndlessRun()?0:.75;setCue("Jump");sfx("jump")}
}
 if(code==="KeyE"&&(isEndlessRun()||cool.pulse<=0)){if(reality&&jumpHeight()>.4)reality.landingPulse=true;cool.pulse=isEndlessRun()?0:1;let r=6+mods.pulse*1.5,wallHit=hitTaskWalls("pulse",r,30),enemyHit=false,blockedPulse=false;for(let e of enemies)if(dist(e,player)<r){
 if(coverBetween(player,e)){blockedPulse=true;continue}if(e.dead)continue;if(damageEcho(e,45,"pulse")){e.stun=e.boss?1.2:2.5;enemyHit=true}burst(e.x,e.z,violet)}let required=expState?.main?.requiredTaskPower;if(wallHit||enemyHit&&!required)markPowerLessonUsed("pulse");particles.push({x:player.x,z:player.z,y:.2,vx:0,vz:0,vy:0,life:.4,c:cyan,ring:r});setCue(required==="pulse"&&!wallHit?"Stun Pulse · get close to an orange barrier":"Stun pulse"+(blockedPulse?" blocked by cover":""));sfx("pulse");clearDefeated()}
 if(code==="KeyF"){cool.arc=0;arcStrike()}
 if(code==="KeyR"&&(isEndlessRun()||cool.nova<=0)){cool.nova=isEndlessRun()?0:1;novaBurst()}
 if(code==="KeyQ"&&(isEndlessRun()||cool.slow<=0)){cool.slow=isEndlessRun()?0:1;slowT=4+mods.field;let lessonTarget=enemies.some(e=>!e.dead&&e.lessonEcho&&e.lessonPower==="slow"&&dist(e,player)<14);setCue(lessonTarget?"Time field · hit the slowed Hunter now":"Time field");sfx("slow");banner("TIME FIELD ACTIVE")}
if(code==="KeyB"&&(isEndlessRun()||cool.gravity<=0)){
 let targets=enemies.filter(e=>!e.dead&&dist(e,player)<12&&!coverBetween(player,e));
 if(!targets.length){setCue("No Hunter in range · power not spent");return}
 let pulledMissionTargets=0;
 for(let e of targets){
  let isMissionTarget=campaignAmbushNeedsGravity(e),d=dist(e,player);
  if(d>1.6){let pull=Math.min(isMissionTarget?4.2:2.5,d-1.6);move(e,(player.x-e.x)/d*pull,(player.z-e.z)/d*pull,.42)}
  e.stun=Math.max(e.stun||0,isMissionTarget?3.2:1.5);
  if(isMissionTarget){e.gravityPulled=true;pulledMissionTargets++}
  burst(e.x,e.z,violet,5)
 }
  cool.gravity=isEndlessRun()?0:1;let lessonTarget=targets.some(e=>e.lessonEcho&&e.lessonPower==="gravity");if(lessonTarget&&expState?.main?.lessonTrial?.power==="gravity")expState.main.lessonTrial.hit=true;if(pulledMissionTargets||lessonTarget)markPowerLessonUsed("gravity");
  if(pulledMissionTargets){flowNotice("GRAVITY PULL · STRIKE THE MARKED HUNTERS",1.8);setCue("Hunters pulled close · strike each marked target")}
  else setCue("Gravity Pull · Hunters interrupted");sfx("slow");clearDefeated()
}
 if(code==="KeyX"&&(isEndlessRun()||charge>=100)){let evolved=evolution;evolution=false;charge=isEndlessRun()?100:98;let wallHit=hitTaskWalls("ultimate",evolved?24:16,200),enemyHit=false;for(let e of enemies)if(!e.dead&&dist(e,player)<(evolved?24:16)&&!coverBetween(player,e)){e.stun=4;if(damageEcho(e,evolved?300:180,"ultimate"))enemyHit=true}
 if((wallHit||enemyHit)&&!expState?.main?.cloneLesson)markPowerLessonUsed("ultimateSkill");
 clearDefeated();attackFx.push({kind:"ring",x:player.x,z:player.z,r:16,life:.5,max:.5});hazards=[];inv=1.5;burst(player.x,player.z,cyan,28);setCue("Timeline break");sfx("nova");banner("TIMELINE BREAK")}}
document.addEventListener("keydown",e=>{
 if(mode==="briefing"&&(e.code==="Enter"||e.code==="Space")){e.preventDefault();$("primary").click();return}
 if(mode==="playing"&&e.code==="Tab"&&!touchDevice&&controlStyle==="mouse"&&document.pointerLockElement===canvas){
  e.preventDefault();mouseUiReleased=true;document.body.classList.add("uiCursor");releaseMouse(true);return
 }
 if(mode==="playing"&&!e.repeat){
  let panelKey=({KeyM:"map",KeyV:"details",KeyH:"help"})[e.code];
  if(panelKey){e.preventDefault();setHudPanel(panelKey);return}
 }
 if(mode==="playing"&&e.code==="Escape"&&(hudPanel||!$("mobileMoreMenu").hidden)){
  e.preventDefault();if(hudPanel)setHudPanel(hudPanel);else closeMoreMenu();return
 }
 if(mode==="playing"&&hudPanel)return;
 if(practiceActive&&mode==="playing"&&e.code==="KeyT"){exitPractice();return}if(mode==="playing"&&["Space","ShiftLeft","ShiftRight","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();if(e.repeat)return;if(e.code==="Escape"){if(mode==="paused")$("primary").click();else pause();return}keys[e.code]=true;
 if(e.code==="KeyF"&&mode==="playing"){arcStrike();arcFiring=true;arcRepeat=.18}
 else action(e.code)
});
document.addEventListener("keyup",e=>keys[e.code]=false);window.addEventListener("blur",()=>{keys={};virtualKeys.clear();clearTouchControls();pause()});
const cell=1.5,N=2*limit/cell+1,neighbors=[[1,0],[-1,0],[0,1],[0,-1]];
let navDirty=true,navMask=new Uint8Array(N*N);
function gridPos(x,z){return [clamp(Math.round((x+limit)/cell),0,N-1),clamp(Math.round((z+limit)/cell),0,N-1)]}
function rebuildNav(){
 if(!navDirty)return;
 for(let z=0;z<N;z++)for(let x=0;x<N;x++)navMask[z*N+x]=blocked(x*cell-limit,z*cell-limit,.48)?1:0;
 navDirty=false
}
function makeFlow(px,pz){
 rebuildNav();
 let field=new Float32Array(N*N);field.fill(9999);
 if(blocked(px,pz,.48)){px=player.x;pz=player.z}
 let [gx,gz]=gridPos(px,pz),start=gz*N+gx;
 if(navMask[start]){
  let bd=Infinity;
  for(let z=0;z<N;z++)for(let x=0;x<N;x++)if(!navMask[z*N+x]){
   let d=(x-gx)**2+(z-gz)**2;if(d<bd){bd=d;start=z*N+x}
  }
 }
 let queue=new Int32Array(N*N),head=0,tail=0;queue[tail++]=start;field[start]=0;
 while(head<tail){
  let i=queue[head++],x=i%N,z=(i/N)|0,v=field[i]+1;
  if(x>0)visit(i-1,v);if(x<N-1)visit(i+1,v);
  if(z>0)visit(i-N,v);if(z<N-1)visit(i+N,v)
 }
 function visit(i,v){if(!navMask[i]&&field[i]>v){field[i]=v;queue[tail++]=i}}
 return field
}
function updateFlow(){
 let lead=Math.min(3,(threatLevel()-1)*.35),px=player.x+facing.x*lead,pz=player.z+facing.z*lead;
 flow=[makeFlow(px,pz),makeFlow(px-facing.z*4,pz+facing.x*4),makeFlow(px+facing.z*4,pz-facing.x*4)]
}
function steer(e,dt){
 mirrorBossMove(e,dt);
 // Practice targets stay visible and still so players can learn each power
 // without chasing a target that wandered behind the arena geometry.
 if(practiceActive&&e.practiceTarget){e.faceTarget=Math.atan2(player.z-e.z,player.x-e.x);e.wind=0;e.lunge=0;return}
 // Marked Hunters wait beside the trap until the copied route springs it.
 if(e.taskEchoId&&e.echoWaiting&&!e.echoBaitHit){e.faceTarget=Math.atan2(player.z-e.z,player.x-e.x);return}
 if(e.boss&&adv.usage.arc>adv.usage.pulse&&dist(e,player)<7&&e.stun<=0){
  let a=Math.atan2(e.z-player.z,e.x-player.x)+Math.PI/2;
  move(e,Math.cos(a)*dt*2.8,Math.sin(a)*dt*2.8,.42)
 }
 if(e.faction){
  let rival=enemies.filter(v=>v!==e&&!v.dead&&!v.faction).sort((a,b)=>dist(e,a)-dist(e,b))[0];
  if(rival&&dist(e,rival)<15&&!coverBetween(e,rival)){
   let d=dist(e,rival)||1;
   if(d>1.2)move(e,(rival.x-e.x)/d*dt*2.6,(rival.z-e.z)/d*dt*2.6,.42);
   e.faceTarget=Math.atan2(rival.z-e.z,rival.x-e.x);return
  }
 }
 if(e.stun>0){e.stun-=dt;e.wind=0;e.lunge=0;return}
 if(expeditionEnemy(e,dt))return;
 let boss=e.boss,charger=e.kind==="hunter"||boss;
 if(boss&&adv.usage.pulse>adv.usage.arc&&dist(e,player)<5&&e.stun<=0){
  let a=Math.atan2(e.z-player.z,e.x-player.x);move(e,Math.cos(a)*dt*2,Math.sin(a)*dt*2,.42)
 }
 if(charger){
  e.attackCD-=dt;
  if(e.wind>0){e.wind-=dt;if(e.wind<=0){e.lunge=.55;e.lungeHit=false}return}
  if(e.lunge>0){e.lunge-=dt;move(e,e.chargeX*(e.chargeSpeed||13)*dt,e.chargeZ*(e.chargeSpeed||13)*dt,.42);e.lungeHitCheck=true;return}
  let target=enemyAttackTarget(e),distance=dist(e,target);
  if(e.attackCD<=0&&distance>=5&&distance<12&&!coverBetween(e,target)){
   let d=distance||1;e.chargeX=(target.x-e.x)/d;e.chargeZ=(target.z-e.z)/d;e.chargeRange=Math.min(11,d);e.chargeSpeed=clamp((e.chargeRange-.45)/.55,12,22);e.attackTargetEcho=target.echo;
   e.faceTarget=Math.atan2(e.chargeZ,e.chargeX);e.windDuration=boss?(runType==="staged"?1.6:1.15):(runType==="staged"?1.35:1.05);e.wind=e.windDuration;
   e.attackCD=boss?(runType==="staged"?14:adv.usage.nova>adv.usage.arc?2.8:4):6.5;sfx("danger");return
  }
 }
 if(enemyMaintainAttackRange(e,dt))return;
 let field=flow[e.role]||flow[0];if(!field)return;
 let [gx,gz]=gridPos(e.x,e.z),best=field[gz*N+gx]??9999,tx=player.x,tz=player.z;
 for(let [dx,dz] of neighbors){let x=gx+dx,z=gz+dz;if(x<0||z<0||x>=N||z>=N)continue;
  let v=field[z*N+x];if(v<best){best=v;tx=x*cell-limit;tz=z*cell-limit}
 }
 let kindSpeed=e.kind==="tank"?.76:e.kind==="blink"?1.12:e.kind==="ranged"?.9:1;
 let oldX=e.x,oldZ=e.z,a=Math.atan2(tz-e.z,tx-e.x),speed=(runType==="endless"?1.45+Math.min(4.7,(stage-1)*.19):runType==="staged"?2.05+Math.min(1.55,threatLevel()*.035):2.05+Math.min(4.1,threatLevel()*.17))*kindSpeed*(boss?1.4:e.pursuer?1.4:1)*(slowT>0?.28:1);
 for(let off of [0,.7,-.7,1.5,-1.5,2.5,-2.5]){
  let dx=Math.cos(a+off)*speed*dt,dz=Math.sin(a+off)*speed*dt;
  if(!blocked(e.x+dx,e.z+dz,.42)){e.x+=dx;e.z+=dz;break}
 }
 if(Math.hypot(e.x-oldX,e.z-oldZ)<speed*dt*.15){
  e.stuckT=(e.stuckT||0)+dt;
  if(e.stuckT>.45){flowT=0;e.stuckT=0}
 }else e.stuckT=0;
 // Small separation keeps groups from stacking at narrow corners.
 for(let other of enemies){
  if(other===e||other.dead)continue;
  let d=dist(e,other);
  if(d>0&&d<1.05){let k=(1.05-d)*Math.min(1,dt*3)/d;
   move(e,(e.x-other.x)*k,(e.z-other.z)*k,.42);break}
 }
 let playerGap=dist(e,player);
 if(playerGap<1.05&&e.lunge<=0){
  let dx=e.x-player.x,dz=e.z-player.z;if(playerGap<.01){dx=Math.cos(e.face||0);dz=Math.sin(e.face||0);playerGap=1}
  let push=(1.05-playerGap)/(playerGap||1);move(e,dx*push,dz*push,.42)
 }
 e.faceTarget=a;
}
function spawnMilestone(){
 if(milestones.length>=(runType==="endless"?2:3))return;
 for(let i=0;i<60;i++){
  let a=rand(0,Math.PI*2),r=rand(4,11),x=clamp(player.x+Math.cos(a)*r,-limit+2,limit-2),z=clamp(player.z+Math.sin(a)*r,-limit+2,limit-2);
  if(blocked(x,z,1.2)||milestones.some(m=>dist(m,{x,z})<4)||relocations.some(r=>Math.abs(r.destination[0]-x)<r.destination[2]/2+1&&Math.abs(r.destination[1]-z)<r.destination[4]/2+1))continue;
  let wardDue=isEndlessRun()&&adv.echoWardT<=0&&total-(adv.echoWardSpawnAt||0)>=50&&!milestones.some(m=>m.type===3),type=wardDue?3:Math.floor(rand(0,3));
  if(type===3)adv.echoWardSpawnAt=total;
  milestones.push({x,z,type,life:25});break
 }
}
function updateMilestones(dt){
 milestoneT-=dt;if(milestoneT<=0){spawnMilestone();milestoneT=runType==="endless"?20:7}
 for(let i=milestones.length-1;i>=0;i--){
  let m=milestones[i];m.life-=dt;
  if(dist(player,m)<1.15&&jumpT<.65){
   collected++;setCue("Milestone collected");score+=250*(1+mods.score*.2);charge=Math.min(100,charge+20);
   if(m.type===3){adv.echoWardT=22;flowNotice("ECHO WARD READY · NEXT REWIND",2.4);setCue("Echo Ward ready for your next rewind")}
   hp=Math.min(maxHealth(),hp+5+(m.type===1?(isEndlessRun()?Math.ceil(maxHealth()*.15):20):0));
   if(m.type===2){cool.dash=0;cool.pulse=0}
   burst(m.x,m.z,gold,14);tone(620,.14,"triangle",.05,1050);
   banner(m.type===3?"ECHO WARD · NEXT REWIND":"MILESTONE +250"+(m.type===1?" · HEAL":m.type===2?" · COOLDOWNS READY":" · CHARGE"));
   if(collected%3===0){score+=500;hp=Math.min(maxHealth(),hp+15);charge=Math.min(100,charge+25);sfx("stage");banner("TRIPLE MILESTONE · BONUS +500")}
   milestones.splice(i,1)
  }else if(m.life<=0)milestones.splice(i,1)
 }
 let nearest=milestones.slice().sort((a,b)=>dist(a,player)-dist(b,player))[0],guide=$("waypoint");
 if(nearest){
   let angle=Math.atan2(nearest.x-player.x,-(nearest.z-player.z))-camYaw;
  guide.hidden=false;$("waypointArrow").style.transform="rotate("+angle+"rad)";
  $("waypointDist").textContent=Math.round(dist(nearest,player))+"m"
 }else guide.hidden=true
}
function overlapsRect(x,z,w,d,margin=0){
 return blocks.some(([a,b,bw,h,bd])=>Math.abs(x-a)<(w+bw)/2+margin&&Math.abs(z-b)<(d+bd)/2+margin)
}
function occupied(x,z,w,d,margin=1){
 return [player,...enemies].some(o=>Math.abs(o.x-x)<w/2+margin&&Math.abs(o.z-z)<d/2+margin)
}
function planShift(){
 shiftPlanned=true;relocations=[];
 let n=Math.min(3,1+Math.floor(pressure/3)),indices=blocks.map((_,i)=>i).filter(i=>!taskWall(blocks[i])).sort(()=>Math.random()-.5).slice(0,n);
 for(let index of indices){
  let [ox,oz,w,h,d]=blocks[index];
  for(let attempt=0;attempt<40;attempt++){
   let x=Math.round(rand(-limit+4,limit-4)/2)*2,z=Math.round(rand(-limit+4,limit-4)/2)*2;
   if(Math.hypot(x-ox,z-oz)<5||overlapsRect(x,z,w,d,1.1)||occupied(x,z,w,d,1.5)||milestones.some(m=>Math.abs(m.x-x)<w/2+1&&Math.abs(m.z-z)<d/2+1))continue;
   if(relocations.some(r=>Math.abs(x-r.destination[0])<(w+r.destination[2])/2+1&&Math.abs(z-r.destination[1])<(d+r.destination[4])/2+1))continue;
   relocations.push({index,destination:[x,z,w,h,d]});break
  }
 }
 if(relocations.length){banner("FIELD SHIFT · ORANGE MARKERS");sfx("warn")}
}
function shiftArena(dt){
 cycleT-=dt;
 if(cycleT<=2.5&&!shiftPlanned)planShift();
 if(cycleT>0)return;
 for(let r of relocations){
  let [x,z,w,h,d]=r.destination;
  // Recheck at the instant of relocation so a block cannot appear on an actor.
  if(occupied(x,z,w,d,1.1)||milestones.some(m=>Math.abs(m.x-x)<w/2+1&&Math.abs(m.z-z)<d/2+1))continue;
  let old=blocks[r.index];burst(old[0],old[1],violet,8);
  blocks[r.index]=r.destination.slice();burst(x,z,orange,12);
 }
 relocations=[];shiftPlanned=false;if(runType!=="endless")pressure++;relocateCount++;flowT=0;navDirty=true;
 let desired=desiredHunters();
 while(enemies.length<desired)addEnemy(enemies.length);
 cycleT=runType==="endless"?Math.max(10,26-stage):Math.max(5,11-(pressure-1)*.35);
 banner("FIELD SHIFT · THREAT LEVEL "+threatLevel());sfx("stage")
}
function followCamera(){
 let ground=terrainY(player.x,player.z)+adv.wallY+(relayMode?.height||0)+(!practiceActive?(reality?.floatY||0)*.7:0);
 let fx=Math.sin(camYaw),fz=-Math.cos(camYaw),distance=6.1,rise=distance*Math.tan(camPitch),frac=1;
 // Shorten the camera boom at the arena boundary and behind cover.
 for(let i=1;i<=24;i++){
  let q=i/24,x=player.x-fx*distance*q,z=player.z-fz*distance*q,y=ground+1.65+rise*q;
  let wall=Math.abs(x)>limit+.1||Math.abs(z)>limit+.1||blocks.some(([a,b,w,h,d])=>Math.abs(x-a)<w/2+.22&&Math.abs(z-b)<d/2+.22&&y<h+.25);
  if(y<0&&!(x>=-19&&x<=-9&&z>=-40&&z<=-26))wall=true;
  if(wall){frac=Math.max(0,(i-1)/24);break}
 }
 // Retract immediately for collision safety and extend smoothly after clearing cover.
 if(frac<boom)boom=frac;else boom+=(frac-boom)*(1-Math.exp(-5*cameraDt));
 frac=Math.min(frac,boom);
 let x=player.x-fx*distance*frac,z=player.z-fz*distance*frac,y=1.65+rise*frac;
 if(frac<.45)y+=1.6*(1-frac/.45);
 let airFollow=jumpHeight()*.10;
 return aim(x,y+ground+airFollow,z,player.x+fx*1.1,ground+airFollow+clamp(1.05+(.4-camPitch)*1.8,.15,1.9),player.z+fz*1.1)
}
function drawMap(){
 if(hudPanel!=="map")return;
 let c=$("minimap").getContext("2d"),mid=75,k=68/(limit*Math.SQRT2);
 c.clearRect(0,0,150,150);c.fillStyle="#091525";c.fillRect(0,0,150,150);
 c.save();c.beginPath();c.rect(2,2,146,146);c.clip();
 c.translate(mid,mid);c.rotate(-camYaw);c.scale(k,k);
 c.fillStyle="#13283a";c.fillRect(-limit,-limit,2*limit,2*limit);
 c.strokeStyle="#3a637c";c.lineWidth=.7/k;c.strokeRect(-limit,-limit,2*limit,2*limit);
 c.fillStyle="#37556d";for(let [x,z,w,h,d] of blocks)c.fillRect(x-w/2,z-d/2,w,d);
 c.fillStyle="#ff9b39";for(let r of relocations){let [x,z,w,h,d]=r.destination;c.fillRect(x-w/2,z-d/2,w,d)}
 function dot(x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fill()}
 for(let e of enemies)dot(e.x,e.z,1.7/k,e.marked?"#ffda65":"#ff527b");
 if(expState&&!practiceActive){let o=expState.risk||expState.main;
  if(o.type!=="survive"){let p=isFieldTask(o)?taskPoint(o):o.p;if(p)dot(p.x,p.z,3/k,"#68f4ff")}
 }
 for(let p of portals)dot(p.x,p.z,2.4/k,"#b778ff");
 for(let p of adv.drops)dot(p.x,p.z,2/k,"#ffda65");
 c.fillStyle="#426a7b";for(let p of decks)c.fillRect(p.x-p.w/2,p.z-p.d/2,p.w,p.d);
 for(let m of milestones)dot(m.x,m.z,2.3/k,m.type===3?"#b778ff":"#ffda65");
 if(relayMode){let p=relayTarget();dot(p.x,p.z,3/k,"#ffda65");if(relayMode.echo){let e=relayMode.echo.p;dot(e.x,e.z,2/k,"#d787ff")}}
 for(let h of hazards)if(h.type==="burst")dot(h.x,h.z,1.5/k,"#ff9b39");
 c.save();c.translate(player.x,player.z);c.rotate(playerFace+Math.PI/2);c.scale(1/k,1/k);
 c.fillStyle="#60eeff";c.beginPath();c.moveTo(0,-2);c.lineTo(1.35,1.2);c.lineTo(0,.7);c.lineTo(-1.35,1.2);c.closePath();c.fill();c.restore();
 c.restore();
 c.fillStyle="#a5d5e5";c.font="9px Consolas,monospace";c.textAlign="center";c.fillText("N",mid-65*Math.sin(camYaw),mid-65*Math.cos(camYaw)+3)
}
function refreshControls(){
 document.body.classList.toggle("buttonsMode",controlStyle==="buttons");
 document.body.classList.toggle("touchDevice",touchDevice);
 $("virtualControls").hidden=!touchDevice;
 $("fullscreenBtn").hidden=!touchDevice;$("expMenuBtn").setAttribute("aria-label","Settings");$("controlTitle").textContent=touchDevice?"TOUCH CONTROLS":"DESKTOP CONTROLS";
  $("controlSummary").textContent=touchDevice?"Left side moves · right side looks · tap a power":"WASD / arrows move | click arena to capture mouse | Tab for menus";
 $("mouseHint").textContent=touchDevice?"Left moves · right looks · tap powers":"Right-click the arena for continuous mouse look; Tab or Esc releases the cursor · click menu controls";
}
let mobileLayoutState="",lastMobilePlaying=false,lastPortraitOrientation=false,touchLookHintUntil=0,touchLookHintDismissed=false;
function syncMobileLayout(){
 let portrait=touchDevice&&innerHeight>innerWidth;
 if(portrait&&!lastPortraitOrientation){for(let dialog of [$("tutorialDialog"),$("expDialog"),$("campaignDialog"),$("endlessResumeDialog")])if(dialog.open)dialog.close()}
 let modalOpen=$("tutorialDialog").open||$("expDialog").open||$("campaignDialog").open||$("endlessResumeDialog").open;
 let showPrompt=portrait;
 let playing=touchDevice&&mode==="playing"&&$("overlay").hidden&&!modalOpen;
 if(playing&&!lastMobilePlaying){touchLookHintUntil=performance.now()+3000;touchLookHintDismissed=false}
 lastMobilePlaying=playing;
 lastPortraitOrientation=portrait;
 let taskCardBusy=!$("expHud").hidden;
 $("touchLookHint").hidden=!(playing&&!showPrompt&&!taskCardBusy&&!touchLookHintDismissed&&performance.now()<touchLookHintUntil);
 let state=portrait+"|"+showPrompt;
 if(state===mobileLayoutState)return;
 if(showPrompt){virtualKeys.clear();clearTouchControls()}
 mobileLayoutState=state;document.body.classList.toggle("touchPortrait",portrait);$("rotatePrompt").hidden=!showPrompt
}
$("rotateFullscreen").onclick=toggleMobileFullscreen;
window.addEventListener("resize",syncMobileLayout);window.addEventListener("orientationchange",syncMobileLayout);
function pressed(code){if(keys[code])return true;for(let v of virtualKeys.values())if(v===code)return true;return false}
for(let b of document.querySelectorAll("[data-key]")){
 b.addEventListener("pointerdown",e=>{
  if(mode!=="playing"||controlStyle!=="buttons")return;
  e.preventDefault();virtualKeys.set(e.pointerId,b.dataset.key);b.classList.add("active");
  try{b.setPointerCapture(e.pointerId)}catch{}
 });
 let up=e=>{virtualKeys.delete(e.pointerId);b.classList.remove("active")};
 b.addEventListener("pointerup",up);b.addEventListener("pointercancel",up);b.addEventListener("lostpointercapture",up)
}
function clearTouchControls(){
 touchMove.x=0;touchMove.z=0;touchMovePointer=null;touchLookPointer=null;
 touchLookHold=0;touchDirectionAngle=null;
 touchSteer={x:0,z:0};touchLookPending={x:0,y:0};
 let thumb=$("moveThumb"),stick=$("floatingStick");
 if(thumb){thumb.style.left="50%";thumb.style.top="50%"}
 if(stick){stick.hidden=true;stick.classList.remove("active")}
}
function updateTouchStick(e){
 let base=$("floatingStick").querySelector(".stickBase").getBoundingClientRect(),thumb=$("moveThumb").getBoundingClientRect(),radius=Math.max(1,(Math.min(base.width,base.height)-thumb.width)/2);
 let dx=e.clientX-touchOrigin.x,dy=e.clientY-touchOrigin.y;
 // Near the screen edge there is less room to drag. Scale the available
 // travel so a downward gesture still reaches full reverse speed.
 let verticalRoom=dy>0?innerHeight-touchOrigin.y-3:touchOrigin.y-3;
 if(verticalRoom<radius)dy*=radius/Math.max(16,verticalRoom);
 let length=Math.hypot(dx,dy);
 if(length>radius){dx=dx/length*radius;dy=dy/length*radius;length=radius}
 let magnitude=length/radius,dead=.12;
 if(magnitude<dead){touchMove.x=0;touchMove.z=0}else{let scaled=(magnitude-dead)/(1-dead);touchMove.x=dx/radius/magnitude*scaled;touchMove.z=dy/radius/magnitude*scaled}
 $("moveThumb").style.left="calc(50% + "+dx+"px)";$("moveThumb").style.top="calc(50% + "+dy+"px)";
}
function startTouchPointer(e){
 if(mode!=="playing"||controlStyle!=="buttons"||(e.pointerType!=="touch"&&e.pointerType!=="pen"))return;
 let target=e.target instanceof Element?e.target:null;
 if(target?.closest("button,input,select,textarea,a,[role=button],dialog,.mapbox,.right,.stats,#coach,#expHud,#hudTools,header")||document.querySelector("dialog[open]"))return;
 e.preventDefault();
 if(touchMovePointer===null&&e.clientX<=innerWidth*.5){
  touchMovePointer=e.pointerId;
  moveBasis=lookYaw;inputSig="";touchDirectionAngle=null;
  const edge=56;touchOrigin={x:e.clientX,y:e.clientY};
  let stick=$("floatingStick"),baseX=clamp(e.clientX,edge,Math.max(edge,innerWidth*.5-edge)),baseY=clamp(e.clientY,edge,Math.max(edge,innerHeight-edge));
  stick.style.left=baseX+"px";stick.style.top=baseY+"px";stick.classList.add("active");stick.hidden=false;
  updateTouchStick(e)
 }else if(touchLookPointer===null){touchLookPointer=e.pointerId;touchLookPoint={x:e.clientX,y:e.clientY};touchLookHintDismissed=true;$("touchLookHint").hidden=true}
 else return
 try{canvas.setPointerCapture(e.pointerId)}catch{}
}
function moveTouchPointer(e){
 if(e.pointerId===touchMovePointer&&controlStyle==="buttons")updateTouchStick(e);
 else if(e.pointerId===touchLookPointer&&controlStyle==="buttons"){
  let dx=e.clientX-touchLookPoint.x,dy=e.clientY-touchLookPoint.y;touchLookPoint={x:e.clientX,y:e.clientY};
  let sensitivity=meta.lookSensitivity??1;touchLookPending.x+=clamp(dx,-100,100)*.0062*sensitivity;touchLookPending.y+=clamp(dy,-100,100)*.0062*sensitivity;lookInputT=.18;touchLookHold=1.2;manualView=true;touchLookHintDismissed=true;$("touchLookHint").hidden=true
 }
}
function releaseTouchPointer(e){
 if(e.pointerId===touchMovePointer){touchMovePointer=null;touchDirectionAngle=null;touchMove.x=0;touchMove.z=0;$("floatingStick").hidden=true;$("floatingStick").classList.remove("active");$("moveThumb").style.left="50%";$("moveThumb").style.top="50%"}
 if(e.pointerId===touchLookPointer)touchLookPointer=null
}
document.addEventListener("pointerdown",startTouchPointer,true);document.addEventListener("pointermove",moveTouchPointer,true);
document.addEventListener("pointerup",releaseTouchPointer,true);document.addEventListener("pointercancel",releaseTouchPointer,true);
document.addEventListener("lostpointercapture",releaseTouchPointer,true);
for(let b of document.querySelectorAll("[data-action]")){
 let handledTouchAt=0;
 b.addEventListener("pointerdown",e=>{
  if(mode!=="playing"||!(controlStyle==="buttons"||!touchDevice||hudPanel==="powers"))return;
  if(controlStyle==="buttons"&&(e.pointerType==="touch"||e.pointerType==="pen")){
   e.preventDefault();handledTouchAt=performance.now();
   if(b.dataset.action==="KeyF"){arcPointerId=e.pointerId;beginArcHold()}else action(b.dataset.action)
  }else if(b.dataset.action==="KeyF"){arcPointerId=e.pointerId;beginArcHold()}
 });
 b.onclick=e=>{
  if(e.detail>0&&performance.now()-handledTouchAt<900){handledTouchAt=0;return}
   if(b.dataset.action==="KeyF"){if(e.detail===0&&(controlStyle==="buttons"||!touchDevice||hudPanel==="powers"))action("KeyF");return}
   if(controlStyle==="buttons"||!touchDevice||hudPanel==="powers")action(b.dataset.action)
 }
}
refreshControls();
// Right-click the arena to capture relative mouse movement. Tab releases it for menus.
function captureMouse(){
 if(controlStyle!=="mouse")return;
 mouseUiReleased=true;document.body.classList.add("uiCursor");
 $("mouseHint").textContent="Click the arena to capture the mouse / Tab releases cursor";
 $("captureLook").hidden=mode!=="playing"||touchDevice||!!document.pointerLockElement
}
function requestMouseCapture(){
 if(mode!=="playing"||controlStyle!=="mouse"||touchDevice||hudPanel||document.pointerLockElement===canvas)return;
 if(!canvas.requestPointerLock){setCue("Mouse capture unavailable in this browser");return}
 try{
  let result=canvas.requestPointerLock();
  if(result&&result.catch)result.catch(()=>{setCue("Mouse capture unavailable / click the arena to retry");$("captureLook").hidden=false})
 }catch(err){setCue("Mouse capture unavailable / click the arena to retry")}
}
$("captureLook").onclick=requestMouseCapture;
function queueMouseLook(dx,dy,gain){
 dx=clamp(dx,-120,120);dy=clamp(dy,-120,120);
 let sensitivity=meta.lookSensitivity??1;
 mouseLookPendingX+=dx*gain*sensitivity;mouseLookPendingY+=dy*gain*sensitivity;
 lookInputT=.4;manualView=true
}
function releaseMouse(showPrompt=false){
 orbiting=false;mouseHasPoint=false;mouseLocked=false;hadLock=false;
 mouseLookPendingX=0;mouseLookPendingY=0;
 document.body.classList.add("uiCursor");
 $("captureLook").hidden=!(showPrompt&&mode==="playing"&&controlStyle==="mouse"&&!touchDevice&&!hudPanel);
 if(document.pointerLockElement===canvas&&document.exitPointerLock)document.exitPointerLock()
}
document.addEventListener("pointerlockchange",()=>{
 let locked=document.pointerLockElement===canvas,wasLocked=hadLock;
 mouseLocked=locked;hadLock=locked;mouseHasPoint=false;
 if(locked&&(mode!=="playing"||controlStyle!=="mouse"||hudPanel)){releaseMouse();return}
 document.body.classList.toggle("uiCursor",!locked);
 $("captureLook").hidden=locked||mode!=="playing"||controlStyle!=="mouse"||touchDevice;
 $("mouseHint").textContent=locked?"Mouse captured / Tab or Esc releases":"Click arena to capture mouse / Tab releases cursor";
 if(wasLocked&&!locked&&mode==="playing"&&!hudPanel){setCue("Mouse released · click the arena to recapture");$("captureLook").hidden=false}
});
canvas.addEventListener("pointerdown",e=>{
 if(mode!=="playing"||controlStyle!=="mouse"||hudPanel)return;
 if(e.pointerType==="mouse"&&(e.button===0||e.button===2)&&document.pointerLockElement!==canvas)requestMouseCapture();
 if(e.button===0)beginArcHold();
 if(e.button===2){
  e.preventDefault();
 }
});
function releaseArcPointer(e){if(arcPointerId===null||arcPointerId===e.pointerId){arcHeld=false;arcPointerId=null}}
window.addEventListener("pointerup",releaseArcPointer);window.addEventListener("pointercancel",releaseArcPointer);
window.addEventListener("blur",()=>{arcHeld=false;arcPointerId=null;arcRepeat=0;releaseMouse()});
document.addEventListener("mousemove",e=>{
 if(mode!=="playing"||controlStyle!=="mouse"||hudPanel){mouseHasPoint=false;return}
 if(document.pointerLockElement===canvas){
  if(e.movementX||e.movementY)queueMouseLook(e.movementX||0,e.movementY||0,.0038);
  return
 }
 // Free cursor mode leaves the HUD available for clicks.
 let practiceSurface=practiceActive&&e.target instanceof Element&&e.target.closest("#practicePanel")&&!e.target.closest("button");
 if((e.target!==canvas&&!practiceSurface)||e.clientY<90||e.clientX>innerWidth-125){mouseHasPoint=false;return}
  if(!mouseHasPoint){mouseLastX=e.clientX;mouseLastY=e.clientY;mouseHasPoint=true;return}
 let dx=e.clientX-mouseLastX,dy=e.clientY-mouseLastY;
 mouseLastX=e.clientX;mouseLastY=e.clientY;
 if(dx||dy)queueMouseLook(dx,dy,.0038)
});
window.addEventListener("pointercancel",()=>{mouseHasPoint=false});
canvas.addEventListener("contextmenu",e=>e.preventDefault());

function spawnHazard(){
 if(hazards.length>=16)return;
 let level=threatLevel(),r=Math.random(),type=level<2?"burst":level<4?(r<.58?"burst":"ring"):r<.38?"burst":r<.7?"ring":"sweep";
 let h={type,age:0,hit:false,near:false,warn:Math.max(.52,1.25-level*.035)};
 if(type==="burst"){
  h.x=clamp(player.x+rand(-3.2,3.2),-limit+2,limit-2);h.z=clamp(player.z+rand(-3.2,3.2),-limit+2,limit-2);h.r=rand(1.55,2.3)+Math.min(1,level*.06);h.life=h.warn+.5;
 }else if(type==="ring"){
  h.x=clamp(player.x+rand(-10,10),-limit+2,limit-2);h.z=clamp(player.z+rand(-10,10),-limit+2,limit-2);h.speed=6+Math.min(4,level*.25);h.life=h.warn+45/h.speed;
 }else{
  h.axis=Math.random()<.5?"x":"z";h.dir=Math.random()<.5?1:-1;h.speed=8+Math.min(7,level*.35);h.life=h.warn+(2*limit+2)/h.speed;
 }
 hazards.push(h);sfx("warn");$("event").textContent=type==="burst"?"Eruption incoming":type==="ring"?"Shockwave incoming":"Sweep incoming";
}
function hazardGap(h,p){
 let t=Math.max(0,h.age-h.warn);
 if(h.type==="burst")return dist(h,p)-h.r;
 if(h.type==="ring")return Math.abs(dist(h,p)-t*h.speed)-.45;
 let v=h.dir===1?-limit-1+t*h.speed:limit+1-t*h.speed;
 return Math.abs(p[h.axis]-v)-.5;
}
function disruptEchoReplay(friend,point,source=null){
 if(!friend||friend.life<=0||(friend.echoHitCD||0)>0)return false;
 friend.echoHitCD=1.1;
 if(friend.echoWardHits>0){
  friend.echoWardHits=0;burst(point.x,point.z,cyan,14);flowNotice("ECHO WARD BLOCKED THE HIT",1.5);sfx("shield");return true
 }
 friend.stagger=Math.max(friend.stagger||0,.48);friend.life+=.48;friend.t=0;
 burst(point.x,point.z,violet,10);flowNotice("ECHO HIT · REPLAY STAGGERED",1.5);sfx("hit");return true
}
function damage(amount,source=null){if(inv>0||adv.shieldT>0)return;
 if(reality&&!practiceActive)reality.shake=.22;
 if(source?.type==="sweep")source=source.axis==="x"?{x:-source.dir*limit,z:player.z}:{x:player.x,z:-source.dir*limit};
 if(source&&Number.isFinite(source.x)){damageAngle=Math.atan2(source.x-player.x,-(source.z-player.z))-camYaw;damageDirT=.8}
if(expState)expState.hurt=true;amount*=([.8,1,1.2][meta.modifier]||1);adv.kills=0;document.body.classList.remove("hurt");void document.body.offsetWidth;document.body.classList.add("hurt");setCue("Hit · recover");hp=Math.max(0,hp-amount*(Math.pow(.88,mods.armor)));inv=1.25;combo=1;comboTime=0;sfx("hit");burst(player.x,player.z,pink,18);if(hp<=0)offerCheckpoint()}
function reward(perfect=false){if(perfect&&reality){reality.perfect++;if(reality.perfect>=3){reality.perfect=0;slowT=Math.max(slowT,3);flowNotice("PERFECT FOCUS - TIME SLOW",3)}}if(perfect){score+=150;charge=Math.min(100,charge+15);banner("PERFECT DODGE · +150");sfx("near")}combo=Math.min(8,combo+1);comboTime=4;score+=100*combo*(1+mods.score*.2);charge=Math.min(100,charge+9);sfx("near");if(!perfect)banner("NEAR MISS · ×"+combo)}
function tick(dt){
 if(mode!=="playing"||hudPanel||(touchDevice&&innerHeight>innerWidth)||document.querySelector("dialog[open]"))return;
 if(endlessBreakUntil&&Date.now()>=endlessBreakUntil)cancelEndlessTaskBreak();
 if(pressed("KeyF")||arcHeld){
  arcRepeat-=dt;if(arcRepeat<=0){arcStrike(arcFiring);arcFiring=true;arcRepeat=.18}
 }else{arcRepeat=0;arcFiring=false}
 damageDirT=Math.max(0,damageDirT-dt);$("damageDirection").hidden=damageDirT<=0;if(damageDirT>0)$("damageDirection").style.transform="translate(-50%,-50%) rotate("+damageAngle+"rad)";
 flowTick(dt);cameraDt=dt;cueT=Math.max(0,cueT-dt);total+=dt;stageTime-=dt;inv=Math.max(0,inv-dt);slowT=Math.max(0,slowT-dt);jumpT=Math.max(0,jumpT-dt);if(jumpT===0){airBase=0;doubleUsed=false}dashT=Math.max(0,dashT-dt);slideT=Math.max(0,slideT-dt);slideCooldown=Math.max(0,slideCooldown-dt);
 for(let k in cool)cool[k]=Math.max(0,cool[k]-dt);
 comboTime-=dt;if(comboTime<=0)combo=1;
 charge=isEndlessRun()?100:Math.min(100,charge+dt*1.25);
 if(inv<=0)hp=Math.min(maxHealth(),hp+dt*(isEndlessRun()?2.1:1.2));
 lookInputT=Math.max(0,lookInputT-dt);
 if(touchDevice&&controlStyle==="buttons"){
  let smooth=1-Math.exp(-12*dt),lookBlend=1-Math.exp(-18*dt);
  touchLookHold=Math.max(0,touchLookHold-dt);
  touchSteer.x+=(touchMove.x-touchSteer.x)*smooth;touchSteer.z+=(touchMove.z-touchSteer.z)*smooth;
  let yaw=touchLookPending.x*lookBlend,pitch=touchLookPending.y*lookBlend;
  lookYaw+=yaw;lookPitch=clamp(lookPitch+pitch,.08,1.12);
  if(touchMovePointer!==null)moveBasis+=yaw;
  touchLookPending.x-=yaw;touchLookPending.y-=pitch;
  if(Math.abs(touchLookPending.x)<.0001)touchLookPending.x=0;
  if(Math.abs(touchLookPending.y)<.0001)touchLookPending.y=0;
 }
 if(controlStyle==="mouse"&&(mouseLookPendingX||mouseLookPendingY)){
  // Ease raw mouse movement into the view so high-rate events never snap the camera.
  let blend=1-Math.exp(-18*dt),yawStep=mouseLookPendingX*blend,pitchStep=mouseLookPendingY*blend;
  lookYaw+=yawStep;lookPitch=clamp(lookPitch+pitchStep,.08,1.12);
  mouseLookPendingX-=yawStep;mouseLookPendingY-=pitchStep;
  if(Math.abs(mouseLookPendingX)<.0001)mouseLookPendingX=0;
  if(Math.abs(mouseLookPendingY)<.0001)mouseLookPendingY=0
 }
 let lookActive=false;
 if(controlStyle==="buttons"){
  let yaw=(pressed("KeyL")?1:0)-(pressed("KeyJ")?1:0);
  let pitch=(pressed("KeyK")?1:0)-(pressed("KeyI")?1:0);
  lookActive=!!(yaw||pitch||touchLookPointer!==null);
  let lookBlend=1-Math.exp(-14*dt);
  keyLookVelocity+=(yaw*1.15-keyLookVelocity)*(1-Math.exp(-4*dt));
  keyPitchVelocity+=(pitch*1.5-keyPitchVelocity)*lookBlend;
  if(Math.abs(keyLookVelocity)<.005)keyLookVelocity=0;
  if(Math.abs(keyPitchVelocity)<.005)keyPitchVelocity=0;
  lookYaw+=keyLookVelocity*dt;
  lookPitch=clamp(lookPitch+keyPitchVelocity*dt,.08,1.12);manualView=true
 }
 if(controlStyle==="mouse")lookActive=lookInputT>0;
 let arrowMove=true;
 let x=clamp((pressed("KeyD")||arrowMove&&pressed("ArrowRight")?1:0)-(pressed("KeyA")||arrowMove&&pressed("ArrowLeft")?1:0)+(controlStyle==="buttons"?touchSteer.x:0),-1,1),
 z=clamp((pressed("KeyS")||arrowMove&&pressed("ArrowDown")?1:0)-(pressed("KeyW")||arrowMove&&pressed("ArrowUp")?1:0)+(controlStyle==="buttons"?touchSteer.z:0),-1,1);
 // Resolve a direction against the view when the input changes. Holding a
 // direction keeps that world heading stable as the camera follows the turn.
 let moveStrength=Math.min(1,Math.hypot(x,z)),sig=Math.round(x*100)+","+Math.round(z*100),active=moveStrength>.06,zone=zoneAt(player.x,player.z);
  let touchBack=touchDevice&&controlStyle==="buttons"&&isTouchBack(x,z);
 let movementYaw=playerFace;
 if(active){
  if(touchDevice&&controlStyle==="buttons"){
   // The gesture keeps its initial view basis. Camera follow must not
   // reinterpret a held or changing stick direction as a new heading.
   touchDirectionAngle=Math.atan2(x,-z)
  }
  else if(sig!==inputSig||lookActive||mouseLocked)moveBasis=lookYaw;
  let f=-z,r=x;
  let tx=Math.sin(moveBasis)*f+Math.cos(moveBasis)*r;
  let tz=-Math.cos(moveBasis)*f+Math.sin(moveBasis)*r;
  if(touchBack){
   // Backpedal along the character's actual facing, even while the
   // follow camera is still catching up after a turn.
   tx=-Math.cos(playerFace)*z-Math.sin(playerFace)*x;tz=-Math.sin(playerFace)*z+Math.cos(playerFace)*x
  }
  if(zone?.type==="reverse"){tx=-tx;tz=-tz}
  movementYaw=Math.atan2(tz,tx);
  // Straight reverse movement keeps the character facing forward.
  if(controlStyle==="mouse"&&lookActive)steerYaw=lookYaw-Math.PI/2;
  else if(touchBack||z>.06&&Math.abs(x)<.08)steerYaw=playerFace;
  else steerYaw=movementYaw
 }else if(lookInputT>0||Math.abs(keyLookVelocity)>.01){
  steerYaw=lookYaw-Math.PI/2
 }
 inputSig=sig;buttonLookWasActive=lookActive;
 let turnOmega=touchDevice?3.2:controlStyle==="buttons"?3.6:6,turnMaxSpeed=touchDevice?1.65:controlStyle==="buttons"?1.35:3.4;
 playerFace=turnAngle(playerFace,steerYaw,playerTurn,dt,turnOmega,turnMaxSpeed);
 facing={x:Math.cos(playerFace),z:Math.sin(playerFace)};
  if(touchDevice&&controlStyle==="buttons"&&active&&touchLookPointer===null&&touchLookHold<=0&&!isTouchBack(x,z)){
  let target=playerFace+Math.PI/2,delta=Math.atan2(Math.sin(target-lookYaw),Math.cos(target-lookYaw));
  lookYaw+=clamp(delta*(1-Math.exp(-3*dt)),-1.8*dt,1.8*dt)
 }
 // Follow the turning character smoothly when free look is not in use.
 if(!touchDevice&&!mouseLocked&&(!manualView||controlStyle==="buttons")&&!lookActive&&Math.abs(keyLookVelocity)<=.01){
  lookYaw=playerFace+Math.PI/2
 }
  camYaw=turnAngle(camYaw,lookYaw,camMotion,dt,touchDevice?9:7,touchDevice?5.8:4.2);
 camPitch+=(lookPitch-camPitch)*(1-Math.exp(-9*dt));
 let sliding=slideT>0;
 let speed=5*(1+Math.min(1.2,mods.speed*.12))*(adv.over>0?1.35:1);
 if(sliding)speed*=1.75;
 if(zone?.type==="heavy")speed*=.8;
 if(adv.wallT>0)speed*=1.18;
 let oldX=player.x,oldZ=player.z;
 if(dashT>0){
  moveVelocity={x:0,z:0};
  move(player,dashDir.x*19*dt,dashDir.z*19*dt)
 }else{
   // Steer velocity toward the requested heading while the character turns.
   // Clamping cos(turn error) to zero made backward and sharp turns appear stuck.
   let targetSpeed=sliding?speed:active?speed*moveStrength:0;
   let reverseOnly=touchBack||z>.06&&Math.abs(x)<.08;
   let targetHeading=active?(controlStyle==="buttons"&&!reverseOnly?playerFace:movementYaw):playerFace;
   let targetX=Math.cos(targetHeading)*targetSpeed,targetZ=Math.sin(targetHeading)*targetSpeed;
   let currentSpeed=Math.hypot(moveVelocity.x,moveVelocity.z);
   let response=controlStyle==="buttons"?(targetSpeed>currentSpeed?5.5:7.5):(targetSpeed>currentSpeed?9:15),blend=1-Math.exp(-response*dt);
   moveVelocity.x+=(targetX-moveVelocity.x)*blend;
   moveVelocity.z+=(targetZ-moveVelocity.z)*blend;
   if(Math.hypot(moveVelocity.x,moveVelocity.z)<.025)moveVelocity={x:0,z:0};
  let px=player.x,pz=player.z;
  move(player,moveVelocity.x*dt,moveVelocity.z*dt);
  if(Math.abs(player.x-px)<Math.abs(moveVelocity.x*dt)*.1)moveVelocity.x=0;
  if(Math.abs(player.z-pz)<Math.abs(moveVelocity.z*dt)*.1)moveVelocity.z=0
 }
 if(dashT>0)hitTaskWalls("dash",1.45,30);
 let moved=Math.hypot(player.x-oldX,player.z-oldZ);
 tryingMove=!!(x||z);footT-=dt;
 if(moved>.001&&footT<=0){footprints.push({x:player.x,z:player.z,face:playerFace,life:.55});footT=.1}
 for(let f of footprints)f.life-=dt;
 footprints=footprints.filter(f=>f.life>0);
 travel=dt>0?moved/dt:0;stride+=moved*4;
 if(relayMode&&!practiceActive){
  walkBlend+=(Math.min(1,travel/4)-walkBlend)*(1-Math.exp(-dt*12));
  relayTick(dt);hudFrame(dt);relayHud();return
 }
 updateAdvanced(dt,moved);expTick(dt);if(mode!=="playing")return;campaignCheckpointTick(dt);
 if(relayMode&&!practiceActive){hudFrame(dt);relayHud();return}
 walkBlend+=(Math.min(1,travel/4)-walkBlend)*(1-Math.exp(-dt*12));
 if(practiceActive){
 if(moved>.001){practiceMark("move");if(touchBack||pressed("KeyS")||pressed("ArrowDown"))practiceMark("back")}updatePractice(dt);
 }else{
  if(!expState?.arena)shiftArena(dt);updateMilestones(dt);progressEndless(dt);
  if(runType!=="staged"){
   reinforceT-=dt;
   if(reinforceT<=0){let n=desiredHunters(),old=enemies.length;while(enemies.length<n)addEnemy(enemies.length);reinforceT=12;if(n>old){banner("HUNTER REINFORCEMENTS · "+n+" ACTIVE");sfx("danger")}}
  }
  flowT-=dt;if(flowT<=0){updateFlow();flowT=.35}
 }
 let timeScale=(slowT>0?.48:1)*([.85,1,1.12][meta.modifier]||1)*(expState?.adapt||1);
 for(let e of enemies){
  if(expState?.secretRoom)continue;
  e.hitT=Math.max(0,(e.hitT||0)-dt);e.reactionCD=Math.max(0,(e.reactionCD||0)-dt);e.reactionT=Math.max(0,(e.reactionT||0)-dt);
  if(dashT>0&&!e.dead&&!dashHits.has(e)&&dist(e,player)<1.45&&!coverBetween(player,e)){
   dashHits.add(e);damageEcho(e,55,"dash")
  }
  if(e.dead||e.dummy)continue;
  if(e.rewindMissionStationary){e.stun=Math.max(e.stun||0,.15);continue}
  steer(e,dt*timeScale);e.face=turnAngle(e.face,e.faceTarget,e.turnState,dt*timeScale,8,7);
  let replay=reality?.friend,echoFrame=replay?.frames?.[replay.index||0];
  if((e.lunge>0||e.lungeHitCheck)&&e.attackTargetEcho&&replay&&echoFrame&&!e.lungeHit&&dist(e,echoFrame)<1.1&&!coverBetween(e,echoFrame)){
   e.lungeHit=true;disruptEchoReplay(replay,echoFrame,e)
  }else if((e.lunge>0||e.lungeHitCheck)&&!e.attackTargetEcho&&!e.lungeHit&&dist(e,player)<1.1&&jumpT<.12&&!coverBetween(e,player)){e.lungeHit=true;damage(24+Math.min(8,Math.floor(stage/4)),e)}
  e.lungeHitCheck=false
 }
 clearDefeated();
 for(let f of floaters){f.life-=dt;f.y+=dt*.65}floaters=floaters.filter(f=>f.life>0).slice(-40);
 for(let f of attackFx)f.life-=dt;attackFx=attackFx.filter(f=>f.life>0);
 if(mode!=="playing")return;
 spawnT-=dt;if(spawnT<=0){spawnHazard();if(stage>=8&&Math.random()<Math.min(.45,(stage-7)*.025))spawnHazard();spawnT=Math.max(1.7,5.5-(stage-1)*.19)*rand(.85,1.15)}
 for(let h of hazards){
  if(expState?.secretRoom)continue;
  h.age+=dt*timeScale*(meta.challenge&&runType==="staged"&&meta.stars[stage]?1.2:1);
  if(h.age>=h.warn){
   let gap=hazardGap(h,player);
   let replay=reality?.friend,echoFrame=replay?.frames?.[replay.index||0];
   if(h.targetEcho&&!h.echoHit&&echoFrame&&hazardGap(h,echoFrame)<.38&&!hazardCovered(h,echoFrame)){
    h.echoHit=true;disruptEchoReplay(replay,echoFrame,h)
   }
   if(gap<1.1)h.near=true;
   if(gap<(h.taskEvade?.68:.38)&&!hazardCovered(h,player)){
    let lessonPower=h.lessonPower,lessonAction=lessonPower==="dash"?dashT>0:lessonPower==="jump"?jumpT>0:lessonPower==="slide"?slideT>0:false;
    if(lessonPower){
     if(lessonAction){
      h.perfect=true;
      if(!h.lessonSuccess){h.lessonSuccess=true;let lesson=expState?.main?.lessonTrial;if(lesson&&lesson.id===h.lessonTrialId)lesson.hit=true;markPowerLessonUsed(lessonPower);setCue(({dash:"Dash dodge complete",jump:"Jump dodge complete",slide:"Slide dodge complete"})[lessonPower]||"Power dodge complete")}
     }
    }else if(dashT>0||jumpT>0||slideT>0)h.perfect=true
   }
   if(gap<.38&&!h.hit&&jumpT<.12&&slideT<=0&&inv<=0&&!hazardCovered(h,player)){h.hit=true;damage(h.damage??22+Math.min(12,stage),h)}
  }
 }
 if(mode!=="playing")return;
 hazards=hazards.filter(h=>{if(h.age<h.life)return true;if(practiceActive&&h.practiceHazard&&h.perfect&&!h.hit)practiceMark("dodge");if(h.near&&!h.hit)reward(h.perfect);
 if(h.taskEvade&&h.perfect&&expState?.main?.type==="evade"&&!expState.risk){
  expState.main.progress++;banner("DODGE CREDIT · "+expState.main.progress+"/"+expState.main.goal)
 }
 return false});
 for(let p of particles){p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=p.vy*dt;p.vy-=dt*9}
 particles=particles.filter(p=>p.life>0);
 if(stageTime<=0){
  if(runType==="staged"&&expState?.completed){
   if(stage>=100)endRun(true);else chooseUpgrade()
  }else if(runType==="staged")expStageTimeout();
  else stageTime=Infinity;
 }
 hudFrame(dt);
}
function playerState(){
 if(dashT>0)return "Dashing";
 if(jumpT>0)return doubleUsed?"Double jump":"Airborne";
 if(cueT>0)return cue;
 if(travel>1)return "Moving";
 return "Standing"
}
function coaching(){
 if(adv.wallT>0)return "Wall run active. Press Space to kick off, then F for a stronger arc.";
 if(adv.zone)return ({low:"Low gravity zone. Jump higher here.",heavy:"Heavy gravity zone. Jumps are lower.",reverse:"Reverse zone. Movement inputs are reversed."})[adv.zone];
 if(practiceActive)return "Practice freely. Follow the goals on the right and try powers on the stationary targets."
  if(playerInCover())return "In cover. Solid obstacles are blocking nearby Hunter or hazard effects.";
 if(cueT>0){
   let explanations={"Arc strike":"Arc Strike damages Hunters in front of you.","Nova burst":"Nova Burst damages and stuns nearby Hunters.","Dash":"Dash through a Hunter to damage it.","Jump":"You jumped. Low hazards cannot hit you while airborne.","Stun pulse":"Your pulse damaged and stunned visible nearby Hunters.","Pulse blocked by cover":"A solid obstacle blocked your pulse. Move around it to reach Hunters.","Time field":"Hunters and hazards are moving more slowly.","Timeline break":"Hazards cleared. Nearby visible Hunters took heavy damage.","Milestone collected":"Milestone collected. You earned score and charge."};
  if(explanations[cue])return explanations[cue];
   if(cue.startsWith("Arc strike")||cue.startsWith("Nova burst"))return "Keep moving. Face a Hunter and use F for Arc Strike or R for Nova Burst.";
  if(cue.includes("recharging")||cue.startsWith("Timeline charge"))return "That ability is not ready yet. Check the ability cards below."
 }
 if(tryingMove&&travel<.1&&dashT<=0)return "Cover is blocking your path. Move around it.";
  if(cueT>0&&cue==="Hit · recover")return "You took a hit. Move away from pink hazards and Hunters.";
  if(enemies.some(e=>e.stun<=0&&dist(e,player)<3.2))return "Hunter nearby. Press E to stun or Shift to dash away.";
 if(hazards.some(h=>h.age<h.warn&&h.type==="burst"&&dist(h,player)<h.r+1))return "Orange zone ahead. Move out before it turns pink.";
 if(hazards.some(h=>h.age>=h.warn&&h.type!=="burst"&&Math.abs(hazardGap(h,player))<1.6))return "Incoming wave. Press Space to jump.";
  if(expState?.arena&&reality)return reality.open?"Follow the cyan arrow to the rift. Tap G to enter.":"Move, dodge, and defeat Hunters. The rift opens soon.";
 if(expState&&!expState.arena)return quickObjectiveAction(expState.risk||expState.main);
 if(mirrorRun){if(touchDevice&&mirrorRun.phase===2)return "Choose a colored rift and tap it to select your route.";if(touchDevice&&mirrorRun.phase===1&&mirrorRun.phaseT>=15)return "Stand on the cyan switch and tap Interact to sync with your Echo.";return mirrorPhases[mirrorRun.phase]?.[1]||"Follow the marker."}
 if(milestones.length)return "Survive until the wave timer reaches zero. Follow the arrow for bonus milestones.";
 return "Stay alive until the wave timer ends. Move with WASD or arrow keys."
}
let hudRefreshLeft=0;
function hudFrame(dt){
 hudRefreshLeft-=dt;
 if(hudRefreshLeft<=0){hudRefreshLeft=.1;hud()}
}
function hud(){
 $("pause").hidden=mode!=="playing";document.body.classList.add("compactPlay");flowHud();peakCombo=Math.max(peakCombo,combo);expHud();campaignRender();syncTaskCard();syncTaskNavigation();checkPersonalBest();
 $("stage").textContent=practiceActive?"PRACTICE":mirrorRun?String(mirrorRun.phase+1).padStart(2,"0"):String(stage).padStart(2,"0");$("score").textContent=String(Math.floor(score)).padStart(6,"0");$("clock").textContent=practiceActive?"∞":mirrorRun?Math.floor(mirrorRun.time)+"s":runType==="staged"&&expState?.main?Math.floor(expState.main.time)+"s":expState?.arena?Math.floor(total)+"s":runType==="endless"?Math.floor(total)+"s":String(Math.max(0,Math.ceil(stageTime))).padStart(2,"0");
  $("clockLabel").textContent=mirrorRun?"RUN TIME":runType==="endless"?"RUN TIME":"LEVEL TIME";$("stageLabel").textContent=mirrorRun?"SECTION":"LEVEL";
 let state=playerState();$("coverStatus").hidden=!playerInCover();$("activity").textContent=state;$("tagAction").textContent=state;$("coachHint").textContent=coaching();
 let max=maxHealth();$("hp").textContent=Math.ceil(hp)+" / "+max;$("hpbar").style.width=(hp/max*100)+"%";
 $("echoCount").textContent=enemies.length;$("milestoneCount").textContent=collected;
 $("cycle").textContent=practiceActive||!Number.isFinite(cycleT)?"LOCKED":Math.ceil(cycleT)+"s";$("pressure").textContent=runType==="endless"?"RIFT LEVEL "+stage:"LEVEL "+threatLevel();drawMap();$("combo").textContent="×"+combo+" COMBO";$("threat").textContent=threatName();$("novacd").textContent=Math.floor(charge)+"%";
 for(let k of ["dash","jump","pulse","slow","gravity","arc","novaPower"]){let id=k==="novaPower"?"nova":k,v=k==="novaPower"?cool.nova:cool[k];$(id+"cd").textContent=v>0?Math.ceil(v)+"s":"READY";$(id).classList.toggle("cool",v>0)}
 $("advancedStatus").textContent=advancedStatus();
 $("ultimateSkill").classList.toggle("cool",!isEndlessRun()&&charge<100);$("ultimated").textContent=isEndlessRun()?"∞":Math.floor(charge)+"%";$("slidecd").textContent=!isEndlessRun()&&slideCooldown>0?Math.ceil(slideCooldown)+"s":"READY";$("slide").classList.toggle("cool",!isEndlessRun()&&slideCooldown>0);$("defeated").textContent=defeated;demoHud();
}

function syncTaskCard(){
 let card=$("expHud");
 if(!touchDevice)return;
 let active=touchDevice&&mode==="playing"&&!practiceActive&&!$("hud").hidden;
 if(active&&!expState&&!mirrorRun&&!relayMode){
  $("expHud").hidden=false;$("expObjective").textContent="SURVIVE THE WAVE";
  $("expDetail").textContent="Survive. Defeat enemies and avoid hazards.";
  $("expProgress").textContent="Enemies nearby · "+enemies.filter(e=>!e.dead).length;
  $("expNav").hidden=true;$("expInteract").hidden=true
 }
 card.hidden=!active;
 card.classList.remove("taskExpanded");
 card.classList.remove("taskActionsOnly");
 card.classList.toggle("hasInteract",active&&!$("expInteract").hidden);
 card.classList.remove("hasRewind");
}
function aim(x,y,z,tx,ty,tz){return {x,y,z,yaw:Math.atan2(tx-x,-(tz-z)),pitch:Math.atan2(ty-y,Math.hypot(tx-x,tz-z))}}
function circle(x,z,r,c,y=.055,n=32){
 if(r>5){
  let len=2*r*Math.tan(Math.PI/n)*1.02;
  for(let i=0;i<n;i++){let a=i/n*Math.PI*2,px=x+Math.cos(a)*r,pz=z+Math.sin(a)*r;
   if(Math.abs(px)<limit+.5&&Math.abs(pz)<limit+.5)box(px,y,pz,.14,.065,len,c,.9,0,-a)
  }
  return
 }
 for(let i=0;i<n;i++){let a=i/n*Math.PI*2;box(x+Math.cos(a)*r,y,z+Math.sin(a)*r,.16,.065,.16,c,.9)}
}
function bot(x,z,y,c,scale=1,face=0,gait=0,phase=0,flipped=false,pose="",identity="player"){
 let rot=Math.PI/2-face,ct=Math.cos(rot),st=Math.sin(rot);
 let crouch=pose==="slide"?.53:1,lean=pose==="slide"?.68:pose==="dash"?.5:pose==="air"?-.2:pose==="strike"?.2:.08*gait;
 let distant=Math.hypot(x-player.x,z-player.z)>18,mesh=pose==="hologram"?3:fxBudget<.5?0:2;
 function part(lx,ly,lz,w,h,d,col,g=0,tilt=0){
  let py=ly*crouch,pz=lz+(1-crouch)*ly*.42;
  box(x+(ct*lx+st*pz)*scale,y+(flipped?1.45-py:py)*scale,z+(-st*lx+ct*pz)*scale,w*scale,h*scale*crouch,d*scale,col,g,mesh,rot,flipped?0:tilt+lean)
 }
 function details(){
  if(identity==="tank"){
   for(let side of [-1,1])part(side*.48,1.02+bob,0,.34,.34,.38,[.95,.63,.16],.35);
   part(0,1.53+bob,-.02,.4,.12,.42,[1,.78,.28],.55)
  }else if(identity==="blink"){
   for(let side of [-1,1])part(side*.42,1.02+bob,-.04,.14,.48,.2,[.75,.55,1],.9,side*.18);
   part(0,1.55+bob,.02,.18,.25,.18,[.8,.56,1],1)
  }else if(identity==="ranged"){
   part(.43,.84+bob,.18,.2,.2,.24,[1,.62,.22],.45);
   part(.47,.78+bob,.48,.16,.14,.52,[1,.72,.32],.9)
  }else if(identity==="boss"){
   for(let side of [-1,1])part(side*.52,1.08+bob,-.03,.23,.52,.28,[1,.7,.2],.72,side*.12);
   part(0,1.62+bob,.04,.2,.34,.2,[1,.82,.42],1)
  }else if(identity==="echo"){
   for(let side of [-1,1])part(side*.39,1.02+bob,-.04,.12,.46,.14,[.32,.89,1],1,side*.14);
   part(0,1.55+bob,.02,.16,.2,.16,[.55,.76,1],1);
   part(0,.89+bob,-.43,.19,.23,.06,[.28,.77,1],.95)
  }else{
   part(0,1.31+bob,.27,.29,.09,.04,c,.65)
  }
 }
 let swing=Math.sin(phase)*gait,bob=Math.abs(swing)*.035;
 let plate=[.22,.29,.36],joint=[.075,.105,.15],trim=c.map(v=>v*.65);
 if(distant){
  part(0,.78+bob,0,.57,.62,.38,c,.14);
  part(0,1.27+bob,0,.47,.34,.43,plate,.18);
  part(0,1.29+bob,.23,.39,.14,.05,c,1);
  for(let s of [-1,1]){
   part(s*.36,.72+bob,-s*swing*.2,.18,.45,.24,plate,.15);
   part(s*.15,.29,s*swing*.23,.19,.48,.27,plate,.12)
  }
  if(identity==="echo"&&fxBudget>.55)details();
  return
 }
 part(0,.59+bob,0,.46,.24,.32,joint,.12);
 part(0,.84+bob,.015,.58,.42,.36,c,.10);
 part(0,.91+bob,.205,.47,.25,.095,plate,.12);
 part(0,1.07+bob,0,.29,.12,.27,joint,.12);
 part(0,1.27+bob,.015,.47,.34,.43,plate,.18);
 part(0,1.29+bob,.231,.39,.14,.055,c,1.0);
 part(0,.85+bob,-.225,.42,.42,.17,joint,.10);
 part(0,.87+bob,-.32,.28,.28,.065,trim,.55);
 part(0,.62+bob,-.015,.47,.10,.34,plate,.12);
 for(let s of [-1,1]){
  let step=s*swing, lift=Math.max(0,step)*.09,armAction=pose==="air"?.58:pose==="dash"?-.4:pose==="strike"?(s===1?-.62:.02):pose==="slide"?.22:0;
  part(s*.32,.98+bob,0,.22,.19,.34,c,.15);
  part(s*.36,.78+bob,-step*.14,.15,.28,.19,joint,.1,-step*.35+armAction*.65);
  part(s*.37,.62+bob,-step*.23,.17,.24,.21,plate,.12,-step*.3+armAction);
  part(s*.37,.49+bob,-step*.26,.14,.12,.17,joint,.1);
  part(s*.15,.44+lift,step*.17,.19,.29,.23,plate,.12,step*.45);
  part(s*.15,.24+lift,step*.26,.17,.23,.21,joint,.1,-step*.35);
  part(s*.15,.12+lift,step*.26+.065,.21,.13,.36,plate,.12);
  part(s*.15,.055+lift,step*.26+.065,.22,.065,.37,trim,.23)
 }
 part(0,.9+bob,-.42,.17,.18,.08,trim,.85);
 if(identity==="echo"||fxBudget>.72)details()
}
function projectPoint(cam,aspect,wx,wy,wz){
 let dx=wx-cam.x,dy=wy-cam.y,dz=wz-cam.z;
 let sy=Math.sin(cam.yaw),cy=Math.cos(cam.yaw),sp=Math.sin(cam.pitch),cp=Math.cos(cam.pitch);
 let x=dx*cy+dz*sy,y=-dx*sy*sp+dy*cp+dz*cy*sp,z=dx*sy*cp+dy*sp-dz*cy*cp;
 if(z<=.1)return null;
 return {x:(x*1.55/aspect/z*.5+.5)*canvas.clientWidth,y:(.5-y*1.55/z*.5)*canvas.clientHeight}
}
function playerMarker(cam,aspect,height){
 let p=projectPoint(cam,aspect,player.x,height+2.02,player.z),tag=$("playerTag");
 if(!p||mode!=="playing"){tag.hidden=true;return}
 tag.hidden=false;tag.style.left=clamp(p.x,20,canvas.clientWidth-20)+"px";tag.style.top=clamp(p.y,40,canvas.clientHeight-30)+"px"
}
function combatOverlay(cam,aspect){
 if(mode!=="playing")return;
 let layer=$("combatUI"),c=layer.getContext("2d"),w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,1.5);
 if(layer.width!==Math.round(w*dpr)||layer.height!==Math.round(h*dpr)){layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
 for(let e of enemies){
  if(e.dead||dist(e,player)>17||coverBetween(player,e))continue;
  let p=projectPoint(cam,aspect,e.x,terrainY(e.x,e.z)+(e.boss?2.6:1.85),e.z);if(!p||p.x<0||p.x>w||p.y<0||p.y>h)continue;
  let bw=e.boss?56:32,bh=e.boss?6:4;
  c.fillStyle="#101526";c.fillRect(p.x-bw/2-1,p.y-1,bw+2,bh+2);
  c.fillStyle=e.boss?"#ffc85a":"#ff527b";c.fillRect(p.x-bw/2,p.y,bw*clamp(e.hp/e.maxHp,0,1),bh);
  if(e.boss||e.pursuer||e.dummy||e.shield||e.marked||e.kind&&e.kind!=="hunter"){c.font="bold 9px Consolas,monospace";c.textAlign="center";let tag=e.dummy?"TARGET":e.rival?"RIVAL":e.marked?"MARKED":e.boss?(e.bossName||"LEGACY"):e.pursuer?"PURSUER":e.kind.toUpperCase();if(e.shield)tag+=(tag?" · ":"")+e.shield.toUpperCase()+" SHIELD";c.fillText(tag,p.x,p.y-4)}
 }
 c.textAlign="center";c.font="bold 15px Consolas,monospace";c.lineWidth=3;c.strokeStyle="#091322";
 for(let f of floaters){
  let p=projectPoint(cam,aspect,f.x,f.y,f.z);if(!p)continue;
  c.globalAlpha=clamp(f.life*2,0,1);c.strokeText(f.text,p.x,p.y);c.fillStyle=f.color;c.fillText(f.text,p.x,p.y)
 }
 realityOverlay(cam,aspect,c,w,h);mirrorOverlay(cam,aspect,c,w,h);c.globalAlpha=1
}
function render(){
 let dpr=Math.min(devicePixelRatio||1,1.5)*renderScale,w=Math.max(1,Math.round(canvas.clientWidth*dpr)),h=Math.max(1,Math.round(canvas.clientHeight*dpr));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);
 let sky=runType==="staged"?worlds[worldIndex()][1]:[.035,.065,.12];
 // Draw a low-cost atmospheric gradient before the 3D scene.
 let haze=[.025+sky[0]*.16,.042+sky[1]*.18,.075+sky[2]*.2];
 gl.disable(gl.SCISSOR_TEST);gl.clearColor(haze[0],haze[1],haze[2],1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.enable(gl.SCISSOR_TEST);
 for(let i=0;i<10;i++){
  let t=(i+.5)/10,k=t*t,lo=Math.floor(h*i/10),hi=Math.floor(h*(i+1)/10);
  gl.scissor(0,lo,w,hi-lo);
  gl.clearColor(haze[0]*(1-.73*k),haze[1]*(1-.70*k),haze[2]*(1-.60*k),1);gl.clear(gl.COLOR_BUFFER_BIT)
 }
 gl.disable(gl.SCISSOR_TEST);
 let aspect=w/h,cam=followCamera();
 if(mode==="menu"||mode==="end"){
  let yaw=Math.atan2(-12,22)+Math.sin(visualT*.14)*.09,fx=Math.sin(yaw),fz=-Math.cos(yaw),distance=7.2,ground=terrainY(0,8);
  cam=aim(-fx*distance,ground+1.65+Math.tan(.38)*distance,8-fz*distance,fx*1.1,ground+1.05,8+fz*1.1)
 }
 if(reality?.shake>0&&!practiceActive&&!(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
  cam.x+=Math.sin(total*85)*reality.shake*.3;cam.y+=Math.cos(total*71)*reality.shake*.2
 }
 combatOverlay(cam,aspect);
 gl.uniform3f(U.eye,cam.x,cam.y,cam.z);gl.uniform2f(U.angle,cam.yaw,cam.pitch);gl.uniform1f(U.aspect,aspect);
 gl.uniform3f(U.atmosphere,...haze);gl.uniform3f(U.shadePos,player.x,terrainY(player.x,player.z),player.z);
 gl.uniform1f(U.surfaceKind,runType==="staged"?worldIndex():0);gl.uniform1f(U.sceneTime,visualT%1000);
 // A distant base plane grounds the skyline beyond the playable boundary.
 box(0,-4.3,0,175,.35,175,[.075,.12,.19]);
 renderAdvancedGround();
 renderChapterFloor();renderContactShadows();renderAdvancedObjects();renderWorldDetails(cam,aspect);renderGuidance();renderExpedition();realityRender();mirrorRender();relayRender();demoRender();
 for(let side of [-1,1]){
  box(side*(limit+.8),.13,0,.55,.45,2*limit+2,dark);box(0,.13,side*(limit+.8),2*limit+2,.45,.55,dark);
  box(side*(limit+.5),.37,0,.07,.07,2*limit+1,cyan,.9);box(0,.37,side*(limit+.5),2*limit+1,.07,.07,cyan,.9);
  for(let k=-limit+1;k<=limit-1;k+=3){box(side*limit,.035,k,.14,.06,1,gold,.65);box(k,.035,side*limit,1,.06,.14,gold,.65)}
 }
 let mapAccent=runType==="staged"?worlds[worldIndex()][2]:cyan;
 for(let block of blocks){
  let [x,z,bw,bh,bd]=block,wall=taskWall(block);
  if(wall){
   let ratio=wall.hp/wall.maxHp;
   box(x,bh/2,z,bw,bh,bd,ratio>.65?[.48,.22,.09]:ratio>.3?[.6,.16,.07]:[.8,.1,.05],.35);
   for(let j=0;j<3;j++)box(x-bw/2+(j+.5)*bw/3,bh+.22,z,bw/3*.8,.08,.2,j/3<ratio?gold:dark,.6);
   box(x,bh+.05,z,bw+.12,.14,bd+.12,orange,1);
   for(let j=0;j<3;j++)box(x+(j-1)*.8,bh*.52,z+bd/2+.02,.32,.9,.04,gold,.7);
   circle(x,z,1.8,orange,.1,20);continue
  }
  box(x,bh/2,z,bw,bh,bd,steel,0,2);box(x,bh+.04,z,bw+.12,.12,bd+.12,dark,0,2);
  box(x,.24,z,bw+.08,.09,bd+.08,mapAccent,.55);
  box(x,bh-.3,z+bd/2+.01,bw-.3,.08,.025,mapAccent,.75);
  box(x+bw/2+.01,bh-.3,z,.025,.08,bd-.3,mapAccent,.75);
  box(x,bh+.12,z,bw*.55,.035,bd*.55,mapAccent,.3);
  if(Math.hypot(x-player.x,z-player.z)<19&&fxBudget>.5){
   // Recessed panel seams and vents stay within the existing collision shape.
   for(let j=0;j<3;j++){
    box(x+(j-1)*bw*.19,bh*.48,z+bd/2+.015,bw*.13,bh*.25,.025,dark,0,2);
    box(x+(j-1)*bw*.16,bh+.15,z-bd*.34,bw*.11,.035,.12,steel)
   }
  }
 }
 for(let r of relocations){
  let [x,z,w,h,d]=r.destination;
  box(x,.045,z,w+.28,.045,d+.28,orange,.35);
  for(let sx of [-1,1])for(let sz of [-1,1])box(x+sx*w/2,.18,z+sz*d/2,.2,.32,.2,orange,1);
 }
 for(let m of milestones){drawMilestoneToken(m,m.type===0?gold:m.type===1?cyan:violet)}
 for(let h of hazards){
  let live=h.age>=h.warn,t=Math.max(0,h.age-h.warn),c=live?pink:orange;
  if(h.type==="burst"){
   let warningProgress=clamp(h.age/Math.max(.01,h.warn),0,1),pulse=.5+.5*Math.sin(visualT*11+h.x+h.z),warningRadius=live?h.r:h.r*(.93+.08*pulse);
   circle(h.x,h.z,warningRadius,c,.07,24);
   if(!live&&warningProgress>.35&&Math.hypot(h.x-player.x,h.z-player.z)<20&&fxBudget>.72){
    for(let tick=0;tick<4;tick++){let a=tick*Math.PI/2+visualT*.12,r=warningRadius*.82;box(h.x+Math.cos(a)*r,.085,h.z+Math.sin(a)*r,.12,.06,.42,orange,.65+.3*pulse,0,-a)}
   }
   if(live){let height=.5+Math.sin(Math.min(1,t/.5)*Math.PI)*1.8;box(h.x,height/2,h.z,h.r*.65,height,h.r*.65,pink,1)}
   else {box(h.x,.06,h.z,.3,.08,.3,orange,1)}
  }else if(h.type==="ring"){
   circle(h.x,h.z,live?t*h.speed:1,c,.09,40);
   if(!live)box(h.x,.06,h.z,.35,.08,.35,orange,1);
  }else{
   let pos=h.dir===1?-limit-1+t*h.speed:limit+1-t*h.speed;
   if(h.axis==="x"){box(pos,live?.45:.04,0,live?.32:.15,live?.9:.08,2*limit,c,.8)}
   else box(0,live?.45:.04,pos,2*limit,live?.9:.08,live?.32:.15,c,.8);
  }
 }
 let echoMission=runType==="staged"&&expState?.main?.rewindMission?.active&&!expState.main.rewindMission.done?expState.main.rewindMission:null;
 if(echoMission?.type==="echoHold"){
  let active=echoMission.echoPlateHeld&&echoMission.echoPlateUntil>total;
  if(echoMission.echoPlate)circle(echoMission.echoPlate.x,echoMission.echoPlate.z,1.18,active?violet:[.68,.27,.95],.12,24);
  if(echoMission.playerPlate)circle(echoMission.playerPlate.x,echoMission.playerPlate.z,1.18,cyan,.13,24);
  if(echoMission.echoPlate)box(echoMission.echoPlate.x,.18,echoMission.echoPlate.z,.38,.16,.38,active?violet:[.68,.27,.95],.9);
  if(echoMission.playerPlate)box(echoMission.playerPlate.x,.19,echoMission.playerPlate.z,.38,.17,.38,cyan,.9)
 }
 for(let e of enemies){let tint=e.kind==="tank"?gold:e.kind==="blink"?violet:e.kind==="ranged"?orange:pink,c=e.boss||e.hitT>0?gold:e.stun>0?violet:tint,scale=e.boss?1.45:e.rival?1.2:e.kind==="tank"?1.16:e.kind==="blink"?.9:1;bot(e.x,e.z,terrainY(e.x,e.z)+.02,e.faction?violet:c,scale,e.face,Math.min(1,(e.reactionT||0)*4+(e.menuPreview?.2:0)),visualT*(e.menuPreview?5:30)+e.phase,false,"",e.boss?"boss":e.kind||"hunter");
  if(e.boss)circle(e.x,e.z,1.8,gold,terrainY(e.x,e.z)+.12,32);
  if(e.pursuer)circle(e.x,e.z,1.3,orange,terrainY(e.x,e.z)+.12,24);
  if(e.stun>0)circle(e.x,e.z,.85,violet,terrainY(e.x,e.z)+.1,12);
  if(e.shield)circle(e.x,e.z,1.1,e.kind==="tank"?gold:violet,terrainY(e.x,e.z)+.13,16);
  if(e.menuPreview&&e.kind==="blink")circle(e.x,e.z,1.45,violet,terrainY(e.x,e.z)+.11,18);
  if(e.menuPreview&&e.kind==="ranged")circle(e.x,e.z,1.35,orange,terrainY(e.x,e.z)+.11,20);
  if(e.rival)circle(e.x,e.z,1.5,gold,terrainY(e.x,e.z)+.14,24);
  if(e.blinkTarget){let p=e.blinkTarget,y=terrainY(p.x,p.z),pulse=.5+.5*Math.sin(visualT*14+e.phase);circle(p.x,p.z,1.25+.18*pulse,violet,y+.11,24);box(p.x,y+.65,p.z,.2,1.1,.2,violet,.8+pulse*.2)}
  if(e.wind>0){
   let windDuration=e.windDuration|| (runType==="staged"?1.8:1),urgency=1-clamp(e.wind/windDuration,0,1),pulse=.5+.5*Math.sin(visualT*15+e.phase),aimAngle=Math.atan2(e.chargeX,e.chargeZ),lane=e.chargeRange||7.5;
   circle(e.x,e.z,1.08+.13*pulse,orange,.1,16);
   for(let j=1;j<=10;j++){
    let distance=j*lane/10,glow=.72+.25*pulse;
    box(e.x+e.chargeX*distance,.09,e.z+e.chargeZ*distance,.16,.07,.46,orange,glow,0,aimAngle)
   }
   let tipX=e.x+e.chargeX*lane,tipZ=e.z+e.chargeZ*lane,sideX=-e.chargeZ*.38,sideZ=e.chargeX*.38;
   for(let side of [-1,1])box(tipX-e.chargeX*.38+sideX*side,.1,tipZ-e.chargeZ*.38+sideZ*side,.13,.07,.58,urgency>.7?gold:orange,1,0,aimAngle+side*.72)
  }
 }
 let height=jumpHeight()+(relayMode?.height||0);
 playerMarker(cam,aspect,height+terrainY(player.x,player.z)+adv.wallY);
 for(let f of footprints){
  let a=Math.max(0,f.life/.55);
  box(f.x,.035,f.z,.26*a,.025,.37*a,[.08*a,.55*a,.68*a],.65,0,Math.PI/2-f.face)
 }
 let floor=terrainY(player.x,player.z);
 let backStep=pressed("KeyS")||pressed("ArrowDown")||(touchDevice&&isTouchBack(touchSteer.x,touchSteer.z));
 bot(player.x,player.z,terrainY(player.x,player.z)+height+adv.wallY+.05,skins[meta.skin][1],1,playerFace,Math.min(1,walkBlend+Math.abs(playerTurn.v)*.045),backStep?-stride:stride,!practiceActive&&reality?.floatY>3.3,slideT>0?"slide":dashT>0?"dash":jumpT>0?"air":arcFiring||arcHeld?"strike":"");
 if(dashT>0&&fxBudget>.5){
  let dashAngle=Math.atan2(dashDir.x,dashDir.z);
  for(let i=1;i<=4;i++){
   let x=player.x-dashDir.x*i*.42,z=player.z-dashDir.z*i*.42;
   box(x,floor+.34,z,.12,.07,.48,cyan,.84-i*.13,0,dashAngle)
  }
 }
 if(adv.rewindFx>0&&fxBudget>.5){
  for(let i=0;i<6;i++){
   let a=i*Math.PI/3+adv.rewindFx*6,r=.55+adv.rewindFx*.85;
   box(player.x+Math.cos(a)*r,floor+.2+i*.17,player.z+Math.sin(a)*r,.08,.18,.08,violet,1,2)
  }
 }
 // A bright ground ring and forward chevron identify the controlled character.
 circle(player.x,player.z,1.02,cyan,floor+.09,24);
 let fx=Math.cos(playerFace),fz=Math.sin(playerFace),rx=-fz,rz=fx;
 for(let side of [-1,1]){
  let x=player.x+fx*1.18+rx*side*.18,z=player.z+fz*1.18+rz*side*.18;
  box(x,floor+.09,z,.09,.055,.46,cyan,1,0,Math.atan2(fx,fz)+side*.65)
 }
 if(inv>0||dashT>0)circle(player.x,player.z,.8,cyan,.1,16);
 if(slowT>0)circle(player.x,player.z,2.3,violet,.08,24);
 for(let f of attackFx){
  let progress=1-f.life/f.max;
  if(f.kind==="ring"){circle(f.x,f.z,Math.max(.5,f.r*progress),f.c||cyan,.14,48)}
  else{
   let r=1+progress*(f.range||arcStrikeRange),aimAngle=Number.isFinite(f.aimX)&&Number.isFinite(f.aimZ)?Math.atan2(f.aimZ,f.aimX):f.face,halfAngle=f.halfAngle||Math.PI*50/180;
   for(let j=-7;j<=7;j++){let a=aimAngle+j/7*halfAngle,x=f.x+Math.cos(a)*r,z=f.z+Math.sin(a)*r;
    box(x,1,z,.16,.5,.85,cyan,1,0,-a)
   }
  }
 }
 for(let p of particles){if(p.ring){circle(p.x,p.z,p.ring*(1-p.life/.4),p.c,.09,24)}else box(p.x,Math.max(.1,p.y),p.z,.13,.13,.13,p.c,1)}
}
let loopFaultLatched=false,renderFaulted=false;
function recoverLoopFault(error,phase){
 console.error("Echo Survival frame error ("+phase+")",error);
 if(phase==="render")renderFaulted=true;
 if(loopFaultLatched)return;
 loopFaultLatched=true;arcFiring=false;arcHeld=false;arcRepeat=0;keys={};virtualKeys.clear();clearTouchControls();releaseMouse();mode="paused";
 try{
  panel("paused","Run<br><em>interrupted</em>","A frame error was caught and the run was paused safely. Retry from the last checkpoint or return home.","Return home →");
  $("primary").onclick=()=>{loopFaultLatched=false;renderFaulted=false;returnToMenu()};
  $("modes").hidden=true;$("controlSelect").hidden=true;
  if(runCheckpoint){let retry=document.createElement("button");retry.className="choice";retry.textContent="Retry last checkpoint";retry.onclick=()=>{loopFaultLatched=false;renderFaulted=false;restoreCheckpoint(true)};$("upgrade").hidden=false;$("upgrade").append(retry)}
 }catch(uiError){console.error("Echo Survival recovery UI error",uiError)}
}
function loop(t){
 // Schedule the next frame first so one malformed mission state cannot kill the game loop.
 requestAnimationFrame(loop);
 if(loopFaultLatched){last=t;return}
 let phase="layout";
 try{
  syncMobileLayout();
  let raw=last?(t-last)/1000:0;
  if(raw>0&&raw<.25){
   frameAverage=frameAverage*.95+raw*.05;
   let target=frameAverage>1/38?.72:frameAverage>1/52?.85:1;
   renderScale+=(target-renderScale)*.04;fxBudget=frameAverage>1/38?.45:frameAverage>1/52?.7:1
  }
  let dt=Math.min(.04,raw);last=t;visualT+=dt;if(eventT>0){eventT-=dt;if(eventT<=0)$("banner").textContent=""}
  phase="simulation";tick(dt);if(mode==="menu"||mode==="end")updateMenuPreview(dt);
  phase="render";if(!renderFaulted)render()
 }catch(error){recoverLoopFault(error,phase)}
}

function updateMenuPreview(dt){
 // A small traversal loop shows the player walking, jumping, and dashing in the live arena.
 let t=visualT,x=3.15*Math.sin(t*.48),z=8+1.45*Math.sin(t*.96);
 let jumpPhase=t%8.6;
 jumpDuration=.85;airBase=0;
 jumpT=jumpPhase>2.65&&jumpPhase<3.5?3.5-jumpPhase:0;
 let dashPhase=(t+3.3)%6.6;
 dashT=dashPhase<.34?.34-dashPhase:0;
 if(dashPhase<.34)x+=.9*(1-dashPhase/.34);
 let dx=x-player.x,dz=z-player.z;
 if(Math.hypot(dx,dz)>.0001)playerFace=Math.atan2(dz,dx);
 player.x=x;player.z=z;stride=visualT*7.5;walkBlend=.92;
 for(let e of enemies){
  if(!e.menuPreview)continue;
  let p=e.menuPath,phase=t*e.menuSpeed+e.phase;
  if(e.kind==="tank"){
   e.x=p.x+Math.sin(phase)*1.35;e.z=p.z+Math.sin(phase*.62)*.72
  }else if(e.kind==="blink"){
   let beat=Math.floor(t/2.8),pulse=(t%2.8)/2.8,angle=beat*1.7+e.phase;
   e.x=p.x+Math.cos(angle)*(.55+Math.sin(pulse*Math.PI)*.6);
   e.z=p.z+Math.sin(angle)*(.5+Math.sin(pulse*Math.PI)*.6)
  }else if(e.kind==="ranged"){
   e.x=p.x+Math.sin(phase)*1.65;e.z=p.z+Math.cos(phase*.7)*.48
  }else{
   let dx=player.x-e.x,dz=player.z-e.z,d=Math.max(.001,Math.hypot(dx,dz)),approach=clamp((d-4.7)*.42,-1.2,1.6);
   e.x+=(dx/d*approach-Math.sin(phase)*.24)*dt;
   e.z+=(dz/d*approach+Math.cos(phase)*.24)*dt
  }
  e.faceTarget=Math.atan2(player.z-e.z,player.x-e.x);
  e.face=e.faceTarget
 }
}
function seedMenuPreviewEnemies(){
 let paths=[
  {kind:"hunter",x:-6,z:3,speed:.72},
  {kind:"tank",x:6,z:3,speed:.34},
  {kind:"blink",x:-6,z:-3,speed:.88},
  {kind:"ranged",x:6,z:-3,speed:.52}
 ];
 enemies=[];
 for(let i=0;i<paths.length;i++){
  let p=paths[i];addEnemy(i);let e=enemies[i];
  e.kind=p.kind;e.menuPreview=true;e.menuPath={x:p.x,z:p.z};e.menuSpeed=p.speed;e.phase=i*1.31;
  e.x=p.x;e.z=p.z;e.dead=false;e.stun=0;e.boss=false;e.rival=false;e.pursuer=false;e.marked=false;
  e.hp=e.maxHp=p.kind==="tank"?135:90;e.shield=p.kind==="tank"?"arc":null;e.face=0;e.faceTarget=0
 }
}

// Traversal, arenas and advanced combat
const portals=[{x:-44,z:0},{x:44,z:0}];
const zones=[{x:-28,z:0,r:6,type:"low"},{x:25,z:-28,r:6,type:"heavy"},{x:0,z:36,r:6,type:"reverse"}];
const decks=[{x:16,z:0,w:5,d:5,y:2.3},{x:22,z:0,w:9,d:2,y:2.3},{x:29,z:0,w:4,d:4,elevator:true}];
function zoneAt(x,z){return zones.find(v=>Math.hypot(x-v.x,z-v.z)<v.r)}
function terrainY(x,z){
 let y=0;
 if(!practiceActive&&reality?.event==="collapse"&&reality.eventT<7&&reality.patches.some(p=>Math.abs(x-p.x)<p.r&&Math.abs(z-p.z)<p.r))y=-1.6;
 if(x>=-19&&x<=-9&&z>=-40&&z<=-26){
  let edge=Math.min(z+40,-26-z);y=-Math.min(3,Math.max(0,Math.floor(edge)+1))
 }
 for(let p of decks)if(Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2){
  y=Math.max(y,p.elevator?1.2+1.2*Math.sin(total*.8):p.y)
 }
 return y
}
function advancedStatus(){
 let a=[];
 if(adv.over>0)a.push("OVERDRIVE "+Math.ceil(adv.over)+"s");
 if(adv.rare>0)a.push("FURY "+Math.ceil(adv.rare)+"s");
 if(adv.shieldT>0)a.push("BARRIER "+Math.ceil(adv.shieldT)+"s");
 if(adv.echoWardT>0)a.push("ECHO WARD "+Math.ceil(adv.echoWardT)+"s");
 if(adv.wallT>0)a.push("WALL RUN");
 if(adv.zone)a.push(adv.zone.toUpperCase()+" GRAVITY");
 if(adv.combos)a.push("COMBOS "+adv.combos+"/3");
 return a.join(" · ")||"C · REWIND | F + DASH · COMBO"
}
function comboPower(label){
 if(adv.comboT>0)return;
 adv.combos++;adv.comboT=.35;banner(label+" · COMBO");
 if(adv.combos>=3){adv.combos=0;charge=Math.min(100,charge+25);banner("TRIPLE COMBO · +25% CHARGE")}
}
function campaignRecordedGateCount(frames,gates){
 let index=0;
 for(let frame of frames){let gate=gates[index];if(gate&&Math.hypot(frame.x-gate.x,frame.z-gate.z)<1.9)index++}
 return index
}
function rewindTime(){
 let mission=!practiceActive&&["staged","endless"].includes(runType)?(expState?.risk||expState?.main):null;
 let lessonActive=!!mission?.cloneLesson&&!mission.replayTriggered;
 let echoLink=mission?.type==="echoLink"&&!mission.rewindMission?.active&&(!mission.cloneLesson||lessonActive),seconds=runType==="staged"?Math.max(campaignRewindSeconds(stage),echoLink&&!lessonActive?4:3):echoLink&&!lessonActive?4:3,distance=seconds*10;
 let rewindTrial=!practiceActive&&["staged","endless"].includes(runType)&&mission?.rewindMission?.active&&!mission.rewindMission.done?mission.rewindMission:null;
 let practiceTrial=practiceActive&&practiceRewindMission?.active&&!practiceRewindMission.done?practiceRewindMission:null,routeTrial=rewindTrial||practiceTrial;
 // Do not let the general Rewind cooldown block a level's active Echo mission.
 // Mission replay itself prevents duplicate sends while an Echo is in flight.
 if(!isEndlessRun()&&cool.rewind>0&&!routeTrial){setCue("Rewind recharging");return}
 if(routeTrial)distance=Math.round(routeTrial.recordSeconds*10);
 if(routeTrial?.awaitingEcho){setCue("Your Echo is already replaying");return}
 if(routeTrial&&routeTrial.type==="strike"&&routeTrial.echoProgress>=routeTrial.gates.length&&!routeTrial.targetDefeated){setCue("Your Echo tagged the target · Arc Strike it");return}
 // Arc Strike can be followed by Rewind faster than the next 0.1s recorder
 // sample. Flush the pending action into the Echo tape first so quick F→C
 // inputs still replay the attack instead of failing the mission silently.
 if(reality?.lastAction){
  reality.record.push({x:player.x,z:player.z,hp,jump:jumpHeight(),face:playerFace,aimX:reality.lastAim?.x,aimZ:reality.lastAim?.z,action:reality.lastAction,t:total});
  reality.lastAction=null;reality.lastAim=null;
  if(reality.record.length>320)reality.record.shift()
 }
 if(!reality||adv.history.length<distance||reality.record.length<distance){setCue("Rewind is recording your last "+(distance/10)+" seconds");return}
 let frames=reality.record.slice(-distance);
 if(lessonActive&&dist(player,frames[0])<2){setCue("Move a little farther before rewinding");return}
 if(echoLink&&!mission.cloneLesson&&dist(player,mission.p)>2.8){setCue("Return to the blue ring first");flowNotice("RETURN TO THE BLUE RING BEFORE REWIND",1.8);return}
 if(echoLink&&!mission.cloneLesson&&!frames.some(p=>Math.hypot(p.x-mission.q.x,p.z-mission.q.z)<1.9)){
  setCue("Your route missed the marked trap");flowNotice("GO THROUGH THE MARKED TRAP, RETURN TO THE BLUE RING, THEN REWIND",2);return
 }
 if(routeTrial){
  if(routeTrial.playerProgress<routeTrial.gates.length){setCue("Go through marker "+(routeTrial.playerProgress+1)+" before rewinding");return}
  let freshFrames=frames.filter(frame=>Number.isFinite(frame.t)&&frame.t>=routeTrial.startedAt),crossed=campaignRecordedGateCount(freshFrames,routeTrial.gates);
  if(crossed<routeTrial.gates.length){setCue("Record a fresh route through the marked switch");routeTrial.playerProgress=0;routeTrial.startedAt=total;return}
  if(routeTrial.type==="strike"&&dist(player,routeTrial.home)>2.6){setCue("Return to the blue ring before rewinding");return}
  if(["echoStrike","echoBreak"].includes(routeTrial.type)){
   let target=routeTrial.type==="echoStrike"?routeTrial.target:routeTrial.wall;
   if(crossed<routeTrial.gates.length){setCue("Record the route through the cyan marker, then attack the marked target");routeTrial.playerProgress=0;routeTrial.startedAt=total;return}
   if(!target||!freshFrames.some(frame=>echoArcFrameHitsTarget(frame,target))){
    setCue(routeTrial.type==="echoStrike"?"Get close to the marked Hunter and use Arc Strike before rewinding":"Get close to the marked barrier and use Arc Strike before rewinding");return
   }
  }else if(routeTrial.type==="echoVolley"){
   let targets=(routeTrial.targets||[]).filter(target=>!target.dead);
   if(!targets.length){routeTrial.targetDefeated=true;setCue("Marked group already cleared · rewind to confirm");return}
   let recordedArc=freshFrames.some(frame=>echoArcFrameHitsTargets(frame,targets));
   if(!recordedArc){setCue("Get close to the marked group, use Arc Strike once, then rewind");return}
  }else if(routeTrial.type==="route"){
  if(routeTrial.power&&!routeTrial.powerUsedAt){setCue("Use "+campaignRewindPowerName(routeTrial.power)+" once along the route");return}
  if(dist(player,routeTrial.home)>2.6){setCue("Return to the blue ring before rewinding");return}
  let powerCode=({dash:"ShiftLeft",jump:"Space",slide:"KeyZ",arc:"KeyF"})[routeTrial.power];
  if(powerCode&&!frames.some(frame=>frame.action===powerCode&&frame.t>=routeTrial.startedAt)){
   setCue("Your Echo missed "+campaignRewindPowerName(routeTrial.power)+" · use it and record the route again");
   routeTrial.playerProgress=0;routeTrial.powerUsedAt=0;routeTrial.startedAt=total;return
  }
  }
 }
 let h=adv.history[Math.max(0,adv.history.length-distance)];
 if(blocked(h.x,h.z)){setCue("Rewind path blocked");return}
 if(routeTrial){routeTrial.awaitingEcho=true;routeTrial.echoProgress=0;if(practiceTrial){$("practicePrompt").textContent="Your Echo is replaying. Watch for the tag, then Arc Strike the Hunter."}}
 let echoWardReady=adv.echoWardT>0;
 reality.friend={frames,index:0,t:0,life:frames.length*.1+.6,hitT:0,echoWardHits:echoWardReady?1:0,stagger:0,echoHitCD:0};
 if(echoWardReady){adv.echoWardT=0;flowNotice("ECHO WARD · ECHO SHIELDED",2.2)}
 if(!practiceTrial)practiceMark("rewind");
 if(echoLink){
  mission.linkArmed=true;mission.replayTriggered=false;mission.linkHold=0;
  let target=echoBaitTarget(mission);if(target){target.echoWaiting=true;target.echoBaitHit=false}
  banner(mission.cloneLesson?"ECHO SENT · WATCH THE HUNTER TURN":"ECHO SENT · WATCH IT CROSS THE MARKED TRAP")
 }
  if(!routeTrial)markPowerLessonUsed("rewind");
 if(expState?.stats)expState.stats.rewinds++;
 player.x=h.x;player.z=h.z;moveVelocity={x:0,z:0};hp=h.hp;jumpT=0;airBase=0;adv.wallY=0;adv.wallT=0;
 cool.rewind=isEndlessRun()?0:1;inv=Math.max(inv,.7);adv.rewindFx=1;
 burst(player.x,player.z,violet,24);setCue("Echo sent");sfx("clone")
}
function updateAdvanced(dt,moved){
 for(let k of ["over","chainT","comboT","wallLock","portalT","rare","shieldT","echoWardT","rewindFx"])adv[k]=Math.max(0,adv[k]-dt);
 if(!adv.chainT)adv.kills=0;
 let near=blocks.some(([x,z,w,h,d])=>
  (Math.abs(Math.abs(player.x-x)-w/2)<.75&&Math.abs(player.z-z)<d/2+.3)||
  (Math.abs(Math.abs(player.z-z)-d/2)<.75&&Math.abs(player.x-x)<w/2+.3));
 if(near&&jumpT>0&&moved>0&&!adv.wallLock){
  if(adv.wallT<=0){adv.wallT=.85;adv.wallLock=1;setCue("Wall run")}
 }
 if(adv.wallT>0&&near&&jumpT>0){adv.wallT=Math.max(0,adv.wallT-dt);adv.wallY=Math.min(1.1,adv.wallY+dt*1.8)}
 else{adv.wallT=0;adv.wallY=Math.max(0,adv.wallY-dt*4)}
 if(!near&&jumpT<=0){adv.wallLock=0;adv.wallKick=false}
 adv.zone=zoneAt(player.x,player.z)?.type||"";
 let portalIndex=portals.findIndex(p=>dist(player,p)<1.4);
 if(portalIndex<0)adv.portalInside=false;
 if(portalIndex>=0&&!adv.portalInside&&adv.portalT<=0){
  let p=portals[1-portalIndex];
  if(!blocked(p.x,p.z,.5)){player.x=p.x;player.z=p.z;adv.portalT=3;adv.portalInside=true;burst(p.x,p.z,violet,22);setCue("Portal transit");sfx("slow")}
 }
 for(let i=adv.drops.length-1;i>=0;i--){
  let d=adv.drops[i];d.life-=dt;
  if(dist(player,d)<1.2){
   if(d.type==="over")adv.over=9;
   if(d.type==="shield")adv.shieldT=7;
   if(d.type==="echoWard"){adv.echoWardT=22;flowNotice("ECHO WARD READY · NEXT REWIND",2.4);setCue("Echo Ward ready for your next rewind")}
   if(d.type==="charge")charge=100;
   if(d.type==="rewind"){hp=Math.min(maxHealth(),hp+35);cool.rewind=0}
   if(d.type==="fury")adv.rare=8;
   if(d.type==="legacy"){evolution=true;charge=100;setCue("Legacy power ready")}
   burst(d.x,d.z,gold,18);banner("RARE POWER · "+d.type.toUpperCase());sfx("stage");adv.drops.splice(i,1)
  }else if(d.life<=0)adv.drops.splice(i,1)
 }
 adv.histT-=dt;
 if(adv.histT<=0){adv.history.push({x:player.x,z:player.z,hp});if(adv.history.length>64)adv.history.shift();adv.histT=.1}
}
function renderAdvancedGround(){
 let col=worlds[worldIndex()][1],lo=-limit-1,hi=limit+1;
 function patch(x1,x2,z1,z2,y=0){
  if(x2<=x1||z2<=z1)return;
  let holes=reality?.event==="collapse"&&reality.eventT<7&&!practiceActive&&y===0?reality.patches:[];
  let rects=[[x1,x2,z1,z2]];
  for(let p of holes){
   let next=[];
   for(let [a,b,c,d] of rects){
    let l=Math.max(a,p.x-p.r),r=Math.min(b,p.x+p.r),t=Math.max(c,p.z-p.r),u=Math.min(d,p.z+p.r);
    if(l>=r||t>=u){next.push([a,b,c,d]);continue}
    next.push([a,l,c,d],[r,b,c,d],[l,r,c,t],[l,r,u,d])
   }rects=next
  }
  for(let [a,b,c,d] of rects)if(b>a&&d>c)box((a+b)/2,y-.25,(c+d)/2,b-a,.45,d-c,col,0,1)
 }
 patch(lo,-19,lo,hi);patch(-9,hi,lo,hi);patch(-19,-9,lo,-40);patch(-19,-9,-26,hi);
 patch(-19,-9,-40,-26,-3);
 if(reality?.event==="collapse"&&reality.eventT<7&&!practiceActive){
  for(let p of reality.patches)box(p.x,-1.85,p.z,p.r*2,.4,p.r*2,dark,0,1)
 }
 for(let j=0;j<3;j++){
  let y=-(j+1),z1=-40+j,z2=z1+1;
  box(-14,y-.15,(z1+z2)/2,10,.3,1,col,0,1);
  box(-14,y-.15,-26-j-.5,10,.3,1,col,0,1)
 }
 // Side walls frame the recessed passage.
 for(let x of [-19,-9])box(x,-1.5,-33,.12,3,14,steel)
}
function renderAdvancedObjects(){
 for(let z of zones){
  let c=z.type==="low"?violet:z.type==="heavy"?orange:gold;
  circle(z.x,z.z,z.r,c,.07,48);
  for(let j=-2;j<=2;j++)box(z.x+j*1.2,.025,z.z,.08,.04,7,c,.25)
 }
 for(let p of decks){
  let y=p.elevator?1.2+1.2*Math.sin(total*.8):p.y;
  box(p.x,Math.max(.04,y-.14),p.z,p.w,.28,p.d,steel,.2);
  box(p.x,y+.015,p.z,p.w-.12,.04,p.d-.12,cyan,.55);
  if(p.elevator)box(p.x,Math.max(0,y/2-.15),p.z,.5,Math.max(.1,y-.3),.5,violet,.5);
  else for(let sx of [-1,1])box(p.x+sx*(p.w/2-.3),y/2-.15,p.z,.22,Math.max(.1,y-.3),.28,steel)

 }
 for(let p of portals){
  circle(p.x,p.z,1.5,violet,.08,24);
  for(let side of [-1,1])box(p.x+side*1.1,1.5,p.z,.16,3,.24,violet,1);
  box(p.x,3,p.z,2.4,.17,.24,violet,1)
 }
 for(let d of adv.drops){
  let color=d.type==="echoWard"?violet:d.type==="shield"?cyan:gold;
  circle(d.x,d.z,.8,color,.08,16);box(d.x,1.1+Math.sin(visualT*3)*.15,d.z,.5,.8,.5,color,1.3)
 }
}


 // Expedition systems
const worlds=[
 ["Neon Harbor",[.10,.19,.27],cyan,"capture"],
 ["Cryo Reach",[.17,.23,.32],[.55,.85,1],"escort"],
 ["Ember Basin",[.26,.15,.13],orange,"defense"],
 ["Verdant Circuit",[.12,.23,.17],[.3,1,.55],"escape"],
 ["Violet Rift",[.19,.13,.29],violet,"survive"],
 ["Solar Foundry",[.27,.20,.10],gold,"capture"],
 ["Abyss Station",[.08,.16,.24],[.12,.65,.85],"escort"],
 ["Crystal Vault",[.20,.18,.28],[.75,.65,1],"defense"],
 ["Storm Grid",[.15,.19,.24],[.9,.8,.3],"escape"],
 ["Last Horizon",[.24,.12,.20],pink,"survive"]
];
const powerList=[
  ["Gravity pull","Gather nearby Hunters"],
 ["Phase shift","Pass through cover briefly"],
 ["Afterimage","Leave a brief decoy to distract nearby Hunters"],
  ["Chain dash","Move between nearby Hunters"],
 ["Energy shield","Absorb incoming damage"],
 ["Blink","Reposition near a target"],
 ["Power fusion","Combine Pulse and Arc"],
 ["Solar evolution","Evolve your ultimate for one cast"]
];
const classes=[
 ["Runner","Faster movement","speed"],
 ["Sentinel","Extra integrity","armor"],
 ["Chronist","Longer time fields","field"],
 ["Catalyst","Stronger powers","power"]
];
const powerXP=[0,0,0,0,500,1000,1500,2500];
const skins=[["Cyan",cyan,0],["Amber",gold,1000],["Orchid",violet,2500],["Rose",pink,5000]];
let meta={xp:0,unlocked:1,campaignResume:1,campaignBosses:{},stars:{},skin:0,playerClass:0,modifier:1,challenge:0,briefings:false,sfxVolume:.8,uiVolume:.7,lookSensitivity:1,runs:0,kills:0,longest:0,bestCombo:0,bestBuild:null,missions:{},equipped:[0,1,2,3,4,5,6,7]};
try{
 let saved=JSON.parse(localStorage.getItem("echo-expedition-v1")||"null");
 if(saved&&typeof saved==="object")meta={...meta,...saved}
}catch{}
if(!meta.flowSettingsV1){meta.briefings=false;meta.flowSettingsV1=true;try{localStorage.setItem("echo-expedition-v1",JSON.stringify(meta))}catch{}}
// Restore task guidance for the current release. The setting can still be changed.
if(!meta.taskRouteV2){meta.showNavigation=true;meta.taskRouteV2=true;try{localStorage.setItem("echo-expedition-v1",JSON.stringify(meta))}catch{}}
function saveMeta(){try{localStorage.setItem("echo-expedition-v1",JSON.stringify(meta))}catch{}}
let peakCombo=1,campaignStart=1,nextRoute=null,expState=null,expCooldowns=Array(8).fill(0),phaseT=0,cloneT=0,evolution=false,expRunSaved=false;
function worldIndex(){return Math.min(9,Math.floor((Math.max(1,stage)-1)/10)%10)}
function worldName(){return worlds[worldIndex()][0]}
function safePoint(x,z){
 for(let i=0;i<80;i++){
  let a=i*2.39996,r=i?Math.sqrt(i)*.75:0,px=clamp(x+Math.cos(a)*r,-limit+2,limit-2),pz=clamp(z+Math.sin(a)*r,-limit+2,limit-2);
  if(!blocked(px,pz,1.1)&&Math.abs(terrainY(px,pz))<.1)return {x:px,z:pz}
 }
 return {x:player.x,z:player.z}
}
function prepareEchoLink(o,within=0,initial=false){
 let angle=rand(0,Math.PI*2),radius=Math.min(6.3,4.2+within*.18);
 let p=initial?safePoint(player.x+rand(-1.2,1.2),player.z+rand(-1.2,1.2)):
  safePoint(player.x+Math.cos(angle+Math.PI)*2.2,player.z+Math.sin(angle+Math.PI)*2.2);
 let q=safePoint(p.x+Math.cos(angle)*radius,p.z+Math.sin(angle)*radius);
 o.p=p;o.q=q;o.linkArmed=false;o.linkHold=0
}
function spawnEchoBaitTarget(o,staged=false){
 if(!o||o.type!=="echoLink")return null;
 let existing=enemies.find(e=>e.taskEchoId===o.taskId&&!e.dead);if(existing)return existing;
 if(enemies.length>=24)return null;
 addEnemy(enemies.length);let e=enemies[enemies.length-1],p=safePoint(o.q.x,o.q.z);
 e.x=p.x;e.z=p.z;e.kind="hunter";e.role=0;e.shield=null;e.marked=true;
 e.maxHp=staged?90+Math.min(30,(stage-1)*2):100+Math.min(60,(stage-1)*5);e.hp=e.maxHp;
 e.taskEchoId=o.taskId;e.echoBaitHit=false;e.echoWaiting=true;e.stun=0;
 e.attackCD=staged?18:8;e.specialCD=staged?24:14;
 return e
}
function echoBaitTarget(o){return o?.type==="echoLink"?enemies.find(e=>e.taskEchoId===o.taskId&&!e.dead)||null:null}
const taskTypes=["sequence","salvage","scan","hunt","sync","surge","survey","supply","patrol","intercept","branch","gates","evade","hold","eliminate","powerhunt","streak","ambush","breach","counterhunt","echoLink"];
const taskGoals={sequence:3,salvage:2,scan:7,hunt:1,sync:2,surge:8};
function isFieldTask(o){return !!o&&taskTypes.includes(o.type)}
function taskPoint(o){
 if(o.lessonTrial?.type==="echo")return enemies.find(e=>!e.dead&&e.lessonTrialId===o.lessonTrial.id)||o.lessonTrial.point;
 if(o.lessonTrial?.point)return o.lessonTrial.point;
 if(o.type==="evade")return hazards.find(h=>h.taskEvade)||null;
 if(["eliminate","powerhunt","streak"].includes(o.type))return enemies.filter(e=>!e.dead&&!e.boss&&!e.dummy&&!e.rival).sort((a,b)=>dist(a,player)-dist(b,player))[0]||null;
 if(o.type==="evade")return null;
 if(o.type==="counterhunt")return enemies.find(e=>!e.dead&&(e.taskExpectedPower||o.bossGate&&e.boss))||null;
 if(o.type==="echoLink")return o.replayTriggered?(echoBaitTarget(o)||o.q):o.q;
 if(o.type==="gates")return o.sites[Math.min(o.step,o.sites.length-1)];
 if(o.type==="branch")return o.sub?taskPoint(o.sub):dist(player,o.q)<dist(player,o.r)?o.q:o.r;
 if(o.type==="ambush"&&o.started&&o.group)return o.group.find(e=>!e.dead)||o.p;
 if(o.type==="breach")return o.walls.find(w=>!w.broken)||null;
 if(o.sites)return o.sites[Math.min(o.sites.length-1,o.step||0)];
 if(o.type==="hunt")return o.target&&!o.target.dead?o.target:o.progress>=o.goal?null:o.nextTargetT>0?null:o.p;
 if(o.type==="sequence")return [o.p,o.q,o.r][Math.min(2,o.step||0)];
 if(o.type==="salvage"||o.type==="sync")return o.step?o.q:o.p;
 return o.p
}
function taskCanInteract(o){
 if(o.type==="branch")return !o.sub&&(dist(player,o.q)<2.3||dist(player,o.r)<2.3);
 return isFieldTask(o)&&["sequence","salvage","sync","surge","supply","intercept"].includes(o.type)&&
  !(o.type==="surge"&&o.started)&&dist(player,taskPoint(o))<2.3
}
function taskInteract(o){
 if(!taskCanInteract(o))return false;
 if(o.type==="branch"){
  let hunt=dist(player,o.q)<2.3,p=hunt?o.q:o.r;
  o.sub=newObjective(hunt?"hunt":"scan");o.sub.p={...p};o.sub.difficulty=o.difficulty;
  o.goal=1;banner(hunt?"HUNT ROUTE SELECTED":"SCAN ROUTE SELECTED");return true
 }
  if(taskContested(o)){banner("CLEAR THE HUNTERS NEAR THE MARKER");return true}
 if(o.type==="surge"){
  if(charge<25){setCue("Surge needs 25% charge");banner("SURGE NEEDS 25% CHARGE");return true}
  charge-=25;o.started=true;o.progress=0;banner("SURGE ACTIVE · HOLD THE AREA");return true
 }
 if(o.type==="sync"&&!o.step){o.deadline=o.linkTime||14;banner("FIRST SWITCH · REACH THE SECOND")}
 if(o.type==="intercept"){o.progress=1;return true}
 o.step=(o.step||0)+1;o.progress=o.step;
 sfx("stage");setCue("Task updated");return true
}
function tickFieldTask(o,dt){
 if(o.type==="gates"){
  if(dist(player,taskPoint(o))<2.5){o.step++;o.progress=o.step;sfx("near");banner("GATE "+o.step+"/"+o.goal)}
  return
 }
 if(o.type==="hold"){
  let inside=dist(player,o.p)<3;
  o.progress=clamp(o.progress+(inside?dt:-dt*.35),0,o.goal);
  if(inside&&!o.started){o.started=true;if(runType!=="staged")for(let i=0;i<Math.min(3,1+Math.floor(o.difficulty/3))&&enemies.length<24;i++)addEnemy(enemies.length)}
  return
 }
 if(o.type==="evade"){
  o.hazardT=(o.hazardT||0)-dt;
  if(runType==="staged"&&(expState?.campaignOpeningT||0)>0)return;
  if(runType==="staged"){
   if(o.hazardT<=0&&!hazards.some(h=>h.taskEvade)){
    let a=rand(0,Math.PI*2),d=rand(4.5,6.5),p=safePoint(player.x+Math.cos(a)*d,player.z+Math.sin(a)*d);
    let lessonPower=runType==="staged"?campaignPendingManeuverLesson(o):null;
    hazards.push({type:"burst",x:p.x,z:p.z,r:2.2+Math.min(.65,(o.campaignWithin||0)*.07),age:0,warn:3.8,life:5.2,hit:false,near:false,taskEvade:true,lessonPower});
    o.hazardT=9.5;banner("DODGE MARKED · MOVE BEFORE IT FLASHES");sfx("warn")
   }
   return
  }
  if(o.hazardT<=0&&hazards.length<12){
   let a=rand(0,Math.PI*2),d=rand(.5,1.4);
   hazards.push({type:"burst",x:player.x+Math.cos(a)*d,z:player.z+Math.sin(a)*d,r:2,
    age:0,warn:1.2,life:1.7,hit:false,near:false,taskEvade:true});
   o.hazardT=Math.max(2,3.5-o.difficulty*.08)
  }
  return
 }
 if(o.type==="branch"){
  if(o.sub){tickFieldTask(o.sub,dt);o.progress=o.sub.progress>=o.sub.goal?1:0}
  return
 }
 if(combatTasks.includes(o.type)){if(o.type==="breach")o.progress=o.walls.filter(w=>w.broken).length;return}
 if(o.type==="survey"||o.type==="patrol"||o.type==="intercept"){tickMultiTask(o,dt);return}
 if(o.type==="scan"){
  let steady=dist(player,o.p)<2.5&&travel<.8&&jumpT<=0&&!taskContested(o);
  o.progress=clamp(o.progress+(steady?dt:-dt*.5),0,o.goal)
 }else if(o.type==="hunt"){
  o.nextTargetT=Math.max(0,(o.nextTargetT||0)-dt);
  if((!o.target||o.target.dead&&o.progress<o.goal)&&o.nextTargetT<=0){
   if(runType==="staged"&&(expState?.campaignOpeningT||0)>0)return;
   let e=enemies.filter(v=>!v.dead&&!v.boss&&!v.dummy&&!v.rival).sort((a,b)=>dist(b,player)-dist(a,player))[0];
   if(!e){addEnemy(enemies.length);e=enemies[enemies.length-1]}
   if(o.difficulty){e.x=o.p.x;e.z=o.p.z}
   e.marked=true;e.hp=Math.max(e.hp,135+Math.min(120,(o.difficulty||0)*10)+(runType==="staged"?(o.campaignWithin||0)*5:0));e.maxHp=e.hp;e.shield=null;
   if(runType==="staged"){e.kind="hunter";e.role=0;e.stun=3;e.attackCD=12;e.specialCD=18}
   o.target=e;banner("MARKED HUNTER · FIND AND DEFEAT IT")
  }
  if(!o.target?.dead)o.progress=Math.min(o.progress,o.goal-1)
 }else if(o.type==="sync"&&o.step===1){
  o.deadline-=dt;
  if(o.deadline<=0){o.step=0;o.progress=0;banner("LINK EXPIRED · RESTART AT FIRST SWITCH")}
 }else if(o.type==="surge"&&o.started){
  o.progress=clamp(o.progress+(dist(player,o.p)<3&&!taskContested(o)?dt:-dt*.5),0,o.goal)
 }
}
function taskHint(o){
 if(o.rewindMission?.active&&!o.rewindMission.done)return campaignRewindAction(o);
 if(o.cloneLesson)return cloneLessonAction(o);
  if(o.type==="echoLink")return o.replayTriggered?(touchDevice?"Your Echo distracted the Hunter. Tap Arc Strike now.":"Your Echo distracted the Hunter. Face it and use Arc Strike now."):o.linkArmed?(touchDevice?"Your Echo is replaying. Wait for it to distract the Hunter, then tap Arc Strike.":"Your Echo is replaying. Wait for it to distract the Hunter, then use Arc Strike."):(touchDevice?"Run through the marked trap, return to the blue ring, then tap Rewind. Your Echo repeats your route.":"Run through the marked trap, return to the blue ring, then press C. Your Echo repeats your route.");
 if(o.type==="counterhunt")return counterhuntAction(o);
 if(o.type==="gates")return "Follow the arrow and run through every marker.";
 if(o.type==="hold")return "Reach the marked ring and stay inside until the bar fills.";
 if(o.type==="evade"){let lesson=runType==="staged"?campaignPendingManeuverLesson(o):null;return lesson?powerLessonInstruction(o):"Move out of the orange warning zones. Jump or dash when they flash."}
 if(o.type==="branch")return o.sub?taskHint(o.sub):touchDevice?"Choose the fight or scan marker, then tap the Interact prompt.":"Choose the fight or scan marker, then press G when you reach it.";
 if(o.requiredTaskPower==="nova")return touchDevice?"Defeat the marked Hunters with Nova Burst.":"Use Nova Burst (R) on each marked Hunter.";
  if(o.type==="eliminate")return touchDevice?"Defeat the marked Hunters. Tap Arc Strike, Stun Pulse, or Nova Burst.":"Defeat the marked Hunters. Press F or click to strike; E stuns; R bursts; Shift dashes.";
 if(o.type==="powerhunt"){
  let available=runType==="staged"?campaignPowerAttackKinds(stage):campaignPowerAttackKinds(100);
  let labels=touchDevice?{arc:"Arc Strike",pulse:"Stun Pulse",nova:"Nova Burst",dash:"Dash",ultimate:"Timeline Break"}:{arc:"Arc (F)",pulse:"Pulse (E)",nova:"Nova (R)",dash:"Dash (Shift)",ultimate:"Timeline Break (X)"};
  return "Defeat "+o.goal+" Hunters with different attacks. Choose from: "+available.map(id=>labels[id]).join(", ")+"."
 }
 if(o.type==="streak")return "Defeat the next Hunter before the timer runs out.";
 if(o.type==="ambush"&&o.requiredTaskPower==="gravity")return touchDevice?"At each marked Hunter, tap Gravity Pull, then Arc Strike. Follow the marker to the next group.":"At each marked Hunter, use Gravity Pull (B), then Arc Strike (F). Follow the marker to the next group.";
 if(o.type==="ambush")return "Follow the marker. Defeat the enemies that attack together, then follow the next marker.";
 if(o.type==="breach")return o.requiredTaskPower==="pulse"&&runType==="staged"&&stage===4?(touchDevice?"Follow the arrow to each orange barrier. Get close and tap Stun Pulse once.":"Follow the arrow to each orange barrier. Get close and press Stun Pulse (E) once."):o.requiredTaskPower?"Follow the arrow and break each barrier with "+campaignRewindPowerName(o.requiredTaskPower)+".":"Follow the arrow and break each marked barrier with an attack.";
 if(o.type==="survey")return "Stand inside each marked ring until its scan finishes.";
 if(o.type==="patrol")return "Visit each marked relay. Defeat nearby enemies before moving on.";
 if(o.type==="supply")return touchDevice?"Go to each cache and tap the Interact prompt to collect it.":"Go to each cache and press G to collect it.";
 if(o.type==="intercept")return touchDevice?"Follow the moving beacon and tap the Interact prompt when you reach it.":"Follow the moving beacon. Press G when you reach it.";
 if(o.type==="sequence")return touchDevice?"Activate each switch in number order. Tap the Interact prompt at each one.":"Activate each switch in number order. Press G near it.";
 if(o.type==="salvage")return o.step?(touchDevice?"Carry the core to marker 2 and tap the Interact prompt to deliver it.":"Carry the core to marker 2 and press G to deliver it."):(touchDevice?"Go to the core and tap the Interact prompt to pick it up.":"Go to the core and press G to pick it up.");
 if(o.type==="scan")return "Stand inside the marked ring until the scan finishes.";
  if(o.type==="hunt")return "Follow the marker and defeat each marked Hunter.";
 if(o.type==="sync")return o.step?(touchDevice?"Switch 1 is active. Reach switch 2 and tap the Interact prompt within "+Math.ceil(Math.max(0,o.deadline))+" seconds.":"Switch 1 is active. Reach switch 2 and press G within "+Math.ceil(Math.max(0,o.deadline))+" seconds."):(touchDevice?"Tap the Interact prompt at switch 1, then reach switch 2.":"Press G at switch 1, then reach switch 2.");
 if(o.type==="surge")return o.started?"Stay inside the ring until its bar fills.":touchDevice?"Reach the ring, build 25% charge, then tap the Interact prompt.":"Reach the ring. Build 25% charge, then press G.";
 return ""
}
function campaignRewindAction(o){
 let m=o?.rewindMission;if(!m?.active||m.done)return "";
 if(m.type==="echoHold"&&m.echoPlateHeld&&m.echoPlateUntil>total)return "Your Echo is holding violet. Reach the cyan switch before the timer ends.";
 if(m.awaitingEcho){
  if(m.type==="strike")return "Your Echo is replaying the route. When it distracts the Hunter, use Arc Strike.";
  if(m.type==="echoStrike")return "Your Echo is replaying your route and Arc Strike. Watch it defeat the marked Hunter.";
  if(m.type==="echoBreak")return "Your Echo is replaying your route and Arc Strike. Watch it break the marked barrier.";
  if(m.type==="echoHold")return m.echoPlateHeld?"Your Echo is holding the violet switch. Reach the cyan switch before it fades.":"Your Echo is replaying the route to the violet switch.";
  if(m.type==="echoVolley")return "Your Echo is replaying Arc Strike against the marked Hunter group.";
  return "Watch your Echo repeat the route through the markers."
 }
 if(m.type==="echoStrike"){let arc=touchDevice?"tap Arc Strike":"use Arc Strike (F)",rewind=touchDevice?"tap Rewind":"rewind (C)";return m.playerProgress<m.gates.length?"Run through the cyan marker. Get close to the gold Hunter and "+arc+", then "+rewind+".":"Get close to the gold Hunter and "+arc+", then "+rewind+". Your Echo repeats the hit."}
 if(m.type==="echoBreak"){let arc=touchDevice?"tap Arc Strike":"use Arc Strike (F)",rewind=touchDevice?"tap Rewind":"rewind (C)";return m.playerProgress<m.gates.length?"Run through the cyan marker. Get close to the violet barrier and "+arc+", then "+rewind+".":"Get close to the violet barrier and "+arc+", then "+rewind+". Your Echo repeats the hit."}
 if(m.type==="echoHold")return m.playerProgress<m.gates.length?"Run through the violet switch, then rewind. Your Echo will hold it while you reach the cyan switch.":"Rewind now. When your Echo reaches violet, run to the cyan switch before the timer ends.";
 if(m.type==="echoVolley"){let arc=touchDevice?"tap Arc Strike":"use Arc Strike (F)",rewind=touchDevice?"tap Rewind":"rewind (C)";return (m.playerProgress<m.gates.length?"Cross the cyan marker. ":"")+"Get close enough to hit the marked Hunter group with one "+arc+", then "+rewind+". Your Echo repeats that attack."}
 if(m.type==="strike"&&m.echoProgress>=m.gates.length&&!m.targetDefeated)return touchDevice?"Your Echo distracted the Hunter. Tap Arc Strike now.":"Your Echo distracted the Hunter. Press F or click Arc Strike now.";
 let powerHint=m.power&&!m.powerUsedAt?" Use "+campaignRewindPowerName(m.power)+" once along the way.":"";
 if(m.playerProgress<m.gates.length)return "Go through marker "+(m.playerProgress+1)+" of "+m.gates.length+"."+powerHint+(m.type==="route"||m.type==="strike"?" Return to the blue ring, then rewind.":" Then rewind to send your Echo.");
 if(m.power&&!m.powerUsedAt)return "Use "+campaignRewindPowerName(m.power)+" once, then return to the blue ring.";
 if(["route","strike"].includes(m.type)&&dist(player,m.home)>2.6)return "Route recorded. Return to the blue ring, then rewind.";
 return touchDevice?"Tap Rewind to send your Echo along the route.":"Press C to send your Echo along the route."
}
function counterhuntAction(o){
 let target=enemies.find(e=>!e.dead&&e.taskExpectedPower),key=target?.taskExpectedPower;
 if(!target)return "Follow the marker to a Hunter. Match the symbol above it with a power, then use Arc Strike.";
 if(target.taskPowerBroken)return touchDevice?"Good. Tap Arc Strike to defeat this Hunter.":"Good. Press F or click Arc Strike to defeat this Hunter.";
 let power=shieldPowerLabel(key);
 return touchDevice?"Get close. Tap "+power+" (shown above the Hunter), then tap Arc Strike.":"Get close. Use "+power+" (shown above the Hunter), then press F or click Arc Strike."
}
function cloneLessonAction(o){
 if(o.replayTriggered)return touchDevice?"Hunter distracted. Tap Arc Strike now.":"Hunter distracted. Press F or click Arc Strike now.";
 if(o.linkArmed)return "Your Echo is replaying. Wait for it to distract the Hunter.";
 let ready=adv.history.length>=30&&reality?.record?.length>=30&&dist(player,reality.record[reality.record.length-30])>=2;
 if(ready)return touchDevice?"Tap Rewind to send your Echo toward the Hunter.":"Press C to send your Echo toward the Hunter.";
 return "Move away from the Hunter to record a route for your Echo.";
}
function taskInteractionLabel(o){
 if(o.type==="sequence")return "G · Activate switch "+(o.step+1);
 if(o.type==="salvage")return o.step?"G · Deliver core":"G · Recover core";
 if(o.type==="sync")return "G · Link switch "+(o.step+1);
 if(o.type==="surge")return "G · Start surge (25% charge)";
 if(o.type==="supply")return "G · Collect cache";
 if(o.type==="intercept")return "G · Catch beacon";
 if(o.type==="branch")return "G · Choose this route";
 return "G · Interact"
}
function objectiveInstruction(o){
 if(isFieldTask(o))return taskHint(o);
 return ({capture:"Stand in the blue ring. Keep enemies out until the bar fills.",
  escort:"Stay beside the moving core and guide it to the marked drop-off.",
  defense:"Stay by the relay. Defeat enemies before its health runs out.",
  escape:"Follow the arrow to the exit.",
  survive:"Dodge the warning blasts until the timer ends.",
  challenge:"Defeat the marked enemies, then reach the exit.",
  reality:"Follow the marker. Dodge enemies and hazards until the rift opens."})[o.type]||"Follow the arrow to your next task."
}
function quickObjectiveAction(o){
 if(!o)return "Follow the marker to your next task.";
 if(o.rewindMission?.active&&!o.rewindMission.done)return campaignRewindAction(o);
 if(o.cloneLesson)return cloneLessonAction(o);
 if(runType==="staged"&&o.type==="evade"&&campaignPendingManeuverLesson(o))return powerLessonInstruction(o);
 if(o.type==="echoLink"&&(!o.q||!o.p))return touchDevice?"Run through the marked trap. Return to the blue ring and tap Rewind. Strike the Hunter when your Echo distracts it.":"Run through the marked trap. Return to the blue ring and press C. Strike the Hunter when your Echo distracts it.";
 if(o.type==="reality")return reality?.open?(touchDevice?"Follow the marker to the rift and tap the prompt.":"Follow the marker to the rift and press G."):"Dodge enemies and hazards until the rift opens.";
 let line=({
  capture:"Stand in the blue ring. Keep enemies out until the bar fills.",
  escort:"Stay beside the moving core and guide it to the marked drop-off.",
  defense:"Stay by the relay. Defeat enemies before its health runs out.",
  escape:"Follow the arrow to the exit.",
  survive:"Dodge the warning blasts until the timer ends.",
  challenge:"Defeat the marked enemies, then reach the exit.",
  sequence:touchDevice?"Activate each switch in number order. Tap the Interact prompt at each one.":"Activate each switch in number order. Press G near it.",
  salvage:o.step?(touchDevice?"Carry the core to marker 2 and tap the Interact prompt to deliver it.":"Carry the core to marker 2 and press G to deliver it."):(touchDevice?"Go to the core and tap the Interact prompt to pick it up.":"Go to the core and press G to pick it up."),
  scan:"Stand in the marked ring until the scan finishes.",
   hunt:"Follow the marker and defeat each marked Hunter.",
  sync:o.step?(touchDevice?"Reach switch 2 and tap the Interact prompt before time runs out.":"Reach switch 2 and press G before time runs out."):(touchDevice?"Tap the Interact prompt at switch 1, then follow the arrow to switch 2.":"Press G at switch 1, then follow the arrow to switch 2."),
  surge:o.started?"Stay in the ring until its bar fills.":touchDevice?"Reach the ring, build 25% charge, then tap the Interact prompt.":"Reach the ring. Build 25% charge, then press G.",
  eliminate:o.requiredTaskPower==="nova"?(touchDevice?"Defeat each marked Hunter with Nova Burst.":"Use Nova Burst (R) to defeat each marked Hunter."):touchDevice?"Defeat the marked enemies. Tap Arc Strike, Stun Pulse, or Nova Burst.":"Defeat the marked enemies. Use Arc Strike (F) or click Arc Strike.",
  powerhunt:"Defeat "+o.goal+" enemies with different attacks. Choose from: "+campaignPowerAttackKinds(runType==="staged"?stage:100).map(id=>({arc:"Arc Strike",pulse:"Stun Pulse",nova:"Nova Burst",dash:"Dash",ultimate:"Timeline Break"})[id]||id).join(", ")+".",
  streak:"Defeat the next enemy before the timer ends.",
  ambush:o.requiredTaskPower==="gravity"?(touchDevice?"At each marked enemy, tap Gravity Pull, then Arc Strike. Follow the marker to the next group.":"At each marked enemy, use Gravity Pull (B), then Arc Strike (F). Follow the marker to the next group."):"Follow the marker. Defeat the group, then follow the next marker.",
  breach:o.requiredTaskPower==="pulse"&&runType==="staged"&&stage===4?(touchDevice?"Follow the arrow to each orange barrier. Get close and tap Stun Pulse once.":"Follow the arrow to each orange barrier. Get close and press Stun Pulse (E) once."):o.requiredTaskPower?"Follow the arrow and break each barrier with "+shieldPowerLabel(o.requiredTaskPower)+".":"Follow the arrow and break each marked barrier with an attack.",
  survey:"Stand in each marked ring until the scan finishes.",
  supply:touchDevice?"Go to each cache and tap the Interact prompt to collect it.":"Go to each cache and press G to collect it.",
  patrol:"Visit each marked relay. Defeat nearby enemies before moving on.",
  intercept:touchDevice?"Follow the moving beacon and tap the Interact prompt when you reach it.":"Follow the moving beacon. Press G when you reach it.",
  branch:touchDevice?"Choose the fight or scan marker, then tap the Interact prompt.":"Choose the fight or scan marker. Press G when you reach it.",
  gates:"Follow the arrow and run through every marker.",
  evade:"Move out of the orange warning zones. Jump or dash when they flash.",
  hold:"Reach the marked ring and stay inside until the bar fills.",
  counterhunt:counterhuntAction(o),
  echoLink:!o.q||!o.p?(touchDevice?"Run through the marked trap. Return to the blue ring and tap Rewind. Strike the Hunter when your Echo distracts it.":"Run through the marked trap. Return to the blue ring and press C. Strike the Hunter when your Echo distracts it."):o.replayTriggered?(touchDevice?"Your Echo distracted the Hunter. Tap Arc Strike now.":"Your Echo distracted the Hunter. Press F or click Arc Strike now."):o.linkArmed?(touchDevice?"Your Echo is replaying. Wait for it to distract the Hunter, then tap Arc Strike.":"Your Echo is replaying. Wait for it to distract the Hunter, then use Arc Strike."):(adv.history.length<40?"Run through the marked trap, then return to the blue ring.":!reality?.record?.slice(-40).some(p=>Math.hypot(p.x-o.q.x,p.z-o.q.z)<1.9)?"Run through the marked trap before rewinding.":dist(player,o.p)>2.8?"Return to the blue ring, then rewind.":(touchDevice?"Tap Rewind. Your Echo repeats the route.":"Press C to rewind. Your Echo repeats the route."))
 })[o.type]||"Follow the arrow to your next task.";
 let lesson=o.progress>=o.goal?powerLessonInstruction(o):"";if(lesson)line=lesson;
 return touchDevice?line.replace(/\b(?:press|tap)\s+G\b/gi,"tap the Interact prompt"):line.replace(/\btap\s+G\b/gi,"press G")
}
function objectiveProgressText(o){
 if(o.rewindMission?.active&&!o.rewindMission.done){let m=o.rewindMission,taskSuffix=runType==="staged"&&o.type!=="echoLink"?" · Task "+Math.floor(o.progress||0)+" / "+Math.floor(o.goal||1):"";if(m.type==="echoStrike")return "Hunter takedown: "+(m.targetDefeated?"Hunter defeated":"record Arc Strike · Rewind")+taskSuffix;if(m.type==="echoBreak")return "Echo breach: "+(m.targetDefeated?"barrier broken":"record Arc Strike · Rewind")+taskSuffix;if(m.type==="echoHold")return "Echo switch: "+(m.targetDefeated?"both switches active":"reach cyan while your Echo holds violet")+taskSuffix;if(m.type==="echoVolley")return "Echo attack: "+(m.targetDefeated?"Hunter group defeated":"record Arc Strike · Rewind")+taskSuffix;return "Route markers: "+m.echoProgress+" / "+m.gates.length+taskSuffix}
 if(runType==="staged"&&o.progress>=o.goal){let trial=o.lessonTrial,id=trial?.power||(o.powerLessons||[]).find(v=>v!=="rewind"&&!o.powerLessonUsed?.[v]);if(id){let name=({arc:"Arc Strike",dash:"Dash",jump:"Jump",slide:"Slide",pulse:"Stun Pulse",slow:"Time Field",nova:"Nova Burst",gravity:"Gravity Pull",ultimateSkill:"Timeline Break"})[id]||id;if(trial?.hit)return trial.type==="echo"?name+" landed · finish the marked Hunter":"Good dodge · "+name+" lesson complete";return trial?.type==="hazard"?"Power practice · use "+name+" when the blast reaches you":"Power practice · use "+name+" on the marked Hunter"}}
 if(o.cloneLesson)return o.replayTriggered?"HUNTER DISTRACTED · STRIKE NOW":o.linkArmed?"YOUR ECHO REPLAYING":"MOVE → REWIND → STRIKE";
 if(o.type==="challenge")return "Enemies defeated: "+Math.max(0,defeated-o.kills)+" / "+o.goal;
 if(o.type==="defense")return "Relay health: "+Math.ceil(o.integrity)+"% · hold progress "+Math.floor(o.progress)+" / "+Math.floor(o.goal);
 if(o.type==="capture")return "Ring filled: "+Math.floor(o.progress)+" / "+Math.floor(o.goal);
 if(o.type==="escort")return "Core delivered: "+Math.floor(o.progress)+" / "+Math.floor(o.goal);
 if(o.type==="escape")return o.progress?"Exit reached.":"Reach the exit marker.";
 if(o.type==="survive")return "Time survived: "+Math.floor(o.time)+" / "+Math.floor(o.goal)+"s";
 if(o.type==="powerhunt"){
  let names={arc:"Arc Strike",pulse:"Stun Pulse",nova:"Nova Burst",dash:"Dash",ultimate:"Timeline Break"};
  return "Attacks used: "+o.kinds.length+" / "+o.goal+(o.kinds.length?" · "+o.kinds.map(k=>names[k]||k).join(", "):"")
 }
 if(o.type==="ambush"&&o.requiredTaskPower==="gravity")return "Group "+(o.ambushWave||0)+" · enemies defeated: "+Math.floor(o.progress||0)+" / "+Math.floor(o.goal)+" · Pull, then strike";
 if(o.type==="counterhunt"){
  let target=enemies.find(v=>!v.dead&&v.taskExpectedPower),key=target?.taskExpectedPower;
 return "Enemies defeated: "+Math.floor(o.progress)+" / "+o.goal+(key?" · use "+shieldPowerLabel(key)+", then Arc Strike":" · next enemy incoming")
 }
 if(o.type==="echoLink")return "Hunters defeated: "+Math.floor(o.progress)+" / "+o.goal+" · "+(o.replayTriggered?"Hunter distracted · Arc Strike now":o.linkArmed?"your Echo is replaying":"record route, rewind, then strike");
 if(o.type==="streak")return "Enemies defeated: "+Math.floor(o.progress)+" / "+o.goal+(o.progress>0&&o.streakT>0?" · "+Math.ceil(o.streakT)+"s left":"");
 if(o.type==="evade"){let lesson=runType==="staged"?campaignPendingManeuverLesson(o):null,action=({dash:"DASH WHEN RED",jump:"JUMP WHEN RED",slide:"SLIDE WHEN RED"})[lesson];return "Blasts dodged: "+Math.floor(o.progress)+" / "+o.goal+(action?" · "+action:"")}
 if(o.type==="gates")return "Markers passed: "+Math.floor(o.progress)+" / "+o.goal;
 if(o.type==="breach")return "Barriers broken: "+Math.floor(o.progress)+" / "+o.goal;
 if(o.type==="ambush")return o.started?"Group "+(o.ambushWave||0)+" · Hunters defeated: "+Math.floor(o.progress)+" / "+o.goal:"Reach the marker to start the fight.";
 if(o.type==="sync")return "Switches active: "+Math.floor(o.progress)+" / "+o.goal+(o.step===1?" · "+Math.ceil(Math.max(0,o.deadline))+"s left":"");
 if(o.type==="salvage")return "Core steps: "+Math.floor(o.progress)+" / "+o.goal;
 if(o.type==="hunt")return "Marked Hunters defeated: "+Math.floor(o.progress||0)+" / "+Math.floor(o.goal||1);
 if(o.type==="eliminate")return "Hunters defeated: "+Math.floor(o.progress)+" / "+o.goal;
 if(o.type==="surge")return "Ring filled: "+Math.floor(o.progress)+" / "+o.goal+"s";
 if(o.type==="hold")return "Time in ring: "+Math.floor(o.progress)+" / "+o.goal+"s";
 if(o.type==="scan")return "Scan complete: "+Math.floor(o.progress)+" / "+o.goal+"s";
 return "Progress: "+Math.floor(o.progress||0)+" / "+Math.floor(o.goal||1)
}
function hudObjectiveProgress(o){
 if(!touchDevice)return objectiveProgressText(o);
 if(o.rewindMission?.active&&!o.rewindMission.done){let m=o.rewindMission,taskSuffix=runType==="staged"&&o.type!=="echoLink"?" · TASK "+Math.floor(o.progress||0)+" / "+Math.floor(o.goal||1):"";if(m.type==="echoStrike")return (m.targetDefeated?"HUNTER DEFEATED":"RECORD ARC STRIKE · REWIND")+taskSuffix;if(m.type==="echoBreak")return (m.targetDefeated?"BARRIER BROKEN":"RECORD ARC STRIKE · REWIND")+taskSuffix;if(m.type==="echoHold")return (m.targetDefeated?"SWITCHES ACTIVE":"YOUR ECHO HOLDS VIOLET · REACH CYAN")+taskSuffix;if(m.type==="echoVolley")return (m.targetDefeated?"HUNTER GROUP DEFEATED":"RECORD ARC · REWIND")+taskSuffix;return "ROUTE MARKERS "+m.echoProgress+" / "+m.gates.length+taskSuffix}
 if(runType==="staged"&&o.progress>=o.goal){let trial=o.lessonTrial,id=trial?.power||(o.powerLessons||[]).find(v=>v!=="rewind"&&!o.powerLessonUsed?.[v]);if(id){let name=({arc:"ARC STRIKE",dash:"DASH",jump:"JUMP",slide:"SLIDE",pulse:"STUN PULSE",slow:"TIME FIELD",nova:"NOVA BURST",gravity:"GRAVITY PULL",ultimateSkill:"TIMELINE BREAK"})[id]||String(id).toUpperCase();if(trial?.hit)return trial.type==="echo"?name+" HIT · FINISH HUNTER":"DODGE COMPLETE · "+name;return trial?.type==="hazard"?"USE "+name+" WHEN THE BLAST REACHES YOU":"USE "+name+" ON THE MARKED HUNTER"}}
 if(o.cloneLesson||o.type==="ambush"&&!o.started)return "";
 if(o.type==="counterhunt"){
  let key=enemies.find(e=>!e.dead&&e.taskExpectedPower)?.taskExpectedPower;
  let power=key?shieldPowerLabel(key):"NEXT ENEMY";
  return Math.floor(o.progress)+" / "+o.goal+(key?" · TAP "+power+", THEN ARC STRIKE":" · "+power)
 }
 if(o.type==="streak"&&o.progress>0)return Math.floor(o.progress)+" / "+o.goal+" · "+Math.ceil(o.streakT)+"s";
 if(o.type==="sync"&&o.step===1)return "1 / "+o.goal+" · "+Math.ceil(Math.max(0,o.deadline))+"s";
 if(o.type==="powerhunt")return o.kinds.length+" / "+o.goal+" ATTACK TYPES";
 let base=Math.floor(o.progress||0)+" / "+Math.floor(o.goal||1)+(o.type==="evade"?" DODGES":"");if(o.type==="evade"){let lesson=runType==="staged"?campaignPendingManeuverLesson(o):null,action=({dash:"DASH WHEN RED",jump:"JUMP WHEN RED",slide:"SLIDE WHEN RED"})[lesson];if(action)base+=" · "+action}return base
}

const combatTasks=["eliminate","powerhunt","streak","ambush","breach","counterhunt"];
function taskWall(block){
 let walls=practiceActive?practiceWalls:expState?.arena?.walls||expState?.main?.walls||[];
 let ordinary=walls.find(w=>w.block===block&&!w.broken);
 if(ordinary)return ordinary;
 let echoWall=runType==="staged"?expState?.main?.rewindMission?.wall:null;
 return echoWall?.block===block&&!echoWall.broken?echoWall:null
}
function createBreachWalls(o){
 o.walls=[];let count=o.campaignWithin==null?Math.min(5,2+Math.floor(o.difficulty/3)):2+Math.floor(o.campaignWithin/2),sites=[o.p,o.q,o.r];
 while(sites.length<count)sites.push(fieldSite(sites[sites.length-1],sites));
 for(let site of sites.slice(0,count)){
  let block=null;
  for(let i=0;i<45;i++){
   let a=i*2.39996,r=Math.sqrt(i)*.65,x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r;
   if(Math.abs(x)>limit-3||Math.abs(z)>limit-3||overlapsRect(x,z,3,1.2,1.2)||occupied(x,z,3,1.2,1)||dist(player,{x,z})<8||Math.abs(terrainY(x,z))>.1)continue;
   block=[x,z,3,2.3,1.2];break
  }
  if(!block)continue;
  let hp=65+o.difficulty*4+(o.campaignWithin==null?0:o.campaignWithin*3);
  blocks.push(block);o.walls.push({x:block[0],z:block[1],block,hp,maxHp:hp,broken:false})
 }
 if(!o.walls.length){
  let fallback=null;
  for(let x=-limit+4;x<=limit-4&&!fallback;x+=5)for(let z=-limit+4;z<=limit-4;z+=5){
   if(dist(player,{x,z})<9||Math.abs(terrainY(x,z))>.1||occupied(x,z,3,1.2,1))continue;
   fallback=[x,z,3,2.3,1.2];break
  }
  if(fallback){blocks.push(fallback);o.walls.push({x:fallback[0],z:fallback[1],block:fallback,hp:90+o.difficulty*4,maxHp:90+o.difficulty*4,broken:false})}
 }
 o.goal=o.walls.length;navDirty=true
}
function hitTaskWalls(kind,range,amount,cone=false,aim=null){
 if(expState?.risk||expState?.secretRoom)return false;
 let o=expState?.main;let walls=practiceActive?practiceWalls:expState?.arena?.walls||(["endless","staged"].includes(runType)&&o?.type==="breach"?o.walls:null);if(!walls)return false;
 if(runType==="staged"&&o?.requiredTaskPower&&kind!==o.requiredTaskPower)return false;
 let hit=false;
 for(let w of walls){
  if(w.broken||kind==="dash"&&w.dashHit)continue;
  let direction=aim||{x:Math.cos(playerFace),z:Math.sin(playerFace)},d=dist(player,w),dot=((w.x-player.x)*direction.x+(w.z-player.z)*direction.z)/(d||1);
  if(d>range+1.35||cone&&dot<arcStrikeMinDot||coverBetween(player,w,1,1,w.block))continue;
  hit=true;
  if(kind==="dash")w.dashHit=true;
  w.hp-=amount;
  floaters.push({x:w.x,z:w.z,y:2.7,text:w.hp<=0?"BREACHED":Math.ceil(w.hp)+" HP",life:.8,color:"#ffda65"});
  if(w.hp<=0){
   w.broken=true;if(practiceActive)practiceMark("breach");else if(!expState?.arena)o.progress++;
   let i=blocks.indexOf(w.block);if(i>=0)blocks.splice(i,1);
   navDirty=true;relocations=[];shiftPlanned=false;
   if(expState?.arena){
    attackFx.push({kind:"ring",x:w.x,z:w.z,r:4,life:.45,max:.45});
    for(let enemy of enemies)if(!enemy.dead&&dist(enemy,w)<4&&!coverBetween(w,enemy))damageEcho(enemy,35,"pulse");
    charge=Math.min(100,charge+8)
   }
   burst(w.x,w.z,orange,24);sfx("burst");
   if(!practiceActive&&!expState?.arena&&o?.type==="breach")flowNotice("BARRIER BROKEN · "+Math.floor(o.progress)+" / "+Math.floor(o.goal),1.7);
   banner(practiceActive?"TRAINING BARRIER BROKEN":o?.type==="breach"?"BARRIER BROKEN":"COVER BROKEN")
  }
 }
 return hit
}
function recordTaskKill(kind,e){
 if(!["endless","staged"].includes(runType)||practiceActive||e.lessonEcho||expState?.risk||expState?.secretRoom)return;
 let o=expState?.main;if(!o)return;
 let rewindMission=o.rewindMission;
 if(e.rewindMissionTarget&&rewindMission?.active&&(rewindMission.target===e||rewindMission.type==="echoVolley"&&rewindMission.targets?.includes(e))){
  if(rewindMission.type==="strike"&&rewindMission.echoHit&&kind==="arc"){
   rewindMission.targetDefeated=true;flowNotice("ECHO TAG CONFIRMED · TARGET DEFEATED",1.8)
  }else if(rewindMission.type==="echoStrike"&&rewindMission.echoDamageWindow&&kind==="arc"){
   rewindMission.targetDefeated=true;flowNotice("YOUR ECHO'S ARC STRIKE DEFEATED THE HUNTER",1.8)
  }else if(rewindMission.type==="echoVolley"&&rewindMission.echoDamageWindow&&kind==="arc"){
   rewindMission.targetDefeated=rewindMission.targets.every(target=>target.dead);if(rewindMission.targetDefeated)flowNotice("YOUR ECHO'S ARC CLEARED THE GROUP",1.8)
  }
  // Signature targets count only toward their Rewind mission, never the side task.
  return
 }
 let before=o.progress||0;
 if(o.type==="hunt"&&e===o.target){o.progress++;o.nextTargetT=o.progress<o.goal?2.5:0}
 if(o.type==="echoLink"&&e.taskEchoId===o.taskId&&e.echoBaitHit&&o.progress<o.goal){
  o.progress++;o.replayTriggered=false;o.linkArmed=false;o.linkHold=0;
  banner("ECHO DESTROYED · "+o.progress+" / "+o.goal);sfx("stage");
  if(o.progress<o.goal){prepareEchoLink(o,o.difficulty||0,false);spawnEchoBaitTarget(o,runType==="staged")}
 }
 if(o.type==="eliminate"&&(!o.requiredTaskPower||kind===o.requiredTaskPower))o.progress++;
 let availablePowerKinds=runType==="staged"?campaignPowerAttackKinds(stage):campaignPowerAttackKinds(100);
 if(o.type==="powerhunt"&&availablePowerKinds.includes(kind)&&!o.kinds.includes(kind)){
  o.kinds.push(kind);o.progress=o.kinds.length
 }
 if(o.type==="counterhunt"&&e.taskPowerBroken)o.progress++;
 if(o.type==="streak"){o.progress++;o.streakT=9}
 if(o.type==="ambush"&&e.taskGroup===o.taskId&&!campaignAmbushNeedsGravity(e,o))o.progress++
 if(runType==="staged"&&o.progress>before&&o.progress<o.goal&&["eliminate","hunt","powerhunt","streak","counterhunt"].includes(o.type)){
  let last={x:e.x,z:e.z};o.p=fieldSite(last,[last,player])
 }
 if(o.progress>before)flowNotice(objectiveText(o).toUpperCase()+" · "+Math.floor(o.progress)+" / "+Math.floor(o.goal),1.5)
}
function tickCombatTask(o,dt){
 if(runType==="endless"&&(expState?.openingT||0)>0)return;
 if(o.type==="streak"&&o.progress>0&&o.progress<o.goal){
  o.streakT-=dt;if(o.streakT<=0){o.progress=0;banner("CHAIN EXPIRED · START AGAIN")}
 }
 if(o.type==="ambush"&&!o.started){
  if(runType==="staged"&&(expState?.campaignOpeningT||0)>0)return;
  if(dist(player,o.p)>6)return;
  o.started=true;banner("AMBUSH · CLEAR THE MARKED GROUP");
  if(runType==="staged"){o.ambushWait=.35;o.ambushCurrent=null;o.group=[];o.ambushWave=0;o.ambushSpawnFailures=0;return}
  let group=[];
  for(let i=0;i<o.goal;i++){
   if(enemies.length<24){addEnemy(enemies.length);group.push(enemies[enemies.length-1])}
   else{let e=enemies.find(v=>!v.dead&&!v.boss&&!v.taskGroup&&!group.includes(v));if(e)group.push(e)}
  }
  o.group=group;for(let e of group){e.taskGroup=o.taskId;e.marked=true}
  o.goal=group.length||1
 }
 if(runType==="staged"&&o.type==="ambush"&&o.started&&o.progress<o.goal){
  if(expState?.campaignOpeningT>0)return;
  let active=enemies.some(e=>e.taskGroup===o.taskId&&!e.dead);
  if(active)return;
  if(o.ambushWait==null){o.ambushWait=o.ambushWave ? .85 : .5;if(o.ambushWave)o.p=fieldSite(o.p||player,[player,o.p||player])}
  o.ambushWait=Math.max(0,(o.ambushWait??0)-dt);
  if(o.ambushWait<=0){
   let waveSize=Math.min(o.goal-o.progress,2+Math.floor((stage-1)/30)+Math.floor((o.campaignWithin||0)/5)),spawned=0;
   o.group||=[];
   for(let slot=0;slot<waveSize;slot++){
    let e=campaignSpawnEcho(false,o.p,slot);if(!e)continue;
    e.shield=null;e.marked=true;e.taskGroup=o.taskId;e.gravityPulled=false;e.stun=.8;e.attackCD=2.8;e.specialCD=2.5;o.group.push(e);spawned++
   }
   if(spawned){o.ambushWave++;o.ambushWait=null;o.ambushSpawnFailures=0;banner("AMBUSH WAVE "+o.ambushWave+" · "+spawned+" MARKED HUNTERS");sfx("danger")}
   else{
    o.ambushSpawnFailures=(o.ambushSpawnFailures||0)+1;o.ambushWait=.45;
    // A stale non-boss actor must never leave a required ambush wave waiting forever.
    if(o.ambushSpawnFailures>=3){
     let reusable=enemies.find(e=>!e.dead&&!e.boss&&!e.taskGroup&&!e.lessonEcho&&!e.taskEchoId);
     if(reusable){reusable.taskGroup=o.taskId;reusable.marked=true;reusable.shield=null;o.group.push(reusable);o.ambushWave++;o.ambushWait=null;o.ambushSpawnFailures=0;banner("AMBUSH WAVE "+o.ambushWave+" · HUNTERS MARKED")}
    }
   }
  }
  return
 }
 if(runType==="staged")return;
 if(o.type!=="ambush"&&o.type!=="breach"&&o.progress<o.goal&&
  !(runType==="staged"&&(expState?.campaignOpeningT||0)>0)){
  o.spawnCD=(o.spawnCD||0)-dt;
  let live=enemies.filter(e=>!e.dead).length;
  let cap=Math.min(4,2+Math.floor(Math.max(0,o.difficulty-1)/3));
  if(o.type==="hunt")cap=1;
  let available=Math.max(1,Math.ceil(o.goal-o.progress));
  if(live<Math.min(cap,available)&&o.spawnCD<=0&&enemies.length<24){
   addEnemy(enemies.length);o.spawnCD=1.25
  }
 }
}

const endlessTypes=["eliminate","breach","ambush","hunt","gates","hold","evade","powerhunt","streak","echoLink"];
const endlessPhasePlan=[
 {name:"Warm-up",until:3,tasks:["eliminate","breach","hunt","evade","gates"]},
 {name:"Build",until:9,tasks:["eliminate","breach","hunt","evade","gates","hold"]},
 {name:"Combine",until:18,tasks:["eliminate","breach","ambush","hunt","gates","hold","evade","powerhunt"]},
 {name:"Pressure",until:30,tasks:["eliminate","breach","ambush","hunt","gates","hold","evade","powerhunt","streak"]},
 {name:"Mastery",until:Infinity,tasks:endlessTypes.filter(type=>type!=="echoLink")}
];
function endlessPhase(completed=endlessDirector.completed){return endlessPhasePlan.find(phase=>completed<phase.until)||endlessPhasePlan.at(-1)}
function endlessDifficulty(completed=endlessDirector.completed){return Math.min(12,1+Math.floor(Math.max(0,completed)/3))}
function newDirector(){return {completed:0,issued:0,opening:["eliminate","breach"],combatDeck:[],fieldDeck:[],recent:["eliminate","breach"],visits:Array(16).fill(0),serial:0}}
let endlessDirector=newDirector();
function shuffleTasks(list){
 let a=list.slice();
 for(let i=a.length-1;i>0;i--){let j=Math.floor(rand(0,i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function nextTaskType(){
 let d=endlessDirector,type;
 if(d.opening.length)type=d.opening.shift();
 else if(d.completed===2||d.completed>2&&(d.completed-2)%4===0)type="echoLink";
 else{
  let pool=endlessPhase(d.completed).tasks.filter(t=>!d.recent.slice(-3).includes(t));
  let preferred=pool.filter(t=>combatTasks.includes(t)!==combatTasks.includes(d.recent.at(-1)));
  let choices=preferred.length?preferred:pool;
  type=choices[Math.floor(rand(0,choices.length))]
 }
 d.issued++;d.recent.push(type);if(d.recent.length>8)d.recent.shift();
 return type
}
// Choose a lightly visited sector and a safe location inside it. Sector
// centers cover the full arena, including the outer edges and corners.
function fieldSite(from=player,used=[]){
 let d=endlessDirector,best=null,bestScore=-Infinity;
 for(let cell=0;cell<16;cell++){
  let cx=cell%4,cz=Math.floor(cell/4);
  for(let n=0;n<3;n++){
   let x=-limit+5+cx*(2*limit-10)/3+rand(-5,5);
   let z=-limit+5+cz*(2*limit-10)/3+rand(-5,5);
   let p=safePoint(x,z);
   let separation=used.length?Math.min(...used.map(v=>dist(v,p))):dist(from,p);
   let value=Math.min(45,dist(from,p))*.65+Math.min(45,separation)*.8-d.visits[cell]*8+rand(0,7);
   if(value>bestScore){bestScore=value;best={...p,cell}}
  }
 }
 d.visits[best.cell]++;d.serial++;
 return {x:best.x,z:best.z}
}
function nextEndlessObjective(forcedType=null,forcedDifficulty=null,forcedCampaignWithin=null){
 let type=forcedType||nextTaskType(),o=newObjective(type),d=endlessDirector;
 let diff=forcedDifficulty??endlessDifficulty(d.completed);
 let a=rand(0,Math.PI*2);
 function nearby(angle,r,used=[]){
  for(let i=0;i<36;i++){
   let t=angle+i*.7,p=safePoint(player.x+Math.cos(t)*r,player.z+Math.sin(t)*r);
   if(dist(player,p)>=4&&used.every(v=>dist(v,p)>4))return p
  }
  return safePoint(player.x+6,player.z)
 }
 let campaignSites=forcedCampaignWithin!=null;
 o.p=campaignSites?fieldSite(player):nearby(a,8+Math.min(5,diff));
 o.q=campaignSites?fieldSite(o.p,[player,o.p]):nearby(a+2,10,[o.p]);
 o.r=campaignSites?fieldSite(o.q,[player,o.p,o.q]):nearby(a+4,10,[o.p,o.q]);
 o.difficulty=diff;o.campaignWithin=forcedCampaignWithin;o.taskId=++d.serial;o.kinds=[];o.spawnCD=0;o.modifier="standard";
 if(type==="eliminate"){o.goal=3+Math.floor(diff/2);o.started=true}
 if(type==="hunt")o.goal=1;
 if(type==="powerhunt"){o.goal=Math.min(4,3+Math.floor(diff/5));o.started=true}
 if(type==="streak"){o.goal=Math.min(6,3+Math.floor(diff/3));o.started=true}
 if(type==="ambush"){o.goal=Math.min(6,3+Math.floor(diff/3));o.started=false}
 if(type==="breach")createBreachWalls(o);
 if(type==="gates"){
  o.sites=[o.p,o.q,o.r];o.step=0;o.goal=3+Math.floor(diff/5);
  while(o.sites.length<o.goal)o.sites.push(campaignSites?fieldSite(o.sites[o.sites.length-1],[player,...o.sites]):nearby(a+o.sites.length*1.7,12,o.sites))
 }
 if(type==="hold"){o.goal=8+Math.floor(diff/2);o.started=false}
 if(type==="evade"){o.goal=2+Math.floor(diff/4);o.hazardT=.8}
 if(type==="echoLink"){
  o.goal=1;o.progress=0;o.step=0;
  if(runType==="endless")o.echoMissionLevel=1+Math.floor(Math.max(0,d.completed-2)/4);
  else{prepareEchoLink(o,diff,false);spawnEchoBaitTarget(o,false)}
 }
 if(["survey","patrol","supply"].includes(type)){
  let tier=forcedCampaignWithin==null?diff:forcedCampaignWithin;
  o.goal=Math.min(5,2+Math.floor(tier/3));
  o.sites=[{...o.p},{...o.q},{...o.r}];
  while(o.sites.length<o.goal)o.sites.push(campaignSites?fieldSite(o.sites[o.sites.length-1],[player,...o.sites]):nearby(a+o.sites.length*1.7,12,o.sites));
  o.step=0;o.progress=0;
  if(type==="survey"||type==="patrol"){
   o.hold=0;o.holdGoal=type==="survey"?2+Math.min(1.2,tier*.12):1.5+Math.min(.75,tier*.08)
  }
 }
 if(type==="intercept"){
  o.goal=1;o.progress=0;o.route=[{...o.q},{...o.r},{...o.p}];o.routeIndex=0;
  o.speed=1.2+Math.min(.9,diff*.07)
 }
 if(type==="branch"){o.goal=1;o.progress=0;o.sub=null}
 return o
}
function moveIntercept(o,dt){
 let dest=o.route[o.routeIndex],d=dist(o.p,dest);
 if(d<1){o.routeIndex=(o.routeIndex+1)%o.route.length;return}
 let a=Math.atan2(dest.z-o.p.z,dest.x-o.p.x),step=Math.min(d,o.speed*dt);
 for(let off of [0,.5,-.5,1,-1,1.6,-1.6,2.4,-2.4]){
  let x=o.p.x+Math.cos(a+off)*step,z=o.p.z+Math.sin(a+off)*step;
  if(!blocked(x,z,.55)){o.p.x=x;o.p.z=z;break}
 }
}
function taskContested(o){
 if(combatTasks.includes(o.type))return false;
 if(o.modifier!=="contested")return false;
 let p=taskPoint(o);return enemies.some(e=>!e.dead&&dist(e,p)<4)
}
function taskDirectorTick(o,dt){
 if(!o.difficulty)return;
 if(combatTasks.includes(o.type)){tickCombatTask(o,dt);return}
 if(o.type==="echoLink"&&o.rewindMission?.active)return;
 if(o.timeLimit){
  o.timeLeft-=dt;
  if(o.timeLeft<=0){
   o.step=0;o.progress=0;o.hold=0;o.started=false;o.timeLeft=o.timeLimit;
   banner("TIME EXPIRED · RESTART THIS ROUTE")
  }
 }
 // Older checkpoints may not include this field, so initialize it lazily too.
 // Without it, approaching a level 5+ objective throws inside the frame loop.
 o.visitedSites ||= {};
 let p=isFieldTask(o)?taskPoint(o):o.p,key=String(o.step||0);
 if(p&&o.difficulty>=3&&dist(player,p)<9&&runType!=="staged"&&!o.visitedSites[key]){
  o.visitedSites[key]=true;
  let count=Math.min(3,Math.floor(o.difficulty/3));
  for(let i=0;i<count&&enemies.length<24;i++)addEnemy(enemies.length);
  if(o.difficulty>=5)spawnHazard()
 }
}
function tickMultiTask(o,dt){
 if(o.type==="survey"||o.type==="patrol"){
  let p=taskPoint(o),inside=dist(player,p)<2.8;
  if(o.type==="survey")inside=inside&&travel<.8&&jumpT<=0;
  if(o.type==="patrol")inside=inside&&!enemies.some(e=>!e.dead&&dist(e,p)<4);
  if(taskContested(o))inside=false;
  o.hold=clamp(o.hold+(inside?dt:-dt*.5),0,o.holdGoal);
  if(o.hold>=o.holdGoal){o.step++;o.progress=o.step;o.hold=0;banner("SECTOR SECURED · "+o.step+"/"+o.goal);sfx("stage")}
 }else if(o.type==="intercept")moveIntercept(o,dt)
}

function newObjective(type,optional=false){
 let a=rand(0,Math.PI*2),p=safePoint(player.x+Math.cos(a)*9,player.z+Math.sin(a)*9);
 let q=safePoint(p.x+Math.cos(a+1)*7,p.z+Math.sin(a+1)*7);
 let r=safePoint(q.x+Math.cos(a-1.4)*7,q.z+Math.sin(a-1.4)*7);
 return {type,optional,p,q,r,step:0,started:false,deadline:0,target:null,progress:0,goal:taskGoals[type]??({capture:8,escort:7,defense:12,escape:1,survive:30,challenge:4})[type],
  time:0,kills:defeated,startingHp:hp,startingCollected:collected,integrity:100,done:false,visitedSites:{}}
}
// Arena waves use combat itself as the objective. No navigation tokens are required.
function expStartStage(){
 phaseT=0;cloneT=0;evolution=false;expCooldowns=Array(8).fill(0);
 expState={main:{type:"reality",goal:1,progress:0,p:null,time:0},
  risk:null,rest:0,secretFound:true,hurt:false,completed:false,
  secretRoom:false,arena:{spawned:false,walls:[]}};
 stageTime=Infinity;realityStart();
}
function realitySpawnBoss(){
 addEnemy(enemies.length);
 let b=enemies[enemies.length-1];b.boss=true;b.kind="hunter";b.shield="arc";
 b.maxHp=200+stage*8;b.hp=b.maxHp;b.specialCD=5;
 b.bossName=reality.boss;
}
function arenaTick(dt){
 let e=expState,a=e.arena;
 if(!a.spawned){
  a.spawned=true;enemies=[];hazards=[];
  let turn=(stage-1+({safe:0,power:1,chaos:2}[reality.route]||0))%4;
  blocks.splice(0,blocks.length,...initialBlocks.map(([x,z,w,h,d])=>{
   for(let j=0;j<turn;j++){let t=x;x=-z;z=t;let v=w;w=d;d=v}
   return [x,z,w,h,d]
  }).filter(([x,z,w,h,d])=>Math.abs(x-player.x)>w/2+1.5||Math.abs(z-player.z)>d/2+1.5));
  navDirty=true;relocations=[];shiftPlanned=false;
  for(let i=0;i<Math.min(8,1+Math.floor(stage/3)+(reality.route==="chaos"?2:0));i++)addEnemy(i);
  if(runType==="staged"&&stage%4===2&&enemies.length){enemies[0].pursuer=true;enemies[0].role=2}
  if(reality.boss)realitySpawnBoss();
  let cover={p:fieldSite(player),q:fieldSite(player),r:fieldSite(player),difficulty:Math.min(8,stage)};
  createBreachWalls(cover);a.walls=cover.walls;
  spawnT=Infinity;reinforceT=Infinity;cycleT=Infinity;
  banner(reality.boss?"RIFT BOSS · "+reality.boss.toUpperCase():"RIFT OPENING · SURVIVE");
  sfx("stage");return
 }
 e.main.time+=dt;if(!demoTraining())realityTick(dt);mirrorTick(dt);
}
function objectiveText(o){
 if(o.cloneLesson)return "Distract the Hunter, then strike";
 if(o.type==="echoLink"&&o.rewindMission){let names={route:"Copy the route with your Echo",strike:"Distract the Hunter, then strike",echoStrike:"Defeat a Hunter with your Echo",echoBreak:"Break the barrier with your Echo",echoHold:"Hold a switch with your Echo",echoVolley:"Defeat the Hunter group with your Echo"};return names[o.rewindMission.type]||"Rewind to send your Echo"}
 let title=o.type==="ambush"&&o.requiredTaskPower==="gravity"?"Pull and strike the marked enemies":({capture:"Fill the relay ring",escort:"Guide the core to the marker",defense:"Protect the relay",escape:"Reach the exit",survive:"Dodge until time runs out",challenge:"Defeat Hunters, then reach the exit",sequence:"Activate switches in order",salvage:"Carry the core to the marker",scan:"Scan the marked ring",hunt:"Defeat the marked Hunter",sync:"Activate both switches",surge:"Fill the relay ring",eliminate:"Defeat the marked Hunters",powerhunt:"Defeat Hunters with different attacks",streak:"Defeat each Hunter before time runs out",ambush:"Defeat the Hunter group",breach:"Break the marked barriers",survey:"Scan each marked ring",supply:"Collect the supplies",patrol:"Visit each relay",intercept:"Catch the moving beacon",branch:"Choose a route",gates:"Run through each marker",evade:"Dodge the warning blasts",hold:"Stay inside the marked ring",counterhunt:"Match the Hunter symbol, then strike",echoLink:"Distract a Hunter with your Echo"})[o.type]||"Complete the marked task";
 if(runType==="staged"&&o.rewindMission?.active&&!o.rewindMission.done)return title+" · Echo mission";
 if(runType==="staged"&&o.progress>=o.goal){let id=o.lessonTrial?.power||(o.powerLessons||[]).find(v=>v!=="rewind"&&!o.powerLessonUsed?.[v]);if(id){let names={arc:"Arc Strike",dash:"Dash",jump:"Jump",slide:"Slide",pulse:"Stun Pulse",slow:"Time Field",nova:"Nova Burst",gravity:"Gravity Pull",ultimateSkill:"Timeline Break"};return "Power lesson · "+(names[id]||id)}}
 return title
}
function expInteract(){
 if(mode!=="playing")return;
 if(practiceActive){
  if(dist(player,practiceBeacon)>2.5){setCue("Follow the marker");return}
  practiceMark("interact");
  let fx=Math.cos(playerFace),fz=Math.sin(playerFace),rx=-fz,rz=fx;
  practiceBeacon=safePoint(player.x+fx*11+rx*rand(-4,4),player.z+fz*11+rz*rand(-4,4));
  $("practiceInteract").hidden=true;banner("BEACON REACHED · NEXT PRACTICE TASK");return
 }
 if(!expState)return;
 let e=expState;
 if(mirrorRun&&mirrorInteract())return;
 if(mirrorRun)return;
 if(e.arena&&realityInteract())return;
 if(e.arena)return;
 if(e.secretRoom){
  player.x=e.returnPos.x;player.z=e.returnPos.z;e.returnPos=null;e.secretRoom=false;moveVelocity={x:0,z:0};inv=1;banner("RETURNED FROM SECRET ROOM");return
 }
 if(e.arena){
  if(!e.secretFound&&e.secret&&dist(player,e.secret)<2.2){
   e.secretFound=true;e.returnPos={x:player.x,z:player.z};e.secretRoom=true;
   let room=safePoint(-37,25);e.room=room;player.x=room.x;player.z=room.z;
   moveVelocity={x:0,z:0};charge=Math.min(100,charge+35);
   adv.drops.push({x:player.x,z:player.z,type:"fury",life:35});
   banner("SECRET ROOM - G TO RETURN")
  }
  return
 }
 if(e.risk){finishRisk(false);return}
 if(taskInteract(e.main))return;
 if(!e.secretFound&&dist(player,e.secret)<2.2){
  e.secretFound=true;e.returnPos={x:player.x,z:player.z};e.secretRoom=true;
  let room=safePoint(-37,25);e.room=room;player.x=room.x;player.z=room.z;moveVelocity={x:0,z:0};
  meta.xp+=150;saveMeta();charge=Math.min(100,charge+35);
  adv.drops.push({x:player.x,z:player.z,type:"fury",life:35});banner("SECRET ROOM · +150 XP · G TO RETURN");return
 }
 let portal=riskPortal();
 if(runType==="endless"&&dist(player,portal)<2.2&&e.rest<=0){
  e.returnPos={x:player.x,z:player.z};e.risk=newObjective("challenge",true);e.risk.time=0;
  let dest=safePoint(-36,0);player.x=dest.x;player.z=dest.z;moveVelocity={x:0,z:0};
  e.risk.kills=defeated;e.risk.p={x:player.x,z:player.z};
  for(let i=0;i<4;i++)addEnemy(enemies.length);
  banner("RISK TRIAL · DEFEAT 4 HUNTERS OR G TO RETURN")
 }
}
function riskPortal(){return runType==="endless"&&expState?.portal?expState.portal:safePoint(10,8)}
function finishRisk(success){
 let e=expState;if(!e?.risk)return;
 if(success){charge=100;adv.over=12;meta.xp+=250;saveMeta();banner("RISK TRIAL COMPLETE · OVERDRIVE")}
 else banner("RISK TRIAL EXITED");
 player.x=e.returnPos.x;player.z=e.returnPos.z;moveVelocity={x:0,z:0};inv=1.5;e.risk=null;e.rest=45;e.returnPos=null
}
function expTick(dt){
 if(!expState||practiceActive)return;
 phaseT=Math.max(0,phaseT-dt);cloneT=Math.max(0,cloneT-dt);
 expCooldowns=expCooldowns.map(v=>Math.max(0,v-dt));
 let e=expState;
 if(["staged","endless"].includes(runType))realityTick(dt);
 if(isEndlessRun()&&endlessBreakUntil>Date.now())return;
 if(e.arena){arenaTick(dt);return}
 if(runType==="endless")e.openingT=Math.max(0,(e.openingT||0)-dt);
 let target=total<30?1:hp<35?.82:combo>=4?1.12:1;
 e.adapt=(e.adapt||1)+(target-(e.adapt||1))*(1-Math.exp(-dt*.2));
 e.rest=Math.max(0,e.rest-dt);
 if(e.clone&&cloneT>0){
  e.clone.t-=dt;
  if(e.clone.t<=0){
   e.clone.t=.8;let target=enemies.filter(v=>!v.dead&&dist(v,e.clone)<5&&!coverBetween(e.clone,v)).sort((a,b)=>dist(a,e.clone)-dist(b,e.clone))[0];
   if(target)damageEcho(target,22,"pulse")
  }
 }
 if(e.secretRoom){if(runType==="staged")stageTime+=dt;return}
 if(e.risk){
  if(runType==="staged")stageTime+=dt;
  e.risk.time+=dt;
  if(defeated-e.risk.kills>=e.risk.goal)finishRisk(true);
  else if(e.risk.time>35)finishRisk(false);
  return
 }
 let o=e.main;o.time+=dt;
 if(!practiceActive&&checkpointMark===0&&o.goal>1&&o.progress>=o.goal*.5){
  checkpointMark=1;captureCheckpoint();campaignSaveCheckpoint(runCheckpoint)
 }if(runType==="endless"||runType==="staged")taskDirectorTick(o,dt);
 if(isFieldTask(o)){tickFieldTask(o,dt)}else if(o.type==="capture"||o.type==="defense"){
  let inside=dist(player,o.p)<2.7,hostile=enemies.filter(v=>!v.dead&&dist(v,o.p)<3.5).length;
  if(o.type==="capture")o.progress=clamp(o.progress+(inside&&!hostile&&!taskContested(o)?dt:-dt*.25),0,o.goal);
  else{
   if(hostile)o.integrity-=dt*hostile*3;
   if(inside&&o.integrity>0&&!taskContested(o))o.progress+=dt;
   if(o.integrity<=0){o.integrity=100;o.progress=0;banner("RELAY RESTORED · TRY AGAIN")}
  }
 }else if(o.type==="escort"){
  if(dist(player,o.p)<4&&!taskContested(o)){
   if(o.difficulty){
    o.navT=(o.navT||0)-dt;
    if(!o.navField||o.navT<=0||navDirty){o.navField=makeFlow(o.q.x,o.q.z);o.navT=1.5}
   }
   let d=dist(o.p,o.q)||1,step=Math.min(2.2*dt,d),a=Math.atan2(o.q.z-o.p.z,o.q.x-o.p.x);
   if(o.navField){
    let [gx,gz]=gridPos(o.p.x,o.p.z),best=o.navField[gz*N+gx];
    for(let [dx,dz] of neighbors){
     let x=gx+dx,z=gz+dz;if(x<0||z<0||x>=N||z>=N)continue;
     if(o.navField[z*N+x]<best){best=o.navField[z*N+x];a=Math.atan2(z*cell-limit-o.p.z,x*cell-limit-o.p.x)}
    }
   }
   for(let off of [0,.65,-.65,1.3,-1.3,2,-2]){
    let nx=o.p.x+Math.cos(a+off)*step,nz=o.p.z+Math.sin(a+off)*step;
    if(!blocked(nx,nz,.6)){o.p.x=nx;o.p.z=nz;if(!o.difficulty)o.progress+=step;break}
   }
   if(o.difficulty)o.progress=100*clamp(1-dist(o.p,o.q)/o.routeDistance,0,.999);
   if(dist(o.p,o.q)<.7)o.progress=o.goal
  }
 }else if(o.type==="escape")o.progress=dist(player,o.p)<2&&!taskContested(o)?1:0;
 else if(o.type==="survive")o.progress=o.time;
 if(o.type==="escort"&&!o.difficulty)o.goal=7;
 let bossStillAlive=!!o.bossGate&&enemies.some(v=>v.boss&&!v.dead);
 let objectiveComplete=runType==="staged"?campaignObjectiveReady(o):o.type==="echoLink"?campaignObjectiveReady(o):o.progress>=o.goal;
 if(objectiveComplete&&!o.done&&!bossStillAlive){
  o.done=true;e.completed=true;e.stars=1+(!e.hurt?1:0)+(collected>o.startingCollected?1:0);
  let reward=100+e.stars*35;meta.xp+=reward;
  if(runType==="staged"){
   campaignOnComplete(stage,e.stars);
   stageTime=0
  }else{
   score+=500+(o.difficulty||1)*100;charge=isEndlessRun()?100:Math.min(100,charge+30);
   endlessDirector.completed++;advanceEndlessTask();let taskHeal=isEndlessRun()?Math.min(Math.max(0,maxHealth()-hp),Math.ceil(maxHealth()*.18)):0;hp+=taskHeal;
    e.main=nextEndlessObjective();if(runType==="endless"&&e.main.type==="echoLink")campaignStartRewindMission(e.main,e.main.echoMissionLevel||1);setTaskSupportPowers(e.main,stage);
   e.portal=fieldSite(player,[e.main.p]);
   
   e.hurt=false;e.completed=false;e.stars=0;
   checkpointMark=0;captureCheckpoint();if(isEndlessRun())saveEndlessCheckpoint(runCheckpoint);
   if(isEndlessRun())startEndlessTaskBreak(taskHeal)
  }
  saveMeta();if(runType==="endless"){flowPlay.notice="";flowPlay.noticeT=0;lastFlowHudNotice=""}else banner("TASK COMPLETE · +"+reward+" XP");sfx("stage")
 }
}
function expStageTimeout(){
 if(runType!=="staged")return;
 failCampaignLevel("The level timer ran out.")
}
function failCampaignLevel(reason){
 showResultTransition("fail","LEVEL "+String(stage).padStart(2,"0")+" FAILED",reason,()=>showCampaignFailureOptions(reason))
}
function showCampaignFailureOptions(reason){
 document.body.classList.remove("campaignFailResult","campaignWinResult","runFailResult","runWinResult");
 releaseMouse();keys={};arcHeld=false;arcFiring=false;
 if(runType!=="staged"){mode="retry";panel("retry","RUN FAILED","Your run stopped. Retry the checkpoint or return to the menu.","Retry checkpoint →");campaignStart=stage;$("primary").onclick=()=>restoreCheckpoint(true);let home=document.createElement("button");home.className="choice";home.textContent="Main menu";home.onclick=returnToMenu;$("upgrade").hidden=false;$("upgrade").append(home);return}
 mode="checkpoint";panel("checkpoint","LEVEL "+String(stage).padStart(2,"0")+" FAILED",reason+" Retry from your checkpoint or choose another level.","Retry checkpoint →");
 $("primary").onclick=()=>restoreCheckpoint(true);
 let restart=document.createElement("button");restart.className="choice";restart.type="button";restart.textContent="Restart level";restart.onclick=()=>campaignLaunchLevel(stage);
 let choose=document.createElement("button");choose.className="choice";choose.textContent="Choose level";choose.onclick=endCampaignToChooser;
 let home=document.createElement("button");home.className="choice";home.textContent="Main menu";home.onclick=returnToMenu;
 $("upgrade").hidden=false;$("upgrade").append(restart,choose,home)
}
function saveRun(){
 if(expRunSaved||practiceActive)return;
 expRunSaved=true;meta.runs++;meta.kills+=defeated;meta.longest=Math.max(meta.longest,Math.floor(total));meta.bestCombo=Math.max(meta.bestCombo,peakCombo);
 meta.xp+=Math.floor(defeated*8+total/3);
 if(!meta.bestBuild||score>meta.bestBuild.score){
  meta.bestBuild={score:Math.floor(score),classId:meta.playerClass,powers:meta.equipped.slice(),upgrades:{...mods},mode:runType}
 }
 let keys=periodKeys();
 for(let key of keys){
  let entry=meta.missions[key]||{progress:0,claimed:false};
  entry.progress+=key.startsWith("daily")?defeated:Math.floor(total);
  if(entry.progress>=(key.startsWith("daily")?12:300)&&!entry.claimed){entry.claimed=true;meta.xp+=key.startsWith("daily")?250:600}
  meta.missions[key]=entry
 }
 saveMeta()
}
function periodKeys(){
 let day=Math.floor(Date.now()/86400000),week=Math.floor((day+3)/7);
 return ["daily-"+day,"weekly-"+week]
}
function usePower(slot){
 if(mode!=="playing"||practiceActive||!expState)return;
 let id=meta.equipped[slot];if(id!==undefined&&meta.xp<powerXP[id]){setCue("Power unlocks at "+powerXP[id]+" XP");return}
 if(id===undefined||(!isEndlessRun()&&expCooldowns[id]>0)){setCue("Power recharging · "+Math.ceil(expCooldowns[id]||0)+"s");return}
 let near=enemies.filter(e=>!e.dead&&dist(e,player)<12&&!coverBetween(player,e)).sort((a,b)=>dist(a,player)-dist(b,player));
 if([0,3,5].includes(id)&&!near.length){setCue("No Hunter in range · power not spent");return}
 expCooldowns[id]=isEndlessRun()?0:1;
 if(id===0){for(let e of near){let d=dist(e,player)||1;move(e,(player.x-e.x)/d*2,(player.z-e.z)/d*2,.42);e.stun=1.5}}
 if(id===1)phaseT=2.5;
 if(id===2){cloneT=8;expState.clone={x:player.x,z:player.z,t:0}}
 if(id===3){
  for(let e of near.slice(0,3)){let p=safePoint(e.x+1.3,e.z);player.x=p.x;player.z=p.z;damageEcho(e,55,"dash")}
  moveVelocity={x:0,z:0};inv=1
 }
 if(id===4)adv.shieldT=8;
 if(id===5&&near.length){let p=safePoint(near[0].x+2,near[0].z);player.x=p.x;player.z=p.z;moveVelocity={x:0,z:0};inv=.8;damageEcho(near[0],45,"arc")}
 if(id===6){for(let e of near){damageEcho(e,55,"arc");damageEcho(e,45,"pulse")}charge=Math.min(100,charge+15)}
 if(id===7){evolution=true;charge=100}
 clearDefeated();burst(player.x,player.z,violet,16);setCue(powerList[id][0]);
 let powerSound=["pulse","slow","clone","dash","shield","blink","burst","nova"][id];sfx(powerSound)
}
const markerColors=[
 [.15,.85,1],[1,.65,.16],[.65,.4,1],[.3,1,.55],[1,.3,.45],[.2,.85,.7],
 [.45,.68,1],[1,.48,.2],[.85,.48,1],[.65,1,.25],[1,.78,.3],[.2,.9,1],
 [.45,.5,1],[1,.35,.7],[.2,1,.75],[1,.5,.2],[.9,.85,.3],[.7,.4,1],[1,.25,.35],[.4,.95,.5]
];
function markerStyle(o){
 let i=endlessTypes.indexOf(o?.type);if(i<0)i=Math.max(0,taskTypes.indexOf(o?.type))+endlessTypes.length;
 return {color:markerColors[i%markerColors.length],shape:i%6}
}
function drawTaskToken(p,o){
 let {color:c,shape}=markerStyle(o),y=terrainY(p.x,p.z),t=visualT;
 circle(p.x,p.z,2.3,c,y+.1,32);
 let h=y+1.05+Math.sin(t*2+p.x)*.12;
 if(shape===0){
  box(p.x,h,p.z,.55,.9,.55,c,.9,0,t*.6);
  for(let j=0;j<3;j++){let a=j*Math.PI*2/3;box(p.x+Math.cos(a)*.85,y+.4,p.z+Math.sin(a)*.85,.15,.7,.15,c,.7)}
 }else if(shape===1){
  box(p.x,h,p.z,.7,.65,.7,c,.8,0,Math.PI/4);
  box(p.x,h+.48,p.z,.35,.15,.35,c,1)
 }else if(shape===2){
  for(let side of [-1,1])box(p.x+side*.75,y+.9,p.z,.16,1.8,.22,c,.8);
  box(p.x,y+1.8,p.z,1.65,.18,.22,c,1)
 }else if(shape===3){
  box(p.x,h,p.z,.24,1.5,.24,c,1);box(p.x,h,p.z,1.1,.25,.25,c,.8);box(p.x,h,p.z,.25,.25,1.1,c,.8)
 }else if(shape===4){
  for(let j=0;j<3;j++)box(p.x,y+.35+j*.5,p.z,.85-j*.19,.18,.85-j*.19,c,.8,0,t*.4)
 }else{
  box(p.x,h,p.z,.24,1.5,.24,c,1);
  for(let j=0;j<4;j++){let a=j*Math.PI/2;box(p.x+Math.cos(a)*.7,h,p.z+Math.sin(a)*.7,.24,.45,.24,c,.8)}
 }
 // A small varying number of ground pips distinguishes related markers.
 for(let j=0;j<1+endlessTypes.indexOf(o.type)%3;j++){
  let a=j*Math.PI*2/3;box(p.x+Math.cos(a)*2.55,y+.07,p.z+Math.sin(a)*2.55,.22,.1,.22,c,.8)
 }
}
// Find an any-angle route through the walkable space around obstacles.
function guideSegmentClear(a,b){
 let steps=Math.max(1,Math.ceil(dist(a,b)/.35));
 for(let i=0;i<=steps;i++){
  let t=i/steps;
  if(blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,.46))return false
 }
 return true
}
function guideHazardGapAt(h,p,eta=0){
 let t=Math.max(0,(h.age||0)+eta-(h.warn||0));
 if(h.type==="burst")return dist(h,p)-(h.r||0);
 if(h.type==="ring")return Math.abs(dist(h,p)-t*(h.speed||0))-.45;
 let line=h.dir===1?-limit-1+t*(h.speed||0):limit+1-t*(h.speed||0);
 return Math.abs(p[h.axis||"x"]-line)-.5
}
function guidePointRisk(p){
 let eta=dist(player,p)/5,risk=0;
 for(let h of hazards){
  if(!h||h.age>=h.life)continue;
  let gap=guideHazardGapAt(h,p,eta),margin=h.type==="burst"?2.5:1.8;
  if(gap>=margin)continue;
  let depth=clamp((margin-gap)/margin,0,1.6),weight=h.type==="burst"?12:7;
  if((h.age||0)+eta<(h.warn||0))weight*=.55;
  risk+=weight*depth*depth
 }
 return Math.min(28,risk)
}
function guideSegmentCost(a,b){
 let length=dist(a,b),steps=Math.max(1,Math.ceil(length/.75)),risk=0;
 for(let i=0;i<=steps;i++){
  let t=i/steps,p={x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t};
  risk+=guidePointRisk(p)
 }
 return length+risk/ (steps+1)*length
}
function guideSegmentLowRisk(a,b){return guideSegmentClear(a,b)&&guideSegmentCost(a,b)<=dist(a,b)+.25}
function walkableGuideGoal(goal){
 if(!blocked(goal.x,goal.z,1.1))return goal;
 let best=null,score=Infinity;
 for(let r=2;r<=5;r+=.5)for(let j=0;j<16;j++){
  let a=j*Math.PI/8,p={x:goal.x+Math.cos(a)*r,z:goal.z+Math.sin(a)*r};
  if(blocked(p.x,p.z,1.1))continue;
  let d=dist(player,p);if(d<score){score=d;best=p}
 }
 return best
}
function smoothGuideCorners(points){
 if(points.length<3)return points;
 let out=[points[0]];
 for(let i=1;i<points.length-1;i++){
  let a=points[i-1],b=points[i],c=points[i+1],ab=dist(a,b),bc=dist(b,c);
  if(ab<.1||bc<.1){out.push(b);continue}
  let r=Math.min(1.1,ab*.25,bc*.25);
  let u={x:b.x+(a.x-b.x)*r/ab,z:b.z+(a.z-b.z)*r/ab};
  let v={x:b.x+(c.x-b.x)*r/bc,z:b.z+(c.z-b.z)*r/bc},curve=[u];
  for(let k=1;k<=4;k++){
   let t=k/4,h=1-t;
   curve.push({x:h*h*u.x+2*h*t*b.x+t*t*v.x,z:h*h*u.z+2*h*t*b.z+t*t*v.z})
  }
  let trial=[out[out.length-1],...curve];
  if(trial.slice(1).every((p,k)=>guideSegmentLowRisk(trial[k],p))&&guideSegmentLowRisk(v,c))out.push(...curve);
  else out.push(b)
 }
 out.push(points[points.length-1]);return out
}
function findGuidePath(start,goal){
 if(guideSegmentLowRisk(start,goal))return [start,goal];
 rebuildNav();
 const point=i=>({x:(i%N)*cell-limit,z:Math.floor(i/N)*cell-limit});
 let [sx,sz]=gridPos(start.x,start.z),first=sz*N+sx;
 // The closest cell can be across a corner from the player.
 if(navMask[first]||!guideSegmentClear(start,point(first))){
  let best=-1,bd=Infinity;
  for(let z=Math.max(0,sz-2);z<=Math.min(N-1,sz+2);z++)
   for(let x=Math.max(0,sx-2);x<=Math.min(N-1,sx+2);x++){
    let i=z*N+x,p=point(i),d=dist(start,p);
    if(!navMask[i]&&d<bd&&guideSegmentClear(start,p)){best=i;bd=d}
   }
  if(best<0)return [];
  first=best
 }
  let count=N*N,g=new Float64Array(count),parent=new Int32Array(count),closed=new Uint8Array(count);
   let risk=new Float32Array(count);
  for(let i=0;i<count;i++)if(!navMask[i])risk[i]=guidePointRisk(point(i));
  let firstPoint=point(first);
  g.fill(Infinity);parent.fill(-1);g[first]=dist(start,firstPoint)*(1+(guidePointRisk(start)+risk[first])*.5);
 let heap=[];
 function push(id,f){
  let item={id,f},i=heap.length;heap.push(item);
  while(i){let p=(i-1)>>1;if(heap[p].f<=f)break;heap[i]=heap[p];i=p}heap[i]=item
 }
 function pop(){
  let root=heap[0],last=heap.pop();
  if(heap.length){
   let i=0;
   while(i*2+1<heap.length){
    let j=i*2+1;if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;
    if(heap[j].f>=last.f)break;heap[i]=heap[j];i=j
   }heap[i]=last
  }
  return root.id
 }
  push(first,g[first]+dist(point(first),goal));
  let bestEnd=Infinity,bestIndex=-1;
 while(heap.length){
   if(bestIndex>=0&&heap[0].f>=bestEnd)break;
  let i=pop();if(closed[i])continue;closed[i]=1;
  let p=point(i);
  if(dist(p,goal)<cell*2.5&&guideSegmentClear(p,goal)){
    let total=g[i]+guideSegmentCost(p,goal);
    if(total<bestEnd){bestEnd=total;bestIndex=i}
  }
  let x=i%N,z=Math.floor(i/N);
  // Cardinal grid steps keep the route on validated cells and avoid dozens
  // of expensive hazard/segment probes for each expanded A* node.
  for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   let nx=x+dx,nz=z+dz;if(nx<0||nz<0||nx>=N||nz>=N)continue;
   let n=nz*N+nx;if(closed[n]||navMask[n])continue;
   let q=point(n),prev=i,cost=g[i]+cell*(1+(risk[i]+risk[n])*.5);
   if(cost<g[n]){g[n]=cost;parent[n]=prev;push(n,cost+dist(q,goal))}
  }
 }
  if(bestIndex<0)return [];
  let path=[goal],j=bestIndex;while(j!==-1){path.push(point(j));j=parent[j]}
  path.push(start);path.reverse();let compact=[path[0]];
  for(let p of path.slice(1))if(dist(compact[compact.length-1],p)>.1)compact.push(p);
  return smoothGuideCorners(compact)
}
let guideGeometryCache={};
function guideHazardSignature(){
 return hazards.filter(h=>h&&h.age<h.life).map(h=>{
  let phase=h.age<h.warn?"warn":"live",position="";
  if(h.type==="ring")position=Math.floor(Math.max(0,h.age-h.warn)*(h.speed||0)/3);
  else if(h.type==="sweep"){
   let line=h.dir===1?-limit-1+Math.max(0,h.age-h.warn)*(h.speed||0):limit+1-Math.max(0,h.age-h.warn)*(h.speed||0);
   position=Math.round(line/4)
  }
  return [h.type,phase,position,Math.round((h.x||0)/2),Math.round((h.z||0)/2),Math.ceil((h.r||0)/1.5),h.axis||"",h.dir||0].join(":")
 }).join("|")
}
function drawRoute(key,goal,c){
 let hazardKey=guideHazardSignature(),cached=guideGeometryCache[key],path,approach;
 if(cached&&cached.hazards===hazardKey&&dist(cached.player,player)<1.8&&dist(cached.goal,goal)<1.5&&visualT-cached.time<1.1&&!navDirty){
  path=cached.path;approach=cached.approach
 }else{
  approach=walkableGuideGoal(goal);if(!approach)return;
  path=findGuidePath({x:player.x,z:player.z},{x:approach.x,z:approach.z});
  // A marker may sit against cover on an isolated edge. Try another
  // nearby walkable approach before giving up on the route.
  if(!path.length){
   for(let i=0;i<12&&!path.length;i++){
    let a=i*Math.PI/6,q={x:goal.x+Math.cos(a)*2.2,z:goal.z+Math.sin(a)*2.2};
    if(blocked(q.x,q.z,.65))continue;
    let trial=findGuidePath({x:player.x,z:player.z},q);
    if(trial.length){path=trial;approach=q}
   }
  }
   guideGeometryCache[key]={player:{...player},goal:{x:goal.x,z:goal.z},approach:{...approach},hazards:hazardKey,time:visualT,path}
 }
 if(!approach||!path?.length)return;
 // Moving dashes follow the same obstacle-aware route as the task marker.
 let spacing=1.35,maxVisiblePath=135,offset=(visualT*.8)%spacing,travelled=0,next=offset;
 for(let i=1;i<path.length&&travelled<maxVisiblePath;i++){
  let a=path[i-1],b=path[i],d=dist(a,b);if(d<.001)continue;
  let span=Math.min(d,maxVisiblePath-travelled),angle=-Math.atan2(b.z-a.z,b.x-a.x);
  while(next<travelled+span){
   let t=(next-travelled)/d,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
   box(x,terrainY(x,z)+.19,z,.54,.07,.23,c,1.5,0,angle);
   next+=spacing
  }
  travelled+=span
 }
 if(path.length&&dist(player,approach)>2.5){
  let last=path[path.length-1];
  circle(last.x,last.z,.72,c,terrainY(last.x,last.z)+.17,12)
 }
}
// Shared by the HUD and the world route so both always point to the same target.
function taskNavigationTarget(o){
 if(!o)return null;
 if(expState?.arena&&reality?.open)return reality.portals.slice().sort((a,b)=>dist(a,player)-dist(b,player))[0]||null;
 if(o.rewindMission?.active&&!o.rewindMission.done){let m=o.rewindMission;if(m.type==="echoHold")return m.echoPlateHeld&&m.echoPlateUntil>total?m.playerPlate:m.playerProgress<m.gates.length?m.gates[m.playerProgress]:null;if(m.type==="echoVolley")return m.playerProgress<m.gates.length?m.gates[m.playerProgress]:m.targets?.find(e=>!e.dead)||m.target;if(["echoStrike","echoBreak"].includes(m.type))return m.playerProgress<m.gates.length?m.gates[m.playerProgress]:(m.target||m.wall);if(m.type==="strike")return m.echoHit&&!m.targetDefeated?m.target:m.playerProgress<m.gates.length?m.gates[m.playerProgress]:null;return m.playerProgress<m.gates.length?m.gates[m.playerProgress]:m.type==="route"?m.home:null}
 if(o.type==="ambush"){
  if(!o.started)return o.p;
  let target=enemies.filter(e=>e.taskGroup===o.taskId&&!e.dead).sort((a,b)=>dist(a,player)-dist(b,player))[0];
  return target||o.p||null
 }
 if(["eliminate","powerhunt","streak","counterhunt"].includes(o.type)){
  let target=enemies.filter(e=>!e.dead&&!e.echoWaiting&&(o.type!=="counterhunt"||e.taskExpectedPower)).sort((a,b)=>dist(a,player)-dist(b,player))[0];
  return target||null
 }
 if(o.type==="hunt"&&o.target&&!o.target.dead)return o.target;
 let p=isFieldTask(o)?taskPoint(o):o.p;
 if(p&&Number.isFinite(p.x)&&Number.isFinite(p.z))return p;
  // Only timed survival and dodge tasks need a generated safe destination.
  // Combat tasks without a live target and other unfinished objectives without
  // a destination should hide navigation instead of inventing a waypoint.
  if(!["survive","evade"].includes(o.type))return null;
 let h=o.type==="evade"?hazards.find(v=>v.taskEvade&&!v.hit):null;
  if(o.guideSpot&&o.guideHazard===h&&dist(player,o.guideSpot)>1.6&&
     !hazards.some(v=>hazardGap(v,o.guideSpot)<.8)&&guideSegmentCost(player,o.guideSpot)-dist(player,o.guideSpot)<1.5)return o.guideSpot;
 let best=null,bestScore=-Infinity;
 for(let i=0;i<24;i++){
  let a=i*Math.PI/12,q=safePoint(player.x+Math.cos(a)*5,player.z+Math.sin(a)*5);
  if(dist(q,player)<2||!guideSegmentClear(player,q))continue;
  let clearance=hazards.reduce((v,z)=>Math.min(v,hazardGap(z,q)),20);
   let routeRisk=guideSegmentCost(player,q)-dist(player,q);
   let merit=Math.min(clearance,5)-Math.abs(dist(q,player)-5)*.2-routeRisk;
  if(h&&o.type==="evade")merit-=Math.abs(dist(q,h)-(h.r+1.2))*.25;
  if(merit>bestScore){best=q;bestScore=merit}
 }
 o.guideHazard=h;o.guideSpot=best;return best
}
function syncTaskNavigation(){
 if(mode!=="playing"||practiceActive||!expState||mirrorRun||relayMode||demoRun)return;
 let o=expState.risk||expState.main,p=taskNavigationTarget(o),nav=$("expNav");
 nav.hidden=!p;
 if(p){
  let angle=Math.atan2(p.x-player.x,-(p.z-player.z))-camYaw;
  $("expNavArrow").style.transform="rotate("+angle+"rad)";
  let routeLabel="DESTINATION · ";
  $("expNavDist").textContent=(expState.arena&&reality?.open?p.name+" · ":routeLabel)+Math.round(dist(player,p))+"m";
 if(expState.arena&&reality?.open)$("expDetail").textContent=touchDevice?"At a glowing rift, choose a bonus: Recovery restores 20 health; Charge adds 45 and boosts damage; Risk Bonus fills charge and brings tougher Hunters. Tap a rift.":"At a glowing rift, choose a bonus: Recovery restores 20 health; Charge adds 45 and boosts damage; Risk Bonus fills charge and brings tougher Hunters. Press G at a rift."
 }
}
function renderGuidance(){
 if(meta.showNavigation===false||mode!=="playing")return;
 // During the four-second Endless handoff the arena remains live, but the
 // new route is deferred so A* cannot hitch the exact moment play resumes.
 if(isEndlessRun()&&endlessBreakUntil>Date.now())return;
 if(practiceActive){let target=practiceNavigationTarget();if(target)drawRoute("practice",target,cyan);return}
 if(!expState||expState.secretRoom||mirrorRun||relayMode||demoRun)return;
 let o=expState.risk||expState.main,p=taskNavigationTarget(o);
 if(p)drawRoute("task",p,expState.arena&&reality?.open&&p.color?p.color:markerStyle(o).color)
}
function practiceNavigationTarget(){
 if(practiceRewindMission?.active){
  let m=practiceRewindMission;
  if(m.type==="echoHold"&&m.echoPlateHeld&&m.echoPlateUntil>total)return m.playerPlate;
  if(m.awaitingEcho){if(m.wall&&!m.wall.broken)return m.wall;let target=(m.targets||[]).find(e=>!e.dead)||m.target;if(target&&!m.targetDefeated)return target;return m.gates[m.echoProgress]||m.home}
  if(m.playerProgress<m.gates.length)return m.gates[m.playerProgress];
  if(m.type==="route"&&dist(player,m.home)>2.6)return m.home;
  if(m.wall&&!m.wall.broken)return m.wall;
  if(m.targets?.some(e=>!e.dead))return m.targets.find(e=>!e.dead);
  if(m.target&&!m.targetDefeated)return m.target
 }
 if(!practiceGoals.has("gates")){let gate=practiceGates[practiceGateIndex];if(gate)return gate}
 if(!practiceGoals.has("platform")&&practicePlatform)return practicePlatform;
 if(!practiceGoals.has("breach")){let wall=practiceWalls.find(v=>!v.broken);if(wall)return wall}
 if(!practiceGoals.has("hit")){let target=enemies.filter(e=>e.practiceTarget&&!e.dead).sort((a,b)=>dist(a,player)-dist(b,player))[0];if(target)return target}
 if(!practiceGoals.has("dodge")){let h=hazards.filter(v=>v.practiceHazard&&!v.hit&&v.type==="burst").sort((a,b)=>dist(a,player)-dist(b,player))[0];if(h)return h}
 return practiceBeacon||null
}
function drawMilestoneToken(m,c){
 let y=terrainY(m.x,m.z),bob=Math.sin(visualT*3+m.x)*.1;
 circle(m.x,m.z,1,c,y+.08,20);
 if(m.type===3){
  for(let j=0;j<4;j++){let a=j*Math.PI/2;box(m.x+Math.cos(a)*.34,y+.95+bob,m.z+Math.sin(a)*.34,.24,.7,.24,cyan,1,0,a)}
  box(m.x,y+1.25+bob,m.z,.28,.85,.28,violet,1,0,Math.PI/4)
 }else if(m.type===1){
  box(m.x,y+1.05+bob,m.z,.25,1,.25,c,1);box(m.x,y+1.05+bob,m.z,.9,.25,.25,c,1);box(m.x,y+1.05+bob,m.z,.25,.25,.9,c,1)
 }else if(m.type===2){
  for(let j=0;j<3;j++)box(m.x,y+.45+j*.4+bob,m.z,.85-j*.18,.16,.85-j*.18,c,1,0,visualT)
 }else{
  box(m.x,y+.9+bob,m.z,.5,.8,.5,c,1,0,Math.PI/4);box(m.x,y+1.45+bob,m.z,.25,.2,.25,c,1)
 }
}

function renderExpedition(){
 if(practiceActive){
  let p=practiceBeacon;if(p){let y=terrainY(p.x,p.z),bob=Math.sin(visualT*3)*.12;circle(p.x,p.z,1.25,cyan,y+.12,28);box(p.x,y+1.05+bob,p.z,.42,1.3,.42,cyan,1);box(p.x,y+1.78+bob,p.z,.75,.12,.75,cyan,.9,0,visualT*.7);box(p.x,y+2.12+bob,p.z,.2,.3,.2,cyan,1)}
  for(let i=practiceGateIndex;i<practiceGates.length;i++){
   let gate=practiceGates[i],color=i===practiceGateIndex?cyan:violet,angle=Math.atan2(gate.z-player.z,gate.x-player.x),rx=-Math.sin(angle),rz=Math.cos(angle),y=terrainY(gate.x,gate.z);
   circle(gate.x,gate.z,1.5,color,y+.11,28);
   box(gate.x+rx*1.15,y+1,gate.z+rz*1.15,.18,2,.18,color,.85);
   box(gate.x-rx*1.15,y+1,gate.z-rz*1.15,.18,2,.18,color,.85);
   box(gate.x,y+2,gate.z,2.45,.18,.18,color,.85,0,angle+Math.PI/2)
  }
  let m=practiceRewindMission;
  if(m?.active){let hy=terrainY(m.home.x,m.home.z);circle(m.home.x,m.home.z,1.35,cyan,hy+.14,24);for(let i=0;i<m.gates.length;i++){let gate=m.gates[i],y=terrainY(gate.x,gate.z),color=m.type==="echoHold"?violet:i<m.echoProgress?violet:i<m.playerProgress?gold:cyan;circle(gate.x,gate.z,1.05,color,y+.14,20);box(gate.x,y+.8,gate.z,.2,1.25,.2,color,.88)}if(m.type==="echoHold"&&m.playerPlate){let y=terrainY(m.playerPlate.x,m.playerPlate.z);circle(m.playerPlate.x,m.playerPlate.z,1.2,gold,y+.14,24);box(m.playerPlate.x,y+.72,m.playerPlate.z,.2,1.1,.2,gold,.88)}if(m.wall&&!m.wall.broken)circle(m.wall.x,m.wall.z,1.45,violet,terrainY(m.wall.x,m.wall.z)+.15,24);for(let target of m.targets||[])if(!target.dead)circle(target.x,target.z,1.35,violet,terrainY(target.x,target.z)+.14,24);if(m.target&&!m.target.dead)circle(m.target.x,m.target.z,1.35,violet,terrainY(m.target.x,m.target.z)+.14,24)}
  if(practicePlatform&&!practiceGoals.has("platform")){let y=terrainY(practicePlatform.x,practicePlatform.z);circle(practicePlatform.x,practicePlatform.z,2.2,gold,y+.13,28);box(practicePlatform.x,y+.2,practicePlatform.z,1.3,.12,1.3,gold,.8)}
  return
 }
 if(!expState)return;
 let e=expState,o=e.main,c=worlds[worldIndex()][2];
 if(e.arena){
  if(!e.secretFound&&e.secret){let p=e.secret;box(p.x,.4,p.z,.7,.8,.7,violet,.7);circle(p.x,p.z,1.4,violet,.1,24)}
  if(e.secretRoom&&e.room)circle(e.room.x,e.room.z,3,violet,.12,24);
  if(e.clone&&cloneT>0)bot(e.clone.x,e.clone.z,terrainY(e.clone.x,e.clone.z)+.03,violet,1,playerFace,0,0,false,"hologram","echo");return
 }
 if(o.rewindMission?.active&&!o.rewindMission.done){
  let m=o.rewindMission,hy=terrainY(m.home.x,m.home.z);
  circle(m.home.x,m.home.z,1.65,cyan,hy+.13,28);box(m.home.x,hy+1,m.home.z,.32,1.5,.32,cyan,.95);
  for(let i=0;i<m.gates.length;i++){
   let gate=m.gates[i],y=terrainY(gate.x,gate.z),color=m.type==="echoHold"?violet:i<m.echoProgress?violet:i<m.playerProgress?gold:cyan;
   circle(gate.x,gate.z,1.2,color,y+.12,24);box(gate.x,y+.85,gate.z,.22,1.45,.22,color,.9);
   box(gate.x,y+1.6,gate.z,.9,.14,.14,color,.85,0,visualT*.5)
  }
  if(m.wall&&!m.wall.broken)circle(m.wall.x,m.wall.z,1.5,violet,terrainY(m.wall.x,m.wall.z)+.14,24);
  if(m.type==="echoHold"&&m.playerPlate){let y=terrainY(m.playerPlate.x,m.playerPlate.z);circle(m.playerPlate.x,m.playerPlate.z,1.25,gold,y+.14,24);box(m.playerPlate.x,y+.8,m.playerPlate.z,.2,1.25,.2,gold,.88)}
 }else if(o.type!=="survive"){
  let p=isFieldTask(o)?taskPoint(o):o.p;
  if(p){
  if(o.type==="hunt")circle(p.x,p.z,2.3,gold,terrainY(p.x,p.z)+.11,32);
  else drawTaskToken(p,o);
  if(o.type==="echoLink"&&o.cloneLesson){
   let target=echoBaitTarget(o)||o.q;
   circle(target.x,target.z,1.5,o.replayTriggered?gold:violet,terrainY(target.x,target.z)+.13,24)
   }else if(o.type==="echoLink"&&!o.rewindMission?.active){
   let a=o.p,b=o.q,angle=Math.atan2(b.z-a.z,b.x-a.x),middle={x:(a.x+b.x)/2,z:(a.z+b.z)/2};
   box(middle.x,.065,middle.z,dist(a,b),.07,.12,violet,.65,0,angle);
   circle(a.x,a.z,1.8,cyan,.13,28);circle(b.x,b.z,1.8,pink,.13,28);
   box(a.x,1.05,a.z,.22,1.7,.22,cyan,.9);box(b.x,1.05,b.z,.22,1.7,.22,pink,.9)
  }
  if(o.type==="branch"&&!o.sub){circle(o.q.x,o.q.z,2,gold,.11,24);circle(o.r.x,o.r.z,2,violet,.11,24)}
  if(o.sites)for(let i=o.step+1;i<o.sites.length;i++)circle(o.sites[i].x,o.sites[i].z,1.2,violet,.11,20);
  else if(o.type==="sequence"&&o.step<2)circle(o.r.x,o.r.z,1.2,violet,.11,20);
  if(o.type==="escort")circle(o.q.x,o.q.z,1.8,gold,.1,24)
  }
 }
 if(runType==="endless"){let p=riskPortal();circle(p.x,p.z,1.45,orange,.1,24);box(p.x,1,p.z,.35,1.8,.35,orange,1)}
 if(!e.secretFound){let p=e.secret;box(p.x,.4,p.z,.7,.8,.7,violet,.7)}
 if(e.secretRoom&&e.room){
  let p=e.room;circle(p.x,p.z,3,violet,.12,24);
  for(let a=0;a<8;a++){let t=a*Math.PI/4;box(p.x+Math.cos(t)*3,1,p.z+Math.sin(t)*3,.25,2,.25,violet,.5)}
 }
  if(e.clone&&cloneT>0)bot(e.clone.x,e.clone.z,terrainY(e.clone.x,e.clone.z)+.03,violet,1,playerFace,0,0,false,"hologram","echo")
}
function syncCoreRewindButton(){
 let button=$("relayRewindBtn"),active=mode==="playing"&&!practiceActive&&!mirrorRun&&!relayMode&&["staged","endless"].includes(runType)&&!!expState;
 active=mode==="playing"&&!mirrorRun&&!relayMode&&(practiceActive||["staged","endless"].includes(runType)&&!!expState);
 button.hidden=!active;if(!active)return;
 let mission=practiceActive?practiceRewindMission:expState?.risk||expState?.main,lesson=!!mission?.cloneLesson&&!mission.replayTriggered;
 let trial=practiceActive?practiceRewindMission?.active&&!practiceRewindMission.done?practiceRewindMission:null:["staged","endless"].includes(runType)&&mission?.rewindMission?.active&&!mission.rewindMission.done?mission.rewindMission:null;
 let required=mission?.type==="echoLink"&&!mission.cloneLesson&&!mission.rewindMission?.active,seconds=trial?.recordSeconds||(runType==="staged"?Math.max(campaignRewindSeconds(stage),required?4:3):required?4:3),distance=Math.round(seconds*10);
 let ready=!!reality&&adv.history.length>=distance&&reality.record.length>=distance;
 let remaining=Math.ceil(cool.rewind||0);
 let prefix=touchDevice?"↶ ":"C · ",next=ready?"Rewind + Echo":"Move "+seconds+"s first";
 if(lesson&&ready&&dist(player,reality.record[reality.record.length-distance])<2)next="Move farther";
 if(ready&&required){
  let frames=reality.record.slice(-distance),crossed=frames.some(p=>Math.hypot(p.x-mission.q.x,p.z-mission.q.z)<1.9);
  next=!crossed?"Cross pink first":dist(player,mission.p)>2.8?"Return to cyan":"Rewind + Echo"
 }
 if(trial){
  if(trial.type==="echoHold"&&trial.echoPlateHeld&&trial.echoPlateUntil>total)next="Reach cyan switch";
  else if(trial.awaitingEcho)next=trial.type==="strike"?"Echo replaying · strike":"Echo replaying";
  else if(trial.type==="strike"&&trial.echoProgress>=trial.gates.length&&!trial.targetDefeated)next="Arc strike target";
  else if(trial.playerProgress<trial.gates.length)next="Cross gate "+(trial.playerProgress+1);
  else if(trial.type==="route"&&dist(player,trial.home)>2.6)next="Return to start";
  else if(!ready)next="Record route";
  else {
   let frames=reality.record.slice(-distance),fresh=frames.every(p=>Number.isFinite(p.t)&&p.t>=trial.startedAt),powerCode=({dash:"ShiftLeft",jump:"Space",slide:"KeyZ",arc:"KeyF"})[trial.power];
   let target=trial.type==="echoBreak"?trial.wall:trial.target,arcRecorded=frames.some(frame=>echoArcFrameHitsTarget(frame,target));
   let volleyRecorded=frames.some(frame=>echoArcFrameHitsTargets(frame,trial.targets));
   next=!fresh||campaignRecordedGateCount(frames,trial.gates)<trial.gates.length?"Record gates":["echoStrike","echoBreak"].includes(trial.type)&&!arcRecorded?"Record Arc near target":trial.type==="echoVolley"&&!volleyRecorded?"Record Arc near group":powerCode&&!frames.some(frame=>frame.action===powerCode&&frame.t>=trial.startedAt)?"Use "+campaignRewindPowerName(trial.power):"Rewind + Echo"
  }
 }
 let wait=Math.max(0,Math.ceil((distance-Math.min(adv.history.length,reality?.record?.length||0))/10));
 let status=remaining>0?remaining+"s":!ready?wait+"s":next==="Move farther"?"Move":next==="Cross pink first"?"Cross pink":next==="Return to cyan"?"Return cyan":"";
 if(trial)status=remaining>0?remaining+"s":trial.awaitingEcho?(trial.type==="strike"?"Echo · strike":"Echo replay"):next==="Rewind + Echo"?"":next;
 button.textContent=prefix+(status?"Rewind · "+status:"Rewind + Echo");
 button.classList.toggle("cool",remaining>0);
 button.disabled=!!trial?.awaitingEcho;
 button.title=trial?trial.type==="strike"?"Cross the marker, rewind, then Arc Strike the Hunter your Echo distracts.":trial.type==="echoStrike"?"Cross the cyan marker, record an Arc Strike near the gold Hunter, then rewind. Your Echo repeats the attack.":trial.type==="echoBreak"?"Cross the cyan marker, Arc Strike the violet barrier, then rewind. Your Echo repeats the hit.":trial.type==="echoHold"?"Record a path through violet, rewind, then reach cyan while your Echo holds violet.":trial.type==="echoVolley"?"Cross the marker, Arc Strike the marked group, then rewind. Your Echo repeats the attack.":"Cross the markers, return to the blue ring, then rewind. Your Echo repeats the route.":"Rewind "+seconds+" seconds. Your Echo repeats your recent route and distracts enemies.";
 button.setAttribute("aria-label","Rewind and send your Echo"+(remaining>0?"; ready in "+remaining+" seconds":next==="Rewind + Echo"?"":"; "+next));
}
function expHud(){
 let show=mode==="playing"&&!practiceActive&&!!expState;
 syncCoreRewindButton();
 $("expProgress").textContent="";$("expStatus").textContent="";
 if(mirrorHud())return;
 if(show&&expState.arena&&reality){
  $("expHud").hidden=false;
  let r=reality,p=r.portals.slice().sort((a,b)=>dist(a,player)-dist(b,player))[0];
  $("expObjective").textContent=r.boss?(r.boss.toUpperCase()+" · BOSS"):"SURVIVE UNTIL THE RIFT OPENS";
  $("expDetail").textContent=quickObjectiveAction(expState.main);
  $("expProgress").textContent=r.open?"Rift open · enemies nearby "+enemies.filter(v=>!v.dead).length:"Rift opens in "+Math.ceil(Math.max(0,r.openAt-r.age))+"s · enemies nearby "+enemies.filter(v=>!v.dead).length;
  let nav=$("expNav");nav.hidden=!p;
  if(p){let angle=Math.atan2(p.x-player.x,-(p.z-player.z))-camYaw;
   $("expNavArrow").style.transform="rotate("+angle+"rad)";$("expNavDist").textContent=p.name+" "+Math.round(dist(player,p))+"m"}
  let near=r.portals.find(v=>dist(v,player)<2.1);
  $("expInteract").hidden=!near;$("expInteract").textContent=near?(touchDevice?"ENTER · "+near.name:"G · "+near.name):"G";
  for(let i=0;i<8;i++){let b=$("expPower"+i);if(b){b.hidden=meta.xp<powerXP[meta.equipped[i]];b.textContent=(i+1)+" · "+powerList[meta.equipped[i]][0]+(expCooldowns[meta.equipped[i]]>0?" "+Math.ceil(expCooldowns[meta.equipped[i]])+"s":"")}}$("expPowers").hidden=!meta.equipped.some(id=>meta.xp>=powerXP[id]);
  return
 }
 if(show&&expState.arena){
  $("expHud").hidden=false;
  $("expObjective").textContent=(expState.arena.boss?"BOSS WAVE":"ARENA WAVE")+" - "+stage;
  $("expDetail").textContent=quickObjectiveAction(expState.main);
  $("expProgress").textContent="Enemies nearby · "+enemies.filter(v=>!v.dead).length;
  $("expNav").hidden=true;
  $("expInteract").hidden=!(expState.secretRoom||(!expState.secretFound&&expState.secret&&dist(player,expState.secret)<2.2));
  $("expInteract").textContent=expState.secretRoom?"G - Return":"G - Enter secret room";
   for(let i=0;i<8;i++){
    let b=$("expPower"+i);if(b){b.hidden=meta.xp<powerXP[meta.equipped[i]];b.textContent=(i+1)+" - "+powerList[meta.equipped[i]][0]+(expCooldowns[meta.equipped[i]]>0?" "+Math.ceil(expCooldowns[meta.equipped[i]])+"s":"")}
   }$("expPowers").hidden=!meta.equipped.some(id=>meta.xp>=powerXP[id]);
  return
 }
 $("expHud").hidden=!show;if(!show)return;
 let e=expState,o=e.risk||e.main;
 let lessonPending=runType==="staged"&&o.progress>=o.goal&&(o.lessonTrial?.power||(o.powerLessons||[]).find(v=>v!=="rewind"&&!o.powerLessonUsed?.[v]));
 $("expHud").dataset.focus=runType==="staged"&&o.rewindMission?.active&&!o.rewindMission.done?"echo":lessonPending?"power":"task";
 $("expObjective").textContent=objectiveText(o).toUpperCase();
 let nav=$("expNav"),point=o.type==="survive"?null:isFieldTask(o)?taskPoint(o):o.p;
 nav.hidden=!point;
 if(point){let angle=Math.atan2(point.x-player.x,-(point.z-player.z))-camYaw;
  $("expNavArrow").style.transform="rotate("+angle+"rad)";$("expNavDist").textContent=Math.round(dist(player,point))+"m"
 }
 $("expDetail").textContent=quickObjectiveAction(o);
 $("expProgress").textContent=hudObjectiveProgress(o);
 if(o.modifier==="timed")$("expProgress").textContent+=" · "+Math.ceil(Math.max(0,o.timeLeft))+"s left";
 if(o.modifier==="contested")$("expProgress").textContent+=taskContested(o)?" · Hunters blocking this task":" · Clear Hunters at the marker";
 let taskNearby=taskCanInteract(o),cacheNearby=!e.secretFound&&e.secret&&dist(player,e.secret)<2.2;
 let riskNearby=runType==="endless"&&e.rest<=0&&dist(player,riskPortal())<2.2;
 $("expInteract").hidden=!(taskNearby||e.risk||e.secretRoom||cacheNearby||riskNearby);
 let interact=e.secretRoom?"G · Return":e.risk?"G · Leave trial":taskNearby?taskInteractionLabel(o):cacheNearby?"G · Enter cache":riskNearby?"G · Start risk trial":"G · Interact";
 $("expInteract").textContent=touchDevice?interact.replace(/^G\s*·?\s*/,"TAP · "):interact;
  for(let i=0;i<8;i++){
   let b=$("expPower"+i);if(b){b.hidden=meta.xp<powerXP[meta.equipped[i]];b.textContent=(i+1)+" · "+powerList[meta.equipped[i]][0]+(expCooldowns[meta.equipped[i]]>0?" "+Math.ceil(expCooldowns[meta.equipped[i]])+"s":"")}
  }$("expPowers").hidden=!meta.equipped.some(id=>meta.xp>=powerXP[id]);
}
function showExpMenu(){
 let root=$("expContent");root.replaceChildren();
 function group(title){let box=document.createElement("section");box.className="settingGroup";let h=document.createElement("h3");h.textContent=title;box.append(h);root.append(box);return box}
 function row(target,label,control,hint=""){
  let l=document.createElement("label"),copy=document.createElement("span"),name=document.createElement("b");
  copy.className="settingCopy";name.className="settingLabel";name.textContent=label;copy.append(name);
  if(hint){let note=document.createElement("small");note.className="settingHint";note.textContent=hint;copy.append(note)}
  l.append(copy,control);target.append(l)
 }
 function select(options,value,change){
  let s=document.createElement("select");
  options.forEach(([v,label,disabled])=>{let o=document.createElement("option");o.value=v;o.textContent=label;o.disabled=!!disabled;s.append(o)});
  s.value=String(value);s.onchange=()=>change(Number(s.value));return s
 }
 let sound=group("Sound & controls");
 for(let [label,key,def] of [["Effects volume","sfxVolume",.8],["Interface volume","uiVolume",.7]]){
  let slider=document.createElement("input");slider.type="range";slider.min=0;slider.max=100;slider.value=Math.round((meta[key]??def)*100);
  slider.oninput=()=>{meta[key]=Number(slider.value)/100;saveMeta()};row(sound,label,slider)
 }
 if(touchDevice){let slider=document.createElement("input");slider.type="range";slider.min=50;slider.max=200;slider.step=10;slider.value=Math.round((meta.lookSensitivity??1)*100);slider.setAttribute("aria-label","Touch camera sensitivity, "+slider.value+" percent");slider.oninput=()=>{meta.lookSensitivity=Number(slider.value)/100;slider.setAttribute("aria-label","Touch camera sensitivity, "+slider.value+" percent");saveMeta()};row(sound,"Camera sensitivity",slider)}
 let navigation=document.createElement("input");navigation.type="checkbox";
 navigation.checked=meta.showNavigation!==false;
 navigation.onchange=()=>{meta.showNavigation=navigation.checked;saveMeta()};
 row(sound,"Show navigation line",navigation);
 let gameplay=group("Gameplay options");
 let intro=document.createElement("p");intro.className="settingNote";intro.textContent="These options change your character and Campaign difficulty.";gameplay.append(intro);
 row(gameplay,"Class",select(classes.map((c,i)=>[i,c[0]+" · "+c[1]]),meta.playerClass,v=>{meta.playerClass=v;saveMeta()}),"Choose a specialty: speed, extra health, longer time fields, or stronger powers.");
 row(gameplay,"Difficulty",select([[0,"Relaxed"],[1,"Standard"],[2,"Intense"]],meta.modifier,v=>{meta.modifier=v;saveMeta()}),"Relaxed slows threats and lowers damage; Intense makes threats faster and hits harder.");
 row(gameplay,"Campaign replay rule",select([[0,"Standard"],[1,"Faster hazards"]],meta.challenge,v=>{meta.challenge=v;saveMeta()}),"Faster hazards affects Campaign levels you have already cleared.");
 row(gameplay,"Character color",select(skins.map((s,i)=>[i,s[0]+(meta.xp<s[2]?" · Locked":""),meta.xp<s[2]]),meta.skin,v=>{meta.skin=v;saveMeta()}),"Appearance only; it does not change your stats.");
}
$("expMenuBtn").onclick=()=>{showExpMenu();$("expDialog").showModal()};
$("expClose").onclick=()=>$("expDialog").close();
$("expInteract").onclick=expInteract;


function decorateEnemy(e,i){
 let level=threatLevel(),types;
 if(runType==="staged")types=stage<5?["hunter"]:stage<11?["hunter","tank"]:stage<21?["hunter","tank","blink"]:["hunter","tank","blink","ranged"];
 else types=level<3?["hunter"]:level<5?["hunter","tank"]:level<8?["hunter","tank","blink"]:["hunter","tank","blink","ranged"];
 e.kind=types[(i+worldIndex())%types.length];
 // Give every spawn a readable ranged attack early in the encounter. The old
 // 4–8 second timer plus spawn stun often let Hunters crowd the player first.
 e.specialCD=rand(1.8,3.1);
 if(e.kind==="tank"){e.hp=135;e.maxHp=135;e.shield="arc"}
}
function enemyAttackTarget(e){
 let friend=reality?.friend;
 if(friend&&friend.life>0&&friend.frames?.length){
  let frame=friend.frames[friend.index||0];
  if(frame&&dist(e,frame)<14&&dist(e,frame)+1.5<dist(e,player)&&!coverBetween(e,frame))return {x:frame.x,z:frame.z,echo:true}
 }
 return {x:player.x,z:player.z,echo:false}
}
function enemyMaintainAttackRange(e,dt){
 if(!["hunter","tank","blink","ranged"].includes(e.kind))return false;
 let target=enemyAttackTarget(e),dx=e.x-target.x,dz=e.z-target.z,d=Math.hypot(dx,dz);
 if(d<.001||coverBetween(e,target))return false;
 let min=e.kind==="ranged"?8.5:e.kind==="hunter"?6.5:7.2;
 let max=e.kind==="ranged"?18:e.kind==="hunter"?12:16;
 if(d<min){let step=Math.min(min-d+.2,(e.kind==="tank"?3.2:2.7)*dt);move(e,dx/d*step,dz/d*step,.42)}
 else if(d>max)return false;
 e.faceTarget=Math.atan2(target.z-e.z,target.x-e.x);
 return true
}
function expeditionEnemy(e,dt){
 if(practiceActive)return false;
 e.specialCD=(e.specialCD??5)-dt;
 if(e.boss&&e.specialCD<=0){
  if(e.bossName&&realityBossAttack(e)){e.specialCD=runType==="staged"?14:5;return false}
  let w=worldIndex(),pattern=(w+Math.floor(stage/4))%4;
  for(let j=0;j<(runType==="staged"?1:1+w%3);j++){
   let h={type:pattern===1?"ring":pattern===3?"sweep":"burst",x:player.x+rand(-2.5,2.5),z:player.z+rand(-2.5,2.5),age:0,hit:false,near:false,warn:runType==="staged"?3:1.25+w*.035,damage:28,sourceKind:"boss"};
   if(h.type==="ring"){h.speed=4+w*.3;h.life=5.5}
   else if(h.type==="sweep"){h.axis=(w%2)?"x":"z";h.dir=j%2?1:-1;h.speed=9+w*.3;h.life=h.warn+(2*limit+2)/h.speed}
   else{h.r=1.6+w*.12;h.life=h.warn+.55}
   if(hazards.length<16)hazards.push(h)
  }
  e.specialCD=runType==="staged"?14:Math.max(3,7-worldIndex()*.3);return false
 }
 let target=enemyAttackTarget(e),d=dist(e,target)||.001,clear=!coverBetween(e,target);
 if(e.kind==="hunter"&&e.specialCD<=0&&d>=7.5&&d<18&&clear&&hazards.length<16){
  let warn=runType==="staged"?1.65:1.2;
  hazards.push({type:"burst",x:target.x,z:target.z,r:1.95,age:0,warn,life:warn+1.1,hit:false,near:false,damage:26+Math.min(12,Math.floor(stage/7)),sourceKind:"hunter",targetEcho:!!target.echo});
  e.specialCD=runType==="staged"?8:6.2;e.faceTarget=Math.atan2(target.z-e.z,target.x-e.x);e.attackTargetEcho=!!target.echo;
  setCue(target.echo?"Hunter marked your Echo · disrupt the marked strike":"Hunter marked your ground · move before it flashes");sfx("danger");return true
 }
 if(e.kind==="blink"){
  if(e.blinkWind>0){
   e.blinkWind=Math.max(0,e.blinkWind-dt);
   if(e.blinkWind<=0&&e.blinkTarget){
    e.x=e.blinkTarget.x;e.z=e.blinkTarget.z;burst(e.x,e.z,violet,12);
    if(hazards.length<16){let warn=runType==="staged"?1.05:.85;hazards.push({type:"burst",x:e.x,z:e.z,r:2.05,age:0,warn,life:warn+1.1,hit:false,near:false,damage:29+Math.min(10,Math.floor(stage/8)),sourceKind:"blink",targetEcho:!!e.attackTargetEcho})}
    e.blinkTarget=null
   }
   return true
  }
  if(e.specialCD<=0&&d>5&&d<18&&clear){
   let p=safePoint(target.x,target.z);
   e.blinkTarget=p;e.blinkWind=.85;e.attackTargetEcho=target.echo;e.specialCD=runType==="staged"?8.5:6.8;
   e.faceTarget=Math.atan2(target.z-e.z,target.x-e.x);setCue(target.echo?"Blink Hunter marked your Echo · move or protect it":"Violet mark · move before the Blink strike");sfx("blink");
   return true
  }
 }
 if(e.kind==="tank"&&e.specialCD<=0&&d>5&&d<16&&clear&&hazards.length<16){
  let warn=runType==="staged"?1.5:1.2,speed=9;
  hazards.push({type:"ring",x:e.x,z:e.z,age:0,warn,life:warn+d/speed+1,speed,hit:false,near:false,damage:31+Math.min(10,Math.floor(stage/8)),sourceKind:"tank",targetEcho:!!target.echo});
  e.specialCD=runType==="staged"?8:6.5;e.attackTargetEcho=target.echo;setCue(target.echo?"Tank shockwave is chasing your Echo · break line":"Tank shockwave · jump or get clear");sfx("danger");return true
 }
 if(e.kind==="ranged"&&e.specialCD<=0&&d<18&&clear&&hazards.length<16){
  let warn=runType==="staged"?1.8:1.35;
  hazards.push({type:"burst",x:target.x,z:target.z,r:2.05,age:0,warn,life:warn+1.1,hit:false,near:false,damage:28+Math.min(10,Math.floor(stage/8)),sourceKind:"ranged",targetEcho:!!target.echo});
  e.specialCD=runType==="staged"?8:6.5;e.attackTargetEcho=target.echo;setCue(target.echo?"Ranged Hunter marked your Echo · break line or protect it":"Ranged Hunter marked your ground · dodge the blast");sfx("danger");return true
 }
 if(e.kind==="ranged"&&d<8){
  let gap=d||1;move(e,(e.x-target.x)/gap*dt*1.6,(e.z-target.z)/gap*dt*1.6,.42);
  e.faceTarget=Math.atan2(target.z-e.z,target.x-e.x);return true
 }
 return false
}
function configureWorld(){
 if(runType!=="staged")return;
 let w=worldIndex();
 // Each ten-level chapter gets its own obstacle topology, with the previous
 // chapter's arrangement retained for Neon Harbor.
 blocks.splice(0,blocks.length,...campaignBuildMap(w,player));
 navDirty=true;
 for(let e of enemies)if(blocked(e.x,e.z,.55)){let p=safePoint(e.x,e.z);e.x=p.x;e.z=p.z}
}
function pointNearView(cam,aspect,x,y,z,margin=150){
 let p=projectPoint(cam,aspect,x,y,z);
 return !!p&&p.x>=-margin&&p.x<=canvas.clientWidth+margin&&p.y>=-margin&&p.y<=canvas.clientHeight+margin
}
function renderWorldDetails(cam,aspect){
 let c=worlds[worldIndex()][2];
 // Distant structures sit outside the playable boundary and never affect navigation.
 for(let i=0;i<20;i++){
  let a=i*Math.PI*2/20,r=65+(i%3)*4,x=Math.cos(a)*r,z=Math.sin(a)*r;
  let h=5+(i*7%11),w=3+(i%4)*1.2,base=[.12,.17,.24];
  if(!pointNearView(cam,aspect,x,-4+h/2,z,190))continue;
  box(x,-4+h/2,z,w,h,w*.8,base,0,2);
  box(x,-4+h+.14,z,w*.8,.28,w*.65,steel);
  if(i%3===0)box(x,-4+h*.72,z+w*.4+.02,w*.7,.09,.04,c,.5)
 }
 for(let i=0;i<30;i++){
  let a=i*2.39996,x=Math.cos(a)*47,z=Math.sin(a)*47,h=1.5+(i%5)*.65;
  if(!pointNearView(cam,aspect,x,h/2,z,150))continue;
  let style=worldIndex();
  if(style===0){box(x,h/2,z,.5,h,.5,c,.35);box(x,h+.05,z,.8,.18,.8,c,.8);box(x,h*.72,z,2.4,.16,.25,c,.75,0,a)}
  else if(style===1){box(x,h/2,z,.85,h,.85,c,.22,0,a);box(x,h,z,1.2,.22,1.2,c,.65,0,a);box(x,h*.78,z,.3,.5,.3,c,.8,0,-a)}
  else if(style===2){box(x,h/2,z,.24,h,.24,c,.5);box(x,h,z,2.1,.18,.4,c,.8,0,a);box(x,h*.34,z,1.2,.18,.35,c,.55,0,-a)}
  else if(style===3){for(let j=0;j<3;j++)box(x,h*(j+1)/3,z,1-j*.2,.22,1-j*.2,c,.5);box(x,h*.7,z,.22,.5,.22,c,.85,0,a)}
  else if(style===4){circle(x,z,1.2,c,.2,12);box(x,h/2,z,.35,h,.35,c,.5,0,a)}
  else if(style===5){box(x,h/2,z,.6,h,.6,c,.35,0,a);box(x,h*.82,z,1.6,.25,.5,c,.8,0,-a);box(x,h*.38,z,1.3,.2,.4,c,.6,0,a)}
  else if(style===6){box(x,h/2,z,.28,h,.28,c,.55);box(x,h,z,1.9,.16,.16,c,.8,0,a);box(x,h*.7,z,.16,.16,1.9,c,.75,0,a)}
  else if(style===7){box(x,h/2,z,.5,h,.5,c,.5,0,a);box(x,h*.75,z,.45,h*.45,.45,c,.85,0,-a);box(x,h*.48,z,.8,.16,.8,c,.7,0,a)}
  else if(style===8){box(x,h/2,z,.2,h,.2,c,.55);box(x,h*.58,z,2.2,.14,.2,c,.9,0,a);box(x,h*.8,z,.14,.14,2.2,c,.75,0,-a)}
  else{box(x,h/2,z,.65,h,.65,c,.4);box(x,h+.12,z,1.5,.24,1.5,c,.8,0,a);box(x,h*.35,z,1.8,.18,.35,c,.65,0,-a)}
 }
 // Four low-detail skyline beacons give each world a memorable horizon cue.
 // They sit beyond the movement boundary and never change collision or routes.
 let world=worldIndex(),beaconRadius=74,beat=Math.sin(visualT*1.7)*.08;
 for(let i=0;i<4;i++){
  let a=Math.PI/4+i*Math.PI/2,x=Math.cos(a)*beaconRadius,z=Math.sin(a)*beaconRadius,spin=a+world*.13;
  if(!pointNearView(cam,aspect,x,1.4,z,210))continue;
  box(x,.22,z,1.5,.44,1.5,[.1,.16,.23],.05,2,spin);
  box(x,1.5,z,.24,2.55,.24,c,.48,0,spin);
  box(x,2.86+beat,z,.46,.22,.46,c,1,0,spin);
  // The small world-specific crown keeps the horizon recognizable at a
  // fraction of the prior per-frame geometry cost.
  if(world%2===0)box(x,2.2+beat,z,1.4,.14,.22,c,.8,0,spin);
  else box(x,2.2+beat,z,.22,.14,1.4,c,.8,0,spin)
 }
}
function renderChapterFloor(){
 if(runType!=="staged")return;
 let chapter=worldIndex(),c=worlds[chapter][2];
 function track(x,z,w,d,turn=0){box(x,.025,z,w,.04,d,c,.2,0,turn)}
 if(chapter===1){
  // Cryo Reach has long frozen travel lanes and cross cuts.
  for(let z=-36;z<=36;z+=12)track(0,z,78,.18);
  for(let x of [-30,-18,18,30])track(x,0,.18,78)
 }else if(chapter===2){
  // Ember Basin is arranged in volcanic rings with radial channels.
  for(let r of [11,23,35])circle(0,0,r,c,.025,16);
  for(let i=0;i<8;i++){let a=i*Math.PI/4;track(Math.cos(a)*19,Math.sin(a)*19,.12,38,Math.PI/2-a)}
 }else if(chapter===3){
  // Verdant Circuit marks the winding clearings around each grove.
  for(let x of [-28,-14,0,14,28])for(let z of [-28,-14,0,14,28]){
   if(Math.abs(x)+Math.abs(z)<14)continue;
   circle(x,z,4.5,c,.025,12)
  }
 }else if(chapter===4){
  // Violet Rift uses nested rings with radial seams.
  for(let r of [9,18,27,36])circle(0,0,r,c,.025,16);
  for(let i=0;i<4;i++){let a=i*Math.PI/2;track(Math.cos(a)*19,Math.sin(a)*19,.14,38,Math.PI/2-a)}
 }else if(chapter===5){
  // Solar Foundry has a square factory grid.
  for(let n=-3;n<=3;n++){
   let p=n*11;track(0,p,76,.2);track(p,0,.2,76)
  }
 }else if(chapter===6){
  // Abyss Station marks wide docking corridors and the central spine.
  for(let x of [-30,-20,-10,0,10,20,30])track(x,0,.12,74);
  for(let z of [-32,-16,16,32])track(0,z,74,.22);
  for(let z of [-24,-8,8,24])for(let x of [-36,-24,24,36])box(x,.04,z,.9,.05,.9,c,.35)
 }else if(chapter===7){
  // Crystal Vault has a starburst of facets around each crystal cluster.
  for(let i=0;i<8;i++){let a=i*Math.PI/4;track(Math.cos(a)*18,Math.sin(a)*18,.12,36,Math.PI/2-a)}
  for(let x of [-30,-15,15,30])for(let z of [-30,-15,15,30])circle(x,z,2.5,c,.025,10)
 }else if(chapter===8){
  // Storm Grid is marked with diagonal crossing circuits.
  for(let n=-3;n<=3;n++){
   let p=n*10;track(p,0,96,.16,Math.PI/4);track(p,0,96,.16,-Math.PI/4)
  }
 }else if(chapter===9){
  // Last Horizon lays out broad horizon bands around a central signal.
  for(let i=-3;i<=3;i++){let p=i*10;track(0,p,78,.18,-Math.PI/6)}
  for(let r of [8,16,24])circle(0,0,r,c,.025,20)
 }
}

 // Checkpoints and mission previews
function captureCheckpoint(){
 if(practiceActive||!expState)return;
 runCheckpoint=structuredClone({
  player,enemies,hazards,layout:blocks,expState,endlessDirector,adv,cool,mods,reality,
  mapVersion:runType==="staged"?campaignMapVersion:undefined,
  stage,stageTime,total,score,hp,combo,comboTime,charge,defeated,collected,
  pressure,cycleT,relocations,shiftPlanned,relocateCount,spawnT,reinforceT,milestones,milestoneT,
  playerFace,playerTurn,lookYaw,camYaw,camMotion,moveBasis,steerYaw,steerRate,
  expCooldowns,phaseT,cloneT,evolution,peakCombo,checkpointMark
 })
}
function offerCheckpoint(){
 if(practiceActive){exitPractice();return}
 if(mirrorRun){
  mode="mirrorRetry";releaseMouse();keys={};arcHeld=false;arcFiring=false;
  panel("mirrorRetry","Run<br><em>ended</em>","Reached "+mirrorPhases[mirrorRun.phase][0]+" in "+mirrorRun.time.toFixed(1)+"s.","Main menu");
  $("primary").onclick=()=>returnToMenu();
  let retry=document.createElement("button");retry.className="choice";retry.textContent="Retry Mirror Run";retry.onclick=()=>{startRun();captureMouse()};
  $("upgrade").hidden=false;$("upgrade").append(retry);
  $("modes").hidden=true;$("controlSelect").hidden=true;return
 }
 if(runType==="staged"){failCampaignLevel(hp<=0?"Your health reached zero.":"The level ended before you finished the task.");return}
 if(!runCheckpoint){endRun(false,true);return}
 let failed=hp<=0;
 if(failed){showResultTransition("fail","RUN FAILED","Your health reached zero. Your checkpoint is ready.",()=>showCheckpointOptions(true));return}
 showCheckpointOptions(false)
}
function showCheckpointOptions(failed){
 mode="checkpoint";releaseMouse();keys={};arcHeld=false;arcFiring=false;
 panel("checkpoint",failed?"RUN FAILED":"CHECKPOINT READY",failed?"Your health reached zero. Retry your latest checkpoint, or finish the run.":"Retry your latest checkpoint or finish the run.","Retry checkpoint →");
 $("primary").onclick=()=>restoreCheckpoint(true);
 let b=document.createElement("button");b.className="choice";b.textContent=failed?"End run":"Finish run";b.onclick=()=>endRun(false);
 $("upgrade").hidden=false;$("upgrade").append(b)
}
function restoreCheckpoint(withEntry=false){
 if(!runCheckpoint){startRun();if(withEntry)beginRunEntry();return}
 realityClearEvent();
 let s=structuredClone(runCheckpoint);reality=s.reality||null;if(reality?.deck)decks.push(reality.deck);
 ({player,enemies,hazards,expState,endlessDirector,adv,cool,mods,stage,stageTime,total,score,hp,combo,comboTime,charge,defeated,collected,
 pressure,cycleT,relocations,shiftPlanned,relocateCount,spawnT,reinforceT,milestones,milestoneT,
 playerFace,playerTurn,lookYaw,camYaw,camMotion,moveBasis,steerYaw,steerRate,
 expCooldowns,phaseT,cloneT,evolution,peakCombo,checkpointMark}=s);
  if(runType==="staged"&&expState?.main){
   let hadCurrentLessons=expState.main.campaignPowerLessonVersion===campaignPowerLessonVersion;
   campaignSyncPowerLessons(expState.main,stage);
   if((stage===8||stage===9)&&!hadCurrentLessons)charge=100
  }
 cool={dash:0,jump:0,pulse:0,slow:0,arc:0,nova:0,gravity:0,rewind:0,...(cool||{})};
 blocks.splice(0,blocks.length,...s.layout);navDirty=true;flow=[];flowT=0;particles=[];attackFx=[];floaters=[];
 keys={};virtualKeys.clear();moveVelocity={x:0,z:0};inputSig="";inv=3.5;jumpT=0;dashT=0;arcHeld=false;arcFiring=false;arcRepeat=0;
 resetFlowPlay();mode="playing";document.body.classList.remove("campaignFailResult","campaignWinResult");$("overlay").hidden=true;$("hud").hidden=false;setTaskSupportPowers(expState?.risk||expState?.main,stage);hud();
 if(withEntry)beginRunEntry();else captureMouse();banner("CHECKPOINT RESTORED")
}
function showBriefing(o){
 mode="briefing";releaseMouse();keys={};arcHeld=false;arcFiring=false;
 $("primary").onclick=primaryAction;
 let mobileBrief=(title,description)=>{
  $("overlay").hidden=true;$("hud").hidden=true;$("pause").hidden=true;$("expHud").hidden=true;
  $("mobileBriefingTitle").textContent=title;$("mobileBriefingText").textContent=description;
  $("mobileBriefing").hidden=false;document.body.classList.add("compactPlay");
  $("mobileBriefingStart").onclick=()=>{$("mobileBriefing").hidden=true;$("primary").click()};
  syncMobileLayout()
 };
 if(runType==="staged"){
  let goal=quickObjectiveAction(o);
  if(o.bossGate)goal+="\nBOSS: Defeat "+reality.boss+".";
  let title="LEVEL "+String(stage).padStart(2,"0")+" · "+campaignLevelName(stage).toUpperCase();
  if(touchDevice){mobileBrief(title,goal);return}
  panel("briefing",title,goal,"Begin level →");return
 }
 let goal="TASK: "+objectiveText(o)+"\nDO THIS: "+quickObjectiveAction(o);
 if(touchDevice){mobileBrief("NEXT GOAL",goal);return}
 panel("briefing","Next<br><em>goal</em>",goal,"Start task →")
}

$("campaignClose").onclick=()=>$("campaignDialog").close();
$("endlessResumeClose").onclick=()=>$("endlessResumeDialog").close();
$("campaignLaunch").onclick=campaignStartSelected;
$("campaignContinue").onclick=()=>campaignLaunchLevel(campaignSelected);
$("endlessResumeBtn").onclick=()=>{if($("endlessResumeDialog").open)$("endlessResumeDialog").close();resumeEndlessCheckpoint()};
$("endlessNewRunBtn").onclick=()=>{if($("endlessResumeDialog").open)$("endlessResumeDialog").close();startRun();beginRunEntry()};
$("relayRewindBtn").onclick=()=>relayMode?relayRewind():rewindTime();
let launchAnimFrame=0;
function finishLaunchSequence(){
 if(launchAnimFrame)cancelAnimationFrame(launchAnimFrame);launchAnimFrame=0;
 $("launchIntro").hidden=true;document.body.classList.remove("launching");
 if(mode==="menu"){$("overlay").hidden=false;document.body.classList.add("homeArriving");setTimeout(()=>document.body.classList.remove("homeArriving"),700)}
 syncMobileLayout()
}
function startLaunchSequence(){
 let intro=$("launchIntro");if(!intro)return;
 intro.hidden=false;$("overlay").hidden=true;document.body.classList.add("launching");
 let started=0,reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches,duration=reduced?1000:4200;
 function step(now){
  if(intro.hidden)return;
  if(touchDevice&&innerHeight>innerWidth){started=0;launchAnimFrame=requestAnimationFrame(step);return}
  if(!started)started=now;
  let progress=clamp((now-started)/duration,0,1);
  $("launchProgress").style.transform="scaleX("+progress+")";
  $("launchStatus").textContent=progress<.38?"Entering Neon Harbor…":progress<.78?"Echo link established…":"World ready";
  if(progress>=1){finishLaunchSequence();return}
  launchAnimFrame=requestAnimationFrame(step)
 }
 launchAnimFrame=requestAnimationFrame(step)
}
// The opening menu leads into the two core game modes.
$("modes").hidden=false;updateStartButton();
// Ambient preview uses the same arena and all four enemy archetypes.
seedMenuPreviewEnemies();mirrorMenuRecord();requestAnimationFrame(loop);startLaunchSequence();

// Measure open menus at their natural size and fit them to the visible viewport.
let menuFitFrame=0;
function fitMenuScreens(){
 menuFitFrame=0;
 let vw=Math.min(innerWidth,window.visualViewport?.width||innerWidth),vh=Math.min(innerHeight,window.visualViewport?.height||innerHeight);
 let overlay=$("overlay"),panel=overlay.querySelector(".panel");
 if(!overlay.hidden&&panel.offsetHeight){
  let css=getComputedStyle(overlay),availableW=vw-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight),availableH=vh-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
  panel.style.setProperty("--screen-fit",Math.max(.2,Math.min(1,availableW/panel.offsetWidth,availableH/panel.offsetHeight)).toFixed(4))
 }
 let briefing=$("mobileBriefing");
 for(let dialog of [...document.querySelectorAll("dialog[open]"),...(!briefing.hidden?[briefing]:[])]){
  if(!dialog.offsetHeight)continue;
  dialog.style.setProperty("--screen-fit",Math.max(.2,Math.min(1,(vw-16)/dialog.offsetWidth,(vh-16)/dialog.offsetHeight)).toFixed(4))
 }
}
function scheduleMenuFit(){if(!menuFitFrame)menuFitFrame=requestAnimationFrame(fitMenuScreens)}
let menuFitObserver=new ResizeObserver(scheduleMenuFit);
menuFitObserver.observe($("overlay").querySelector(".panel"));
for(let dialog of [...document.querySelectorAll("dialog"),$("mobileBriefing")])menuFitObserver.observe(dialog);
let menuContentObserver=new MutationObserver(scheduleMenuFit);
for(let element of [$("overlay"),$("mobileBriefing"),...document.querySelectorAll("dialog")])menuContentObserver.observe(element,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["open","hidden","data-overlay"]});
window.addEventListener("resize",scheduleMenuFit);window.visualViewport?.addEventListener("resize",scheduleMenuFit);scheduleMenuFit();

