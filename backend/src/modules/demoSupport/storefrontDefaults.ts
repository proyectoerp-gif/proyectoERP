export const defaultStorefrontAbout={
  eyebrow:'EL UNIVERSO UP!',title:'Vestir también es',accent:'subir.',
  text:'Creemos en vestir con libertad. En la camisa que combina con todo, un denim que acompaña el día y esa textura que hace especial lo sencillo.',
  secondaryText:'Up! ofrece ropa y accesorios para mujer, hombre y unisex. Explora el catálogo para consultar los productos, precios y detalles publicados.',
  imageAlt:'Inspiración de conjunto: camiseta a rayas, falda verde y zapatillas sobre madera clara',
  imageCaption:'Imagen de ambiente',buttonText:'Conversa con Up!'
};
export type StorefrontAbout=typeof defaultStorefrontAbout;
export type StorefrontContent={about:StorefrontAbout;revision:number;imageVersion:string|null};
export const defaultStorefrontContent:StorefrontContent={about:defaultStorefrontAbout,revision:0,imageVersion:null};
