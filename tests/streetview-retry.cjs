const test=require("node:test");
const assert=require("node:assert/strict");
const {retrySdk}=require("../tools/streetview/cap.js");

test("transient failures preserve the pending capture",async()=>{
  let calls=0;
  const delays=[];
  const result=await retrySdk(async()=>{
    if(++calls<3)throw Error("sdk");
    return "ready";
  },ms=>delays.push(ms));
  assert.equal(result,"ready");
  assert.deepEqual(delays,[2000,4000]);
});
test("bound SDK retries and stop immediately on authentication failure",async()=>{
  for(const [message,limit] of [["sdk",4],["authentication",1]]){
    let calls=0;
    await assert.rejects(retrySdk(()=>{calls++;throw Error(message)},()=>{}),{message});
    assert.equal(calls,limit);
  }
});
