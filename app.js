'use strict';
const $=id=>document.getElementById(id);
const header=$('nav'),hamb=header.querySelector('.hamb'),navLinks=[...$('links').querySelectorAll('a')];
function menu(open){
  header.classList.toggle('open',open);
  hamb.setAttribute('aria-expanded',String(open));
  hamb.setAttribute('aria-label',open?'Close navigation':'Open navigation');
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
[0,'Full system','core','The tank sits on the left, the regeneration tray in the center and the magnetic drum and lift on the right.','Highlight regeneration','Whole assembly'],
[6,'Carbon bead','bead','A 0.64 mm channel runs through this 3.2 mm bead. Rotate the enlarged model to see through it.'],
[4,'Filtration','p07','A separate clean water supply flushes the guard screen and backwashes the ultrafilter. The holding tank stays isolated.','Show flow paths','Show housings'],
[1,'UV bath','photo','Six cells keep the suspended titanium dioxide separate from the beads. Light at 365 nm reaches the cells from above.','Separate layers','Reassemble'],
[2,'Membrane cell','cell','The membrane separates the bead bath from the catalyst inside the cell. The exploded view exaggerates layer spacing.','Separate layers','Reassemble'],
[5,'Circulation','loop','A pump circulates bath water through 24 openings along the outside of the cells.','Lift grids','Lower grids'],
[7,'Magnetic drum','drum','The rotating sleeve moves beads past fixed magnets to a blade that directs them into a hopper.','See inside','Show covers']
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
 $('fallback').src='assets/'+src+'.webp';$('fallback').alt=modes.find(m=>m[0]===n)[1]+' rendering';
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
 model.querySelector('.drag').textContent='Static render · 3D unavailable';renderer=null;$('reveal').hidden=true;
}
async function loadViewer(){
 if(!window.WebGL2RenderingContext||!window.DecompressionStream) return flatOnly();
 try{
  await Promise.all([script('viewer.js'),script('assets/meshes.js')]);
  renderer=await window.createViewer(window.aquaGeometry);
  delete window.aquaGeometry;
  $('cv').hidden=false;$('fallback').hidden=true;model.querySelector('.tools').hidden=false;
  model.querySelector('.drag').textContent='Drag to rotate';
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
 slider.setAttribute('aria-valuetext',ratio+'% of feed water');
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
 $('oilCaption').textContent=after?'Skimmed':'Surface oil';
 $('skimText').textContent=after?'The surface looks clearer. The dissolved compounds remain, which is where the carbon beads could help.':'Free oil floats on top. Dissolved food compounds are spread through the liquid.';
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
