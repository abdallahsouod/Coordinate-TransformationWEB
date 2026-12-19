const $=s=>document.querySelector(s);
function buildTriples(){document.querySelectorAll('.triple').forEach(t=>{const l=t.dataset.labels.split(',');t.innerHTML=l.map((n,i)=>`<div><label>${n}</label><input type="number" step="any" id="${t.dataset.id}${i}" placeholder="0"></div>`).join('')})}
function setLabels(id,l){l.forEach((n,i)=>{$('#'+id+i).previousElementSibling.textContent=n})}
function readTriple(id,name){return [0,1,2].map(i=>{const el=$('#'+id+i),t=el.value.trim(),lb=el.previousElementSibling.textContent;
 if(t==='')throw new Error(`${name}: "${lb}" is empty.`);const n=Number(t);if(!Number.isFinite(n))throw new Error(`${name}: "${lb}" is not a valid number.`);return n})}
function showError(m){$('#error').innerHTML=m?`<div class="err">${m}</div>`:''}
function render(o){window.last=o;showError('');const fs=[...new Set(o.steps.map(s=>s[0]).filter(Boolean))];
 const tb=r=>'<table>'+r.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')+'</table>';
 $('#results').innerHTML=`<b>${o.title}</b><h4>Input</h4>${tb(o.inputs)}<h4>Formula</h4><div class="card">${fs.join('<br>')}</div><h4>Step-by-step</h4><div class="steps">${(()=>{let n=0;return o.steps.map(s=>s[1].startsWith('<b>')?`<div class="sh">${s[1]}</div>`:`<div>${++n}. ${s[1]}</div>`).join('')})()}</div><h4>Result</h4><div class="final">${o.result.map(r=>`<div><b>${r[0]}</b> = ${r[1]}</div>`).join('')}</div>`;
 $('#export').hidden=false}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click()}
document.addEventListener('click',e=>{const x=e.target.dataset&&e.target.dataset.x;if(!x||!window.last)return;const o=window.last;
 const rows=[...o.inputs.map(r=>['input',...r]),...o.result.map(r=>['result',...r])];
 if(x==='json')download('result.json',JSON.stringify(o,null,2),'application/json');
 if(x==='csv')download('result.csv',rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv');
 if(x==='copy')navigator.clipboard.writeText(o.title+'\n'+rows.map(r=>r.join(': ')).join('\n')).then(()=>{e.target.textContent='Copied'})});
document.addEventListener('DOMContentLoaded',()=>{buildTriples();document.querySelectorAll('#ops button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#ops button').forEach(x=>x.classList.remove('on'));b.classList.add('on')}))});
