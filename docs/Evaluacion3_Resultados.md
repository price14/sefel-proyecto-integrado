# Evaluación 3 · Sistema funcional SEFEL: resultados

Documento de apoyo para la entrega. Completa la columna «Sistema funcional (Evaluación 3)» de la Matriz 4.1 con lo comprobado en el sistema real (Docker Compose: React + Express + MySQL 8.4 + n8n + Mailpit). Todo lo marcado como **Funciona** se verificó con una prueba ejecutada; nada se declara sin evidencia.

## 1. Resumen

| Verificación | Herramienta | Resultado |
| --- | --- | --- |
| Matriz 4.1 (E-01 a E-35) en el navegador real | Playwright + Chromium, sistema en Docker Compose | **35 de 35 filas funcionan** (03-12-2026, 12:41:37 a. m.) |
| Pruebas unitarias (PU-01 a PU-34 + 2 adicionales) | Jest 29 | 36 de 36 aprobadas |
| Pruebas de integración (PI-01 a PI-13 + CC-10, CC-16, CC-28, CC-29, RF-16, RF-17) | Jest 29 + Supertest contra MySQL 8.4 | 26 de 26 aprobadas |
| Pruebas de rendimiento (PR-01 a PR-04) | autocannon, 500 solicitudes precargadas | 4 de 4 bajo el umbral, 0 errores |
| Cobertura de líneas | Jest | Reglas de negocio (`src/lib`): 96,8 % · Backend completo: 85,7 % |

Ambiente: Windows 11 con Docker Desktop. MySQL 8.4 en contenedor. Pruebas de backend con Node.js 26.14.0 en el equipo; contenedores con Node.js 22 LTS.

## 2. Matriz 4.1 con la columna «Sistema funcional» completa

| Fila | Pantalla / flujo | Actor | HU / RF | Interacción | Resultado esperado | Sistema funcional (Evaluación 3) | Evidencia | Nota de la matriz |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| E-01 | Inicio | Cliente | HU-01 / RF-01 | Abrir la página de inicio y ver logotipo, eslogan, servicios destacados y el llamado a solicitar evaluación. | Contenido completo y llamado a la acción visible; el menú lleva a cada sección. | **Funciona** | [captura](evidencias/E-01.png) |  |
| E-02 | Servicios | Cliente | HU-01 / RF-02 | Abrir el catálogo y ver las 6 líneas de negocio con nombre, descripción e imagen. | Se listan 6 líneas; desde cada una se llega a «Solicitar evaluación». | **Funciona**: 6 líneas; el enlace preselecciona el servicio en el formulario | [captura](evidencias/E-02.png) | Imágenes reales por proveer por SEFEL. |
| E-03 | Quiénes somos | Cliente | HU-01 / RF-03 | Leer la presentación de SEFEL y los cuatro pasos de trabajo. | La página muestra la presentación, los 4 pasos y el botón «Solicitar evaluación». | **Funciona** | [captura](evidencias/E-03.png) | Rediseñada por pedido de SEFEL (CC-30). |
| E-04 | Contacto | Cliente | HU-01 / RF-04 | Ver correo, teléfono, dirección y cobertura geográfica. | Datos de contacto visibles y cobertura Biobío y Ñuble. | **Funciona** | [captura](evidencias/E-04.png) |  |
| E-05 | Botón de WhatsApp | Cliente | HU-11 / RF-13 | Ver el botón flotante en cada página pública y pulsarlo. | El botón está en todas las vistas públicas y abre el chat de WhatsApp de SEFEL. | **Funciona**: visible en 7 vistas; abre wa.me (número de demostración) | [captura](evidencias/E-05.png) | Número real por confirmar con SEFEL. |
| E-06 | Portafolio | Cliente | HU-02 / RF-12 | Filtrar las obras por categoría. | La galería muestra solo las obras de la categoría elegida; las obras ocultas no aparecen. | **Funciona**: 1 obra(s) de «Obras civiles» | [captura](evidencias/E-06.png) |  |
| E-07 | Solicitud, paso 1 | Cliente | HU-03 / RF-05 | Pulsar «Siguiente» con campos vacíos. | Cada campo vacío se marca en rojo con su mensaje junto al campo; no avanza. | **Funciona**: 4 campos marcados en rojo; no avanza | [captura](evidencias/E-07.png) |  |
| E-08 | Solicitud, paso 1 | Cliente | HU-03 / RF-05 | Ingresar un RUT con dígito verificador incorrecto y un correo inválido. | Mensaje específico por campo; el servidor también rechaza el envío. | **Funciona**: mensajes por campo; la API responde 400 con errores de RUT y correo | [captura](evidencias/E-08.png) | Validar también en el servidor (guía 2.2). |
| E-09 | Solicitud, paso 1 | Cliente | HU-03 / RF-05 | Ingresar datos válidos (por ejemplo «Cliente Demo», cliente.demo@example.com) y avanzar. | Pasa al paso 2 y conserva lo ingresado. | **Funciona** | [captura](evidencias/E-09.png) |  |
| E-10 | Solicitud, paso 2 | Cliente | HU-03 / RF-05 | Dejar la descripción con menos de 30 caracteres. | El sistema indica qué falta, bloquea el envío y conserva los demás campos. | **Funciona**: mínimo 30 (29 rechaza) y máximo 3000 caracteres | [captura](evidencias/E-10.png) | Comprobar también el valor máximo y uno superior (guía 6.1). |
| E-11 | Solicitud, paso 2 | Cliente | HU-04 / RF-06, RNF-06 | Adjuntar un ejecutable renombrado como .jpg, y archivos de más de 10 MB o más de 5 archivos. | El ejecutable y los excedidos son rechazados con mensaje; los PDF, JPG, PNG y DWG válidos se aceptan. | **Funciona**: rechazos en el navegador y en el servidor (400); PDF y PNG válidos aceptados | [captura](evidencias/E-11.png) | Validar el tipo real del archivo en el servidor. |
| E-12 | Solicitud, paso 2 | Cliente | HU-03 / RNF-06 | Intentar enviar sin marcar el consentimiento; abrir «Ley 19.628, ver resumen». | Sin consentimiento no se envía; el resumen de la ley se despliega junto a la casilla. | **Funciona** | [captura](evidencias/E-12.png) | Resumen de la ley agregado por pedido de SEFEL (CC-30). |
| E-13 | Confirmación | Cliente | HU-05 / RF-07 | Enviar una solicitud válida. | Se guarda con estado Recibida y su historial inicial, y se muestra la confirmación con el código SEF-XXXX único. | **Funciona**: SEF-JZ2C4C guardado en MySQL con estado Recibida (id 7) | [captura](evidencias/E-13.png) | Comprobar en la base de datos que el registro persiste. |
| E-14 | Confirmación | Cliente | HU-05 / RF-07 | Pulsar «Copiar código». | El código queda copiado en el portapapeles. | **Funciona** | [captura](evidencias/E-14.png) |  |
| E-15 | Notificaciones | Cliente; SEFEL | HU-05 / RF-07, RF-16 | Registrar una solicitud y cambiar su estado. | El cliente recibe un correo en cada cambio y SEFEL recibe una alerta interna. El aviso por WhatsApp queda simulado y registrado. | **Funciona**: 2 correo(s) en Mailpit vía n8n; WhatsApp simulado registrado | [captura](evidencias/E-15.png) | Correo real en el entorno local; WhatsApp simulado, por confirmar con la profesora el 19-nov (CC-33). |
| E-16 | Consulta de estado | Cliente | HU-06 / RF-08 | Consultar con un código inexistente o con formato inválido. | Mensaje de error específico; no revela si existen otras solicitudes. | **Funciona** | [captura](evidencias/E-16.png) |  |
| E-17 | Consulta de estado | Cliente | HU-06 / RF-08 | Consultar con el código recién creado. | Se ve el estado, el mensaje de SEFEL y la fecha, sin datos personales. | **Funciona**: la página y la respuesta de la API no incluyen RUT, nombre, correo ni teléfono | [captura](evidencias/E-17.png) | Verificar que la respuesta de la API no incluya RUT, correo ni teléfono. |
| E-18 | Consulta de estado | Cliente | HU-06 / RF-14 | Consultar una solicitud cotizada. | Se muestra la vigencia de la cotización y los días restantes. | **Funciona**: demo SEF-CTZA25 | [captura](evidencias/E-18.png) |  |
| E-19 | Consulta de estado | Cliente | HU-06 / RF-08 (CC-29) | Consultar una solicitud con un documento PDF de SEFEL y descargarlo. | Se lista el documento y se descarga; un cliente no ve documentos de otra solicitud. | **Funciona**: descargado «Cotizacion_SEF-CTZA25.pdf»; con otro código responde 404 | [captura](evidencias/E-19.png) | Ampliación pedida por SEFEL; el esquema necesita la columna de origen del adjunto. |
| E-20 | Acceso a la intranet | Visitante sin sesión | HU-07 / RNF-04 | Intentar abrir el panel o un detalle sin iniciar sesión. | El acceso queda bloqueado y se muestra el inicio de sesión sin exponer datos; la API responde 401. | **Funciona** | [captura](evidencias/E-20.png) |  |
| E-21 | Inicio de sesión | Administrador, Gerencia | HU-07 / RNF-04 | Ingresar con una cuenta de prueba válida. | Se abre el panel según el rol; el rol aparece en pantalla. | **Funciona**: tras el login vuelve a la página solicitada; rol ADMINISTRADOR visible | [captura](evidencias/E-21.png) | Solo hay dos roles: Administrador y Gerencia (CC-32). |
| E-22 | Inicio de sesión | Administrador, Gerencia | HU-07 / RNF-04 | Ingresar credenciales incorrectas cinco veces. | Mensaje genérico en cada error; al quinto intento la cuenta se bloquea 15 minutos. | **Funciona**: 4 × «Credenciales inválidas» y bloqueo (HTTP 423) al quinto; guardado en la base de datos | [captura](evidencias/E-22.png) |  |
| E-23 | Panel | Administrador, Gerencia | HU-07 / RF-09 | Listar solicitudes y filtrarlas por estado, fecha y tipo. | Listado ordenado; el filtro deja solo las solicitudes pedidas. | **Funciona**: estado, tipo de servicio y rango de fechas | [captura](evidencias/E-23.png) | El prototipo filtra por estado y tipo; falta comprobar el filtro por fecha. |
| E-24 | Panel | Administrador, Gerencia | HU-10 / RF-17 | Ver el resumen por estado. | Tarjetas con el conteo por estado, coherente con el listado. | **Funciona**: total 7; conteos por estado = listado filtrado | [captura](evidencias/E-24.png) |  |
| E-25 | Detalle | Administrador, Gerencia | HU-08 / RF-10 | Abrir el folio de la solicitud enviada. | Servicio, comuna, descripción, adjuntos e historial coinciden con lo enviado; los adjuntos se descargan. | **Funciona**: servicio, comuna y descripción coinciden; plano descargado (nombre saneado) | [captura](evidencias/E-25.png) | Comprobar que el folio del envío es el mismo del detalle (guía 2.4). |
| E-26 | Detalle y cambio de estado | Administrador | HU-09 / RF-11 | Cambiar el estado a En evaluación con un mensaje para el cliente. | El estado queda guardado, aparece al volver al listado y se registran fecha, hora y usuario en el historial. | **Funciona**: guardado en MySQL; historial con fecha, hora y usuario | [captura](evidencias/E-26.png) | Comprobar tras recargar la página. |
| E-27 | Detalle y cambio de estado | Administrador | HU-09 / RF-11 | Intentar una transición no permitida (de Recibida a Cotizada). | Se rechaza con mensaje y el estado no cambia. | **Funciona**: API 409 «No se permite pasar de RECIBIDA a COTIZADA»; la interfaz solo ofrece En evaluación / Rechazada | [captura](evidencias/E-27.png) |  |
| E-28 | Cotización autorizada | Administrador | HU-13 / RF-15 | Intentar cotizar con el rol Administrador. | La opción «Cotizada» está deshabilitada y la API responde 403. | **Funciona**: opción «Cotizada (requiere Gerencia)» deshabilitada; API 403 | [captura](evidencias/E-28.png) |  |
| E-29 | Cotización autorizada | Gerencia | HU-13 / RF-14, RF-15 | Cotizar una solicitud que está En evaluación. | El estado pasa a Cotizada y se guarda la vigencia de 30 días. | **Funciona**: vigencia hasta 2027-01-02 | [captura](evidencias/E-29.png) |  |
| E-30 | Documentos de SEFEL | Administrador, Gerencia | HU-09 / RF-10 (CC-29) | Adjuntar un PDF de hasta 10 MB al detalle de una solicitud. | El documento queda guardado y se rechazan los que no son PDF. | **Funciona**: PNG rechazado; PDF guardado y visible en la consulta pública | [captura](evidencias/E-30.png) | Ampliación pedida por SEFEL. |
| E-31 | CMS de obras | Administrador, Gerencia | HU-12 / RF-18 | Crear una obra con título, categoría y descripción; probar con campos obligatorios vacíos. | Con campos vacíos no guarda; con datos válidos la obra queda guardada. | **Funciona** | [captura](evidencias/E-31.png) |  |
| E-32 | CMS de obras | Administrador, Gerencia | HU-12 / RF-18 | Destacar una obra. | La obra destacada aparece primera en la galería pública. | **Funciona** | [captura](evidencias/E-32.png) |  |
| E-33 | CMS de obras | Administrador, Gerencia | HU-12 / RF-18 (CC-28) | Ocultar una obra y ocultar el nombre del cliente de una obra. | La obra oculta no aparece en la galería; con la reserva activada no se muestra el nombre del cliente. | **Funciona**: reserva: el nombre no se publica; oculta: no aparece en la galería | [captura](evidencias/E-33.png) | Reserva del cliente pedida por SEFEL (pregunta 18). |
| E-34 | Cierre de sesión | Administrador, Gerencia | HU-07 / RNF-04 | Cerrar sesión y volver a abrir el detalle. | El detalle exige autenticación y no muestra datos. | **Funciona** | [captura](evidencias/E-34.png) |  |
| E-35 | Pantalla angosta | Cliente | RNF-01 | Recorrer el sitio y el formulario a 360 px. | Se lee, se completa y se envía sin desplazamiento horizontal. | **Funciona**: 8 vistas sin scroll horizontal; formulario enviado a 360 px | [captura](evidencias/E-35.png) |  |

Las capturas están en [docs/evidencias/](evidencias/) y el detalle de cada comprobación, en [evidencias/resultados.md](evidencias/resultados.md). El recorrido se repite con `npm run evidencias` en la carpeta `e2e`.

## 3. Pruebas de rendimiento (tabla 29 del Informe 2)

| ID | Escenario | Conexiones | Duración | Latencia p97,5 | Umbral | Peticiones/s | Errores | Resultado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| PR-01 | Consulta pública de estado | 50 | 10 s | 45 ms | 300 ms | 1498 | 0 | Aprobada |
| PR-02 | Registro de solicitud | 20 | 10 s | 31 ms | 800 ms | 861 | 0 | Aprobada |
| PR-03 | Listado del panel (500+ solicitudes) | 20 | 10 s | 27 ms | 800 ms | 938 | 0 | Aprobada |
| PR-04 | Resumen ejecutivo | 20 | 10 s | 16 ms | 500 ms | 1506 | 0 | Aprobada |

Medido contra MySQL 8.4 en Docker desde el mismo equipo, sin red real entre el cliente y el servidor. Sirve para detectar problemas de diseño (por ejemplo, un listado sin paginar), no como garantía de capacidad en producción.

## 4. Cobertura por módulo (tabla 25 del Informe 2, meta ≥ 90 %)

| Módulo | Líneas | ¿Cumple? |
| --- | --- | --- |
| adjuntos.js, auth.js, codigo.js, permisos.js, rut.js, vigencia.js, catalogos.js | 100 % | Sí |
| validaciones.js | 90,9 % | Sí |
| estados.js | 90 % | Sí |
| notificador.js | 90,5 % | Sí |
| db.js | 91,9 % | Sí |
| routes/publico.js · routes/auth.js | 92,7 % · 96,7 % | Sí |
| app.js | 85,7 % | No (ramas de errores poco frecuentes) |
| routes/admin.js | ≈ 78 % | No (la administración de usuarios se prueba en el recorrido E2E, no en Jest) |
| seed.js | ≈ 38 % | No aplica (datos de demostración; las pruebas usan SEED_DEMO=0) |

## 5. Defectos detectados, corregidos y re-probados (sección 7.6)

| ID | Detectado en | Descripción | Severidad | Corrección | Re-prueba | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| DEF-01 | Primer arranque en Docker | La API no conectaba a MySQL 8.4: el usuario de la aplicación usa `caching_sha2_password` y el driver exigía TLS o la clave pública. | Alta | Se permite obtener la clave pública dentro de la red privada de Docker (`allowPublicKeyRetrieval`). La BD no expone puertos fuera del equipo. | Arranque limpio con `docker compose down -v` y `up` | Cerrado |
| DEF-02 | Importación del flujo n8n | n8n 1.123 no activaba el flujo importado por consola (faltaba la versión en `workflow_history`). | Media | Script `n8n/historial.js` que registra la versión antes de activar. | Arranque limpio; el log muestra «Activating workflow» | Cerrado |
| DEF-03 | Prueba E2E E-15 | El nodo de código de n8n tenía saltos de línea reales dentro de cadenas y fallaba; no se enviaban correos. | Alta | Se reescribió el nodo con `String.fromCharCode(10)`. | E-15: correo al cliente y alerta interna en Mailpit | Cerrado |
| DEF-04 | Revisión visual de capturas | Las tarjetas mostraban una sombra rojiza: la clase `shadow-sefel` coincidía con el color `sefel` de Tailwind. | Baja | Se renombró la sombra a `shadow-suave`. | Capturas E-01 a E-35 regeneradas | Cerrado |
| DEF-05 | Revisión del equipo (3-dic-2026) | El formulario aceptaba una «Fecha estimada» anterior a hoy, tanto en el navegador como en la API. | Media | El calendario no permite elegir días pasados (`min` = hoy). El formulario y el servidor rechazan la fecha con «La fecha estimada no puede ser anterior a hoy». El servidor calcula «hoy» con la hora de Chile y también rechaza fechas inexistentes (por ejemplo, 30 de febrero). | PU-18b; POST a la API con fecha pasada → 400; formulario muestra el error y no envía | Cerrado |

## 6. Registro de cambios: nuevas entradas (continúa la numeración)

| ID · elemento afectado | Observación o cambio | Acción realizada | Evidencia | Estado |
| --- | --- | --- | --- | --- |
| CC-34 · RF-07, RF-16 (notificaciones) | El informe no definía qué pasa con el aviso si n8n no responde. | La API registra cada aviso en la tabla `notificaciones` (n8n, correo y WhatsApp simulado). Si n8n falla, envía el correo directamente por SMTP como respaldo y registra el resultado. El registro se ve en el detalle de la solicitud. | Prueba «CC-16» de `notificaciones.test.js`; E-15 | Desarrollado y probado |
| CC-35 · CC-19 (código de seguimiento) | El código secuencial SEF-0001 permitía enumerar solicitudes. | Código `SEF-` + 6 caracteres aleatorios (32⁶ combinaciones) y límite propio de 10 consultas por minuto por IP. Los códigos de demostración también usan el formato nuevo. | PU-05 a PU-07; E-16 | Desarrollado y probado |
| CC-36 · RNF-04 (bloqueo de cuenta) | El contador de intentos fallidos vivía en memoria y se perdía al reiniciar la API. | Columnas `intentos_fallidos` y `bloqueado_hasta` en `usuarios`. Gerencia puede desbloquear una cuenta desde «Usuarios». | PI-06; E-22 | Desarrollado y probado |
| CC-37 · CC-10 (modalidad empresa) | Faltaban las dos modalidades del formulario. | Selector «Persona natural / Empresa». Empresa exige razón social y RUT de empresa; la orden de compra o centro de costo es opcional. | PU-22b; prueba CC-10; detalle del panel | Desarrollado y probado |
| CC-38 · CC-28 y CC-29 | Reserva del nombre del cliente y origen de los adjuntos. | Columnas `obras.cliente` y `obras.cliente_reservado`, y `adjuntos.origen` (CLIENTE o SEFEL). El cliente solo puede descargar los documentos de SEFEL de su propia solicitud. | E-19, E-30, E-33 | Desarrollado y probado |
| CC-39 · usuario:administrar | La matriz RBAC daba a Gerencia el permiso de administrar usuarios, pero no había pantalla. | Vista «Usuarios» (solo Gerencia): alta con la política de contraseñas, activar o desactivar y desbloquear. | PI-07b; E-22 | Desarrollado y probado |
| CC-40 · RF-05 (datos semiestructurados) | Usar la columna JSON `datos_extra` desde el formulario. | Campo opcional «Superficie aprox. (m²)», guardado en `datos_extra` y mostrado en el detalle. | Detalle del panel | Desarrollado |
| CC-41 · RF-17 (efectividad del sitio) | Solicitado por el equipo (3-dic-2026): ver la efectividad de la página comparando solicitudes aceptadas y rechazadas. | Vista «Efectividad» en el panel (ambos roles, permiso `panel:resumen`) y endpoint `GET /api/admin/efectividad?desde&hasta`: tasa de aceptación sobre solicitudes cerradas, aceptadas/rechazadas/en curso, desglose por tipo de servicio y por mes de ingreso, con tabla alternativa. Colores validados para daltonismo. | Prueba de integración CC-41; revisión visual a 1280 y 360 px | Desarrollado y probado |

## 7. Limitaciones y pendientes

- **WhatsApp simulado** (CC-33): el mensaje se arma y se registra, pero no se envía. Falta la cuenta de WhatsApp Business aprobada por Meta.
- **Datos de demostración**: el correo, el teléfono, el número de WhatsApp y las fotografías del portafolio deben reemplazarse por los reales de SEFEL.
- **Sesión en memoria**: por diseño de seguridad (Informe 2, 6.1), recargar el panel obliga a iniciar sesión otra vez.
- **Sin HTTPS en local**: en producción va delante de nginx cuando SEFEL defina el dominio (NTI-06). Siguen pendientes de despliegue la calificación TLS, OWASP ZAP y Lighthouse con dispositivos reales.
- **Recuperación de contraseña por correo**: planificada en el Informe 2, no implementada. Mientras tanto, Gerencia crea, activa o desbloquea cuentas.
- **Rotación aleatoria de obras** (CC-09): se mantiene como mejora; el portafolio ordena por destacadas y luego por fecha.
