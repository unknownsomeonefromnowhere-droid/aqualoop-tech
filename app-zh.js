'use strict';
const $=id=>document.getElementById(id);
const header=$('nav'),hamb=header.querySelector('.hamb'),navLinks=[...$('links').querySelectorAll('a')];
function menu(open){
  header.classList.toggle('open',open);
  hamb.setAttribute('aria-expanded',String(open));
  hamb.setAttribute('aria-label',open?'关闭导航':'打开导航');
}
hamb.onclick=()=>menu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){menu(false);hamb.focus()}});
function track(){
  header.classList.toggle('fixed',window.scrollY>Math.min(270,innerHeight*.38));
  let visible=navLinks.filter(link=>$(link.hash.slice(1)).getBoundingClientRect().top<=innerHeight*.3).at(-1)||navLinks[0];
  if($('sources').getBoundingClientRect().top<innerHeight*.36)visible=null;
  for(const a of navLinks)if(a===visible)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
}
addEventListener('scroll',track,{passive:true});addEventListener('resize',()=>{if(innerWidth>1020)menu(false);track()});track();
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const steps=[...$('steps').querySelectorAll('details')];
steps.forEach(step=>{
 step.querySelector('summary').addEventListener('click',ev=>{
  ev.preventDefault();
  if(step.open){step.open=false;return;}
  steps.forEach(d=>d.open=d===step);
  const {mode,name,img,alt}=step.dataset,el=$('plateImage');
  $('locations').hidden=mode!=='0';el.alt=alt;el.src='assets/'+img+'.webp';$('drawing').textContent=name;$('viewStage').dataset.view=mode;
  if(!motion.matches)el.animate([{opacity:.4,transform:'scale(.98)'},{opacity:1,transform:'none'}],{duration:420,easing:'ease-out'});
 });
});
const model=$('model');
model.querySelector('[data-close]').onclick=()=>model.close();
model.addEventListener('click',e=>{const r=model.getBoundingClientRect();if(e.target===model&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))model.close()});
const modes=[
[0,'整机','core','左侧是静置池，中间是再生槽，右侧是磁滚筒和提升机构。','突出显示再生部分','查看整机'],
[6,'磁性碳珠','bead','直径 3.2 mm 的湿珠中心有一条直径 0.64 mm 的通孔。旋转放大后的模型可查看通孔。'],
[4,'过滤','p07','独立清水管路冲洗保护滤网并反洗超滤装置，待检水箱保持隔离。','显示水流路径','显示外壳'],
[1,'紫外再生槽','photo','六个膜盒将悬浮的二氧化钛与湿珠隔开。波长 365 nm 的紫外光从上方照射膜盒。','分层查看','重新组装'],
[2,'膜盒','cell','膜将清洗湿珠的槽液与盒内催化剂隔开。分层视图放大了各层间距。','分层查看','重新组装'],
[5,'循环水路','loop','泵使槽内的水经膜盒外侧的 24 个开口循环流动。','升起格栅','降下格栅'],
[7,'磁滚筒','drum','旋转筒套带着湿珠经过固定磁体，刮板将湿珠导入料斗。','查看内部','显示外罩']
];
let revealed=false;
function refreshModel(){
 const state=modes.find(m=>m[0]===selection);
 $('reveal').hidden=!renderer||!state[4];
 $('reveal').textContent=state[revealed?5:4]||'';
 if(renderer)renderer(selection,revealed);
}
$('reveal').onclick=()=>{revealed=!revealed;refreshModel()};
let selection=0,loading,renderer;
const choices=modes.map(([n,label])=>{
 const el=document.createElement('button');el.type='button';el.textContent=label;el.onclick=()=>select(n);model.querySelector('.modes').append(el);return el;
});
function select(n){
 selection=n;
 const [,,src,msg]=modes.find(m=>m[0]===n);
 $('fallback').src='assets/'+src+'.webp';$('fallback').alt=modes.find(m=>m[0]===n)[1]+'渲染图';
 $('label').textContent=msg;
 choices.forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(modes[i][0]===n));
  if(modes[i][0]===n)b.parentElement.scrollLeft=b.offsetLeft-(b.parentElement.offsetWidth-b.offsetWidth)/2;
 });
 revealed=[1,2,5,7].includes(n);refreshModel();
}
function script(src){return new Promise((ok,fail)=>{const s=document.createElement('script');s.onload=ok;s.onerror=fail;s.src=src;document.head.append(s)})}
function flatOnly(){
 $('cv').hidden=true;$('fallback').hidden=false;model.querySelector('.tools').hidden=true;
 model.querySelector('.drag').textContent='三维视图暂不可用，已显示静态图';renderer=null;$('reveal').hidden=true;
}
async function loadViewer(){
 if(!window.WebGL2RenderingContext||!window.DecompressionStream) return flatOnly();
 try{
  await Promise.all([script('viewer.js'),script('assets/meshes.js')]);
  renderer=await window.createViewer(window.aquaGeometry);
  delete window.aquaGeometry;
  $('cv').hidden=false;$('fallback').hidden=true;model.querySelector('.tools').hidden=false;
  model.querySelector('.drag').textContent='拖动以旋转';
  refreshModel();
 }catch(e){console.warn(e.message);flatOnly()}
}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{
 model.showModal();select(Number(b.dataset.view));loading??=loadViewer();
});

// Batch water balance, before flushing or sample collection.
function showWaterSplit(){
 const slider=$('recovery');
 const ratio=Number(slider.value);
 const feed=58;
 const product=feed*ratio/100;
 $('permeate').textContent=product.toFixed(1)+' L';
 $('concentrate').textContent=(feed-product).toFixed(1)+' L';
 $('recoveryPct').textContent=ratio+'%';
 slider.setAttribute('aria-valuetext',ratio+'% 的进水量');
 slider.style.setProperty('--pct',((ratio-Number(slider.min))/(Number(slider.max)-Number(slider.min))*100)+'%');
 // Each band keeps the same thickness across the diagram.
 function band(left,right,size){
  return 'M0 '+left+' H34 C116 '+left+' 123 '+right+' 207 '+right+' H240 V'+(right+size)+' H207 C123 '+(right+size)+' 116 '+(left+size)+' 34 '+(left+size)+' H0Z';
 }
 $('freshFlow').setAttribute('d',band(30,4,ratio));
 $('brineFlow').setAttribute('d',band(32+ratio,56+ratio,100-ratio));
}
$('recovery').addEventListener('input',showWaterSplit);
window.addEventListener('pageshow',showWaterSplit);
showWaterSplit();

// Two qualitative views of the same liquid. The dispersed symbols stay in place.
const skimmer=document.querySelector('.skim');
for (const button of skimmer.querySelectorAll('button')) button.addEventListener('click',()=>{
 const after=button.dataset.skim==='after';
 skimmer.dataset.skim=button.dataset.skim;
 skimmer.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 $('oilCaption').textContent=after?'已撇油':'浮油';
 $('skimText').textContent=after?'水面看起来更清了，但水里仍有溶解物。碳珠有望吸附其中一部分。':'游离油浮在表面，来自食物的溶解物分散在水中。';
});
function showNotes(){
 if(!['#papers','#methods'].includes(location.hash))return;
 const note=$(location.hash.slice(1));
 note.open=true;
 requestAnimationFrame(()=>note.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange',showNotes);
window.addEventListener('load',showNotes);
document.querySelectorAll('a[href="#methods"]').forEach(a=>a.addEventListener('click',()=>{$('methods').open=true}));

// Keep the section in view when following the language link.
(() => {
 const link=document.querySelector('[data-locale]');
 if(!link)return;
 const path=link.getAttribute('href');
 const sections=[...document.querySelectorAll('main section[id],#supplies55,#delivery,#evidence')];
 function syncSection(){
  const target=sections.filter(section=>!section.closest("details:not([open])")&&section.getBoundingClientRect().top<=Math.max(108,innerHeight*.32)).at(-1);
  let name=target?.id;
  if(['supplies55','delivery','evidence'].includes(name)&&target.getBoundingClientRect().bottom<0) name='pricing';
  if(name==='sources' && ['#papers','#methods'].includes(location.hash)){
   const active=document.getElementById(location.hash.slice(1));
   if(active && active.open)name=active.id;
  }
  link.setAttribute('href',path+(name&&name!=='overview'?'#'+name:''));
 }
 link.addEventListener('focus',syncSection);
 link.addEventListener('pointerenter',syncSection);
 link.addEventListener('click',syncSection);
})();
