(() => {
  const KEY='carepro.homeCart.v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return []}};
  const write=(items)=>{localStorage.setItem(KEY,JSON.stringify(items));document.dispatchEvent(new CustomEvent('carepro:cart-updated',{detail:items}));};
  const money=(n)=>`${Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2})} ج.م.`;
  window.CareProCart={read,write,money,count:()=>read().reduce((n,x)=>n+x.quantity,0),add(item){const items=read();const found=items.find(x=>x.handle===item.handle&&String(x.variantId)===String(item.variantId));if(found)found.quantity=Math.min(20,found.quantity+item.quantity);else items.push(item);write(items);},remove(i){const items=read();items.splice(i,1);write(items);},setQty(i,q){const items=read();if(items[i])items[i].quantity=Math.max(1,Math.min(20,Number(q)||1));write(items);}};
  function update(){document.querySelectorAll('[data-cart-count]').forEach(el=>{const n=window.CareProCart.count();el.textContent=n;el.hidden=n===0;});}
  document.addEventListener('carepro:cart-updated',update);update();
})();
