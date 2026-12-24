(()=>{
 const root=document.getElementById("light");
 if(!root)return;
 const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const z=document.documentElement.lang.startsWith("zh"), T=(en,zh)=>z?zh:en;
 const data=JSON.parse(root.dataset.results);
 const load=all('[data-load]'), lamps=all('[data-lamp]'), pause=q('.ax-pause');
 let caseID=0,uv=1,hold=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const set=(el,n)=>el.forEach((b,i)=>b.setAttribute('aria-pressed',String(n===i)));
 function motion(){
  root.classList.toggle('ax-frozen',hold);root.classList.toggle('ax-move',!hold);
  pause.textContent=hold?T("Play","播放"):T("Pause","暂停");
  pause.setAttribute("aria-label",hold?T("Play molecule motion","播放分子移动示意"):T("Pause molecule motion","暂停分子移动示意"));
 }
 function update(){
  const pair=data[caseID],uses=pair[uv];
  root.dataset.uv=String(uv);
  set(load,caseID);set(lamps,uv);
  q('.ax-load').textContent=(caseID?'510':'500')+' mg/L  ·  '+(uv?T("UV on","开灯"):T("UV off","关灯"))+(caseID===2?T("  ·  1% reserve","  ·  预留 1%"):"");
  q('.ax-count b').textContent=String(uses);
  q('.ax-count span').textContent=T("batches · "+(uses-1)+(uses>2?" reuses":" reuse"),"批 · 复用 "+(uses-1)+" 次");
  q('.ax-mobile').textContent=q('.ax-count b').textContent+' '+q('.ax-count span').textContent+'  /  '+(uv?T("UV on","开灯"):T("UV off","关灯"));
  const third=q('.ax-row span:last-child');
  third.classList.toggle('ax-miss',uses===2);
  third.textContent=uses===3?T("Reuse 2","复用 2"):T("No 3rd batch","第 3 批");
  q('.ax-mechanism').textContent=uv?T("UV activates TiO₂ in the cell. Breaking down some incoming organics could keep more molecules moving across the membrane.","紫外光激活膜盒水中的 TiO₂。部分进入盒内的有机物被分解，有助于维持浓度差，让更多分子继续跨膜。"):T("Organics still diffuse through the membrane. As they collect in the unlit cell, the concentration difference narrows and transfer slows.","关灯后，有机物仍能跨膜扩散。随着盒内有机物积累，膜两侧浓度差减小，扩散逐渐变慢。");
  const comments=[
  T("<b>About 5.5% more net transfer with UV.</b> The model assigns less than 1% of the load captured by the beads to oxidation. Neither percentage measures water purification.","<b>开灯时跨膜净转移量约增加 5.5%。</b>模型中，氧化量占湿珠吸附总量不足 1%。这两项都不能用来表示出水净化率。"),
  T("<b>One extra reuse is possible here.</b> It takes a faster reaction rate borrowed from a synthetic dye study. We have no evidence that cafeteria liquids behave this way.","<b>这一情景下，开灯可多复用一次。</b>前提是达到从合成染料研究借用的较快反应速率。食堂残液能否达到该速率仍需实测。"),
  T("<b>The extra reuse disappears.</b> We kept the faster reaction but required 1% more capacity than the next batch needs. Both packs now stop after two batches.","<b>额外一次复用消失。</b>保持较快反应速率，将下一批所需容量上调 1% 作为余量。两组都只能完成两批。")
  ];
  q('.ax-effect').innerHTML=comments[caseID];
  q('.ax-compare').textContent=T("Same pack size · UV off "+pair[0]+" batches / UV on "+pair[1]+" batches","同规格湿珠 · 关灯 "+pair[0]+" 批 / 开灯 "+pair[1]+" 批");
 }
 load.forEach((b,i)=>b.addEventListener("click",()=>{caseID=i;update()}));
 lamps.forEach((b,i)=>b.addEventListener("click",()=>{uv=i;update()}));
 pause.addEventListener('click',()=>{hold=!hold;motion()});
 update();motion();
})();
