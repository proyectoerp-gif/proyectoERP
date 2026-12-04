export const defaultStorefrontAbout={
  eyebrow:'EL UNIVERSO UP!',title:'Vestir también es',accent:'subir.',
  text:'Creemos en vestir con libertad. En la camisa que combina con todo, un denim que acompaña el día y esa textura que hace especial lo sencillo.',
  secondaryText:'Up! ofrece ropa y accesorios para mujer, hombre y unisex. Explora el catálogo para consultar los productos, precios y detalles publicados.',
  imageAlt:'Inspiración de conjunto: camiseta a rayas, falda verde y zapatillas sobre madera clara',
  imageCaption:'Imagen de ambiente',buttonText:'Conversa con Up!'
};
export type StorefrontAbout=typeof defaultStorefrontAbout;
export const defaultStorefrontDesign={
  density:'compact' as 'compact'|'comfortable',palette:'up' as 'up'|'ocean'|'sunset',font:'editorial' as 'editorial'|'modern',
  showHero:true,showPromises:true,showCollections:true,showAbout:true,showAttention:true,showFaq:true,
  heroEyebrow:'COLECCIÓN UP! 01 / SIN PAUSA',heroTitle:'Vive el',heroAccent:'momento.',
  heroText:'Prendas que se mueven contigo. Encuentra un look y llévalo más arriba.',heroButton:'Explora la colección',heroSecondary:'Conoce Up!',
  promise1Title:'Encuentra tu forma',promise1Text:'Ropa y accesorios para tu día a día.',promise2Title:'Hazlo a tu ritmo',promise2Text:'Guarda lo que te gusta en favoritos.',promise3Title:'Hablemos de tu selección',promise3Text:'Up! te ayuda con precios y prendas.',
  catalogEyebrow:'PIEZAS PARA HACERLAS TUYAS',catalogTitle:'La selección Up!',catalogNote:'Prendas con personalidad. Precios en pesos mexicanos.',
  collectionsEyebrow:'EXPLORA A TU MANERA',collectionsTitle:'Una categoría. Mil posibilidades.',
  attentionTitle:'¿Lo combinamos?',attentionText:'Pregunta por una prenda, compara precios o calcula cuánto costaría tu selección. El asistente está para ayudarte.',
  faqTitle:'Antes de continuar.',footerText:'Viste más arriba.'
};
export type StorefrontDesign=typeof defaultStorefrontDesign;
export function validateStorefrontDesign(value:unknown):StorefrontDesign{
  if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Diseño inválido.');
  const input=value as Record<string,unknown>,result:Record<string,unknown>={};
  if(Object.keys(input).length!==Object.keys(defaultStorefrontDesign).length)throw new Error('Diseño incompleto.');
  for(const [key,fallback] of Object.entries(defaultStorefrontDesign)){
    const candidate=input[key];
    if(typeof fallback==='boolean'){if(typeof candidate!=='boolean')throw new Error('Opción inválida.');result[key]=candidate;}
    else{if(typeof candidate!=='string'||!candidate.trim()||candidate.trim().length>500)throw new Error('Texto inválido.');result[key]=candidate.trim();}
  }
  if(!['compact','comfortable'].includes(String(result.density))||!['up','ocean','sunset'].includes(String(result.palette))||!['editorial','modern'].includes(String(result.font)))throw new Error('Apariencia inválida.');
  return result as StorefrontDesign;
}
export type StorefrontContent={about:StorefrontAbout;design:StorefrontDesign;revision:number;imageVersion:string|null};
export const defaultStorefrontContent:StorefrontContent={about:defaultStorefrontAbout,design:defaultStorefrontDesign,revision:0,imageVersion:null};
