'use strict';
const a=require('node:assert/strict');
const {latency,endpoints,memory,capacity,indexPlan}=require('./tools.js');
a.deepEqual(latency(40,320,200,40),{total:400,critical:'A',gap:120});
a.equal(latency(0,80,80,0).critical,'both');
a.equal(latency(10,0,1,3).critical,'B');
a.deepEqual(endpoints('web',8088,80),{host:'localhost:8088',peer:'web:80',self:'localhost:80'});
a.equal(endpoints('app-1',65535,1).peer,'app-1:1');
a.deepEqual(memory([1,8,2]),{bytes:24,alignment:8,offsets:[0,8,16],padding:13});
for(let i=0;i<256;i++){
 const widths=[0,2,4,6].map(k=>1<<((i>>k)&3));
 const result=memory(widths);
 let cursor=0;
 widths.forEach((w,j)=>{while(cursor%w)cursor++;a.equal(result.offsets[j],cursor);cursor+=w});
 while(cursor%Math.max(...widths))cursor++;
 a.equal(result.bytes,cursor);
 a.equal(result.padding,cursor-widths.reduce((x,y)=>x+y));
}
a.deepEqual(capacity(1048576,45,4096),{files:45,limit:'inodes'});
a.deepEqual(capacity(4095,10,4096),{files:0,limit:'bytes'});
a.deepEqual(capacity(8192,2,4096),{files:2,limit:'both'});
a.ok(indexPlan('shop','day','shop, day, id').ordered);
a.ok(!indexPlan('shop','day','shop, id, day').ordered);
a.ok(!indexPlan('shop','day','day, shop').seek);
for(const fn of [()=>latency(-1,0,0,0),()=>latency('',0,0,0),()=>endpoints('web',65536,80),()=>endpoints('web',80,0),()=>endpoints('http://web',80,80),()=>memory([]),()=>memory([3]),()=>capacity(1,1,0),()=>capacity(Number.MAX_SAFE_INTEGER+1,1,1),()=>indexPlan('a','b','a, a'),()=>indexPlan('a','b','a, b;')])a.throws(fn);
console.log('PASS 5 calculators, 256 layouts and input checks');
