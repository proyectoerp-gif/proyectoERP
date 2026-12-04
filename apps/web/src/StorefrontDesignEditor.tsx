import React from 'react';
import {defaultStorefrontDesign,type StorefrontDesign} from './storefrontContentApi';
type TextKey=Exclude<keyof StorefrontDesign,'density'|'palette'|'font'|'showHero'|'showPromises'|'showCollections'|'showAbout'|'showAttention'|'showFaq'>;
const groups:{title:string;fields:[TextKey,string][]}[]=[
  {title:'Portada',fields:[['heroEyebrow','Leyenda de portada'],['heroTitle','Título de portada'],['heroAccent','Texto destacado de portada'],['heroText','Descripción de portada'],['heroButton','Botón del catálogo'],['heroSecondary','Enlace de Nuestra esencia']]},
  {title:'Franja de beneficios',fields:[['promise1Title','Beneficio 1 · título'],['promise1Text','Beneficio 1 · descripción'],['promise2Title','Beneficio 2 · título'],['promise2Text','Beneficio 2 · descripción'],['promise3Title','Beneficio 3 · título'],['promise3Text','Beneficio 3 · descripción']]},
  {title:'Catálogo y categorías',fields:[['catalogEyebrow','Leyenda del catálogo'],['catalogTitle','Título del catálogo'],['catalogNote','Descripción del catálogo'],['collectionsEyebrow','Leyenda de categorías'],['collectionsTitle','Título de categorías']]},
  {title:'Atención y pie de página',fields:[['attentionTitle','Título de atención'],['attentionText','Descripción de atención'],['faqTitle','Título de preguntas frecuentes'],['footerText','Leyenda del pie de página']]}
];
export function StorefrontDesignEditor({value,onChange}:{value:StorefrontDesign;onChange:(value:StorefrontDesign)=>void}){
  const update=<K extends keyof StorefrontDesign>(key:K,next:StorefrontDesign[K])=>onChange({...value,[key]:next});
  return <div className="website-design-editor"><h4>Interfaz y distribución de la tienda</h4><p>El catálogo siempre permanece visible. Ajusta el espacio, la tipografía, los colores y las secciones sin cambiar código.</p>
    <div className="website-editor-fields">
      <div className="field"><label htmlFor="website-density">Espaciado</label><select id="website-density" value={value.density} onChange={e=>update('density',e.target.value as StorefrontDesign['density'])}><option value="compact">Compacto · aprovecha más la pantalla</option><option value="comfortable">Amplio</option></select></div>
      <div className="field"><label htmlFor="website-palette">Colores de la interfaz</label><select id="website-palette" value={value.palette} onChange={e=>update('palette',e.target.value as StorefrontDesign['palette'])}><option value="up">Up! · rosa y azul</option><option value="ocean">Playa · turquesa</option><option value="sunset">Atardecer · naranja</option></select></div>
      <div className="field"><label htmlFor="website-font">Tipografía de títulos</label><select id="website-font" value={value.font} onChange={e=>update('font',e.target.value as StorefrontDesign['font'])}><option value="editorial">Editorial</option><option value="modern">Moderna</option></select></div>
    </div>
    <fieldset><legend>Secciones visibles</legend>{([['showHero','Portada'],['showPromises','Franja de beneficios'],['showCollections','Categorías'],['showAbout','Nuestra esencia'],['showAttention','Atención'],['showFaq','Preguntas frecuentes']] as const).map(([key,label])=><label key={key} style={{display:'block',marginBlock:8}}><input type="checkbox" checked={value[key]} onChange={e=>update(key,e.target.checked)}/> {label}</label>)}</fieldset>
    {groups.map(group=><details key={group.title}><summary>{group.title} · editar textos</summary><div className="website-editor-fields">{group.fields.map(([key,label])=><div className="field" key={key}><label htmlFor={'design-'+key}>{label}</label><input id={'design-'+key} required maxLength={500} value={value[key]} onChange={e=>update(key,e.target.value)}/></div>)}</div></details>)}
    <div className="website-layout-preview" data-density={value.density} aria-label="Vista previa del espaciado del catálogo"><small>{value.catalogEyebrow}</small><h4>{value.catalogTitle}</h4><p>{value.catalogNote}</p><div>Buscar en el catálogo <span>Filtrar +</span></div></div>
    <button type="button" onClick={()=>onChange({...defaultStorefrontDesign})}>Restablecer diseño en el borrador</button>
  </div>;
}
