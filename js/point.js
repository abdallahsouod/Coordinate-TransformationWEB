/* Each point is entered in its own system; all maths is done in Cartesian, result shown in the chosen output system. */
let op='transform';const L={cart:['x','y','z'],cyl:['ρ','φ','z'],sph:['r','θ','φ']};
function sync(){setLabels('a',L[$('#sa').value]);setLabels('b',L[$('#sb').value]);$('#gb').hidden=op==='transform'}
function calc(){try{
 const t=$('#to').value,deg=$('#unit').value==='deg',p=+$('#prec').value,F=n=>fmt(n,p),fm=s=>'('+s.map(F).join(', ')+')',lab=s=>'('+L[s].join(', ')+')';
 const sa=$('#sa').value,A=readTriple('a','Point A');validate(sa,A,deg,'Point A');let o,items;
 if(op==='transform'){const c=convert(sa,t,A,deg,p);
  o={title:`${NAME[sa]} → ${NAME[t]}`,inputs:[[`Point A ${lab(sa)}`,fm(A)]],steps:c.s,result:[[`${NAME[t]} ${lab(t)}`,fm(c.r)]]};
  items=[{kind:'point',name:'Point',at:convert(sa,'cart',A,deg,p).r,color:'#00E5FF'}]}
 else{const sb=$('#sb').value,B=readTriple('b','Point B');validate(sb,B,deg,'Point B');
  const ca=convert(sa,'cart',A,deg,p),cb=convert(sb,'cart',B,deg,p),s=[];
  if(sa!=='cart')s.push(['',`<b>Point A: ${NAME[sa]} → Cartesian</b>`],...ca.s);
  if(sb!=='cart')s.push(['',`<b>Point B: ${NAME[sb]} → Cartesian</b>`],...cb.s);
  const R=op==='add'?V.add(ca.r,cb.r):V.sub(ca.r,cb.r),sg=op==='add'?'+':'−';
  s.push(['',`<b>${op==='add'?'Addition':'Subtraction'} in Cartesian</b>`],[`C = A ${sg} B (component-wise)`,`C = (${F(ca.r[0])} ${sg} ${F(cb.r[0])}, ${F(ca.r[1])} ${sg} ${F(cb.r[1])}, ${F(ca.r[2])} ${sg} ${F(cb.r[2])}) = ${fm(R)}`]);
  const rc=t==='cart'?{r:R}:convert('cart',t,R,deg,p);if(t!=='cart')s.push(['',`<b>Result: Cartesian → ${NAME[t]}</b>`],...rc.s);
  o={title:'Point '+(op==='add'?'Addition':'Subtraction'),inputs:[[`Point A in ${NAME[sa]} ${lab(sa)}`,fm(A)],[`Point B in ${NAME[sb]} ${lab(sb)}`,fm(B)]],steps:s,result:[[`${NAME[t]} ${lab(t)}`,fm(rc.r)],...(t!=='cart'?[['Cartesian (x, y, z)',fm(R)]]:[])]};
  items=[{kind:'point',name:'A',at:ca.r,color:'#00E5FF'},{kind:'point',name:'B',at:cb.r,color:'#9C5CE6'},{kind:'point',name:'Result',at:R,color:'#FF9F1C'}]}
 render(o);Viz.draw(items)}catch(e){showError(e.message)}}
document.addEventListener('DOMContentLoaded',()=>{sync();$('#sa').onchange=$('#sb').onchange=sync;
 document.querySelectorAll('#ops button').forEach(b=>b.addEventListener('click',()=>{op=b.dataset.op;sync()}));
 $('#calc').onclick=calc;$('#reset').onclick=()=>{document.querySelectorAll('input').forEach(i=>i.value='');showError('');$('#results').innerHTML='<div class="empty">Enter values and press Calculate.</div>';$('#export').hidden=true;Viz.draw([])}});
