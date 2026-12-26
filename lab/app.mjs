import{fixtures,createRun,step,stats,csv}from './engine.mjs';
const $=id=>document.getElementById(id);
let run,timer=null;const key='crawler-run-v2';function save(){try{sessionStorage.setItem(key,JSON.stringify({...run,seen:[...run.seen],fixtureKey:$('fixture').value}))}catch{}}function restore(){try{const x=JSON.parse(sessionStorage.getItem(key));if(x&&Array.isArray(x.records)&&Array.isArray(x.seen)&&fixtures[x.fixtureKey]){run={...x,fixture:fixtures[x.fixtureKey],seen:new Set(x.seen)};for(const [k,v] of Object.entries({fixture:x.fixtureKey,budget:x.budget,depth:x.depth,workers:x.workers}))$(k).value=v;return true}}catch{}return false}
const config=()=>({budget:$('budget').value,depth:$('depth').value,workers:$('workers').value});
function reset(){pause();run=createRun(fixtures[$('fixture').value],config());render();}
function pause(){if(timer!==null)clearInterval(timer);timer=null;}
function render(){save();
 const s=stats(run);
 for(const k of ['queued','indexed','blocked','failed'])$(k).textContent=s[k];
 $('status').textContent=run.done?'Complete':timer!==null?'Running':run.tick?'Paused':'Ready';
 $('tick').textContent='Tick '+run.tick;
 $('frontier').textContent=s.queued+' task'+(s.queued===1?'':'s');
 $('index-count').textContent=s.indexed+' page'+(s.indexed===1?'':'s');
 $('slots').replaceChildren(...Array.from({length:run.workers},(_,i)=>{let e=document.createElement('span');e.className='slot'+(run.active[i]?' busy':'');e.textContent=String(i+1).padStart(2,'0');e.title=run.active[i]?.path||'Idle slot';return e;}));
 $('progress').style.width=(run.done?100:100*s.processed/run.budget)+'%';
 $('processed').textContent=s.processed+' / '+run.budget+' processed';
 $('duplicates').textContent=s.duplicates+' duplicate links skipped';
 $('start').textContent=timer!==null?'Pause run':run.tick&&!run.done?'Resume run':run.done?'Run again':'Start run';
 $('step').disabled=timer!==null||run.done;$('export').disabled=!run.records.length;
 for(const id of ['fixture','budget','depth','workers'])$(id).disabled=timer!==null||run.tick>0;
 const q=$('search').value.trim().toLowerCase(), f=$('filter').value;
 const filtered=run.records.filter(r=>(r.path+' '+r.title).toLowerCase().includes(q)&&(f==='all'||f==='failed'&&typeof r.code==='number'&&r.code>=400||String(r.code)===f));
 $('rows').replaceChildren();
 if(!filtered.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=4;td.className='empty';td.textContent=run.records.length?'No matching records.':'Start or step through a run to see page records.';tr.append(td);$('rows').append(tr);}
 for(const r of filtered){let tr=document.createElement('tr');let td=document.createElement('td');td.textContent=r.path;let title=document.createElement('span');title.textContent=r.title;td.append(title);tr.append(td);for(const [i,v] of [r.code,r.depth,r.attempts].entries()){td=document.createElement('td');td.textContent=v;if(i===0)td.className='code'+(v!==200?' bad':'');tr.append(td)}$('rows').append(tr);}
 $('events').replaceChildren(...(run.events.length?run.events.slice().reverse().map(e=>{let li=document.createElement('li');li.textContent='T'+String(e.tick).padStart(2,'0')+'  '+e.message;return li;}):[Object.assign(document.createElement('li'),{textContent:'Awaiting first scheduled task.'})]));
}
function advance(){step(run);if(run.done)pause();render();}
$('start').onclick=()=>{if(timer!==null){pause();render();return}if(run.done)reset();timer=setInterval(advance,650);advance();};
$('step').onclick=advance;$('reset').onclick=reset;for(const id of ['fixture','budget','depth','workers'])$(id).addEventListener('change',reset);
$('search').addEventListener('input',render);$('filter').addEventListener('change',render);
$('export').onclick=()=>{const url=URL.createObjectURL(new Blob([csv(run.records)],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='crawler-records.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
$('compare-run').onclick=()=>{const body=$('compare-rows');body.replaceChildren();for(let w=1;w<=6;w++){const experiment=createRun(fixtures.atlas,{workers:w,budget:30,depth:Number($('compare-depth').value)});for(let n=0;n<100&&!experiment.done;n++)step(experiment);const s=stats(experiment),tr=document.createElement('tr');for(const v of [w,experiment.tick,s.indexed,s.blocked+' / '+s.failed]){const td=document.createElement('td');td.textContent=v;tr.append(td)}body.append(tr)}};if(restore())render();else reset();
