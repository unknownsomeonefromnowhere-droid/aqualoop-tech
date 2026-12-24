'use strict';
window.createViewer=async function(geometry){
const cv=$('cv'),g=cv.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true}),nodes=[];
let mode=0,spin=.29,tilt=.24,zoom=1,panX=0,panY=0,xray=false,pr,uni={};
async function setup(){

function shader(type,src){let sh=g.createShader(type);g.shaderSource(sh,'#version 300 es\n'+src);g.compileShader(sh);if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));return sh}
pr=g.createProgram();g.attachShader(pr,shader(g.VERTEX_SHADER,`precision highp float;
layout(location=0) in vec3 p; layout(location=1) in vec3 n;
uniform float factor;uniform float depth;uniform mat3 cam;uniform vec3 mid;uniform vec2 sc;uniform vec2 pan;
out vec3 nor;out vec3 xyz;
void main(){vec3 v=cam*(p/factor-mid);gl_Position=vec4(v.xy*sc+pan,-v.z*depth,1.);nor=cam*n;xyz=p/factor;}`));
g.attachShader(pr,shader(g.FRAGMENT_SHADER,`precision highp float;
in vec3 nor;in vec3 xyz;uniform vec4 col;uniform float metal;uniform float grain;out vec4 outp;
void main(){vec3 n=normalize(nor);float f=pow(1.-abs(n.z),3.);
vec3 l=normalize(vec3(-.45,.85,.65));vec3 h=normalize(vec3(-.35,.57,1.3));
float spec=pow(max(0.,dot(n,h)),36.)*.23+pow(max(0.,dot(n,normalize(vec3(.88,.36,.48)))),15.)*.14;
float light=.59+.32*max(0.,dot(n,l))+.11*n.y+.085*max(n.x,0.);
float no=fract(sin(dot(floor(xyz*50000.),vec3(38.11,27.7,16.1)))*750.1);
vec3 rgb=col.rgb*(light+grain*no)+vec3(spec*(.4+metal)+.068*f+.062*metal*max(n.y,0.));
outp=vec4(rgb,col.a);}`));
g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));g.useProgram(pr);
for(let k of ['factor','depth','cam','mid','sc','pan','col','metal','grain'])uni[k]=g.getUniformLocation(pr,k)
for(const [asset,b64] of Object.entries(geometry)){
const bin=Uint8Array.from(atob(b64),v=>v.charCodeAt(0)), stream=new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'));
const raw=new Uint8Array(await new Response(stream).arrayBuffer()),size=new DataView(raw.buffer).getUint32(0,true),D=JSON.parse(new TextDecoder().decode(raw.subarray(4,4+size)));

const rawBuffer=raw.slice(4+size);
const buf=g.createBuffer(),ix=g.createBuffer();g.bindVertexArray(null);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ix);g.bufferData(g.ELEMENT_ARRAY_BUFFER,rawBuffer,g.STATIC_DRAW);g.bindBuffer(g.ARRAY_BUFFER,buf);
const scale=asset==='Small'?1000000:2500;
for(let [key,group,pos,nor,at,count,color,a,metal] of D){
 
 const vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ix);
 g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.SHORT,false,0,pos);
 g.enableVertexAttribArray(1);g.vertexAttribPointer(1,3,g.BYTE,true,0,nor);
 nodes.push({key,group,asset,vao,count,at,c:color.map(t=>t/255),a,metal,scale})
}
g.bufferData(g.ARRAY_BUFFER,rawBuffer,g.STATIC_DRAW)
}
g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.CULL_FACE)
}
function draw(){
 if(!pr||!g||!$('model').open)return;
 const R=cv.getBoundingClientRect(),dpr=Math.min(devicePixelRatio,2);if(!R.width)return;
 if(cv.width!==Math.round(R.width*dpr))cv.width=Math.round(R.width*dpr);if(cv.height!==Math.round(R.height*dpr))cv.height=Math.round(R.height*dpr);g.viewport(0,0,cv.width,cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 let cs=Math.cos(spin),ss=Math.sin(spin),ct=Math.cos(tilt),st=Math.sin(tilt);
 g.uniformMatrix3fv(uni.cam,false,[cs,-ss*st,ss*ct,0,ct,st,-ss,-cs*st,ct*cs]);


 const cfg=[
 [[1.25,1.195,-.42],2.79,2.91],
 [[1.17,xray?1.364:1.255,-.403],xray?.98:.92,1.44],
 [[1.06,xray?1.37:1.23,-.35],xray?.47:.31,.863],
 [[.6695,1.23175,-.3675],.052,.061],
 [[.736,.54,-.35],1.29,1.49],
 [[1.112,1.05,-.40],.82,1.20],
 [[0,0,0],.004,.004],[[2.00,.676,-.42],.465,.61]][mode]
 g.uniform1f(uni.factor,mode===6?1000000:2500);g.uniform1f(uni.depth,.85/cfg[2]);
let scale=zoom*Math.min((R.height-36)/cfg[1],(R.width-26)/cfg[2])*2
 g.uniform2f(uni.sc,scale/R.width,scale/R.height);g.uniform2f(uni.pan,panX,panY)
 let a=[],b=[]
 for(let o of nodes){

 if(o.asset!==(mode===6?'Small':'Core'))continue
 let k=o.key,h=o.group,alpha=o.a,color=o.c,dz=0
 if(mode===0&&xray){
   if(!k.startsWith('Photo'))alpha=.095
   if(['HD','TI'].includes(h))continue
   if(h==='LT')alpha=.28
   if(h==='TR')alpha=.39
 }
 if(mode===1){
   if(!k.startsWith('Photo'))continue
   if(h==='TI'||k.startsWith('PhotoLoop'))continue
   if(xray){
    if(h==='HD')continue
    if(h==='LT')dz=k==='PhotoShield'?.156:.248
    if(h==='MC'||h==='MW')dz=.093
    if(k==='PhotoTray')alpha=.48
    if(k.startsWith('PhotoRail'))alpha=.24
    if(k.startsWith('PhotoPCB'))alpha=.36
    if(k.startsWith('PhotoOptic')){color=[.50,.60,.68];alpha=.60}
    if(k==='PhotoShield')alpha=.19
    if(k.startsWith('PhotoLED'))color=[.53,.34,.86]
   }
 }
 if(mode===2&&!k.startsWith('PhotoCell2'))continue
 if(mode===2&&xray){
    const layer=k.slice(10)
    dz=({Grid:0,Back:.036,Film:.074,Shell:.11,Water:.147,OuterSeal:.181,InnerSeal:.213,Lens:.247,Retainer:.277,PlugA:.298,PlugB:.298,SampleA:.278,SampleB:.278,Cap:.298,Vent:.278})[layer]??.279
    if(layer==='Back')color=[.5,.56,.59]
    if(layer==='Film')color=[.95,.98,.97]
    if(layer.startsWith('Hook')||layer.startsWith('Snap'))continue
 }
 if(mode===3&&xray&&!['Air','Catalyst','OuterSeal','InnerSeal','PlugA'].includes(k))alpha=.135
 if(mode===4){
  if(!/^(UF|BW|WP|Hold|Waste)/.test(k))continue
  if(xray){
   if(['UF','BWNetCup0','BWNetCup1','BWNetV','BWFeedV','BWDrainV'].includes(k))alpha=.19
   if(k.startsWith('BWTank')||k.startsWith('BWMount')||k.startsWith('BWBracket')||k.startsWith('Hold')||k.startsWith('Waste'))alpha=.13
   if(k==='UFBundle'){color=[.31,.52,.60];alpha=.4}
   if(k.startsWith('WP'))color=k.startsWith('WP1')?[.6,.2,.84]:[.90,.55,.05]
  }
  if(['BWReverse','BWForward','BWOut','BWSuction'].includes(k))color=[.02,.63,.6]
 }
 if(mode===7){
   if(h!=='RM'&&!/^Rec(Trough|Side|WSeal|Weir$)/.test(k))continue
   if(xray){
    if(['RK','RG','RD'].includes(h)||/^Rec(Bolt|Front|Bearing|Drive|End|Side0|WSeal0|Motor|Mark|Act|GateAct|Shaft|Split|GoodCell|RetryCell|Sludge|GateRod)/.test(k))continue
    if(k==='RecSkin'||k==='RecTrough'||k==='RecRetry')alpha=.24
    if(k.startsWith('RecRibGrip'))color=[.97,.55,.07];if(k.startsWith('RecPole'))color=Number(k.slice(7))%2?[.07,.62,.58]:[.22,.52,.72]
   }
 }
 if(mode===5){
   if(h!=='JL'&&!['PhotoTray','PhotoScreen','PhotoWell','PhotoDraw','TiPump','TiDial','TiRoute','TiRouteDial'].includes(k)&&!(k.startsWith('PhotoCell')&&k.endsWith('Grid')))continue
   if(k==='PhotoTray'){if(xray)continue;alpha=.22}
   if(k.startsWith('PhotoCell')){if(xray)dz=.097;else alpha=.22}
   if(k==='PhotoDraw')color=[.48,.25,.72]
   if(h==='JL')color=k.startsWith('PhotoJet')?[.99,.44,.05]:[.02,.61,.56]
   if(k==='PhotoScreen')color=[.33,.43,.47]
 }
 if(h==='MW'){color=[.096,.49,.75];alpha=.88}
 if(h==='MC'&&k.endsWith('Lens'))alpha=.32
 if(h==='MC'&&/Plug[AB]$/.test(k))color=[1,.48,.08]
 if(k==='Air'||k==='Catalyst')alpha=1
 ;(alpha>.995?a:b).push([o,color,alpha,dz])
 }
 for(let group of [a,b]){g.depthMask(group===a);for(let [o,c,alpha,dz] of group){g.uniform3f(uni.mid,cfg[0][0],cfg[0][1]-dz,cfg[0][2]);g.bindVertexArray(o.vao);g.uniform4f(uni.col,...c,alpha);g.uniform1f(uni.metal,o.metal);g.uniform1f(uni.grain,mode===6?.075:0);g.drawElements(g.TRIANGLES,o.count,g.UNSIGNED_INT,o.at)}}g.depthMask(true)
}
let tr=null
cv.onpointerdown=e=>{tr=[e.clientX,e.clientY,e.button];cv.setPointerCapture(e.pointerId)}
cv.onpointermove=e=>{if(!tr)return;let x=e.clientX-tr[0],y=e.clientY-tr[1];if(tr[2]===2||e.shiftKey){panX+=2*x/cv.clientWidth;panY-=2*y/cv.clientHeight}else{spin-=x*.008;tilt=Math.max(-1.51,Math.min(1.51,tilt+y*.009))}tr[0]=e.clientX;tr[1]=e.clientY;draw()}
cv.onpointerup=cv.onpointercancel=()=>tr=null
cv.oncontextmenu=e=>e.preventDefault()
function scaleBy(f){zoom=Math.min(18,Math.max(.4,zoom*f));draw()}
cv.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0015))}
$('less').onclick=()=>scaleBy(.8);$('more').onclick=()=>scaleBy(1.25)
$('reset').onclick=reset;addEventListener('resize',draw);


function reset(){spin=[.39,-.28,-.26,.48,-.45,.43,-.4,-.74][mode];tilt=[.24,.56,.27,.395,.34,.38,.95,.34][mode];zoom=.92;panX=panY=0;draw()}
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();flatOnly()});
cv.addEventListener('keydown',e=>{switch(e.key){case 'ArrowRight':spin+=.13;break;case 'ArrowLeft':spin-=.13;break;case 'ArrowUp':tilt=Math.min(1.51,tilt+.12);break;case 'ArrowDown':tilt=Math.max(-1.51,tilt-.12);break;case '+':case '=':scaleBy(1.25);break;case '-':scaleBy(.8);break;case 'Home':reset();break;default:return}e.preventDefault();draw()});
if(!g)throw Error("WebGL 2");await setup();return (n,x,initial=true)=>{mode=n;xray=x;if(initial)reset();else draw()};
};