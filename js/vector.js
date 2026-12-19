/* Workflow: read → validate → positions→Cartesian → unit bases → components→Cartesian → operate → Cartesian result → output system. */
let op='transform';
const LAB={cart:['x','y','z'],cyl:['ρ','φ','z'],sph:['r','θ','φ']},NM={u:'A',v:'B',w:'C'},COL={u:'#00E5FF',v:'#9C5CE6',w:'#00D68F',r:'#FF9F1C'};
const NEED={transform:'u',magnitude:'u',unit:'u',dot:'uv',cross:'uv',triple:'uvw'},VEC_OUT=['transform','unit','cross'];
const sysOf=k=>$('#s-'+k).value,outSys=()=>$('#out').value;
/* Is a Position needed? (magnitude: never; transform/unit: input or output non-Cartesian; cross: shared point; dot/triple: per non-Cartesian vector) */
function posNeeded(k){const s=sysOf(k);if(op==='magnitude')return false;
 if(op==='transform'||op==='unit')return s!=='cart'||outSys()!=='cart';
 if(op==='cross')return NEED.cross.split('').some(j=>sysOf(j)!=='cart')||outSys()!=='cart';return s!=='cart'}
function sync(){const sh=op==='cross';
 ['u','v','w'].forEach(k=>{const on=NEED[op].includes(k);$('#g-'+k).hidden=!on;setLabels(k,LAB[sysOf(k)].map(s=>NM[k]+s));
  $('#p-'+k).hidden=sh||!on||!posNeeded(k);setLabels('p'+k,LAB[$('#ps-'+k).value])});
 $('#p-s').hidden=!(sh&&posNeeded('u'));setLabels('ps',LAB[$('#ps-s').value]);$('#g-out').hidden=!VEC_OUT.includes(op)}
function notation(u,p){const n=['î','ĵ','k̂'];return u.map((c,i)=>`${i&&c<0?'− ':i?'+ ':c<0?'−':''}${fmt(Math.abs(c),p)}${n[i]}`).join(' ')}
function calc(){try{
 const p=+$('#prec').value,deg=$('#unit').value==='deg',F=n=>fmt(n,p),fm=s=>'['+s.map(F).join(', ')+']',bs=b=>b.map((e,i)=>`e${i+1}=${fm(e)}`).join(', ');
 const ks=NEED[op].split(''),out=outSys(),steps=[],inputs=[],X={},pos={},items=[],result=[];
 const readPos=(key,label)=>{const sys=$('#ps-'+key).value,v=readTriple('p'+key,label);validate(sys,v,deg,label);
  inputs.push([`${label} in ${NAME[sys]} (${LAB[sys].join(', ')})`,'('+v.map(F).join(', ')+')']);const c=convert(sys,'cart',v,deg,p);
  if(sys!=='cart')steps.push(['',`<b>${label}: ${NAME[sys]} → Cartesian</b>`],...c.s);return c.r};
 /* 1-3. positions */
 if(op==='cross'){if(posNeeded('u')){pos.u=pos.v=readPos('s','Application point')}}
 else ks.forEach(k=>{if(posNeeded(k))pos[k]=readPos(k,'Position of '+NM[k])});
 /* 4-5. vector components → Cartesian */
 ks.forEach(k=>{const sys=sysOf(k),c=readTriple(k,'Vector '+NM[k]);inputs.push([`${NM[k]} in ${NAME[sys]} (${LAB[sys].join(', ')})`,fm(c)]);
  if(op==='magnitude'||sys==='cart'){X[k]=c;return}
  const r=vectorTransform(sys,'cart',c,pos[k]);X[k]=r.cart;
  steps.push(['',`<b>${NM[k]}: ${NAME[sys]} → Cartesian</b>`],['Unit basis vectors at the position',`${bs(r.bf)}`],[`${NM[k]}_cart = Σ ${NM[k]}ᵢ·eᵢ`,`${NM[k]}_cart = ${fm(r.cart)}`])});
 const [A,B,C]=[X.u,X.v,X.w];
 const vec=(n,v,c,k)=>{const f=pos[k];items.push({kind:'vector',name:n,from:f,to:f?V.add(f,v):v,color:c})};
 const pts=()=>{const seen={};Object.keys(pos).forEach(k=>{const key=pos[k].join();if(!seen[key]){seen[key]=1;items.unshift({kind:'point',name:op==='cross'?'P':'P_'+NM[k],at:pos[k],color:'#8EA0BD'})}})};
 /* 7. vector result → output system */
 const finish=(R,name,P)=>{if(out==='cart'){result.push([`${name} in Cartesian (x, y, z)`,fm(R)]);return}
  const r=vectorTransform('cart',out,R,P);steps.push(['',`<b>${name}: Cartesian → ${NAME[out]}</b>`],['Unit basis vectors at the position',bs(r.bt)],[`${name}ᵢ′ = ${name}_cart · eᵢ(${NAME[out]})`,`${name} in ${NAME[out]} = ${fm(r.out)}`]);
  result.push([`${name} in ${NAME[out]} (${LAB[out].join(', ')})`,fm(r.out)],[`${name} in Cartesian`,fm(R)])};
 let title;steps.push(['',`<b>${({transform:'Vector Transformation',magnitude:'Vector Magnitude',unit:'Unit Vector',dot:'Dot Product',cross:'Cross Product',triple:'Scalar Triple Product'})[op]}</b>`]);
 /* 6. operation */
 if(op==='transform'){title='Vector Transformation';finish(A,'A',pos.u);vec('A',A,COL.u,'u')}
 else if(op==='magnitude'){title='Vector Magnitude';const m=V.mag(A);steps.push(['|A| = √(A₁² + A₂² + A₃²)  (orthonormal bases)',`|A| = √(${F(A[0])}² + ${F(A[1])}² + ${F(A[2])}²) = ${F(m)}`]);result.push(['|A|',F(m)]);if(sysOf('u')==='cart')vec('A',A,COL.u,'u')}
 else if(op==='unit'){title='Unit Vector';const m=V.mag(A),h=V.unit(A);steps.push(['|A| = √(Ax² + Ay² + Az²)',`|A| = ${F(m)}`],['Â = A / |A|',`Â = [${A.map(c=>F(c)+'/'+F(m)).join(', ')}] = ${fm(h)}`]);
  result.push(['Magnitude |A|',F(m)],['Â (Cartesian notation)',notation(h,p)]);finish(h,'Â',pos.u);vec('A',A,COL.u,'u');vec('Â',h,COL.r,'u')}
 else if(op==='dot'){title='Dot Product';const d=V.dot(A,B);steps.push(['A · B = AxBx + AyBy + AzBz',`A · B = (${F(A[0])})(${F(B[0])}) + (${F(A[1])})(${F(B[1])}) + (${F(A[2])})(${F(B[2])}) = ${F(d)}`]);result.push(['A · B',F(d)]);
  const ma=V.mag(A),mb=V.mag(B);if(ma>1e-12&&mb>1e-12){const th=Math.acos(Math.max(-1,Math.min(1,d/(ma*mb))))/D;steps.push(['θ = arccos(A·B / (|A||B|))',`θ = arccos(${F(d)} / (${F(ma)}·${F(mb)})) = ${F(th)}°`]);result.push(['Angle θ',F(th)+'°'])}
  vec('A',A,COL.u,'u');vec('B',B,COL.v,'v')}
 else if(op==='cross'){title='Cross Product';const c=V.cross(A,B);steps.push(['A × B = (AyBz − AzBy, AzBx − AxBz, AxBy − AyBx)',`x: (${F(A[1])})(${F(B[2])}) − (${F(A[2])})(${F(B[1])}) = ${F(c[0])}`],['',`y: (${F(A[2])})(${F(B[0])}) − (${F(A[0])})(${F(B[2])}) = ${F(c[1])}`],['',`z: (${F(A[0])})(${F(B[1])}) − (${F(A[1])})(${F(B[0])}) = ${F(c[2])}`]);
  finish(c,'A × B',pos.u);result.push(['|A × B|',F(V.mag(c))]);vec('A',A,COL.u,'u');vec('B',B,COL.v,'v');vec('A × B',c,COL.r,'u')}
 else{title='Scalar Triple Product';const c=V.cross(B,C),s=V.dot(A,c);steps.push(['B × C',`B × C = ${fm(c)}`],['A · (B × C)',`A · (B × C) = (${F(A[0])})(${F(c[0])}) + (${F(A[1])})(${F(c[1])}) + (${F(A[2])})(${F(c[2])}) = ${F(s)}`]);
  result.push(['A · (B × C)',F(s)],['Parallelepiped volume',F(Math.abs(s))]);vec('A',A,COL.u,'u');vec('B',B,COL.v,'v');vec('C',C,COL.w,'w');vec('B × C',c,COL.r,'v')}
 pts();render({title,inputs,steps,result});Viz.draw(items)}catch(e){showError(e.message)}}
document.addEventListener('DOMContentLoaded',()=>{sync();document.querySelectorAll('select').forEach(s=>s.addEventListener('change',sync));
 document.querySelectorAll('#ops button').forEach(b=>b.addEventListener('click',()=>{op=b.dataset.op;sync()}));
 $('#calc').onclick=calc;$('#reset').onclick=()=>{document.querySelectorAll('input').forEach(i=>i.value='');showError('');$('#results').innerHTML='<div class="empty">Enter values and press Calculate.</div>';$('#export').hidden=true;Viz.draw([])}});
