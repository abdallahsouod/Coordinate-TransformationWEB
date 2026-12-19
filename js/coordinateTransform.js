const D=Math.PI/180,NAME={cart:'Cartesian',cyl:'Cylindrical',sph:'Spherical'};
/* Conventions: cyl (ρ,φ,z); sph (r,θ,φ) with θ from +Z, φ azimuth from +X in XY-plane. Returns {r:[..],s:[[formula,working],..]} */
function convert(from,to,v,deg,p){
 const b=x=>deg?x/D:x,a=x=>deg?x*D:x,F=n=>fmt(n,p),u=deg?'°':' rad';
 if(from===to)return{r:v.slice(),s:[['','Same system: no conversion needed.']]};
 const k=from+'2'+to,[q1,q2,q3]=v;
 switch(k){
 case'cart2cyl':{const ρ=Math.hypot(q1,q2),φ=Math.atan2(q2,q1);return{r:[ρ,b(φ),q3],s:[['ρ = √(x² + y²)',`ρ = √(${F(q1)}² + ${F(q2)}²) = ${F(ρ)}`],['φ = atan2(y, x)',`φ = atan2(${F(q2)}, ${F(q1)}) = ${F(b(φ))}${u}`],['z = z',`z = ${F(q3)}`]]}}
 case'cyl2cart':{const φ=a(q2),x=q1*Math.cos(φ),y=q1*Math.sin(φ);return{r:[x,y,q3],s:[['x = ρ cos φ',`x = ${F(q1)}·cos(${F(q2)}${u}) = ${F(x)}`],['y = ρ sin φ',`y = ${F(q1)}·sin(${F(q2)}${u}) = ${F(y)}`],['z = z',`z = ${F(q3)}`]]}}
 case'cart2sph':{const r=Math.hypot(q1,q2,q3),θ=r===0?0:Math.acos(q3/r),φ=Math.atan2(q2,q1);return{r:[r,b(θ),b(φ)],s:[['r = √(x² + y² + z²)',`r = √(${F(q1)}² + ${F(q2)}² + ${F(q3)}²) = ${F(r)}`],['θ = arccos(z / r)',`θ = arccos(${F(q3)} / ${F(r)}) = ${F(b(θ))}${u}`],['φ = atan2(y, x)',`φ = atan2(${F(q2)}, ${F(q1)}) = ${F(b(φ))}${u}`]]}}
 case'sph2cart':{const θ=a(q2),φ=a(q3),x=q1*Math.sin(θ)*Math.cos(φ),y=q1*Math.sin(θ)*Math.sin(φ),z=q1*Math.cos(θ);return{r:[x,y,z],s:[['x = r sin θ cos φ',`x = ${F(q1)}·sin(${F(q2)}${u})·cos(${F(q3)}${u}) = ${F(x)}`],['y = r sin θ sin φ',`y = ${F(q1)}·sin(${F(q2)}${u})·sin(${F(q3)}${u}) = ${F(y)}`],['z = r cos θ',`z = ${F(q1)}·cos(${F(q2)}${u}) = ${F(z)}`]]}}
 case'cyl2sph':{const r=Math.hypot(q1,q3),θ=Math.atan2(q1,q3);return{r:[r,b(θ),q2],s:[['r = √(ρ² + z²)',`r = √(${F(q1)}² + ${F(q3)}²) = ${F(r)}`],['θ = atan2(ρ, z)',`θ = atan2(${F(q1)}, ${F(q3)}) = ${F(b(θ))}${u}`],['φ = φ',`φ = ${F(q2)}${u}`]]}}
 case'sph2cyl':{const θ=a(q2),ρ=q1*Math.sin(θ),z=q1*Math.cos(θ);return{r:[ρ,q3,z],s:[['ρ = r sin θ',`ρ = ${F(q1)}·sin(${F(q2)}${u}) = ${F(ρ)}`],['φ = φ',`φ = ${F(q3)}${u}`],['z = r cos θ',`z = ${F(q1)}·cos(${F(q2)}${u}) = ${F(z)}`]]}}
 }}
/* Orthonormal basis (expressed in Cartesian) of a system at Cartesian position P */
function basis(sys,P){const[x,y,z]=P,ρ=Math.hypot(x,y),r=Math.hypot(x,y,z);
 if(sys==='cart')return[[1,0,0],[0,1,0],[0,0,1]];
 if(ρ<1e-12)throw new Error('The position lies on the Z-axis, where cylindrical/spherical unit vectors are undefined. Choose a point off the Z-axis.');
 const c=x/ρ,s=y/ρ;if(sys==='cyl')return[[c,s,0],[-s,c,0],[0,0,1]];
 const st=ρ/r,ct=z/r;return[[st*c,st*s,ct],[ct*c,ct*s,-st],[-s,c,0]]}
function vectorTransform(from,to,comps,P){const bf=basis(from,P),bt=basis(to,P);
 const cart=[0,1,2].map(j=>comps[0]*bf[0][j]+comps[1]*bf[1][j]+comps[2]*bf[2][j]);
 return{cart,out:bt.map(e=>V.dot(e,cart)),bf,bt}}
/* Shared input validation for position coordinates (angles checked in the chosen unit) */
function validate(s,v,deg,n){if(s==='cyl'&&v[0]<0)throw new Error(`${n}: ρ must be ≥ 0.`);
 if(s==='sph'){if(v[0]<0)throw new Error(`${n}: r must be ≥ 0.`);const m=deg?180:Math.PI;if(v[1]<0||v[1]>m)throw new Error(`${n}: θ must be between 0 and ${deg?'180°':'π rad'}.`)}}
