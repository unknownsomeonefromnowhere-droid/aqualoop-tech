(()=> {
 const root=document.getElementById('supplies55');
 if(!root)return;
 const q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s));
 const select=q('select'),change=q('.s55-diff'),note=q('.s55-ctx'),amount=q('.s55-amt');
 const bars=all('.s55-bar i'),numbers=all('.s55-pair b');
 const quoted=select.options[0].dataset.note;
 const fmt=v=>v.toFixed(2);
 const model=o=>[420/Number(o.dataset.uf),Number(o.dataset.roll)*6/Number(o.dataset.yield)+7.20,(Number(o.dataset.bead)+20)/Number(o.dataset.uses),81.55584666666667];
 const add=v=>v.reduce((sum,n)=>sum+n,0),base=add(model(select.options[0]));
 const baseline=change.textContent;
 function update(){
   const opt=select.selectedOptions[0]||select.options[0];
   const list=model(opt),total=add(list),diff=total-base;
   amount.textContent=fmt(total);
   change.textContent=diff>0?"+"+fmt(diff):baseline;
   change.dataset.raised=String(Number(diff>0));
   note.textContent=opt.dataset.note||quoted;
   list.forEach((v,i)=>{bars[i].style.flexGrow=String(v);numbers[i].textContent=fmt(v)});
 }
 select.addEventListener('change',update);
 window.addEventListener('pageshow',update);update();
})()
