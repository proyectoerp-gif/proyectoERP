import {defaultStorefrontContent,defaultStorefrontDesign,validateStorefrontDesign,type StorefrontDesign,type StorefrontContent,type StorefrontAbout} from '../../../backend/src/modules/demoSupport/storefrontDefaults';
import {requestData} from './webApi';
export {defaultStorefrontContent,defaultStorefrontDesign};
export type {StorefrontContent,StorefrontAbout,StorefrontDesign};
function content(value:unknown):StorefrontContent{
  const row=value as StorefrontContent;
  if(!row||!Number.isSafeInteger(row.revision)||row.revision<0||!row.about||Object.keys(defaultStorefrontContent.about).some(key=>typeof row.about[key as keyof StorefrontAbout]!=='string'||row.about[key as keyof StorefrontAbout].length>1500)||!(row.imageVersion===null||typeof row.imageVersion==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(row.imageVersion)))throw new Error('No se pudo confirmar el contenido del sitio.');
  return {design:row.design===undefined?structuredClone(defaultStorefrontDesign):validateStorefrontDesign(row.design),revision:row.revision,imageVersion:row.imageVersion,about:Object.fromEntries(Object.keys(defaultStorefrontContent.about).map(key=>[key,row.about[key as keyof StorefrontAbout]])) as StorefrontAbout};
}
export async function loadStorefrontContent(base:string,signal?:AbortSignal){return content(await requestData(base,'/demo-support/storefront',{signal,cache:'no-store'}));}
export async function saveStorefrontContent(base:string,token:string,previous:StorefrontContent,about:StorefrontAbout,imageData?:string|null,design?:StorefrontDesign){
  const result=content(await requestData(base,'/demo-support/storefront',{method:'PATCH',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({expectedRevision:previous.revision,about,...(design?{design}:{}),...(imageData!==undefined?{imageData}:{})})}));
  if((design&&JSON.stringify(result.design)!==JSON.stringify(validateStorefrontDesign(design)))||result.revision!==previous.revision+1||Object.keys(about).some(key=>result.about[key as keyof StorefrontAbout]!==about[key as keyof StorefrontAbout].trim())||(imageData===undefined&&result.imageVersion!==previous.imageVersion)||(imageData===null&&result.imageVersion!==null)||(imageData&&(!result.imageVersion||result.imageVersion===previous.imageVersion)))throw new Error('No se pudo confirmar el guardado. Recarga la sección antes de reintentar.');
  return result;
}
export const storefrontAboutImage=(base:string,version:string|null)=>version?base+'/demo-support/storefront/image?v='+encodeURIComponent(version):'/store/fashion-flatlay.webp';
