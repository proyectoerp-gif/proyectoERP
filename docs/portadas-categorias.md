# Fotos automáticas por categoría

La sección «Una categoría. Mil posibilidades.» muestra la foto del producto activo más reciente con imagen de cada categoría activa. La selección usa el identificador de categoría, no su nombre, y está limitada a la empresa de la tienda demo.

Los filtros y la paginación del catálogo no alteran esta selección. Al retirar el producto o eliminar su foto, se elige el siguiente producto apto. Si no existe ninguna foto propia, o falla su carga, se conserva la ilustración. Las referencias se actualizan al consultar el catálogo y cada minuto mientras la página está visible, además de al regresar a la pestaña.

La respuesta pública incluye solo el identificador del producto, su nombre y la versión de la imagen. Los bytes se sirven desde la ruta pública de imágenes ya existente, con carga diferida y ajuste para mostrar el producto completo.

Validación: prueba de integración en MongoDB local de selección, aislamiento de empresa/categoría, retirada y eliminación de foto; pruebas web de validación de referencias; comprobación visual de fotos cargadas y navegación por categoría.
