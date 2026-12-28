'use strict';
// All calculations are pure and use example values supplied by the caller.
function integer(n,low=0,high=1e9){
 if(!/^(0|[1-9]\d*)$/.test(String(n))||+n<low||+n>high)throw RangeError('Expected an integer from '+low+' to '+high);
 return Number(n)
}
function latency(start,left,right,finish){
 const [s,a,b,f]=[start,left,right,finish].map(x=>integer(x));
 return {total:s+Math.max(a,b)+f,critical:a===b?'both':a>b?'A':'B',gap:Math.abs(a-b)}
}
function endpoints(service,published,internal){
 if(!/^[a-z][a-z0-9-]{0,62}$/i.test(service)||/-$/.test(service)||/^localhost$/i.test(service))throw Error('Use a simple service name like web.');
 const p=integer(published,1,65535),i=integer(internal,1,65535);
 return {host:'localhost:'+p,peer:service+':'+i,self:'localhost:'+i}
}
function memory(widths){
 if(!Array.isArray(widths)||widths.length<1||widths.length>12||widths.some(v=>![1,2,4,8].includes(v)))throw Error('Use 1 to 12 widths chosen from 1, 2, 4 and 8.');
 const offsets=[],alignment=Math.max(...widths);
 let used=0;
 for(const w of widths){used=Math.ceil(used/w)*w;offsets.push(used);used+=w}
 const bytes=Math.ceil(used/alignment)*alignment;
 return {bytes,alignment,offsets,padding:bytes-widths.reduce((a,b)=>a+b,0)}
}
function capacity(freeBytes,freeInodes,allocatedBytes){
 const blocks=Math.floor(integer(freeBytes,0,Number.MAX_SAFE_INTEGER)/integer(allocatedBytes,1));
 const nodes=integer(freeInodes,0,Number.MAX_SAFE_INTEGER);
 return {files:Math.min(blocks,nodes),limit:blocks===nodes?'both':blocks<nodes?'bytes':'inodes'}
}
function indexPlan(filter,sort,order){
 const cols=order.split(',').map(s=>s.trim());
 if(![filter,sort,...cols].every(s=>/^[a-z][a-z0-9_]*$/i.test(s))||filter===sort||new Set(cols).size!==cols.length)throw Error('Use distinct, simple column names.');
 const seek=cols[0]===filter;
 return {seek,ordered:seek&&cols[1]===sort,query:'SELECT * FROM events WHERE '+filter+' = ? ORDER BY '+sort+' DESC LIMIT 10'}
}
if(typeof module!=='undefined')module.exports={latency,endpoints,memory,capacity,indexPlan};
else{
 const examples=[
 ['HTTP latency','Two branches run concurrently after setup. Rendering waits for both.',{'Setup (ms)':40,'A (ms)':320,'B (ms)':200,'Render (ms)':40},(...a)=>{const r=latency(...a);return [r.total+' ms','Critical branch  '+r.critical,'Gap between branches  '+r.gap+' ms',r.gap?'Shortening the slower branch saves up to the gap.':'Both branches must get faster to reduce the parallel stage.']}],
 ['Docker ports','A shared Compose bridge with a published TCP port and a service listening on all container interfaces.',{'Service':'web','Host port':8088,'Container port':80},(...a)=>{const r=endpoints(...a);return ['Worker → '+r.peer,'Host → '+r.host,'Inside service → '+r.self]}],
 ['C++ layout','One field per width. Assume field alignment equals width, no packing and 8-bit bytes.',{'Field widths in bytes':'1, 8, 2'},a=>{const w=a.split(',').map(n=>integer(n.trim())),r=memory(w),b=memory([...w].sort((x,y)=>y-x));return [r.bytes+' bytes','Field offsets  '+r.offsets.join(', '),'Padding  '+r.padding+' bytes','Largest field first  '+b.bytes+' bytes','Verify your ABI before changing a public type.']}],
 ['Linux inodes','A simplified upper bound. Assume one inode per file, fixed allocation and no additional overhead or quotas.',{'Free bytes':1048576,'Free inodes':45,'Allocated bytes per file':4096},(...a)=>{const r=capacity(...a);return [r.files+' files at most','First limit  '+r.limit,'Compare df -h and df -i for the same mount.']}],
 ['SQL indexes','Explore the leading columns of a simple ascending B-tree. Single equality, single sort, same collation, case-sensitive input labels.',{'Equality column':'shop','Sort column':'day','Index column order':'shop, day'},(...a)=>{const r=indexPlan(...a);return [r.ordered?'Matches filter and sort prefix':r.seek?'Filter prefix only':'No leading filter match',r.query,'This is a teaching model. Confirm with EXPLAIN QUERY PLAN on your data.']}]
 ];
 const el=id=>document.getElementById(id);
 function select(i){
  const [title,help,fields,calc]=examples[i];
  el('tabs').querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  el('title').textContent=title;el('help').textContent=help;el('fields').replaceChildren();
  const inputs=Object.entries(fields).map(([k,v])=>{const l=document.createElement('label'),a=document.createElement('input');l.textContent=k;a.value=v;a.maxLength=90;a.autocomplete='off';l.append(a);el('fields').append(l);return a});
  function render(){const out=el('output');out.replaceChildren();try{calc(...inputs.map(n=>n.value.trim())).forEach((line,j)=>{const p=document.createElement(j?'p':'strong');p.textContent=line;out.append(p)})}catch(e){out.textContent=e.message}}
  inputs.forEach(a=>a.oninput=render);el('reset').onclick=()=>select(i);render()
 }
 examples.forEach(([name],i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);el('tabs').append(b)});select(0)
}
