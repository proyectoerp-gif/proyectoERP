import {StorefrontDesignEditor} from './StorefrontDesignEditor';
import React,{useEffect,useState,type FormEvent} from 'react';
import {ProductImageInput} from './ProductImage';
import {confirmAction,notifySuccess} from './interaction';
import {defaultStorefrontDesign,defaultStorefrontContent,loadStorefrontContent,saveStorefrontContent,storefrontAboutImage,type StorefrontContent,type StorefrontAbout} from './storefrontContentApi';

const fields:{key:keyof StorefrontAbout;label:string;max:number;optional?:boolean;long?:boolean}[]=[
  {key:'eyebrow',label:'Leyenda superior',max:80},{key:'title',label:'Título',max:120},{key:'accent',label:'Palabra destacada',max:80,optional:true},
  {key:'text',label:'Texto principal',max:1500,long:true},{key:'secondaryText',label:'Texto adicional',max:1500,long:true,optional:true},
  {key:'imageAlt',label:'Descripción de la foto para accesibilidad',max:200},{key:'imageCaption',label:'Leyenda de la foto',max:80,optional:true},{key:'buttonText',label:'Texto del botón del asistente',max:60}
];
export default function StorefrontContentEditor({base,token}:{base:string;token:string}){
  const [saved,setSaved]=useState<StorefrontContent|null>(null),[draft,setDraft]=useState<StorefrontAbout>({...defaultStorefrontContent.about});
  const [design,setDesign]=useState({...defaultStorefrontDesign});
  const [image,setImage]=useState<string|null|undefined>(),[preparing,setPreparing]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[status,setStatus]=useState('');
  const dirty=!!saved&&(JSON.stringify(saved.about)!==JSON.stringify(draft)||image!==undefined||JSON.stringify(saved.design)!==JSON.stringify(design));
  useEffect(()=>{const controller=new AbortController();loadStorefrontContent(base,controller.signal).then(row=>{setSaved(row);setDraft(row.about);setDesign(row.design);}).catch(e=>{if(!controller.signal.aborted)setError(e instanceof Error?e.message:'No se pudo cargar.');});return()=>controller.abort();},[base,token]);
  useEffect(()=>{const warn=(event:BeforeUnloadEvent)=>{if(dirty||busy||preparing){event.preventDefault();event.returnValue='';}};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[dirty,busy,preparing]);
  async function reload(){if(dirty&&!await confirmAction('Se descartará tu borrador para cargar la sección publicada.',{title:'Recargar sección',confirmLabel:'Descartar y recargar',danger:true}))return;setBusy(true);setError('');try{const row=await loadStorefrontContent(base);setSaved(row);setDraft(row.about);setDesign(row.design);setImage(undefined);setStatus('Sección actualizada.');}catch(e){setError(e instanceof Error?e.message:'No se pudo cargar.');}finally{setBusy(false);}}
  async function save(event:FormEvent){event.preventDefault();if(!saved||busy||preparing)return;setBusy(true);setError('');setStatus('');try{const row=await saveStorefrontContent(base,token,saved,draft,image,design);setSaved(row);setDraft(row.about);setDesign(row.design);setImage(undefined);setStatus('Cambios publicados. La tienda se actualizará al abrirla o en un minuto.');notifySuccess('Foto y leyendas publicadas.');}catch(e){setError(e instanceof Error?e.message:'No se pudo guardar.');}finally{setBusy(false);}}
  const preview=image??storefrontAboutImage(base,image===null?null:saved?.imageVersion??null);
  return <section className="website-editor" aria-labelledby="website-editor-title"><h3 id="website-editor-title">Editar interfaz, fotos y textos de la tienda</h3><p>Personaliza la apariencia y los textos de las secciones de la tienda. Guardar publica los cambios para todos los visitantes.</p>
    <form onSubmit={save} data-form-dirty={dirty} data-operation-pending={busy||preparing} aria-busy={busy||preparing}>
      <fieldset disabled={!saved||busy||preparing}><legend>Diseño y contenido</legend><StorefrontDesignEditor value={design} onChange={setDesign}/><h4>Nuestra esencia · foto y textos</h4><div className="website-editor-fields">{fields.map(field=><div className="field" key={field.key}><label htmlFor={'website-'+field.key}>{field.label}{field.optional?' (opcional)':''}</label>{field.long?<textarea id={'website-'+field.key} rows={4} maxLength={field.max} required={!field.optional} value={draft[field.key]} onChange={e=>setDraft(value=>({...value,[field.key]:e.target.value}))}/>:<input id={'website-'+field.key} maxLength={field.max} required={!field.optional} value={draft[field.key]} onChange={e=>setDraft(value=>({...value,[field.key]:e.target.value}))}/>}</div>)}</div>
      <ProductImageInput key={saved?.revision??0} label="Foto de Nuestra esencia" maxDimension={1200} value={image??null} onChange={setImage} onBusy={setPreparing}/>
      {saved?.imageVersion&&<button type="button" onClick={()=>setImage(null)}>Usar foto original</button>}
      <div className="website-about-preview" aria-label="Vista previa de Nuestra esencia"><img src={preview} alt={draft.imageAlt}/><div><small>{draft.eyebrow}</small><h3>{draft.title} <em>{draft.accent}</em></h3><p>{draft.text}</p><p>{draft.secondaryText}</p><small>{draft.imageCaption}</small></div></div>
      <button type="submit" className="primary-button" disabled={!dirty}>Guardar y publicar</button></fieldset>
      <button type="button" disabled={busy||preparing} onClick={()=>void reload()}>Recargar sección publicada</button>
      {!saved&&!error&&<p role="status">Cargando sección…</p>}{error&&<p role="alert" className="error-box">{error}</p>}{status&&<p role="status">{status}</p>}
    </form></section>;
}
