'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync((process.argv[2]||require('node:path').join(__dirname,'../dist/index.html')),'utf8').split('<script>')[1].split('</script>')[0];
const texts=[], canvases=[];
function context(name){return new Proxy({name,fillText:(text,x,y)=>texts.push({name,text,x,y}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),measureText:v=>({width:String(v).length*8}),createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:()=>{},set:(o,k,v)=>(o[k]=v,true)})}
const main=context('main');
class Element{constructor(){this.style={};this.classList={toggle(){},add(){},remove(){},contains(){return false}};this.value='';this.events={};this.hidden=false;this.textContent='';this.width=100;this.height=100} addEventListener(k,v){this.events[k]=v}setAttribute(){} replaceChildren(){}append(){}matches(){return false}getBoundingClientRect(){return{width:390,height:500,left:0,top:0}}}
let el={};const doc={getElementById:id=>el[id]||(el[id]=new Element()),body:new Element(),createElement:tag=>{const e=new Element();if(tag==='canvas'){e.getContext=()=>e.c||(e.c=context('cache-'+canvases.length));canvases.push(e)}return e},addEventListener(){}};
doc.getElementById('game').getContext=()=>main;
const window={addEventListener(){},open(){},devicePixelRatio:1};
const ls={getItem(){return null},setItem(){}};
const api=new Function('document','window','localStorage','location','requestAnimationFrame','setInterval','BroadcastChannel',src+'\nreturn {worlds,resetRun,drawLandscape,grantCargo,reset:()=>{stageDelivered.clear()},setStage:i=>{stage=i;spawn()},read:()=>({stage,score,remain}),draw,updateHUD}')(doc,window,ls,{hash:'',href:'http://localhost/'},()=>1,()=>1,undefined);
const labels=()=>texts.filter(x=>x.text==='CARGO +10s'||x.text==='+10s · +600');
let n=0;function check(v,m){assert.ok(v,m);n++}
api.resetRun();texts.length=0;api.drawLandscape(api.worlds[0]);
check(labels().some(x=>x.text==='CARGO +10s'),'initial pad label visible');
const cached=canvases.length;api.grantCargo();texts.length=0;api.drawLandscape(api.worlds[0]);
check(labels().some(x=>x.text==='+10s · +600'),'live label changes immediately after cargo grant without stale cache');
check(canvases.length===cached,'does not repaint expensive cached geology on cargo change');
texts.length=0;api.resetRun();api.drawLandscape(api.worlds[0]);
check(labels().some(x=>x.text==='CARGO +10s'),'new pilot label resets without stale prior cargo status');
check(canvases.length===cached,'same-world cache survives new pilot');
for(let i=1;i<api.worlds.length;i++){api.setStage(i);texts.length=0;api.drawLandscape(api.worlds[i]);check(labels().some(x=>x.text==='CARGO +10s'),'other world shows initial label');const c=canvases.length;api.grantCargo();texts.length=0;api.drawLandscape(api.worlds[i]);check(labels().some(x=>x.text==='+10s · +600'),'other world live reward label');check(canvases.length===c,'other world reward avoids cache rebuild')}
console.log('PASS '+n+' visual state/caching assertions; Canvas call recording, no physical device.');
