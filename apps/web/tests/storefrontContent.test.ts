import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultStorefrontContent,loadStorefrontContent,saveStorefrontContent} from '../src/storefrontContentApi';
test('site publication sends a guarded revision and only confirms the actual saved texts',async()=>{const previous=globalThis.fetch;try{globalThis.fetch=async(_url,options)=>{const input=JSON.parse(String(options?.body));assert.equal(input.expectedRevision,0);assert.equal(input.imageData,undefined);assert.equal(new Headers(options?.headers).get('Authorization'),'Bearer local-test');return Response.json({data:{...defaultStorefrontContent,revision:1,about:{...input.about,title:'Changed on server'}}});};await assert.rejects(()=>saveStorefrontContent('https://example.test','local-test',defaultStorefrontContent,{...defaultStorefrontContent.about,title:'My draft'}),/confirmar/);}finally{globalThis.fetch=previous;}});
test('public site metadata never propagates photo bytes or caller scope',async()=>{const previous=globalThis.fetch;try{globalThis.fetch=async()=>Response.json({data:{...defaultStorefrontContent,imageData:'private-bytes',companyId:'private'}});assert.deepEqual(await loadStorefrontContent('https://example.test'),defaultStorefrontContent);}finally{globalThis.fetch=previous;}});

test('design publication confirms every field and old responses receive safe defaults',async()=>{
 const previous=globalThis.fetch,signal=new AbortController().signal;
 try{
  const design={...defaultStorefrontContent.design,catalogTitle:'Playa',showHero:false};
  globalThis.fetch=async(_url,options)=>{const input=JSON.parse(String(options?.body));assert.deepEqual(input.design,design);return Response.json({data:{...defaultStorefrontContent,revision:1,design:{...design,catalogTitle:'Changed by server'}}});};
  await assert.rejects(()=>saveStorefrontContent('https://example.test','local-test',defaultStorefrontContent,defaultStorefrontContent.about,undefined,design),/confirmar/);
  const {design:_design,...legacy}=defaultStorefrontContent;
  globalThis.fetch=async()=>Response.json({data:legacy});assert.deepEqual((await loadStorefrontContent('https://example.test',signal)).design,defaultStorefrontContent.design);
  globalThis.fetch=async()=>Response.json({data:{...defaultStorefrontContent,design:{...design,palette:'unknown'}}});await assert.rejects(()=>loadStorefrontContent('https://example.test',signal));
 }finally{globalThis.fetch=previous;}
});
