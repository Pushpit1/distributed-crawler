import test from 'node:test';import assert from 'node:assert/strict';import{fixtures,createRun,step,stats,csv}from './engine.mjs';
const finish=r=>{for(let i=0;!r.done&&i<30;i++)step(r);assert.ok(r.done);return r};
test('frontier discovers each path exactly once',()=>{const r=finish(createRun(fixtures.atlas));assert.equal(r.records.length,new Set(r.records.map(x=>x.path)).size);assert.ok(stats(r).duplicates>0)});
test('robots exclusions and retry are explicit',()=>{const r=finish(createRun(fixtures.atlas));assert.equal(stats(r).blocked,1);assert.equal(r.records.find(x=>x.path==='/docs/errors').attempts,2);assert.equal(stats(r).failed,1)});
test('budget and depth bounds are enforced',()=>{assert.equal(finish(createRun(fixtures.atlas,{budget:2})).records.length,2);assert.equal(finish(createRun(fixtures.atlas,{depth:0})).records.length,1)});
test('parallel slots limit tasks scheduled per tick',()=>{const r=createRun(fixtures.atlas,{workers:2});step(r);step(r);assert.equal(r.active.length,2)});
test('records export includes statuses and header',()=>{const r=finish(createRun(fixtures.journal));assert.match(csv(r.records),/^path,title,depth,status,attempts,tick/);assert.match(csv(r.records),/ROBOTS/)});
