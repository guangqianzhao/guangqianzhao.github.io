const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const items=$$('article'), query=$('#query'), order=$('#order'), filters=$$('.tabs button');
let source='all', zh=false;
const clean=s=>s.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ł/g,'l').replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
for (const article of items) {
 const button=article.querySelector('.cite'), panel=article.querySelector('.details'), copy=panel.querySelector('.copy');
 button.addEventListener('click',()=>{
  panel.hidden=!panel.hidden; button.setAttribute('aria-expanded',String(!panel.hidden));
 });
 copy.addEventListener('click',async()=>{
  const block=panel.querySelector('pre');
  try {
   await navigator.clipboard.writeText(block.textContent);
   copy.textContent=zh?'已复制':'Copied';
  }catch{
   const range=document.createRange();range.selectNodeContents(block);
   const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
   copy.textContent=zh?'已选中，请复制':'Selected — copy the text';
  }
  setTimeout(()=>{copy.textContent=zh?'复制 BibTeX':'Copy BibTeX'},2500);
 });
}
const index=items.map(a=>clean([a.querySelector('h3').textContent, a.dataset.source,a.querySelector('time').dateTime,a.dataset.updated,a.dataset.ids,'Guangqian Zhao'].join(' ')));
function update(){
 let n=0;
 const terms=clean(query.value).split(' ').filter(Boolean);
 items.forEach((a,i)=>{
  a.hidden=!((source==='all'||source===a.dataset.source)&&terms.every(t=>index[i].includes(t))&&(!query.value.trim()||terms.length>0));
  if(!a.hidden)n++;
 });
 filters.forEach(b=>b.setAttribute('aria-pressed',String(source===b.dataset.filter)));
 $('#notice').hidden=!(query.value||source!=='all');
 $('#result').textContent=zh?(n?'找到 '+n+' 篇论文':'没有匹配的论文'):(n?n+(n===1?' preprint':' preprints'):'No matching preprints');
}
filters.forEach(b=>b.addEventListener('click',()=>{source=b.dataset.filter;update()}));
query.addEventListener('input',update);
$('#clear').addEventListener('click',()=>{source='all';query.value='';update();query.focus()});
order.addEventListener('change',()=>{
 const sorted=[...items];
 if(order.value==='title')sorted.sort((a,b)=>a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent,'en'));
 if(order.value==='updated')sorted.sort((a,b)=>b.dataset.updated.localeCompare(a.dataset.updated));
 $('#list').append(...sorted);
});
function translate(){
 document.documentElement.lang=zh?'zh-Hans':'en';
 $('#language').textContent=zh?'English':'中文';
 $('#language').lang=zh?'en':'zh-Hans';
 query.placeholder=zh?'搜索题名、年份或 DOI':'Search titles, years, DOI…';
 query.setAttribute('aria-label',query.placeholder);
 order.setAttribute('aria-label',zh?'排序':'Sort by');
 [...order.options].forEach((o,i)=>o.textContent=(zh?['最新发表','最新修订','按题名']:['Newest first','Last updated','Title A–Z'])[i]);
 $$('.copy').forEach(e=>e.textContent=zh?'复制 BibTeX':'Copy BibTeX');
 update();
}
$('#language').addEventListener('click',()=>{zh=!zh;translate();try{localStorage.setItem('locale',zh?'zh':'en')}catch{}});
try{zh=localStorage.getItem('locale')==='zh'}catch{}
translate();
