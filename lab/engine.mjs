export const fixtures = {
  atlas: {name:'Documentation site', root:'/docs', pages:{
    '/docs':{title:'Documentation',links:['/docs/start','/docs/api','/docs/examples','/private']},
    '/docs/start':{title:'Getting started',links:['/docs/install','/docs/api']},
    '/docs/api':{title:'API reference',links:['/docs/auth','/docs/errors']},
    '/docs/examples':{title:'Examples',links:['/docs/install','/docs/missing']},
    '/docs/install':{title:'Installation',links:['/docs']},
    '/docs/auth':{title:'Authentication',links:['/docs/errors']},
    '/docs/errors':{title:'Error handling',links:[],transient:true},
    '/docs/missing':{title:'Not found',links:[],status:404},
    '/private':{title:'Restricted',blocked:true,links:[]}
  }},
  journal:{name:'Editorial archive',root:'/',pages:{
    '/':{title:'Archive',links:['/issues','/authors','/about']},
    '/issues':{title:'Issues',links:['/issues/one','/issues/two','/drafts']},
    '/authors':{title:'Authors',links:['/issues/one','/about']},
    '/about':{title:'About',links:['/']},
    '/issues/one':{title:'Issue one',links:['/issues/two']},
    '/issues/two':{title:'Issue two',links:[],transient:true},
    '/drafts':{title:'Drafts',blocked:true,links:[]}
  }}
};
export function createRun(fixture,{budget=12,depth=3,workers=3}={}){
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,Math.floor(Number(n)||min)));
  return {fixture,budget:clamp(budget,1,30),depth:clamp(depth,0,5),workers:clamp(workers,1,6),queue:[{path:fixture.root,depth:0,attempt:0}],seen:new Set([fixture.root]),records:[],events:[],tick:0,active:[],done:false,duplicates:0};
}
export function step(run){
  if(run.done)return run;
  run.tick++;run.active=[];
  const completed=run.records.length;
  const batch=run.queue.splice(0,Math.min(run.workers,run.budget-completed));
  for(const task of batch){
    const page=run.fixture.pages[task.path]||{title:'Not found',status:404,links:[]};
    const code=page.blocked?'ROBOTS':page.transient&&task.attempt===0?503:page.status||200;
    run.active.push({path:task.path,code});
    if(code===503&&task.attempt===0){
      run.queue.push({...task,attempt:1});run.events.push({tick:run.tick,message:'Retry scheduled: '+task.path});continue;
    }
    run.records.push({path:task.path,title:page.title,depth:task.depth,code,attempts:task.attempt+1,tick:run.tick});
    run.events.push({tick:run.tick,message:code+'  '+task.path});
    if(code===200&&task.depth<run.depth)for(const path of page.links){
      if(run.seen.has(path)){run.duplicates++;continue;}
      run.seen.add(path);run.queue.push({path,depth:task.depth+1,attempt:0});
    }
  }
  run.done=!run.queue.length||run.records.length>=run.budget;
  return run;
}
export function stats(run){return {queued:run.queue.length,indexed:run.records.filter(r=>r.code===200).length,blocked:run.records.filter(r=>r.code==='ROBOTS').length,failed:run.records.filter(r=>typeof r.code==='number'&&r.code>=400).length,processed:run.records.length,duplicates:run.duplicates}}
export function csv(records){
  const quote=v=>'"'+String(v).replaceAll('"','""')+'"';
  return ['path,title,depth,status,attempts,tick',...records.map(r=>[r.path,r.title,r.depth,r.code,r.attempts,r.tick].map(quote).join(','))].join('\n');
}
