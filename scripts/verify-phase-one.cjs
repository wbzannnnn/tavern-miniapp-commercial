const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({localStorage:{getItem:()=>null},window:{},console,setTimeout});
vm.runInContext(fs.readFileSync('apps/admin-web/src/app.js','utf8').replace(/init\(\);\s*$/,''),c);
vm.runInContext('guardWrite=()=>true; renderAll=()=>{}; showToast=m=>{ window.message=m; }; state.products=[{id:1,stock:3,status:"active"}];',c);
const current={id:1,name:'测试',category:'cocktail',price:88,stock:3,image:'assets/cocktails/negroni.jpg',description:'保留描述',tags:['经典'],enabled:true};
c.current=current;c.fail=true;c.calls=0;c.payload=null;
vm.runInContext('apiGet=async()=>[current]; apiPut=async(p,data)=>{calls++;payload=data;if(fail)throw Error("断网");return {...data,id:1};};',c);
(async()=>{
 await vm.runInContext('restockProduct(1)',c);assert.equal(vm.runInContext('state.products[0].stock',c),3);assert.match(c.window.message,/未确认/);
 c.fail=false;await vm.runInContext('toggleStatus(state.products,1)',c);assert.equal(c.payload.image,current.image);assert.equal(c.payload.description,current.description);assert.equal(c.payload.enabled,false);
 const before=c.calls;await vm.runInContext('Promise.all([restockProduct(1),restockProduct(1)])',c);assert.equal(c.calls-before,1);assert.equal(c.payload.stock,13);
 const w=vm.createContext({window:{},location:{protocol:'http:',hostname:'localhost'},AbortSignal,fetch:async()=>{throw Error('offline')},setTimeout});vm.runInContext(fs.readFileSync('api.js','utf8'),w);await assert.rejects(w.window.TavernAPI.createReservation({}));await assert.rejects(w.window.TavernAPI.myReservations());
 console.log('PASS: failed write preserves state; product metadata preserved; duplicate writes blocked; offline reservations reject instead of simulating success.');
})().catch(e=>{console.error(e);process.exitCode=1;});
