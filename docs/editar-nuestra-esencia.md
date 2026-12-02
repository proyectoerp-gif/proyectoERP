# Cambiar foto y leyendas de la tienda

En el ERP demo, abre **Inicio → Up! · Información del sitio web → Cambiar foto y leyendas de la tienda**. El apartado está disponible para la empresa/sucursal de la tienda y las cuentas con `configuracion.editar`.

Puedes modificar la leyenda superior, título, palabra destacada, texto principal, texto adicional, descripción accesible, leyenda de la foto y texto del botón del asistente. Selecciona una foto JPEG, PNG o WebP de hasta 5 MB y 12 megapíxeles; se optimiza hasta 1200 píxeles. Revisa la vista previa y pulsa **Guardar y publicar**.

Los cambios se guardan en MongoDB. La tienda los consulta al abrirse y cada minuto mientras está visible, sin una nueva compilación. **Usar foto original** prepara la restauración de la imagen incluida con el sitio; confirma con Guardar y publicar. Sin configuración guardada se conserva el contenido anterior.

Si otro administrador guarda primero, se rechaza el borrador antiguo. El formulario conserva tus cambios para revisarlos; **Recargar sección publicada** pide confirmar antes de descartarlos. Los cambios y su auditoría se guardan en una transacción. La auditoría registra versiones y textos, nunca los bytes de la foto. El editor no habilita contenido de otras empresas ni el sitio demo en producción.

Validación del 2 de diciembre de 2026: 470 pruebas unitarias backend, 196 integraciones MongoDB y 170 pruebas web aprobadas. Pruebas en navegador con una base temporal local: edición y guardado, subida y visualización pública de foto, restauración de la imagen original y vista móvil de 390 px sin desbordamiento. No se publicaron textos o fotos de prueba en Atlas.

La publicación también actualiza dependencias señaladas por la auditoría de CI: cross-spawn, minimatch, glob, tar, terser y ws. Tar 8 cambia la entrada de extracción de archivos; `scripts/expo-tar-compat.cjs` adapta el lector de plantillas de Expo a la API corregida, conservando checksum, filtros y cambios de nombres. Una prueba extrae una plantilla temporal y comprueba esos comportamientos. La adaptación se aplica de forma idempotente durante `postinstall`.

Las dependencias actualizadas pasan las tres auditorías sin vulnerabilidades, nueve pruebas de compatibilidad, 172 pruebas móviles y una exportación Android completa con Expo. La compilación backend/web también termina correctamente.
