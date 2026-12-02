export type SessionUser = {id:string;email:string;name:string;companyId:string;branchId:string;roleId:string;permissions:string[]};
export type WorkspaceSession = {token:string;user:SessionUser};
const key=(base:string)=>'nucleo-erp-session-v1:'+base;
export function sessionExpiry(token:string):number {
  try {const payload=JSON.parse(atob(token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));return typeof payload.exp==='number'&&Number.isFinite(payload.exp)?payload.exp*1000:0;}catch{return 0;}
}
export function saveWorkspaceSession(storage:Storage,base:string,session:WorkspaceSession|null){
  try{if(session)storage.setItem(key(base),JSON.stringify({token:session.token,name:session.user.name}));else storage.removeItem(key(base));}catch{/* Storage may be disabled; the current session still works. */}
}
export function readWorkspaceSession(storage:Storage,base:string):{token:string;name:string}|null{
  try{const value=JSON.parse(storage.getItem(key(base))||'null');if(value&&typeof value.token==='string'&&value.token.length<20000&&typeof value.name==='string'&&sessionExpiry(value.token)>Date.now())return {token:value.token,name:value.name};}catch{/* Ignore damaged or unavailable storage. */}
  saveWorkspaceSession(storage,base,null);return null;
}
// Cached display names are cosmetic. Identity, tenant and permissions always come from the server.
export async function restoreWorkspaceSession(base:string,saved:{token:string;name:string},signal:AbortSignal):Promise<WorkspaceSession|null>{
  const response=await fetch(base+'/auth/profile',{headers:{Authorization:'Bearer '+saved.token},cache:'no-store',signal});
  if(response.status===401||response.status===403)return null;
  if(!response.ok)throw new Error('No se pudo verificar la sesión. Reintenta cuando vuelva la conexión.');
  const result=await response.json(),user=result?.data?.user;
  if(!user||!['id','email','companyId','branchId','roleId'].every(field=>typeof user[field]==='string'&&user[field].length>0)||!Array.isArray(user.permissions)||!user.permissions.every((permission:unknown)=>typeof permission==='string'))throw new Error('No se pudo verificar la sesión.');
  return {token:saved.token,user:{id:user.id,email:user.email,name:typeof user.name==='string'?user.name:saved.name||user.email,companyId:user.companyId,branchId:user.branchId,roleId:user.roleId,permissions:user.permissions}};
}
