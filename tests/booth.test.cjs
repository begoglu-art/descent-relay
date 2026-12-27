'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
class Element{
 constructor(){this.style={};this.classes=new Set();this.classList={toggle:(k,v)=>v?this.classes.add(k):this.classes.delete(k),add:k=>this.classes.add(k),remove:k=>this.classes.delete(k),contains:k=>this.classes.has(k)};this.textContent='';this.value='';this.hidden=false;this.events={}}
 addEventListener(k,f){this.events[k]=f} setPointerCapture(){} setAttribute(){} replaceChildren(){} append(){} matches(){return false} getBoundingClientRect(){return {width:390,height:500,left:0,top:0}}
}
// Minimal Web Audio API graph doubles. Record real gain/frequency targets without requiring a sound device.
class AudioParam {
 constructor(value=0){this.value=value;this.targets=[]}
 cancelScheduledValues(){} setTargetAtTime(value){this.value=value;this.targets.push(value)}
 setValueAtTime(value){this.value=value} exponentialRampToValueAtTime(value){this.value=value}
}
class AudioNode {
 constructor(){this.gain=new AudioParam();this.frequency=new AudioParam();this.Q=new AudioParam();this.pan=new AudioParam();this.connections=[];this.started=false}
 connect(node){this.connections.push(node);return node} start(){this.started=true} stop(){this.stopped=true}
}
class FakeAudio {
 constructor(){this.state='suspended';this.sampleRate=8000;this.currentTime=0;this.destination=new AudioNode();this.resumes=0}
 resume(){this.resumes++;this.state='running';return Promise.resolve()}
 createGain(){return new AudioNode()} createBufferSource(){return new AudioNode()} createOscillator(){return new AudioNode()} createBiquadFilter(){return new AudioNode()} createStereoPanner(){return new AudioNode()}
 createBuffer(ch,len){let data=new Float32Array(len);return {getChannelData:()=>data}}
}
function setup({booth=false,cindra=false,storage={},failure=false,audioSupport=false}={}){
 const el={},doc={getElementById:id=>el[id]||(el[id]=new Element()),body:new Element(),createElement:()=>new Element(),events:{},addEventListener(k,f){this.events[k]=f}};
 doc.getElementById('game').getContext=()=>({});
 const loc={hash:'',href:'http://localhost:8080/'+(booth?'?mode=booth':cindra?'?mode=cindra':'')};
 const window={events:{},eventOptions:{},addEventListener(k,f,options){this.events[k]=f;this.eventOptions[k]=options},open(){},devicePixelRatio:1};if(audioSupport)window.AudioContext=FakeAudio;
 const ls={getItem:k=>{if(failure)throw Error('storage denied');return storage[k]??null},setItem:(k,v)=>{if(failure)throw Error('storage denied');storage[k]=v}};
 const api=new Function('document','window','localStorage','location','requestAnimationFrame','setInterval','BroadcastChannel',src+
 '\nreturn {DT,landingPoints,bestGhost,ghostKey,setInput,updateHUD,selectKit,updateCapsule,shipLoadout,padGuide,activeApproach,approachValue,MAXTIME,SCORE_KEY,LEGACY_SCORE_KEY,worlds,surface,shipContact,roofDistance,caveRockContact,impact,landingSkill,physics,hazardsAt,hazardDistance,hazardContact,updateHazards,forecastCapsule,stepCapsuleMotion,resetRun,menu,update,finish,boothTick,persistScore,todayScores,loadScores,setPaused,deployCapsule,attemptDock,dockPort,syncFlightAudio,readAudio:()=>({sound,audio,flightAudio}),read:()=>({state,readyUntil,ghost,ghostSaved,stage,ship:ship&&{...ship},capsule:capsule&&{...capsule},carrier:carrier&&{...carrier},docked,score,remain,inputs:[...inputs],lands,crashes,paused,deadline,resultDeadline,runId,runAlias,landingSkills:[...landingSkills],combo,bestCombo,damageHits,storageHealthy,boothMode}),set:p=>Object.assign(ship,p),setCap:p=>Object.assign(capsule,p),setStage:i=>{stage=i;spawn()},hazardStep:v=>{worldTime=v;updateHazards(worlds[stage],ship,v)},setDate:d=>Date.now};'
 )(doc,window,ls,loc,()=>1,()=>1,undefined);
 return {api,el,storage,window,doc};
}
let count=0;function check(v,m){assert.ok(v,m);count++}
let {api:a,el}=setup();
for(const w of a.worlds){
 for(const x of [w.pad-w.width/2,w.pad,w.pad+w.width/2])check(Math.abs(a.surface(w,x)-w.padY)<.001,w.name+' pad plane');
 for(const x of [w.cargo-w.cargoWidth/2,w.cargo,w.cargo+w.cargoWidth/2])check(Math.abs(a.surface(w,x)-w.cargoY)<.001,w.name+' cargo plane');
 const s={x:w.pad,y:w.padY-21,vx:0,vy:30,angle:0,fuel:80};check(a.impact(w,s,a.shipContact(w,s)).ok,'safe touchdown');check(a.landingSkill(w,{...s,vy:0})===100,'perfect control');
 const rock=w.terrain.reduce((x,y)=>x.y<y.y?x:y);const bad={...s,x:rock.x,y:rock.y-19};check(!a.impact(w,bad,a.shipContact(w,bad)).ok,'ridge collision');
 const z={...s,x:w.cargo,y:w.cargoY-100,vy:15};const f=a.forecastCapsule(w,z);let p={x:z.x,y:z.y+28,vx:z.vx,vy:z.vy+12,remaining:100,retro:false},r='flying';for(let j=0;j<1800&&r==='flying';j++)r=a.stepCapsuleMotion(w,p,a.DT);
 check(r===f.result&&r==='delivered'&&Math.abs(p.x-f.x)<1e-6,'exact cargo path');
}
a.resetRun();const ev=(id,p)=>({pointerId:p,currentTarget:el[id],preventDefault(){}});
el.flightLeft.events.pointerdown(ev('flightLeft',1));el.flightFire.events.pointerdown(ev('flightFire',2));check(a.read().inputs.includes('left')&&a.read().inputs.includes('fire'),'two pointers');el.flightLeft.events.pointerup(ev('flightLeft',1));check(!a.read().inputs.includes('left')&&a.read().inputs.includes('fire'),'independent release');a.setPaused(true);check(a.read().paused&&a.read().inputs.length===0,'normal pause');a.setPaused(false);a.deployCapsule();check(a.read().capsule.state==='flying','deploy');a.setCap({x:a.read().ship.x,y:a.read().ship.y,vx:a.read().ship.vx,vy:a.read().ship.vy});a.attemptDock();check(a.read().capsule.state==='attached','reconnect');a.set({...a.dockPort(),angle:0,fuel:50});a.attemptDock();check(a.read().docked,'carrier dock');const fuel=a.read().ship.fuel;for(let j=0;j<120;j++)a.update(a.DT);check(a.read().ship.fuel>fuel,'refuel');a.attemptDock();check(!a.read().docked,'undock');
function complete(api){api.resetRun();for(let i=0;i<api.worlds.length;i++){check(api.read().stage===i,'stage '+i);const w=api.worlds[i];api.set({x:w.pad,y:w.padY-22,vx:0,vy:30,angle:0});for(let j=0;j<250;j++)api.update(api.DT)}check(api.read().state==='end'&&api.read().lands===api.worlds.length,'all worlds finish')}
complete(a);check(a.todayScores().length===1,'auto score');const r=a.todayScores()[0];a.persistScore('ALEX');check(a.todayScores().length===1&&a.todayScores()[0].name==='ALEX'&&a.todayScores()[0].id===r.id,'rename upsert without duplicate');a.finish();check(a.todayScores().length===1,'finish idempotent');a.menu();check(a.read().state==='menu'&&a.read().ship===null,'clean menu');
a.resetRun();for(let j=0;j<14450;j++)a.update(a.DT);check(a.read().state==='end'&&a.read().remain===0,'normal 120s limit');
// Heat and hazards are real physics, not merely visual decoration.
const original=a.worlds[0];let hot={x:400,y:200,vx:0,vy:0,angle:0,fuel:100,heat:0,overheated:false};
for(let j=0;j<440;j++)a.physics(original,hot,a.DT,{fire:true,left:false,right:false},j*a.DT);
check(hot.overheated&&!hot.burn,'sustained thrust locks engine');check(hot.heat>0.4,'overheat hysteresis');
for(let j=0;j<160;j++)a.physics(original,hot,a.DT,{fire:false,left:false,right:false},j*a.DT);
a.physics(original,hot,a.DT,{fire:true,left:false,right:false},2);check(!hot.overheated&&hot.burn,'release to cool, thrust restored');
a.resetRun();let warn=a.hazardsAt(original,1.5)[0];check(warn&&!warn.active,'advance warning exists');a.set({x:warn.x,y:warn.y});a.hazardStep(1.5);check(a.read().ship.hull===2,'warning does not harm ship');
let h=a.hazardsAt(original,3.1)[0];check(h.active,'active debris');a.set({x:h.x,y:h.y,fuel:80});a.hazardStep(3.1);check(a.read().ship.hull===1&&a.read().ship.fuel===68&&a.read().damageHits===1,'first collision reduces hull and fuel');
a.hazardStep(3.2);check(a.read().ship.hull===1,'same hazard cannot double hit');
let h2=a.hazardsAt(original,10)[0];a.set({x:h2.x,y:h2.y});a.hazardStep(10);check(a.read().state==='crashed'&&a.read().ship.hull===0,'second hit causes hull breach');
a.resetRun();a.setStage(2);let vent=a.hazardsAt(a.worlds[2],4.3).find(h=>h.kind==='vent');check(vent&&vent.active,'ice vent activates');a.set({x:vent.x,y:vent.y-50});a.hazardStep(4.3);check(a.read().ship.hull===1,'ice vent collision is real');
a.resetRun();a.set({x:h.x+h.r+25,y:h.y});a.hazardStep(3.1);check(a.read().score===120&&a.read().ship.hull===2,'close call skill bonus');a.hazardStep(3.1);check(a.read().score===120,'close call cannot be farmed');
const booth=setup({booth:true});const b=booth.api;b.resetRun();b.setPaused(true);check(!b.read().paused,'booth cannot pause');b.boothTick(b.read().deadline-12345);check(b.read().remain<=12.3451,'wall clock deadline');b.boothTick(b.read().deadline+1);check(b.read().state==='end'&&b.read().remain===0,'deadline finish');check(b.todayScores().length===1,'expired run saved');b.boothTick(b.read().resultDeadline+1);check(b.read().state==='menu','automatic handoff');check(b.read().inputs.length===0&&b.read().ship===null&&b.read().capsule===null&&b.read().carrier===null,'all old flight state cleared');
const sameStorage=setup({booth:true,storage:booth.storage});check(sameStorage.api.todayScores().length===1,'second window shared local score');check(setup({storage:booth.storage}).api.todayScores().length===0,'practice and event boards isolated');
let ids=new Set();for(let k=0;k<100;k++){complete(b);let id=b.read().runId;check(!ids.has(id),'unique run ID');ids.add(id);b.boothTick(b.read().resultDeadline+1);check(b.read().state==='menu'&&b.read().inputs.length===0,'repeated handoff');}check(b.todayScores().length===101,'100 consecutive runs retained');
const denied=setup({failure:true,booth:true}).api;complete(denied);check(!denied.read().storageHealthy&&denied.todayScores().length===1,'storage failure fallback');
const legacyStorage={};legacyStorage[a.LEGACY_SCORE_KEY]=JSON.stringify([{name:'OLD',score:500,lands:1,crashes:0,time:Date.now()}]);const migrated=setup({storage:legacyStorage}).api;check(migrated.todayScores().length===0,'older easier edition not ranked with danger edition');complete(migrated);check(migrated.todayScores().length===1&&JSON.parse(legacyStorage[a.LEGACY_SCORE_KEY]).length===1,'older scores preserved but isolated');
console.log('PASS '+count+' assertions, 100 successive booth handoffs.');
// Exact roof collision geometry, shared by flight and capsule prediction.
const cave=a.worlds[2];
const baseShip={x:730,y:330,vx:0,vy:14,angle:0,fuel:70};
check(a.shipContact(cave,baseShip)?.rock,'direct vertical drop above cavern pad hits solid rock');
check(a.impact(cave,baseShip,a.shipContact(cave,baseShip)).reason==='CAVE ROCK IMPACT','ceiling contact reports cave impact');
check(!a.shipContact(cave,{...baseShip,x:505,y:454}),'left shaft is physically passable');
check(!a.shipContact(cave,{...baseShip,x:730,y:465}),'under-roof chamber is physically passable');
check(a.shipContact(cave,{...baseShip,x:650,y:438})?.rock,'stalactite intersects rotated ship outline');
check(a.shipContact(cave,{...baseShip,x:646,y:494})&&!a.shipContact(cave,{...baseShip,x:646,y:494}).rock,'stalagmite is real ground');
const roofRelease={...baseShip,x:cave.cargo,y:158,vy:15};
const blocked=a.forecastCapsule(cave,roofRelease);let rockPod={x:roofRelease.x,y:roofRelease.y+28,vx:0,vy:27,remaining:100,retro:false},rockResult='flying';for(let i=0;i<1800&&rockResult==='flying';i++)rockResult=a.stepCapsuleMotion(cave,rockPod,a.DT);
check(blocked.result==='lost'&&rockResult==='lost','capsule cannot pass through the roof; prediction matches actual physics');
const cmds=[-1,0,1].flatMap(d=>[false,true].map(fire=>({left:d===-1,right:d===1,fire})));
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function fly(w,o,kit=0){
 let s={x:w.startX,y:w.startY,vx:w.vx,vy:8,angle:0,...a.shipLoadout(w,kit),burn:false,heat:0,overheated:false},elapsed=0,hit=null,contacts=0,phase=0,steps=[];
 let ceiling=Math.min(...w.terrain.filter(p=>p.x>=Math.min(w.startX,w.pad)-10&&p.x<=Math.max(w.startX,w.pad)+10).map(p=>p.y))-o.clear;
 const cave=!!w.roof;
 for(let k=0;k<o.limit/o.step&&!hit;k++){
  let tx=w.pad,dy,dist=Math.abs(tx-s.x),alt=w.padY-21-s.y,vyTarget,vxTarget;
  if(cave){
   if(phase===0&&Math.abs(s.x-o.entry)<21&&s.y>240&&Math.abs(s.vx)<40)phase=1;
   if(phase===1&&s.y>o.level-12&&s.y<o.level+18&&Math.abs(s.x-o.entry)<28&&Math.abs(s.vy)<36)phase=2;
   if(phase===2&&Math.abs(s.x-w.pad)<24&&Math.abs(s.vx)<32&&s.y>430)phase=3;
   tx=phase<2?o.entry:w.pad;
   let ty=phase===0?285:phase===1||phase===2?o.level:w.padY-21;
   dist=Math.abs(tx-s.x);
   vxTarget=clamp((tx-s.x)*o.kx,-(phase===2?o.tunnel:o.maxvx),phase===2?o.tunnel:o.maxvx);
   vyTarget=clamp((ty-s.y)*o.ky,-42,phase===2?30:o.maxvy);
   if(phase===3&&dist<20)vyTarget=clamp(alt*.65,12,Math.min(35,w.maxVy-3));
  }else{
   vxTarget=clamp((tx-s.x)*o.kx,-o.maxvx,o.maxvx);
   const yTarget=dist>o.far?ceiling:ceiling+(w.padY-21-ceiling)*Math.max(0,1-dist/o.far);
   vyTarget=clamp((yTarget-s.y)*o.ky,-45,o.maxvy);if(dist<25)vyTarget=clamp(alt*.8,20,Math.min(53,w.maxVy-2))
  }
  let best=null,cost=Infinity;
  for(const command of cmds){let p={...s},h=null,danger=0;const horizon=cave&&phase>=1?o.caveH:o.horizon;for(let j=0;j<Math.round(horizon/a.DT);j++){a.physics(w,p,a.DT,command,elapsed+j*a.DT);h=a.shipContact(w,p);for(const z of a.hazardsAt(w,elapsed+j*a.DT)){if(z.active){let d=a.hazardDistance(p,z);danger=Math.max(danger,d<17?1e5:d<65?(65-d)*o.avoid:0)}}if(h)break}
   let c=danger+(p.vx-vxTarget)**2+1.2*(p.vy-vyTarget)**2+((!cave?dist<45:phase===3&&dist<45)?1300:140)*p.angle**2+(command.fire?4:0)+(p.overheated?2000:Math.max(0,p.heat-.83)*4500);
   if(h)c+=a.impact(w,p,h).ok?-1e6:1e6;if(c<cost){cost=c;best=command}
  }
  for(let j=0;j<Math.round(o.step/a.DT);j++){elapsed+=a.DT;a.physics(w,s,a.DT,best,elapsed);hit=a.shipContact(w,s);if(a.hazardContact(w,s,elapsed))contacts++;if(hit||s.x<18||s.x>982||s.y<-55)break;}
  if(k%20===0)steps.push([elapsed.toFixed(1),phase,s.x.toFixed(0),s.y.toFixed(0),s.vx.toFixed(0),s.vy.toFixed(0),s.fuel.toFixed(0),s.heat.toFixed(2)]);
  if(s.x<18||s.x>982||s.y<-55||s.fuel<=0)break;
 }
 return {ok:!!hit&&a.impact(w,s,hit).ok&&contacts===0,land:!!hit&&a.impact(w,s,hit).ok,contacts,elapsed,s,hit,phase,steps,o};
}
// Actual navigation from each original spawn point; no teleporting.
const configurations=[
 {horizon:.18,clear:58,maxvx:145,kx:1.3,ky:.9,far:70,maxvy:80,avoid:110,step:.125,limit:38},
 {horizon:.25,clear:28,maxvx:130,kx:1.3,ky:.9,far:45,maxvy:80,avoid:110,step:.125,limit:38},
 {entry:505,level:462,tunnel:80,caveH:.25,horizon:.25,clear:38,maxvx:110,kx:1.25,ky:1.3,far:70,maxvy:85,avoid:110,step:.1,limit:35},
 {horizon:.1970160029362887,clear:63.638581487350166,maxvx:94.36672311276197,kx:1.600784395588562,ky:1.629768357425928,far:18.46848793909885,maxvy:113.32302145659924,avoid:159.0045155514963,step:.1,limit:42}
];
let total=0;for(let i=0;i<configurations.length;i++){let w=a.worlds[i],r=fly(w,configurations[i]);check(r.land,w.name+' reachable from original spawn');check(r.contacts===0,w.name+' avoids all active hazards');if(w.roof)check(r.phase===3,'pilot traversed shaft and tunnel before landing');total+=r.elapsed;console.log(w.name+' completed in '+r.elapsed.toFixed(2)+'s; '+r.s.fuel.toFixed(1)+'% fuel; hazard contacts '+r.contacts);}
check(total+7<120,'four-world route fits event clock with transitions');console.log('PASS '+count+' total assertions; '+total.toFixed(2)+'s actual flight simulation.');

// Independent channels, device gesture unlock, quiet state transitions and persisted mute.
const snd=setup({audioSupport:true});const sa=snd.api,els=snd.el;
const ptr=(key,id)=>({pointerId:id,currentTarget:els[key],preventDefault(){}});
const graph=()=>sa.readAudio().flightAudio;
const gains=()=>[graph().main.gain.gain.value,graph().left.gain.gain.value,graph().right.gain.gain.value,graph().pod.gain.gain.value,graph().low.gain.value];
const quiet=()=>gains().every(v=>v===0);
check(sa.readAudio().sound&&sa.readAudio().audio===null,'sound intended on, no context before gesture');
els.start.onclick();sa.boothTick(sa.read().readyUntil);check(sa.readAudio().audio.state==='running'&&sa.readAudio().audio.resumes===1,'Start gesture unlocks audio');
check(graph().main.source.started&&graph().left.source.started&&graph().right.source.started&&graph().rumble.started,'all original sound sources started');
check(quiet(),'engines quiet without input');
sa.set({vx:0,angle:0});els.flightFire.events.pointerdown(ptr('flightFire',11));sa.update(sa.DT);sa.syncFlightAudio();check(gains()[0]>.3&&gains()[4]>.1&&gains()[1]===0&&gains()[2]===0,'main engine roar only during burn');
els.flightLeft.events.pointerdown(ptr('flightLeft',12));sa.update(sa.DT);sa.syncFlightAudio();check(gains()[0]>.3&&gains()[2]>.1&&gains()[1]===0,'separate side jet while main motor fires');
els.flightLeft.events.pointerup(ptr('flightLeft',12));els.flightFire.events.pointerup(ptr('flightFire',11));sa.update(sa.DT);sa.syncFlightAudio();check(gains()[0]===0&&gains()[4]===0,'main motor released');
sa.set({angle:0,vx:0,vy:0});els.flightRight.events.pointerdown(ptr('flightRight',13));sa.update(sa.DT);sa.syncFlightAudio();check(gains()[1]>.1&&gains()[2]===0&&gains()[0]===0,'other side jet has separate sound');
els.flightRight.events.pointerup(ptr('flightRight',13));sa.set({angle:0});els.flightFire.events.pointerdown(ptr('flightFire',14));sa.set({heat:.999,overheated:false});sa.update(sa.DT);sa.syncFlightAudio();check(sa.read().ship.overheated&&gains()[0]===0,'overheat stops sound as well as thrust');
sa.set({heat:0,overheated:false,fuel:0});sa.update(sa.DT);sa.syncFlightAudio();check(gains()[0]===0,'empty tank cannot play engine sound');
sa.set({fuel:80});sa.update(sa.DT);sa.syncFlightAudio();check(gains()[0]>.3,'fuel restored sound');sa.setPaused(true);check(quiet(),'pause immediately quiets all jets');sa.setPaused(false);
els.flightFire.events.pointerdown(ptr('flightFire',15));sa.update(sa.DT);sa.syncFlightAudio();els.sound.onclick();check(!sa.readAudio().sound&&graph().master.gain.value===0&&quiet(),'mute silences all channels');
check(!setup({audioSupport:true,storage:snd.storage}).api.readAudio().sound,'mute persisted after reload');
els.sound.onclick();sa.update(sa.DT);sa.syncFlightAudio();check(sa.readAudio().sound&&graph().master.gain.value>0&&gains()[0]>.3,'unmute restores running motor');
els.flightFire.events.pointerup(ptr('flightFire',15));sa.deployCapsule();sa.setCap({x:sa.worlds[0].cargo,y:sa.worlds[0].cargoY-80,vx:0,vy:75});sa.update(sa.DT);sa.syncFlightAudio();check(sa.read().capsule.retro&&gains()[3]>.05,'cargo retro thrust audible');
snd.doc.hidden=true;snd.doc.events.visibilitychange();sa.syncFlightAudio();check(quiet(),'backgrounding silences audio');
sa.menu();check(quiet(),'menu quiet');
const v=a.worlds[1],n=a.worlds[2],first=a.worlds[0];
const ci=a.worlds[3];check(ci.g>n.g&&ci.width===72&&ci.maxVy===38&&ci.maxVx===18&&Math.abs(ci.maxAngle*180/Math.PI-6)<1e-9,'Cindra is tighter than Nivalis');
check(first.g<v.g&&v.g<n.g&&first.width>v.width&&v.width>n.width,'graduated gravity and landing width');
check(first.maxVy>v.maxVy&&v.maxVy>n.maxVy&&first.maxVx>v.maxVx&&v.maxVx>n.maxVx&&first.maxAngle>v.maxAngle&&v.maxAngle>n.maxAngle,'graduated landing tolerances');
// v0.14 retains routes but tightens the second world's landing envelope.
check(v.width===96&&v.maxVy===52&&v.maxVx===29&&Math.abs(v.maxAngle*180/Math.PI-9.5)<1e-9,'Vestra exact revised tolerances');
check(first.width===118&&first.maxVy===61&&first.maxVx===37&&n.width===94&&n.maxVy===51&&n.maxVx===28,'other worlds unchanged');
const target={x:v.pad,y:v.padY-21,vx:0,vy:30,angle:0};
const oldV={...v,width:98,maxVy:54,maxVx:30,maxAngle:10*Math.PI/180};
for(const [attribute,value] of [['x',v.pad+26],['vy',53],['vx',29.5],['angle',9.75*Math.PI/180]]){
 const near={...target,[attribute]:value};
 check(a.impact(oldV,near).ok&&!a.impact(v,near).ok,'former Vestra marginal landing now rejected: '+attribute);
}
check(a.impact(v,{...target,x:v.pad+25,vy:52,vx:29,angle:v.maxAngle}).ok,'revised limits remain inclusive');
check(a.SCORE_KEY==='descent-relay-ghost-scores-v9'&&a.LEGACY_SCORE_KEY==='descent-relay-ghost-scores-v8','previous leaderboard and ghost remain isolated');

check(a.surface(v,456)<v.padY-300&&a.surface(v,264)<v.padY-130,'real canyon walls require controlled descent');
console.log('PASS '+count+' assertions including audio routing and graduated canyon difficulty.');
// Booth regression tests for dedicated event stations and compact screens.
const station=setup({booth:true}),st=station.api;
station.window.matchMedia=()=>({matches:true});
check(station.el.modeToggle.disabled&&!station.el.modeToggle.onclick,'dedicated booth cannot drift into practice');
complete(st);
station.doc.getElementById('pilot').value='Pilot 21';
station.el.boardBtn.onclick();
check(station.doc.body.classList.contains('board-mode'),'mobile score board opens');
st.boothTick(st.read().resultDeadline+5);
check(!station.doc.body.classList.contains('board-mode')&&st.read().state==='menu'&&station.el.boardBtn.textContent==='Scores','handoff exits scoreboard');
check(st.todayScores()[0].name==='PILOT 21'&&st.todayScores().length===1,'handoff saves pilot once');
station.el.start.onclick();st.boothTick(st.read().readyUntil);check(st.read().stage===0&&st.read().remain===120&&st.read().boothMode,'new event at full duration');
st.set({x:5,y:100,vx:0});st.update(st.DT);
check(st.read().state==='crashed'&&station.el.feedback.textContent.includes('OUT OF BOUNDS'),'correct boundary feedback');
const fresh=setup();fresh.el.modeToggle.onclick();check(fresh.api.read().boothMode,'standard page can opt into event');fresh.el.modeToggle.onclick();check(!fresh.api.read().boothMode,'practice option remains');
const broken={[a.SCORE_KEY]:'{not valid JSON'};const recovery=setup({storage:broken});complete(recovery.api);
check(!recovery.api.read().storageHealthy&&recovery.api.todayScores().length===1&&broken[a.SCORE_KEY]==='{not valid JSON','preserve damaged storage, run safely in memory');
recovery.api.persistScore('\u202e  abc\u0007');check(recovery.api.todayScores()[0].name==='ABC','sanitize score names');
const interrupted=setup();interrupted.api.resetRun();interrupted.api.set({burn:true,jet:1});interrupted.api.setPaused(true);
check(!interrupted.api.read().ship.burn&&!interrupted.api.read().ship.jet,'no stale engine during pause');
// Keep the shipped game and the two editable source files in sync.
const readFile = name => fs.readFileSync(path.join(__dirname, '..', name),'utf8');
check(readFile('src/index.html').replace('// @include approach.js',()=>readFile('src/approach.js').trimEnd())===readFile('dist/index.html'),'rebuild the offline game');
const {api:landing}=setup();
landing.resetRun();
for(const [i,w] of landing.worlds.entries()) {
  landing.setStage(i);
  const base={x:w.pad,y:w.padY-21-50,vx:0,vy:20,angle:0};
  const show=p=>{landing.set({...base,...p});return landing.activeApproach()};
  check(landing.padGuide(show({}))==='CENTERED','centered on pad');
  check(landing.padGuide(show({x:w.pad-5}))==='CENTER → 0.5 m','right offset within pad');
  check(landing.padGuide(show({x:w.pad+6}))==='CENTER ← 0.6 m','left offset within pad');
  const tol=w.width/2-23;
  check(!show({y:w.padY-121})&&!show({y:w.padY-122}),w.name+' at or above 10 m');
  check(show({y:w.padY-120.999}).safe,w.name+' below 10 m');
  check(!show({x:w.pad+171})&&!show({y:w.padY-16}),w.name+' outside approach zone');
  for(const [k,limit,sign,cue] of [
    ['vy',w.maxVy,1,'BRAKE'],['vy',-2,-1,'COAST'],
    ['vx',w.maxVx,1,'DRIFT RIGHT'],['vx',-w.maxVx,-1,'DRIFT LEFT'],
    ['angle',w.maxAngle,1,'LEVEL OUT'],['angle',-w.maxAngle,-1,'LEVEL OUT'],
    ['x',w.pad+tol,1,'PAD LEFT'],['x',w.pad-tol,-1,'PAD RIGHT']
  ]) {
    const exact=show({[k]:limit});
    check(exact.safe&&exact.cue==='ON TARGET'&&landing.impact(w,landing.read().ship).ok,w.name+' inclusive '+k);
    const past=show({[k]:limit+sign*.00001});
    check(!past.safe&&past.cue===cue&&!landing.impact(w,landing.read().ship).ok,w.name+' over limit '+cue);
    if(k==='x')check(past.descent&&past.tilt&&past.drift&&!past.aligned,'off-pad warning is independent');
  }
  check(show({vy:w.maxVy,angle:w.maxAngle,vx:-w.maxVx,x:w.pad-tol}).safe,'combined exact limits');
  check(!landing.impact(w,landing.read().ship,{pad:false,rock:true}).ok,'physical obstacles still override instruments');
  landing.setPaused(true);check(!landing.activeApproach(),'hide on pause');landing.setPaused(false);
  check(landing.activeApproach().safe,'restore after resume');
  landing.menu();check(!landing.activeApproach(),'hide at menu');landing.resetRun();
  check(!landing.activeApproach(),'no stale panel on restart');
}
check(landing.approachValue(-2.80001,false)==='−2.9','unsafe left drift');
check(landing.approachValue(5.10001,false)==='+5.2','unsafe descent');
check(landing.approachValue(9.0001,false,0)==='+10','unsafe tilt');
check(landing.approachValue(-.001,true)==='0.0','no signed zero');
// Cargo upgrades affect both the event deadline and the pauseable practice clock.
function dropAtTarget(api,world) {
  api.set({x:world.cargo,y:world.cargoY-86,vx:0,vy:0,angle:0});
  check(api.forecastCapsule(world,api.read().ship).result==='delivered','drop preview '+world.name);
  api.deployCapsule();
  for(let j=0;j<400 && api.read().capsule.state==='flying';j++)api.updateCapsule(world,api.DT);
  check(api.read().capsule.state==='delivered','actual delivery '+world.name);
}
const realTime=Date.now;
try{
  let clock=1800000000000;
  Date.now=()=>clock;
  for(const booth of [true,false]){
    const cargo=setup({booth}),api=cargo.api;
    api.resetRun();const initial=api.read().deadline;
    for(const [i,world] of api.worlds.entries()){
      api.setStage(i);dropAtTarget(api,world);
      const r=api.read(),total=(i+1)*10;
      check(r.deadline===initial+total*1000&&r.remain===120+total,'time added exactly once');
      check(r.score===600*(i+1),'points added exactly once');
      api.updateHUD();
      check(cargo.el.bonus.textContent==='+10s'&&cargo.el.deploy.disabled,'visible bonus and release lock');
      api.setStage(i);api.deployCapsule();api.updateCapsule(world,api.DT);
      check(api.read().capsule.state==='delivered'&&api.read().deadline===r.deadline&&api.read().score===r.score,'no repeat drop on respawn');
    }
    if(booth){
      api.boothTick(initial+39999);check(api.read().state==='play'&&api.read().remain>0,'old deadline extended');
      api.boothTick(initial+40000);check(api.read().state==='end','160 second hard stop');
    }else{
      api.setPaused(true);api.update(1);check(api.read().remain===160,'paused bonus retained');
      api.setPaused(false);api.update(api.DT);check(Math.abs(api.read().remain-160+api.DT)<1e-6,'bonus counts down');api.finish();
    }
    check(api.todayScores()[0].bonusSeconds===40&&api.todayScores()[0].cargo===4,'bonus recorded');
    api.menu();api.resetRun();
    check(api.read().remain===120&&api.read().score===0&&api.read().capsule.state==='attached','new run resets rewards');
    const w=api.worlds[0];
    api.deployCapsule();api.setCap({x:w.pad,y:w.padY-12,vx:0,vy:0});api.updateCapsule(w,api.DT);
    check(api.read().capsule.state==='grounded'&&api.read().remain===120&&api.read().score===0,'no bonus on wrong pad');
    api.setStage(0);api.deployCapsule();api.setCap({x:w.cargo,y:w.cargoY-12,vx:0,vy:95});api.updateCapsule(w,api.DT);
    check(api.read().capsule.state==='lost'&&api.read().remain===120&&api.read().score===0,'no reward for hard impact');
    api.setStage(0);dropAtTarget(api,w);api.set({x:5,y:100});api.update(api.DT);
    for(let n=0;n<145;n++)api.update(api.DT);
    check(api.read().state==='play'&&api.read().capsule.state==='delivered'&&api.read().score===400,'actual crash cannot farm capsule');
  }
  const end=setup({booth:true}).api;end.resetRun();const w=end.worlds[0];
  end.deployCapsule();end.setCap({x:w.cargo,y:w.cargoY-12,vy:0,vx:0});
  clock=end.read().deadline;end.updateCapsule(w,end.DT);end.boothTick(clock);
  check(end.read().state==='end'&&end.read().score===0,'no resurrection at deadline');
}finally{Date.now=realTime}
for(const [i,name,extra,heat,hull] of [[0,'Stock',0,1,2],[1,'Armor',-8,1,3],[2,'Cooler',-6,.75,2],[3,'Tank',12,1.2,2]]){
  const demo=setup({booth:true}),api=demo.api;
  demo.el['kit'+i].onclick();
  check(api.read().state==='menu'&&api.read().deadline===0,'selection is untimed');
  demo.el.start.onclick();api.boothTick(api.read().readyUntil);
  api.selectKit((i+1)%4);
  for(const [j,w] of api.worlds.entries()){
    api.setStage(j);
    const s=api.read().ship;
    check(s.kit===i&&s.fuel===w.initialFuel+extra&&s.hull===hull,name+' spawn '+w.name);
    api.physics(w,s,api.DT,{fire:true},0);
    check(Math.abs(s.heat-.29*heat*api.DT)<1e-9,name+' thermal curve');
    if(j<configurations.length){const path=fly(w,configurations[j],i);
    check(path.ok&&path.s.fuel>0,name+' route '+w.name);}
  }
  api.finish();check(api.todayScores()[0].loadout===name,'result stores build');
  api.menu();api.resetRun();check(api.read().ship.kit===0,'neutral booth handoff');
}
const plated=setup();plated.el.kit1.onclick();plated.api.resetRun();
for(const time of [3.1,10]){
  const threat=plated.api.hazardsAt(plated.api.worlds[0],time).find(e=>e.active);
  plated.api.set({x:threat.x,y:threat.y});plated.api.hazardStep(time);
}
check(plated.api.read().ship.hull===1&&plated.api.read().state==='play','armor absorbs second hazard');
plated.api.menu();plated.api.resetRun();check(plated.api.read().ship.kit===1,'practice keeps kit on retry');

// A continuous event with steering, thrust and release inputs only, starting at the original spawns.
// Each pair encodes an input mask (left 1, right 2, thrust 4, drop 8) and the number of physics ticks.
const tape=JSON.parse(readFile('tests/cargo-inputs.json')).map(row=>row.flatMap(([mask,n])=>Array(n).fill(mask)));
const relay=setup({booth:true}).api;
try{
  let clock=1800000000000;
  Date.now=()=>clock;
  relay.resetRun();
  let current=-1,index=0;
  for(let i=0;i<120*90;i++){
    const r=relay.read();
    if(r.state==='end')break;
    if(current!==r.stage){current=r.stage;index=0}
    if(r.state==='play'){
      const control=tape[current][index++]||0;
      for(const [key,mask] of [['left',1],['right',2],['fire',4]]){
        if(r.inputs.includes(key)!==Boolean(control&mask))relay.setInput(key,'test',Boolean(control&mask));
      }
      if(control&8)relay.deployCapsule();
    }
    clock+=1000*relay.DT;
    relay.boothTick(clock);
    relay.update(relay.DT);
  }
  const final=relay.todayScores()[0];
  check(relay.read().state==='end'&&final?.lands===4&&final.crashes===0,'continuous input replay lands all worlds');
  check(final.cargo===4&&final.bonusSeconds===40&&final.hits===0,'all drops and no hits during real flight');
  check(Math.abs(relay.read().remain-(160-(clock-1800000000000)/1000))<.02,'elapsed clock includes every delivery');
  console.log('Input replay completed with '+final.score+' points, 4 deliveries, 4 landings, 0 crashes.');
}finally{Date.now=realTime}
console.log('PASS '+count+' assertions including cargo time, loadouts and 16 search routes and four full replays.');

// 0.13. Exercise the real start path and allow steering during the untimed countdown.
try {
 let clock=1800000000000;Date.now=()=>clock;
 const storage={},station=setup({booth:true,storage}),q=station.api;
 station.el.start.onclick();const launch=q.read();
 check(launch.readyUntil===clock+3000&&launch.deadline===clock+123000,'event clock excludes prep');
 q.setInput('fire','p1',true);q.setInput('right','p2',true);q.deployCapsule();q.attemptDock();
 for(let i=0;i<360;i++)q.update(q.DT);
 check(q.read().remain===120&&q.read().ship.fuel===launch.ship.fuel&&q.read().ship.x===launch.ship.x&&q.read().capsule.state==='attached','no early control effects');
 clock+=3000;q.boothTick(clock);q.update(q.DT);
 check(q.read().ship.angle>0&&q.read().ship.burn,'two holds engage on go');
 clock+=136001;station.doc.events.visibilitychange();
 check(q.read().state==='menu'&&q.todayScores().length===1,'expired hidden run returns immediately');
 for(let kit=0;kit<4;kit++){
  const instance=setup({booth:true,storage}),v=instance.api;
  v.selectKit(kit);instance.el.start.onclick();clock+=3000;v.boothTick(clock);
  check(v.read().ship.kit===kit,'selected kit '+kit);
  check(!!v.read().ghost===!!kit,'ghost available only after completed flight');
  let current=-1,j=0;
  for(let n=0;n<10000;n++){
   const r=v.read();if(r.state==='end')break;
   if(current!==r.stage){current=r.stage;j=0}
   if(r.state==='play'){
    const control=tape[current][j++]||0;
    for(const [key,mask] of [['left',1],['right',2],['fire',4]])v.setInput(key,'tape',!!(control&mask));
    if(control&8)v.deployCapsule()
   }
   clock+=1000*v.DT;v.boothTick(clock);v.update(v.DT);
  }
  const f=v.read(),g=v.bestGhost();
  check(f.lands===4&&f.crashes===0&&f.damageHits===0&&f.score===11585,'equal score at identical burn '+kit);
  check(g?.score===11585&&g.splits.length===4&&g.splits[3]>g.splits[2]&&g.traces.every(l=>l.length>80),'complete ghost recorded');
  check(f.ghostSaved===(kit===0),'ties do not replace ghost');
  check(!('name' in g)&&!('id' in g),'no nickname or identifier saved');
  console.log('Kit '+kit+' / '+f.score+' pts / '+g.traces.map(l=>l.length).join(', ')+' trace points');
 }
 check(!setup({storage}).api.bestGhost(),'mode isolation');
 const next=setup({booth:true,storage});next.el.ghostBtn.onclick();next.api.resetRun();check(!next.api.read().ghost,'ghost toggle');
 next.api.menu();next.api.resetRun();check(!!next.api.read().ghost,'event default reset');
 clock+=86400000;check(!q.bestGhost(),'next day reset');
 storage[q.ghostKey()]='{';check(!q.bestGhost(),'invalid ghost ignored');
 const ship={x:q.worlds[0].pad,vy:10,fuel:22,fuelSpent:27};
 check(q.landingPoints(q.worlds[0],ship)===q.landingPoints(q.worlds[0],{...ship,fuel:100}),'refuel does not create efficiency points');
}finally{Date.now=realTime}
// Measure continuous safe release steps around the recorded release, without deploying.
for(let i=0;i<4;i++){
 const v=setup().api;v.resetRun();v.setStage(i);const w=v.worlds[i],drop=tape[i].findIndex(c=>c&8);
 let first=0,end=0;
 for(let j=0;j<tape[i].length;j++){
  const r=v.read(),safe=v.forecastCapsule(w,r.ship).result==='delivered';
  if(j<=drop&&!safe)first=j+1;
  if(j>=drop&&!safe){end=j;break}
  for(const [key,mask] of [['left',1],['right',2],['fire',4]])v.setInput(key,'path',!!(tape[i][j]&mask));
  v.update(v.DT)
 }
 const steps=end-first;console.log(w.name+' delivery window on reference route '+steps+'/120 s');
 check(steps===[79,101,68,67][i],w.name+' release window');
}
console.log('PASS '+count+' total assertions.');
// No-music candidate: no embedded audio bytes, decoder, media playback or time-triggered buffers.
// Existing tests above continue verifying the original procedural flight/impact sound graph.
{
 const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
 check(!/CUE_MP3|cueBuffer|cueSource|decodeCue|stopCue|syncCue|decodeAudioData/.test(html),'countdown soundtrack mechanism absent from shipped HTML');
 check(!/data:(?:audio|video)|<audio\b|<video\b|new\s+Audio\s*\(/i.test(html),'no embedded recording or HTML audio player');
 let clock=1800000000000;
 try{
  Date.now=()=>clock;
  const sources=[],oscillators=[];let decodes=0;
  class EffectsOnlyAudio extends FakeAudio{
   decodeAudioData(){decodes++;throw Error('unexpected recording decoder')}
   createBufferSource(){const n=super.createBufferSource();sources.push(n);return n}
   createOscillator(){const n=super.createOscillator();oscillators.push(n);return n}
  }
  const demo=setup({booth:true,audioSupport:true}),v=demo.api;demo.window.AudioContext=EffectsOnlyAudio;
  const fx=()=>v.readAudio().flightAudio;
  const levels=()=>[fx().main.gain.gain.value,fx().left.gain.gain.value,fx().right.gain.gain.value,fx().pod.gain.gain.value,fx().low.gain.value];
  const effectsOnly=()=>decodes===0&&sources.length===4&&sources.every(n=>n.started&&n.loop&&n.buffer===sources[0].buffer);
  demo.el.start.onclick();clock+=3000;v.boothTick(clock);v.syncFlightAudio();
  check(effectsOnly()&&oscillators.length===1&&levels().every(x=>x===0),'only original four looped noise sources and rumble after Start');
  clock+=106000;v.boothTick(clock);v.updateHUD();v.syncFlightAudio();v.syncFlightAudio();
  check(v.read().remain===14&&effectsOnly()&&oscillators.length===1&&levels().every(x=>x===0),'14 second warning is visual only without active inputs');
  v.set({angle:0,vx:0,vy:0});v.setInput('fire','test:main',true);v.setInput('left','test:left',true);v.update(v.DT);v.syncFlightAudio();
  check(effectsOnly()&&levels()[0]>.3&&levels()[2]>.1&&levels()[4]>.1,'original motor and side jet work below 15s without recordings');
  v.setInput('fire','test:main',false);v.setInput('left','test:left',false);v.update(v.DT);v.syncFlightAudio();
  const w=v.worlds[0];
  v.setCap({state:'flying',x:w.cargo,y:w.cargoY-12,remaining:30,vy:1,vx:0});
  v.updateCapsule(w,v.DT);v.syncFlightAudio();
  check(effectsOnly()&&v.read().remain>=23.9&&v.read().remain<=24,'cargo still adds ten seconds and creates no recording');
  clock+=10000;v.boothTick(clock);v.update(v.DT);v.syncFlightAudio();
  check(effectsOnly()&&levels().every(x=>x===0),'return to last 15s without input has no music');
  demo.el.sound.onclick();check(!v.readAudio().sound&&effectsOnly()&&fx().master.gain.value===0,'existing mute silences effects');
  demo.el.sound.onclick();v.syncFlightAudio();check(v.readAudio().sound&&effectsOnly()&&fx().master.gain.value>0,'existing unmute restores effects only');
  demo.window.events.blur();v.syncFlightAudio();check(effectsOnly()&&levels().every(x=>x===0),'blur clears all flight effect levels');
  demo.window.events.focus();v.syncFlightAudio();v.finish();
  check(effectsOnly()&&levels().every(x=>x===0),'finish leaves only silent procedural channels');
 }finally{Date.now=realTime}
}
console.log('PASS '+count+' assertions including no-music verification and retained flight effects.');

// NM2: simulate pointer capture failure and an outside pointerup/cancel at window capture phase.
{
 const station=setup({booth:true,audioSupport:true}),v=station.api,e=station.el,win=station.window;
 e.start.onclick();v.boothTick(v.read().readyUntil);
 const ptr=(key,id)=>({pointerId:id,currentTarget:e[key],preventDefault(){}});
 const tick=()=>{v.update(v.DT);v.syncFlightAudio()};
 const motor=()=>v.readAudio().flightAudio.main.gain.gain.value;
 e.flightFire.setPointerCapture=()=>{throw Error('capture unavailable')};
 e.flightFire.events.pointerdown(ptr('flightFire',51));e.flightLeft.events.pointerdown(ptr('flightLeft',52));tick();
 check(v.read().inputs.includes('fire')&&v.read().inputs.includes('left')&&v.read().ship.burn&&motor()>.3,'failed capture still accepts concurrent flight controls');
 win.events.pointerup?.(ptr('flightFire',51));tick();
 check(!v.read().inputs.includes('fire')&&v.read().inputs.includes('left')&&!v.read().ship.burn&&motor()===0,'outside release stops only released engine despite capture failure');
 win.events.pointercancel?.(ptr('flightLeft',52));tick();
 check(v.read().inputs.length===0,'outside cancel releases remaining pointer');
 check(win.eventOptions.pointerup===true&&win.eventOptions.pointercancel===true,'global pointer fallback uses capture phase');
 e.flightFire.events.pointerdown(ptr('flightFire',53));e.flightFire.events.pointerdown(ptr('flightFire',54));
 win.events.pointerup(ptr('flightFire',53));e.flightFire.events.pointerup(ptr('flightFire',53)); // both listeners can see same event
 check(v.read().inputs.includes('fire'),'duplicate release preserves second pointer on same control');
 v.setInput('fire','key:Space',true);
 win.events.pointercancel(ptr('flightFire',54));
 check(v.read().inputs.includes('fire'),'pointer cancel does not release keyboard source');
 v.setInput('fire','key:Space',false);
 check(v.read().inputs.length===0,'keyboard release clears final source');
 e.flightRight.events.pointerdown(ptr('flightRight',55));e.flightRight.events.lostpointercapture(ptr('flightRight',55));
 check(v.read().inputs.length===0,'button lostpointercapture continues to release');
 win.events.pointerup(ptr('flightRight',999));win.events.pointercancel(ptr('flightRight',55));
 check(v.read().inputs.length===0,'unrelated or duplicate pointer release is idempotent');
}
console.log('PASS '+count+' assertions including outside pointer release fallback.');

// The Cindra practice leaderboard must preserve its isolated mode on desktop.
{const p=setup({cindra:true});let opened; p.window.matchMedia=()=>({matches:false});p.window.open=(url)=>{opened=new URL(url)};p.el.boardBtn.onclick();check(p.api.worlds.length===1&&p.api.SCORE_KEY.endsWith("-cindra"),"Cindra single-world isolated practice");check(opened.searchParams.get("mode")==="cindra"&&opened.hash==="#leaderboard","desktop Cindra spectator board preserves mode");}
console.log("PASS "+count+" assertions including Cindra practice leaderboard.");
