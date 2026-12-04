import mongoose,{Schema} from 'mongoose';
import {randomUUID} from 'node:crypto';
import {Router} from 'express';
import {z} from 'zod';
import {defaultStorefrontContent,defaultStorefrontDesign,validateStorefrontDesign,type StorefrontDesign,type StorefrontAbout} from './storefrontDefaults.js';
import {demoScope} from './knowledge.js';
import {AppError} from '../../errors/AppError.js';
import {authenticate} from '../../middleware/authenticate.js';
import {tenant} from '../../middleware/tenant.js';
import {authorize} from '../../middleware/authorize.js';
import {getAuditEventModel} from '../auditoria/models/AuditEvent.js';
import {maxImageDataLength,normalizeProductImage} from '../productos/productImage.js';

type ContentRow={companyId:string;branchId:string;about:StorefrontAbout;design?:StorefrontDesign;revision:number;imageVersion?:string;imageData?:string};
const schema=new Schema<ContentRow>({companyId:{type:String,required:true},branchId:{type:String,required:true},about:{type:Schema.Types.Mixed,required:true},design:{type:Schema.Types.Mixed},revision:{type:Number,required:true},imageVersion:String,imageData:{type:String,select:false,maxlength:maxImageDataLength}},{timestamps:true});
schema.index({companyId:1,branchId:1},{unique:true});
export const getStorefrontContentModel=()=>mongoose.models.StorefrontContent as mongoose.Model<ContentRow>??mongoose.model<ContentRow>('StorefrontContent',schema);
const line=(max:number)=>z.string().trim().min(1).max(max);
const aboutSchema=z.object({eyebrow:line(80),title:line(120),accent:z.string().trim().max(80),text:line(1500),secondaryText:z.string().trim().max(1500),imageAlt:line(200),imageCaption:z.string().trim().max(80),buttonText:line(60)}).strict();
const inputSchema=z.object({expectedRevision:z.number().int().nonnegative(),about:aboutSchema,design:z.unknown().transform((value,ctx)=>{try{return validateStorefrontDesign(value);}catch{ctx.addIssue({code:z.ZodIssueCode.custom,message:'Diseño inválido'});return z.NEVER;}}).optional(),imageData:z.string().max(maxImageDataLength).nullable().optional()}).strict();
const failure=(statusCode:400|404|409,message:string)=>new AppError({code:statusCode===409?'CONFLICT':statusCode===404?'NOT_FOUND':'VALIDATION_ERROR',statusCode,message,friendlyMessage:message});
function serialize(row:ContentRow|null){return row?{about:row.about,design:row.design??structuredClone(defaultStorefrontDesign),revision:row.revision,imageVersion:row.imageVersion??null}:structuredClone(defaultStorefrontContent);}
export async function readStorefrontContent(){return serialize(await getStorefrontContentModel().findOne(demoScope).lean().exec());}
export async function updateStorefrontContent(scope:{companyId:string;branchId:string;userId:string},raw:unknown){
  if(scope.companyId!==demoScope.companyId||scope.branchId!==demoScope.branchId)throw failure(404,'Sitio web no disponible para esta empresa.');
  const parsed=inputSchema.safeParse(raw);if(!parsed.success)throw failure(400,'Revisa los textos, la foto y la versión de la sección.');
  const input=parsed.data,image=typeof input.imageData==='string'?await normalizeProductImage(input.imageData,1200):input.imageData;
  const Model=getStorefrontContentModel();await Promise.all([Model.init(),getAuditEventModel().init()]);
  const session=await mongoose.startSession();
  try{return await session.withTransaction(async()=>{
    const previous=await Model.findOne(demoScope).session(session).lean().exec();
    if((previous?.revision??0)!==input.expectedRevision)throw failure(409,'La sección cambió. Recarga antes de guardar tu borrador.');
    const values={about:input.about,design:input.design??previous?.design??structuredClone(defaultStorefrontDesign),revision:input.expectedRevision+1,...(image?{imageData:image,imageVersion:randomUUID()}:{})};
    let row;
    if(previous){row=await Model.findOneAndUpdate({...demoScope,revision:input.expectedRevision},{$set:values,...(image===null?{$unset:{imageData:1,imageVersion:1}}:{})},{new:true,session}).lean().exec();if(!row)throw failure(409,'La sección cambió. Recarga antes de guardar.');}
    else{const [created]=await Model.create([{...demoScope,...values}],{session});row=created.toObject();}
    await getAuditEventModel().create([{...scope,module:'sitio-web',action:previous?'UPDATE':'CREATE',entityId:String(row._id),previousState:serialize(previous),newState:serialize(row)}],{session});
    return serialize(row);
  });}catch(error){if((error as {code?:number})?.code===11000)throw failure(409,'La sección cambió. Recarga antes de guardar.');throw error;}finally{await session.endSession();}
}
export function storefrontContentRoutes(){
  const router=Router();
  router.get('/',async(req,res,next)=>{try{if(Object.keys(req.query).length)throw failure(400,'Consulta no válida.');res.set('Cache-Control','no-store').json({ok:true,data:await readStorefrontContent()});}catch(e){next(e);}});
  router.get('/image',async(_req,res,next)=>{try{const row=await getStorefrontContentModel().findOne(demoScope).select('+imageData').lean();if(!row?.imageData)throw failure(404,'Foto no disponible.');res.set('Cache-Control','no-store').type('image/jpeg').send(Buffer.from(row.imageData.split(',')[1],'base64'));}catch(e){next(e);}});
  router.patch('/',authenticate,tenant,authorize('configuracion.editar'),async(req,res,next)=>{try{res.json({ok:true,data:await updateStorefrontContent({companyId:req.tenant!.companyId!,branchId:req.tenant!.branchId!,userId:req.tenant!.userId!},req.body)});}catch(e){next(e);}});
  return router;
}
