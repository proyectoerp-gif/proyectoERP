import {beforeAll,beforeEach,afterAll,afterEach,it,expect,vi} from 'vitest';
vi.hoisted(()=>{process.env.JWT_SECRET='local-storefront-content-tests-'.repeat(4);process.env.ERP_ENVIRONMENT='demo';});
import express from 'express';
import mongoose from 'mongoose';
import sharp from 'sharp';
import {randomUUID} from 'node:crypto';
import type {Server} from 'node:http';
import type {AddressInfo} from 'node:net';
import {createDemoSupportRoutes} from '../src/modules/demoSupport/routes.js';
import {getStorefrontContentModel} from '../src/modules/demoSupport/storefrontContent.js';
import {defaultStorefrontContent} from '../src/modules/demoSupport/storefrontDefaults.js';
import {demoScope} from '../src/modules/demoSupport/knowledge.js';
import {getUserModel} from '../src/modules/usuarios/models/User.js';
import {getAuditEventModel} from '../src/modules/auditoria/models/AuditEvent.js';
import {signToken} from '../src/security/jwt.js';
import {env} from '../src/config/env.js';
const database='codex_storefront_'+randomUUID().replaceAll('-',''),tokens:Record<string,string>={};
let server:Server|undefined,base='',owned=false,image='';
beforeAll(async()=>{
  const uri=process.env.STOCK_TEST_MONGODB_URI;if(!uri||!/^mongodb:\/\/(?:127\.0\.0\.1|localhost):\d+\/?(?:\?[^\s]*)?$/.test(uri))throw new Error('Explicit local replica required');
  await mongoose.connect(uri,{dbName:database});owned=mongoose.connection.db?.databaseName===database;
  await Promise.all([getStorefrontContentModel().init(),getUserModel().init(),getAuditEventModel().init()]);
  for(const name of ['editor','reader','foreign']){const scope=name==='foreign'?{companyId:'other-company',branchId:'other-branch'}:demoScope;const user=await getUserModel().create({...scope,name,email:name+'@example.test',passwordHash:'unused',roleId:'local',permissions:name==='reader'?['dashboard.ver']:['configuracion.editar']});tokens[name]=signToken({sub:String(user._id),...scope,sessionVersion:0});}
  image='data:image/png;base64,'+(await sharp({create:{width:30,height:20,channels:3,background:'#546b91'}}).png().toBuffer()).toString('base64');
  const app=express();app.use(express.json({limit:'1mb'}));app.use(createDemoSupportRoutes());app.use((e:any,_q:any,r:any,_n:any)=>r.status(e.statusCode??500).json({ok:false,error:{code:e.code}}));server=app.listen(0);await new Promise<void>(r=>server!.once('listening',r));base='http://127.0.0.1:'+(server.address() as AddressInfo).port;
});
beforeEach(async()=>{if(!owned)throw new Error('Local database required');await getStorefrontContentModel().deleteMany({});await getAuditEventModel().deleteMany({});});
afterEach(()=>vi.restoreAllMocks());
afterAll(async()=>{await new Promise<void>(r=>server?server.close(()=>r()):r());if(owned&&mongoose.connection.db?.databaseName===database&&database.startsWith('codex_storefront_'))await mongoose.connection.dropDatabase();await mongoose.disconnect();});
const body=(revision=0)=>({expectedRevision:revision,about:{...defaultStorefrontContent.about,title:'Una nueva leyenda'}});
const patch=(payload:unknown,token=tokens.editor)=>fetch(base+'/storefront',{method:'PATCH',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(payload)});
it('serves existing defaults without creating data and blocks production publication',async()=>{expect((await (await fetch(base+'/storefront')).json()).data).toEqual(defaultStorefrontContent);expect(await getStorefrontContentModel().countDocuments()).toBe(0);expect((await fetch(base+'/storefront?companyId=other')).status).toBe(400);env.ERP_ENVIRONMENT='production';try{expect((await fetch(base+'/storefront')).status).toBe(404);}finally{env.ERP_ENVIRONMENT='demo';}});
it('requires edit permissions and derives publication scope from the authenticated account',async()=>{expect((await patch(body(),'')).status).toBe(401);expect((await patch(body(),tokens.reader)).status).toBe(403);expect((await patch(body(),tokens.foreign)).status).toBe(404);for(const raw of [{...body(),companyId:'other'},{...body(),imageData:'data:image/svg+xml;base64,PHN2Zz4='},{...body(),about:{...body().about,title:''}}])expect((await patch(raw)).status).toBe(400);expect(await getStorefrontContentModel().countDocuments()).toBe(0);});
it('publishes text and normalized photos atomically, keeps photos on text edits and restores the original',async()=>{
  const response=await patch({...body(),imageData:image});expect(response.status).toBe(200);const saved=(await response.json()).data;expect(saved.revision).toBe(1);expect(saved.imageVersion).toMatch(/^[a-f0-9-]{36}$/);expect(JSON.stringify(saved)).not.toContain('base64');expect((await (await fetch(base+'/storefront')).json()).data).toEqual(saved);
  const photo=await fetch(base+'/storefront/image');expect(photo.status).toBe(200);expect(photo.headers.get('content-type')).toContain('image/jpeg');expect((await sharp(Buffer.from(await photo.arrayBuffer())).metadata()).format).toBe('jpeg');
  const audit=await getAuditEventModel().findOne().lean();expect(audit?.userId).toBeTruthy();expect(audit?.companyId).toBe(demoScope.companyId);expect(JSON.stringify(audit)).not.toContain('base64');expect((await patch(body())).status).toBe(409);
  const text=(await (await patch(body(1))).json()).data;expect(text.imageVersion).toBe(saved.imageVersion);const reset=(await (await patch({...body(2),imageData:null})).json()).data;expect(reset.imageVersion).toBeNull();expect((await fetch(base+'/storefront/image')).status).toBe(404);
});
it('rejects competing drafts instead of overwriting a newer publication',async()=>{const responses=await Promise.all([patch(body()),patch({...body(),about:{...body().about,title:'Otro borrador'}})]);expect(responses.map(r=>r.status).sort()).toEqual([200,409]);expect(await getAuditEventModel().countDocuments()).toBe(1);});
it('rolls back publication when its audit cannot be saved',async()=>{vi.spyOn(getAuditEventModel(),'create').mockRejectedValueOnce(new Error('audit unavailable'));expect((await patch({...body(),imageData:image})).status).toBe(500);expect(await getStorefrontContentModel().countDocuments()).toBe(0);});
it('publishes validated design settings and preserves them when an older editor saves only the photo and text',async()=>{
  const design={...defaultStorefrontContent.design,density:'comfortable',palette:'ocean',font:'modern',catalogTitle:'Artículos para la playa',showPromises:false};
  const response=await patch({...body(),design});expect(response.status).toBe(200);
  expect((await response.json()).data.design).toEqual(design);
  expect((await (await fetch(base+'/storefront')).json()).data.design).toEqual(design);
  expect((await (await patch(body(1))).json()).data.design).toEqual(design);
  expect((await patch({...body(2),design:{...design,palette:'url(secret)'}})).status).toBe(400);
  expect((await patch({...body(2),design:{...design,showPromises:'false'}})).status).toBe(400);
  expect((await patch({...body(2),design:{...design,customHtml:'<script>bad</script>'}})).status).toBe(400);
  expect((await patch({...body(2),design:{...design,catalogTitle:''}})).status).toBe(400);
  expect((await patch({...body(),design})).status).toBe(409);
});
it('adds design defaults to existing publications without altering their text, image or revision',async()=>{
  await getStorefrontContentModel().create({...demoScope,about:body().about,revision:8,imageVersion:randomUUID()});
  const saved=(await (await fetch(base+'/storefront')).json()).data;
  expect(saved.design).toEqual(defaultStorefrontContent.design);expect(saved.about).toEqual(body().about);expect(saved.revision).toBe(8);expect(saved.imageVersion).toBeTruthy();
  expect(await getAuditEventModel().countDocuments()).toBe(0);
});
