# Editar la interfaz desde el ERP

Entra a `/erp` con una cuenta que tenga `configuracion.editar`. Abre **Inicio → Up! · Información del sitio web → Editar interfaz, fotos y textos de la tienda**.

El editor permite elegir espaciado compacto o amplio, paletas Up!/Playa/Atardecer y títulos editoriales o modernos. También permite mostrar u ocultar portada, beneficios, categorías, Nuestra esencia, atención y preguntas frecuentes; el catálogo y el acceso del personal permanecen disponibles. Los enlaces a secciones ocultas se retiran de la navegación.

Los grupos desplegables permiten cambiar textos de portada, botones, beneficios, encabezados de catálogo y categorías, atención y pie de página. La foto y textos de Nuestra esencia siguen disponibles en el mismo formulario. La vista previa del catálogo ilustra el espaciado; «Restablecer diseño en el borrador» no publica hasta guardar.

Pulsa **Guardar y publicar**. Los visitantes reciben los ajustes al abrir la página o dentro de un minuto con la pestaña visible. Cambiar estos valores no requiere un nuevo despliegue en Render.

El diseño compacto es el predeterminado, incluso para publicaciones anteriores: reduce el margen superior del catálogo de 70 a 26 px (20 px en móvil), ajusta el tamaño del título y permite al buscador ocupar el ancho disponible. Conserva los textos, fotos y revisión existentes sin migraciones ni escrituras automáticas.

Los cambios se validan en el servidor, requieren permiso y ámbito de empresa/sucursal, generan auditoría y usan revisión para impedir sobrescribir otro borrador. Editores anteriores que envían solo foto y textos conservan los ajustes del diseño. No se admite HTML ni CSS arbitrario; las preguntas frecuentes operativas, los datos del catálogo y las funciones del ERP mantienen sus editores propios.

Verificación: 199 pruebas de integración MongoDB local y 174 pruebas web; compilación y lint; navegador con cuenta local ficticia, publicación de título/paleta/tipografía/visibilidad y lectura desde la tienda, escritorio de 1440 px y móvil de 390 px.

Seguimiento de seguridad del 4 de diciembre de 2026: el CI detectó avisos nuevos de Mongoose y DOMPurify. Se actualizó Mongoose a 8.24.10 (mínimo declarado ^8.24.10) y DOMPurify a 3.5.1. La auditoría de los tres workspaces quedó sin vulnerabilidades, y se repitieron compilación, 199 pruebas de integración local, 174 pruebas web y 9 pruebas de compatibilidad de dependencias.
