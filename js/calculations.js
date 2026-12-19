const V={add:(a,b)=>a.map((x,i)=>x+b[i]),sub:(a,b)=>a.map((x,i)=>x-b[i]),dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mag:a=>Math.hypot(a[0],a[1],a[2]),
 unit(a){const m=V.mag(a);if(m<1e-12)throw new Error('Zero vector: magnitude is 0, so the unit vector is undefined.');return a.map(x=>x/m)},
 triple:(a,b,c)=>V.dot(a,V.cross(b,c))};
function fmt(n,p=3){const v=Math.abs(n)<0.5*10**-p?0:n;return v.toFixed(p)}
