import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readWorkspaceSession,saveWorkspaceSession,restoreWorkspaceSession,type WorkspaceSession} from '../src/workspaceSession';
function storage(){const values=new Map<string,string>();return {getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>values.set(key,value),removeItem:(key:string)=>values.delete(key),clear:()=>values.clear(),key:()=>null,get length(){return values.size;}} as Storage;}
const token=(exp:number)=>'header.'+Buffer.from(JSON.stringify({exp})).toString('base64url')+'.signature';
const user={id:'user',email:'user@example.test',name:'Test',companyId:'company',branchId:'branch',roleId:'role',permissions:['auth.profile']};
test('reload preserves the token for this API; logout, expiry and damaged data clear it',()=>{
  const store=storage(),session:WorkspaceSession={token:token(Date.now()/1000+60),user};
  saveWorkspaceSession(store,'/api',session);
  assert.deepEqual(readWorkspaceSession(store,'/api'),{token:session.token,name:'Test'});
  assert.equal(readWorkspaceSession(store,'/other-api'),null);
  assert(!store.getItem('nucleo-erp-session-v1:/api')?.includes('permissions'));
  saveWorkspaceSession(store,'/api',null);assert.equal(readWorkspaceSession(store,'/api'),null);
  saveWorkspaceSession(store,'/api',{...session,token:token(1)});assert.equal(readWorkspaceSession(store,'/api'),null);
  store.setItem('nucleo-erp-session-v1:/api','{bad');assert.equal(readWorkspaceSession(store,'/api'),null);
});
test('restoration trusts current server permissions and rejects revoked or invalid profiles',async()=>{
  const previous=globalThis.fetch,saved={token:token(Date.now()/1000+60),name:'Test'},signal=new AbortController().signal;
  try{
    globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/auth/profile');assert.equal(new Headers(options?.headers).get('Authorization'),'Bearer '+saved.token);return Response.json({data:{user:{...user,permissions:['dashboard.ver']}}});};
    assert.deepEqual((await restoreWorkspaceSession('/api',saved,signal))?.user.permissions,['dashboard.ver']);
    globalThis.fetch=async()=>new Response(null,{status:401});assert.equal(await restoreWorkspaceSession('/api',saved,signal),null);
    globalThis.fetch=async()=>new Response(null,{status:503});await assert.rejects(()=>restoreWorkspaceSession('/api',saved,signal));
    globalThis.fetch=async()=>Response.json({data:{user:{id:'broken'}}});await assert.rejects(()=>restoreWorkspaceSession('/api',saved,signal));
  }finally{globalThis.fetch=previous;}
});
