// Read-only/isolated client checks; this script never creates orders in the live database.
const assert=require('node:assert/strict');let mode='offline',loggedOut=false;
global.wx={getStorageSync:()=>'',request:o=>{if(mode==='offline')o.fail({errMsg:'request:fail network'});else o.success({statusCode:401,data:{code:401,message:'请先登录'}});}};
global.getApp=()=>({doLogout(){loggedOut=true;}});
const api=require('../apps/miniprogram/services/api');
(async()=>{
 await assert.rejects(api.createOrder({items:[]}));await assert.rejects(api.getOrders());
 const preview=await api.getProducts('all');assert(preview.every(p=>p.preview));
 mode='unauthorized';await assert.rejects(api.getOrders(),e=>e.code===401&&e.message.includes('登录'));assert(loggedOut);
 console.log('PASS: offline rejects writes; preview is marked; unauthorized clears login and explains next step.');
})().catch(e=>{console.error(e);process.exitCode=1;});
