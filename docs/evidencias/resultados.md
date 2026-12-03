# Evidencias del recorrido automatizado (Matriz 4.1)

Fecha: 03-12-2026, 12:41:37 a. m. · Sistema: http://localhost:8080 (Docker Compose) · Resultado: **35 de 35 filas funcionan**.

| Fila | Interacción | Resultado | Detalle | Captura |
| --- | --- | --- | --- | --- |
| E-01 | Inicio con logotipo, eslogan, servicios y llamado a la acción | Funciona |  | [E-01.png](E-01.png) |
| E-02 | Catálogo de 6 líneas con acceso a «Solicitar evaluación» | Funciona | 6 líneas; el enlace preselecciona el servicio en el formulario | [E-02.png](E-02.png) |
| E-03 | Quiénes somos con los 4 pasos de trabajo | Funciona |  | [E-03.png](E-03.png) |
| E-04 | Contacto con cobertura Biobío y Ñuble | Funciona |  | [E-04.png](E-04.png) |
| E-05 | Botón flotante de WhatsApp en todas las vistas públicas | Funciona | visible en 7 vistas; abre wa.me (número de demostración) | [E-05.png](E-05.png) |
| E-06 | Portafolio filtrado por categoría | Funciona | 1 obra(s) de «Obras civiles» | [E-06.png](E-06.png) |
| E-07 | Paso 1 con campos vacíos: errores junto a cada campo | Funciona | 4 campos marcados en rojo; no avanza | [E-07.png](E-07.png) |
| E-08 | RUT con dígito verificador incorrecto y correo inválido (cliente y servidor) | Funciona | mensajes por campo; la API responde 400 con errores de RUT y correo | [E-08.png](E-08.png) |
| E-09 | Datos válidos: pasa al paso 2 y conserva lo ingresado | Funciona |  | [E-09.png](E-09.png) |
| E-10 | Descripción de menos de 30 caracteres bloquea el envío | Funciona | mínimo 30 (29 rechaza) y máximo 3000 caracteres | [E-10.png](E-10.png) |
| E-11 | Adjuntos: ejecutable renombrado, más de 10 MB y más de 5 archivos son rechazados | Funciona | rechazos en el navegador y en el servidor (400); PDF y PNG válidos aceptados | [E-11.png](E-11.png) |
| E-12 | Consentimiento obligatorio y resumen de la Ley 19.628 | Funciona |  | [E-12.png](E-12.png) |
| E-13 | Envío válido: confirmación con código único y registro en la base de datos | Funciona | SEF-JZ2C4C guardado en MySQL con estado Recibida (id 7) | [E-13.png](E-13.png) |
| E-14 | Botón «Copiar código» | Funciona |  | [E-14.png](E-14.png) |
| E-15 | Notificaciones: correo al cliente, alerta interna y WhatsApp simulado | Funciona | 2 correo(s) en Mailpit vía n8n; WhatsApp simulado registrado | [E-15.png](E-15.png) |
| E-16 | Consulta con código inexistente o con formato inválido | Funciona |  | [E-16.png](E-16.png) |
| E-17 | Consulta del código recién creado sin datos personales | Funciona | la página y la respuesta de la API no incluyen RUT, nombre, correo ni teléfono | [E-17.png](E-17.png) |
| E-18 | Consulta de una solicitud cotizada muestra la vigencia | Funciona | demo SEF-CTZA25 | [E-18.png](E-18.png) |
| E-19 | Documento PDF de SEFEL descargable solo con el código correcto | Funciona | descargado «Cotizacion_SEF-CTZA25.pdf»; con otro código responde 404 | [E-19.png](E-19.png) |
| E-20 | Panel y detalle sin sesión: acceso bloqueado (API 401) | Funciona |  | [E-20.png](E-20.png) |
| E-21 | Inicio de sesión con cuenta válida; el rol aparece en pantalla | Funciona | tras el login vuelve a la página solicitada; rol ADMINISTRADOR visible | [E-21.png](E-21.png) |
| E-22 | Cinco credenciales incorrectas: mensaje genérico y bloqueo de 15 minutos | Funciona | 4 × «Credenciales inválidas» y bloqueo (HTTP 423) al quinto; guardado en la base de datos | [E-22.png](E-22.png) |
| E-23 | Listado filtrado por estado, tipo y fecha | Funciona | estado, tipo de servicio y rango de fechas | [E-23.png](E-23.png) |
| E-24 | Resumen por estado coherente con el listado | Funciona | total 7; conteos por estado = listado filtrado | [E-24.png](E-24.png) |
| E-25 | Detalle del folio enviado coincide con lo ingresado; adjuntos descargables | Funciona | servicio, comuna y descripción coinciden; plano descargado (nombre saneado) | [E-25.png](E-25.png) |
| E-26 | Cambio a «En evaluación» con mensaje; persiste tras recargar | Funciona | guardado en MySQL; historial con fecha, hora y usuario | [E-26.png](E-26.png) |
| E-27 | Transición no permitida (Recibida → Cotizada) se rechaza | Funciona | API 409 «No se permite pasar de RECIBIDA a COTIZADA»; la interfaz solo ofrece En evaluación / Rechazada | [E-27.png](E-27.png) |
| E-28 | El Administrador no puede cotizar (opción deshabilitada y API 403) | Funciona | opción «Cotizada (requiere Gerencia)» deshabilitada; API 403 | [E-28.png](E-28.png) |
| E-29 | Gerencia cotiza y se guarda la vigencia de 30 días | Funciona | vigencia hasta 2027-01-02 | [E-29.png](E-29.png) |
| E-30 | Documento PDF de SEFEL: se guarda; otros formatos se rechazan | Funciona | PNG rechazado; PDF guardado y visible en la consulta pública | [E-30.png](E-30.png) |
| E-31 | CMS: campos obligatorios vacíos no guardan; datos válidos sí | Funciona |  | [E-31.png](E-31.png) |
| E-32 | Obra destacada aparece primera en la galería pública | Funciona |  | [E-32.png](E-32.png) |
| E-33 | Ocultar una obra y reservar el nombre del cliente | Funciona | reserva: el nombre no se publica; oculta: no aparece en la galería | [E-33.png](E-33.png) |
| E-34 | Tras cerrar sesión, el detalle exige autenticación | Funciona |  | [E-34.png](E-34.png) |
| E-35 | Sitio y formulario a 360 px sin desplazamiento horizontal | Funciona | 8 vistas sin scroll horizontal; formulario enviado a 360 px | [E-35.png](E-35.png) |
