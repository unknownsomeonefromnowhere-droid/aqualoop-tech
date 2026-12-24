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

const capacityResults=[
 [86.123758,86.110755,'The first wash clears the model’s threshold. Physical checks would still be required before reloading.'],
 [81.260205,81.245274,'Both results clear the threshold. Using unrounded values, the modeled gap is 0.015 percentage points.'],
 [78.657005,78.641617,'Both results fall below the threshold. This model would retire the beads before a fourth batch.']
];
const washes=[...document.querySelectorAll('[data-wash]')];
for(const button of washes)button.onclick=()=>{
 const [lit,dark,conclusion]=capacityResults[Number(button.dataset.wash)-1];
 for(const b of washes)b.setAttribute('aria-pressed',String(b===button));
 for(const [id,n] of Object.entries({lit,dark})){
  $(id).textContent=n.toFixed(2)+'%';
  $(id+'Bar').style.width=n+'%';
 }
 $('interpret').textContent=conclusion;
};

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

const pairedLife={"400":{"Dark":[5,5],"Original":[5,5],"Half":[5,5],"Three quarters":[5,5],"Benchmark":[5,5]},"414":{"Dark":[5,5],"Original":[5,5],"Half":[5,5],"Three quarters":[5,5],"Benchmark":[5,5]},"415":{"Dark":[4,4],"Original":[5,5],"Half":[5,5],"Three quarters":[5,5],"Benchmark":[5,5]},"425":{"Dark":[4,4],"Original":[4,4],"Half":[4,4],"Three quarters":[4,4],"Benchmark":[4,4]},"450":{"Dark":[4,4],"Original":[4,4],"Half":[4,4],"Three quarters":[4,4],"Benchmark":[4,4]},"460":{"Dark":[4,4],"Original":[4,4],"Half":[4,4],"Three quarters":[4,4],"Benchmark":[4,4]},"463":{"Dark":[4,4],"Original":[4,4],"Half":[4,4],"Three quarters":[4,4],"Benchmark":[4,4]},"463.2":{"Dark":[3,3],"Original":[4,4],"Half":[4,4],"Three quarters":[4,4],"Benchmark":[4,4]},"463.4":{"Dark":[3,3],"Original":[4,4],"Half":[3,3],"Three quarters":[4,4],"Benchmark":[4,4]},"464":{"Dark":[3,3],"Original":[3,3],"Half":[3,3],"Three quarters":[3,3],"Benchmark":[3,3]},"475":{"Dark":[3,3],"Original":[3,3],"Half":[3,3],"Three quarters":[3,3],"Benchmark":[3,3]},"490":{"Dark":[3,3],"Original":[3,3],"Half":[3,3],"Three quarters":[3,3],"Benchmark":[3,3]},"500":{"Dark":[3,3],"Original":[3,3],"Half":[3,3],"Three quarters":[3,3],"Benchmark":[3,3]},"505":{"Dark":[3,3],"Original":[3,3],"Half":[3,3],"Three quarters":[3,3],"Benchmark":[3,3]},"509":{"Dark":[3,2],"Original":[3,2],"Half":[3,2],"Three quarters":[3,2],"Benchmark":[3,2]},"509.9":{"Dark":[3,2],"Original":[3,2],"Half":[3,2],"Three quarters":[3,2],"Benchmark":[3,2]},"509.95":{"Dark":[2,2],"Original":[3,2],"Half":[3,2],"Three quarters":[3,2],"Benchmark":[3,2]},"510":{"Dark":[2,2],"Original":[2,2],"Half":[2,2],"Three quarters":[2,2],"Benchmark":[3,2]},"511":{"Dark":[2,2],"Original":[2,2],"Half":[2,2],"Three quarters":[2,2],"Benchmark":[2,2]},"525":{"Dark":[2,2],"Original":[2,2],"Half":[2,2],"Three quarters":[2,2],"Benchmark":[2,2]},"550":{"Dark":[2,2],"Original":[2,2],"Half":[2,2],"Three quarters":[2,2],"Benchmark":[2,2]},"560.4":{"Dark":[1,1],"Original":[2,1],"Half":[2,1],"Three quarters":[2,1],"Benchmark":[2,1]},"561":{"Dark":[1,1],"Original":[1,1],"Half":[1,1],"Three quarters":[1,1],"Benchmark":[1,1]},"575":{"Dark":[1,1],"Original":[1,1],"Half":[1,1],"Three quarters":[1,1],"Benchmark":[1,1]},"600":{"Dark":[1,1],"Original":[1,1],"Half":[1,1],"Three quarters":[1,1],"Benchmark":[1,1]}};
function showLife(){
 const k=$('loadset').value, rate=$('photocap').value, reserve=$('extraReserve').checked?1:0;
 const on=pairedLife[k][rate][reserve],off=pairedLife[k].Dark[reserve],d=on-off;
 $('life-delta').textContent=d?'+'+d:'0';
 $('life-unit').textContent=d===1?'extra batch with UV':'extra batches with UV';
 for(const [key,n] of [['On',on],['Off',off]]){
  $('total'+key).textContent=n+(n===1?' use':' uses');
  Array.from($('live'+key).children).forEach((el,i)=>el.classList.toggle('filled',i<n));
 }
 const times=n=>n===1?'0 reuses':n===2?'1 reuse':(n-1)+' reuses';
 $('reuse-summary').textContent=times(on)+' with UV and '+times(off)+' without.';
 let note='The beads need to capture '+(Number(k)*66*.30*(reserve?1.01:1)/1000).toFixed(3)+' g in oxygen equivalents'+(reserve?' including the reserve.':' per batch.');
 if(d)note+=' The apparent gain occurs near a cutoff and still needs testing.';
 if(k==='510'){
  if(reserve)note='A 1% reserve requires another 100.98 mg of capacity. Neither pack has that margin after two washes, even at the optimistic rate.';
  else if(d)note='After two washes the lit pack clears a 10,098 mg load by only 0.49 mg. The dark pack falls 2.09 mg short. Try a 1% reserve or 75% of the benchmark. Either change removes the extra reuse.';
  else note='At this rate, both packs fall short of the next load after two washes. Only the optimistic rate clears it, by less than 1 mg.';
 }else if(k==='500'){
  note=rate==='Original'?'After three washes, UV adds about 1.83 mg of capacity in oxygen equivalents. The pack still falls about 567 mg short of a fourth batch before any reserve.':'Even at the optimistic rate, the pack falls below 80% of fresh capacity per dry gram after the third wash. Neither pack qualifies for a fourth batch.';
 }else if(k==='463.2'&&rate==='Original')note='After three washes, 80.008% with UV and 79.993% without fall on opposite sides of our 80% cutoff. Both packs cover the load. The gain depends on this tiny difference.';
 else if(k==='464')note='Both packs stop after three batches. Moving just 0.8 mg/L from 463.2 to 464 removes the apparent extra use.';
 else if(k==='600')note='Even after the first wash, neither pack can cover the next 11.88 g load. Both would need replacing after one use.';
 $('life-note').textContent=note;
}
for(const id of ['loadset','photocap','extraReserve'])$(id).addEventListener('change',showLife);
function setLife(k,rate){
 $('loadset').value=k;$('photocap').value=rate;$('extraReserve').checked=false;showLife();
}
$('trial510').addEventListener('click',()=>setLife('510','Benchmark'));
$('life-reset').addEventListener('click',()=>setLife('500','Original'));
showLife();
