/* items: {kind:'point'|'vector', name, color, at|to, from?} */
const Viz={ortho:false,draw(items){
 let m=1;items.forEach(i=>[...(i.to||i.at),...(i.from||[0])].forEach(c=>{m=Math.max(m,Math.abs(c))}));m=Math.ceil(m*1.25);
 const t=[];[['X',[m,0,0],'#ff5c5c'],['Y',[0,m,0],'#00D68F'],['Z',[0,0,m],'#2979FF']].forEach(([n,e,c])=>t.push({type:'scatter3d',mode:'lines+text',x:[-e[0],e[0]],y:[-e[1],e[1]],z:[-e[2],e[2]],text:['',n],textposition:'top center',line:{color:c,width:3},hoverinfo:'skip',showlegend:false,textfont:{color:c}}));
 items.forEach(i=>{if(i.kind==='point')t.push({type:'scatter3d',mode:'markers+text',x:[i.at[0]],y:[i.at[1]],z:[i.at[2]],text:[i.name],textposition:'top center',marker:{size:6,color:i.color},name:i.name,textfont:{color:i.color}});
 else{const f=i.from||[0,0,0],d=i.to.map((c,k)=>c-f[k]),L=Math.hypot(...d)||1;
  t.push({type:'scatter3d',mode:'lines',x:[f[0],i.to[0]],y:[f[1],i.to[1]],z:[f[2],i.to[2]],line:{color:i.color,width:6},name:i.name});
  t.push({type:'cone',x:[i.to[0]],y:[i.to[1]],z:[i.to[2]],u:[d[0]/L],v:[d[1]/L],w:[d[2]/L],anchor:'tip',sizemode:'absolute',sizeref:m*0.15,showscale:false,colorscale:[[0,i.color],[1,i.color]],hoverinfo:'skip',showlegend:false})}});
 const ax={range:[-m,m],gridcolor:'#22304a',zerolinecolor:'#22304a',color:'#8EA0BD'};
 Plotly.react('plot',t,{paper_bgcolor:'rgba(0,0,0,0)',font:{color:'#E6EDF7'},margin:{l:0,r:0,t:0,b:0},legend:{x:0,y:1},scene:{xaxis:ax,yaxis:ax,zaxis:ax,aspectmode:'cube',bgcolor:'#0B0F19',camera:{projection:{type:Viz.ortho?'orthographic':'perspective'}}}},{responsive:true,displaylogo:false})},
 reset(){Plotly.relayout('plot',{'scene.camera':{eye:{x:1.5,y:1.5,z:1},projection:{type:Viz.ortho?'orthographic':'perspective'}}})},
 toggle(){Viz.ortho=!Viz.ortho;Viz.reset()}};
document.addEventListener('DOMContentLoaded',()=>{Viz.draw([]);$('#v-reset').onclick=Viz.reset;$('#v-ortho').onclick=Viz.toggle});
