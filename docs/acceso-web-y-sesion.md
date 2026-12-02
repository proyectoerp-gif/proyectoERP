# Tienda y acceso del personal

- `/` muestra la tienda pública. `/tienda` sigue disponible.
- `/erp` abre el ERP; el enlace «Acceso del personal» apunta allí.
- La sesión se conserva en `sessionStorage` de la pestaña, separada por URL de API. No se guarda la contraseña ni una copia de los permisos.
- Al recargar, `/auth/profile` valida el token, la cuenta activa y su versión de sesión. El servidor devuelve los permisos vigentes antes de mostrar el ERP.
- Una sesión caducada o revocada se descarta. Cerrar sesión o cambiar la contraseña elimina la copia guardada. Cerrar la pestaña termina su almacenamiento de sesión.
- Si falla la conexión durante la restauración, se ofrece reintentar sin borrar el token; no se muestra el panel sin validación.

Verificación: pruebas unitarias de restauración, aislamiento por API, caducidad, revocación, perfil inválido y error temporal. Prueba de navegador con cuenta ficticia y MongoDB temporal local: tienda en `/`, acceso en `/erp`, inicio de sesión, recarga autenticada, cierre de sesión y recarga sin acceso.
