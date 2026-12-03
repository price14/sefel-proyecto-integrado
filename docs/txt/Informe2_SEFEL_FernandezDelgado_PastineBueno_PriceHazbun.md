INFORME 2 - PROYECTO INTEGRADO

Sitio Web Corporativo y Contratación de Servicios – SEFEL Ingeniería & Construcción

Asignatura: Proyecto Integrado

Sección: D-IEI-N4-P2-C1

Académico guía: Silvia Elvira Sanhueza Marabolí

Integrantes del equipo:

Cristian Fernández Delgado

Sebastián Pastine Bueno

Oliver Price Hazbún

Fecha de entrega: 29 de octubre de 2026

Contenido

I. Introducción	3

1.1 Continuidad y ajustes desde el Informe 1	4

II. Planificación, actividades y cronograma del proyecto	7

2.1 Actividades y fases según la metodología seleccionada	7

2.2 Dependencias y prioridades entre tareas	9

2.3 Cronograma consolidado y seguimiento	11

III. Arquitectura de software 4+1 e infraestructura	12

3.1 Vista de procesos	12

3.2 Vista de escenarios (+1)	16

3.3 Tecnologías y herramientas requeridas para la infraestructura	18

IV. Prototipo interactivo, consistencia visual y retroalimentación	19

4.1 Alcance y funcionalidad del prototipo interactivo	19

4.2 Consistencia visual y adaptabilidad	23

4.3 Retroalimentación de usuarios y mejoras al diseño	26

V. Modelo de datos e implementación de bases	28

5.1 Entidades, relaciones e integridad de datos	28

5.2 Implementación de base estructurada	30

5.3 Implementación de base no estructurada	33

VI. Seguridad de la solución y codificación segura	34

6.1 Políticas de autenticación y autorización	34

6.2 Amenazas comunes y medidas de mitigación	35

6.3 Estándares de codificación segura	37

VII. Pruebas y validación técnica	38

7.1 Plan de pruebas y cobertura	38

7.2 Pruebas unitarias	39

7.3 Pruebas integrales o de integración	41

7.4 Pruebas de rendimiento	41

7.5 Herramientas automatizadas y manuales utilizadas	42

7.6 Resultados, defectos y re-pruebas	42

VIII. Conclusiones	43

IX. Referencias bibliográficas	44

X. Anexos	46

# I. Introducción

Este documento corresponde al Informe 2 del Proyecto Integrado del equipo conformado por Cristian Fernández Delgado, Sebastián Pastine Bueno y Oliver Price Hazbún. En el Informe 1 se analizó el contexto de SEFEL Ingeniería & Construcción (Región de Ñuble), se priorizaron cinco necesidades de TI y se especificaron 10 historias de usuario, 12 requerimientos funcionales y 9 no funcionales para la Necesidad 2: un sitio web corporativo con módulo de solicitud y seguimiento de servicios (SEFEL Ingeniería & Construcción, 2025). El Informe 2 transforma ese análisis en una solución técnicamente diseñada, planificada y prototipada, con un plan de pruebas para la etapa siguiente.

La solución es una aplicación web de tres capas: un frontend responsivo (React 18, Vite y Tailwind) desplegado en Vercel, una API REST (Node.js 22 LTS, Express y Sequelize) con autenticación JWT y control de acceso por rol desplegada en Railway, y una base de datos MySQL 8 con una columna JSON para datos semiestructurados y un volumen de archivos para los adjuntos técnicos. Las notificaciones por correo y WhatsApp se orquestan con n8n. Las decisiones técnicas se justifican en los capítulos III a VII y se conectan con los identificadores del Informe 1 (NTI, HU, RF y RNF).

Estado del proyecto a la fecha de corte (01 de octubre de 2026). El equipo se encuentra en el Sprint 3 de 5 (22 de septiembre al 5 de octubre), bajo Scrum con sprints de dos semanas. Para esta entrega se dispone de:

Planificación detallada de 22 actividades con responsables, dependencias, ruta crítica y carta Gantt (capítulo II).

Arquitectura: visión general, vista de procesos (diagramas de secuencia y BPMN), vista de escenarios (casos de uso con especificaciones) y tecnologías, según el alcance fijado por la profesora guía (capítulo III).

Una tabla de trazabilidad que conecta cada requerimiento con su historia de usuario y su funcionalidad, y un prototipo interactivo de 12 vistas generado con inteligencia artificial a partir de esa tabla, que recorre el flujo desde la solicitud del cliente hasta la cotización autorizada por Gerencia (capítulo IV).

Modelo de datos de cinco tablas con script MySQL, datos de prueba, consultas CRUD y un caso de uso de datos semiestructurados (capítulo V).

Políticas de autenticación y autorización, matriz de amenazas basada en OWASP y estándares de codificación segura con evidencia en código (capítulo VI).

Un plan de pruebas unitarias, de integración y de rendimiento con casos, datos, herramientas y criterios de aprobación; en este informe todas las pruebas figuran como pendientes (capítulo VII).

## 1.1 Continuidad y ajustes desde el Informe 1

La tabla siguiente registra los cambios respecto del Informe 1. Los identificadores de necesidades, historias y requerimientos se mantienen; las incorporaciones continúan la numeración (HU-11 a HU-13 y RF-17 a RF-18) para conservar la trazabilidad. Los cambios de alcance HU-11, HU-12 y HU-13 corresponden a requerimientos adicionales levantados con la contraparte de SEFEL (Anexo A).

Tabla 1. Control de cambios desde el Informe 1. Fuente: Elaboración propia.

| Elemento afectado | Observación / cambio | Acción realizada | Evidencia | Estado |
| --- | --- | --- | --- | --- |
| CC-01 · HU-11 / RF-13 (nuevo) | Botón flotante de WhatsApp visible en todas las páginas públicas. En la entrevista del 24-ago-2026 (pregunta 16) SEFEL confirmó que WhatsApp es su canal preferido de atención rápida. | Se agregó la historia y el requerimiento; se incluyó en el prototipo, que se revisó en móvil, tablet y escritorio. | Sección 4.1 (botón flotante); Anexo A | Cerrado en prototipo; pendiente en sistema final (ACT-17) |
| CC-02 · HU-12 / RF-18 (nuevo) | En la entrevista del 24-ago-2026 (pregunta 19) SEFEL indicó que requiere un panel sencillo para publicar sus obras nuevas, además de una rotación de obras ya realizadas. | Se agregó un CMS de obras con alta, publicación y destacado (rol autenticado); se implementó en el prototipo y en el modelo de datos (tabla obras). | Sección 4.1 (CMS) | Cerrado en prototipo; pendiente en sistema final (ACT-17) |
| CC-03 · HU-13 / RF-15 (nuevo) | En la entrevista del 24-ago-2026 SEFEL pidió que las compras y presupuestos sean autorizados por uno de los dos dueños. El equipo lo tradujo en que solo el rol Gerencia puede cotizar y el administrador puede evaluar, pero no cotizar. | Se incorporó la restricción en la máquina de estados y en la matriz RBAC (permiso panel:cotizar solo para GERENCIA). | Casos PU-24, PU-25, PU-34 y PI-08 del plan; sección 6.1 | Cerrado |
| CC-04 · RF-14 (nuevo) | SEFEL pidió un indicador del tiempo en que una cotización es válida antes de recalcular precios (entrevista del 24-ago-2026). No indicó la cantidad de días: el equipo propone 30 como valor inicial configurable, a confirmar con SEFEL. | Se agregó la columna vigencia_hasta, el cálculo automático al cotizar y el aviso de días restantes en la consulta pública. | Casos PU-08 a PU-10 y PI-08 del plan; sección 4.1 | Cerrado |
| CC-05 · HU-10 / RF-17 (nuevo) | La historia HU-10 (resumen ejecutivo) no tenía requerimiento asociado en el Informe 1. | Se creó RF-17 (conteo de solicitudes por estado) y se incluyó el caso de rendimiento PR-04 en el plan. | Caso PR-04; sección 7.4 | Cerrado |
| CC-06 · RF-16 (nuevo) | Las notificaciones al cliente en cada cambio de estado se orquestarán con n8n (WhatsApp Business API y SMTP) en lugar de un servicio transaccional como SendGrid o Mailgun, mencionados como alternativa en la sección 2.3 del Informe 1. | Se definió el contrato del webhook (código, estado, mensaje) y se modeló el flujo en la vista de procesos; el flujo n8n se construye en el Sprint 4. | Sección 3.4; ACT-16 | Pendiente (Sprint 4) |
| CC-07 · RNF-04 (ajustado) | El Informe 1 fijaba bcrypt con factor mínimo 10 y expiración de sesión por inactividad de 30 minutos. Se eleva el factor a 12 y la sesión pasa a un token JWT de 8 horas (jornada laboral), sin estado en el servidor. | Se definió bcrypt costo 12, JWT HS256 de 8 horas y bloqueo tras 5 intentos durante 15 minutos (incluidos en el código de referencia). El riesgo de un token robado se acota con HTTPS, expiración corta y almacenamiento en memoria del cliente. | Casos PU-27, PU-30, PU-32 y PI-06 del plan; sección 6.1 | Cerrado; el equipo solicita validación del académico guía |
| CC-08 · Riesgo spam (ajustado) | El Informe 1 proponía reCAPTCHA v3 para el formulario público. | Se reemplazó por limitación de tasa en la API (30 solicitudes por minuto por IP) y validación estricta en servidor; reCAPTCHA queda como mejora si se detecta abuso real. | Código app.js; sección 6.2 | Cerrado; mejora pendiente |
| CC-09 · RF-12 (precisión) | El Informe 1 entregado incluye dentro de RF-12 un módulo CMS para que Sebastián o Felipe (dueños de SEFEL) suban obras y activen la rotación aleatoria de proyectos. | Para dar trazabilidad propia a esa función se separó en HU-12 y RF-18; la rotación aleatoria queda como mejora, no implementada en el prototipo. | CC-02; sección 4.1 | Cerrado (rotación pendiente) |
| CC-10 · RF-05 / RF-07 (por confirmar) | El Informe 1 entregado define dos modalidades de formulario (persona natural y empresa, con Orden de Compra o Centro de Costo opcional) y una alerta interna por WhatsApp a los dueños al ingresar una solicitud. | SEFEL confirmó que las empresas necesitan RUT, razón social y Orden de Compra o Centro de Costo (entrevista, pregunta 21). El prototipo incluye un único formulario con razón social opcional. Las dos modalidades diferenciadas (con RUT de empresa), el campo de Orden de Compra o Centro de Costo y la alerta interna se incorporan en el Sprint 4 junto con el flujo n8n. | RF-05, RF-07; ACT-16 | Pendiente (Sprint 4) |
| CC-11 · NTI-06 (dominio y correo corporativo) | El Informe 1 entregado agrega la necesidad NTI-06: SEFEL no tiene dominio ni correo corporativo y se propone sefel.cl o sefelingenieria.cl con hosting en la nube. | El despliegue en Vercel y Railway se configura con el dominio que defina SEFEL; mientras no exista, se usan los subdominios de cada plataforma. | Sección 3.4 (infraestructura) | Hosting aprobado por SEFEL (pregunta 25); falta la decisión del dominio |
| CC-12 · Retroalimentación del Informe 1 (01-oct-2026), valoración general | La profesora valora la base de requisitos y metodología y pide ordenar los cambios incorporados, corregir cálculos y cerrar las reglas de seguridad del seguimiento por código. | Las observaciones se registran en esta tabla; los cambios se reflejan en el Anexo A y en los capítulos II, III y VI. | Comentarios de la profesora en el documento del Informe 1 | En curso |
| CC-13 · Puntaje de Waterfall (sección 5.2 del Informe 1) | La profesora indica que Waterfall no suma 1,85 (señala 2,05) y confirma Scrum en 4,65. | Se recalculó con los valores publicados: 0,25×1 + 0,25×1 + 0,20×2 + 0,15×3 + 0,10×5 + 0,05×2 = 1,95. La elección de Scrum no cambia. El equipo pedirá a la profesora confirmar el valor. | Tabla de comparación ponderada, Informe 1 | Cerrado; por confirmar con la profesora |
| CC-14 · HU-11, RF-13 y NTI-06 fuera de sus catálogos | Aparecían dentro del cronograma y de la matriz de trazabilidad, con otra estructura. | Se reubicaron en el catálogo de historias, el de requerimientos, la matriz de trazabilidad y la priorización de necesidades. | Anexo A (A.1, A.3 y tablas de HU, RF y trazabilidad) | Cerrado |
| CC-15 · Permisos de Gerencia | El Informe 1 alternaba lectura con capacidad de cambiar estados. | Se unificó: Gerencia tiene los permisos del administrador y además autoriza cotizaciones y administra usuarios. | Sección 6.1; casos PU-33 y PU-34 del plan | Cerrado |
| CC-16 · Criterios de HU-05 y RF-07 con n8n y WhatsApp | Faltaba actualizar los criterios de aceptación cuando la notificación pasa por n8n. | Nuevo criterio: al registrar la solicitud se envía un correo y, si el cliente entregó un teléfono, un mensaje de WhatsApp; si n8n falla, la solicitud queda registrada igualmente. | Sección 3.4; ACT-16 | Pendiente (Sprint 4) |
| CC-17 · Límites de adjuntos y formatos | Los 10 MB, cinco archivos y formatos deben marcarse como propuestas hasta que SEFEL los apruebe. | SEFEL confirmó los límites (pregunta 20, Anexo A.2): hasta 5 archivos por solicitud, en PDF, JPG, PNG y DWG, de hasta 10 MB cada uno. | Anexo A.2 | Aplicado; confirmado por SEFEL |
| CC-18 · RNF-06 (consentimiento) | El checkbox de consentimiento es una conducta funcional que apoya la privacidad. | Se mantiene el identificador RNF-06 para no romper la trazabilidad y se anota que su verificación es funcional (caso PU-20 del plan). | Caso PU-20 | Cerrado |
| CC-19 · Seguridad del código de seguimiento y respaldos | Pedir longitud, aleatoriedad y límite de intentos para SEF-XXXX, y detallar la restauración de respaldos. | Se agregó la amenaza T-13 y se detalló T-08. La API de referencia genera hoy códigos secuenciales con un límite general de 30 solicitudes por minuto por IP. El código aleatorio de 6 caracteres y un límite propio para las consultas están propuestos para el Sprint 4 y todavía no están implementados ni probados. | Sección 6.2 (T-08 y T-13) | Propuesto |
| CC-20 · Aprobación y registro de incrementos | Precisar cómo SEFEL aprueba un incremento y cómo se registran los cambios para poder comprobarlos. | Cada Sprint Review termina con un acta breve y un correo a Sebastián o Felipe con el incremento mostrado, los cambios pedidos y la decisión (aprobado o no aprobado). Cristian, como Product Owner, la archiva y la enlaza a esta tabla. | Sección 2.1 | Propuesto; falta la primera acta |
| CC-21 · Resguardo de fotografías y documentos comerciales | Ampliar el resguardo y definir quién mantiene las medidas cuando el equipo entregue el sistema. | Se propone que, al entregar, SEFEL asuma las cuentas, los respaldos y las claves, con un manual de operación y una política de retención y borrado de adjuntos. | Sección 6.2 | Propuesto |
| CC-22 · Redacción y afirmaciones del Informe 1 | Señales de redacción poco revisada y conclusiones que afirman implementación sin evidencia; se pide verificar cifras, referencias y consistencia. | Este informe no presenta resultados de pruebas: el capítulo VII es un plan con estado Pendiente; el capítulo IX distingue lo propuesto, lo desarrollado y lo probado; y el Anexo H contiene la declaración de uso de IA para confirmación del equipo. | Capítulo IX; Anexo H | Cerrado; el equipo confirma la declaración |
| CC-23 · Arquitectura 4+1 acotada (ajuste del 08-oct-2026) | La profesora guía indicó en clase que, del modelo 4+1, solo se realicen casos de uso con especificaciones, diagramas de secuencia y BPMN, y que no se haga la vista física. | Se mantienen la visión general (3.1) y las tecnologías (3.7); las vistas lógica, de desarrollo y física quedan marcadas como no desarrolladas; se agregaron dos diagramas BPMN y las especificaciones de siete casos de uso. | Secciones 3.4 y 3.6 | Cerrado |
| CC-24 · Trazabilidad y tabla 4.1 | Demostrar qué parte del sistema responde a cada necesidad y estructurar la información antes de prototipar. | Se agregó una tabla que conecta cada requerimiento funcional con su historia de usuario y la funcionalidad que lo resuelve, y se completó la tabla 4.1 con actor, requerimiento, interacción y resultado esperado. | Sección 4.1 | Cerrado |
| CC-25 · Prototipo generado con IA | Primero completar la tabla 4.1 y luego entregarla a una herramienta de IA para que genere el prototipo funcional según los requerimientos y funcionalidades. | El prototipo se generó con IA a partir de la tabla 4.1 y de la identidad visual del dossier de SEFEL; el prompt se documenta en el Anexo D. | Sección 4.1; Anexo D | Cerrado |
| CC-26 · Capítulo VII como plan de pruebas | En la tabla 7.1 todos los estados deben quedar en pendiente y la sección 7.2 debe indicar que es solo el plan, sin aplicarse en este informe. | Las secciones 7.1 a 7.6 se reescribieron como plan: casos, herramientas y criterios, con estado Pendiente. Se retiraron los resultados de ejecución del cuerpo del informe. | Capítulo VII | Cerrado |
| CC-27 · Eliminación de la sección 8.2 | Eliminar el banco de preguntas y respuestas fundamentadas. | Se eliminó la sección 8.2; el capítulo VIII conserva la síntesis de decisiones técnicas (8.1). | Capítulo VIII | Cerrado |
| CC-28 · RF-18 (publicación de obras con reserva del cliente) | SEFEL autoriza publicar fotografías de sus obras y pide que, si un contrato tiene cláusula de confidencialidad, la obra pueda publicarse con el nombre del cliente en reserva o anónimo (pregunta 18). | Se incorpora al CMS de obras la opción de ocultar el nombre del cliente; queda para la implementación del Sprint 4. | Anexo A.2 | Aceptado; pendiente de implementar |
| CC-29 · RF-10, RF-11 y RF-08 (documentos PDF de SEFEL) | En la validación del prototipo (27-oct-2026) SEFEL pidió poder subir PDF o planos para gestionar el estado del cliente y no limitarse a mensajes de texto. | El prototipo permite adjuntar un PDF de hasta 10 MB en el detalle y mostrarlo al cliente en la consulta por código. En el modelo de datos se distinguirá el origen del adjunto (cliente o SEFEL) con una columna adicional en la tabla de adjuntos, que se aplicará al esquema en el Sprint 4. | Sección 4.3 | Aplicado en el prototipo; pendiente en el esquema |
| CC-30 · Textos y contenido del sitio (RF-01, RF-05) | En la misma sesión SEFEL pidió explicar en lenguaje simple la Ley 19.628 junto al consentimiento, rehacer «Quiénes somos» y corregir faltas de ortografía y puntuación. | Se agregó el resumen desplegable de la ley, se reescribió «Quiénes somos» y se revisaron los textos del prototipo. | Sección 4.3 | Aplicado |

Los artefactos afectados (catálogo de historias, matriz de requerimientos y trazabilidad) quedaron actualizados en el Anexo A, con la misma estructura del Informe 1.

# II. Planificación, actividades y cronograma del proyecto

## 2.1 Actividades y fases según la metodología seleccionada

La metodología seleccionada en el Informe 1 es Scrum (puntaje ponderado 4,65 frente a 1,95 de Waterfall; el Informe 1 publicó 1,85, ver CC-13), con sprints de dos semanas (Schwaber & Sutherland, 2020). El Product Owner es Cristian Fernández, quien prioriza el backlog y coordina con SEFEL; el Scrum Master es Sebastián Pastine; el equipo de desarrollo lo integran los tres miembros. Cada sprint comienza con una Sprint Planning donde se declara la capacidad real del equipo (un integrante realiza práctica profesional en paralelo), incluye un seguimiento breve y cierra con Sprint Review ante la contraparte y una retrospectiva. El Informe 2 y la defensa se tratan como hitos académicos con fecha fija.

El proyecto se descompuso en 22 actividades a partir del backlog (HU-01 a HU-13) y de los hitos académicos. Cada actividad tiene un responsable, fechas, un entregable verificable y su relación con un evento o artefacto de Scrum. Los responsables son una asignación de trabajo que refleja el perfil de cada integrante: Sebastián concentra backend, base de datos y seguridad; Oliver, frontend y diseño; Cristian, integraciones n8n, coordinación con SEFEL y documentación.

Tabla 2. Actividades del proyecto, responsables, plazos y entregables. Fuente: Elaboración propia.

| ID | Actividad | Fase / iteración | Responsable | Inicio → fin (duración) | Entregable / evidencia | Relación con la metodología |
| --- | --- | --- | --- | --- | --- | --- |
| ACT-01 | Configurar monorepo en GitHub, ramas (main/develop/feature) y CI con lint y Jest | Sprint 1 | Sebastián Pastine | 25-ago → 28-ago / (4 d) | Repositorio y pipeline CI operativos | Sprint Planning 1; Sprint Backlog |
| ACT-02 | Definir guía visual y componentes base (Tailwind): colores, tipografía, botones, formularios | Sprint 1 | Oliver Price | 25-ago → 01-sep / (8 d) | Mini guía de estilo y librería de componentes | Sprint Backlog (tarea de diseño) |
| ACT-03 | Sitio público: inicio, servicios, quiénes somos y contacto (HU-01) | Sprint 1 | Oliver Price | 28-ago → 07-sep / (11 d) | Sitio estático desplegado en Vercel | Incremento del Sprint 1; Sprint Review 1 |
| ACT-04 | Estructura de la galería de portafolio por categorías (HU-02) | Sprint 1 | Oliver Price | 02-sep → 07-sep / (6 d) | Galería con filtro por categoría | Incremento del Sprint 1 |
| ACT-05 | Modelo de datos y script de creación MySQL con datos de prueba | Sprint 2 | Sebastián Pastine | 08-sep → 11-sep / (4 d) | Script sefel_db.mysql.sql y migraciones | Sprint Planning 2 |
| ACT-06 | API de solicitudes con validaciones de campos y RUT módulo 11 (HU-03) | Sprint 2 | Sebastián Pastine | 09-sep → 16-sep / (8 d) | Endpoint POST /api/solicitudes validado | Sprint Backlog |
| ACT-07 | Adjuntos: validación por firma binaria, límite de tamaño y almacenamiento seguro (HU-04) | Sprint 2 | Sebastián Pastine | 14-sep → 19-sep / (6 d) | Módulo de adjuntos con pruebas | Sprint Backlog |
| ACT-08 | Formulario de solicitud en 2 pasos con validación en cliente (HU-03, HU-04) | Sprint 2 | Oliver Price | 09-sep → 17-sep / (9 d) | Formulario integrado con la API | Sprint Backlog |
| ACT-09 | Código SEF-XXXX y correo de confirmación mediante flujo n8n (HU-05) | Sprint 2 | Cristian Fernández | 16-sep → 21-sep / (6 d) | Flujo n8n de confirmación y código único | Incremento del Sprint 2; Sprint Review 2 |
| ACT-10 | Consulta pública de estado por código (HU-06) | Sprint 3 | Oliver Price | 22-sep → 26-sep / (5 d) | Vista de consulta de estado | Sprint Backlog |
| ACT-11 | Autenticación JWT con bcrypt, bloqueo por intentos y control de acceso por rol (HU-07) | Sprint 3 | Sebastián Pastine | 22-sep → 29-sep / (8 d) | Login y middleware RBAC probados | Sprint Backlog |
| ACT-12 | Panel interno: listado con filtros por estado y tipo, y paginación (HU-07) | Sprint 3 | Oliver Price | 30-sep → 05-oct / (6 d) | Panel con listado funcional | Incremento del Sprint 3; Sprint Review 3 |
| ACT-13 | Detalle de solicitud con adjuntos descargables e historial (HU-08) | Sprint 4 | Oliver Price | 06-oct → 08-oct / (3 d) | Vista de detalle | Sprint Backlog |
| ACT-14 | Cambio de estado con historial, autorización de Gerencia para cotizar y vigencia de 30 días (HU-09, HU-13) | Sprint 4 | Sebastián Pastine | 09-oct → 16-oct / (8 d) | Gestión de estados con RBAC y vigencia | Sprint Backlog |
| ACT-15 | Resumen ejecutivo del pipeline por estado (HU-10) | Sprint 4 | Oliver Price | 13-oct → 16-oct / (4 d) | Tarjetas de resumen en el panel | Sprint Backlog |
| ACT-16 | Flujos n8n de WhatsApp y correo ante cambios de estado (RF-16) | Sprint 4 | Cristian Fernández | 08-oct → 17-oct / (10 d) | Flujos n8n documentados y probados | Sprint Backlog |
| ACT-17 | Botón flotante de WhatsApp y CMS de portafolio (HU-11, HU-12) | Sprint 4 | Oliver Price | 13-oct → 19-oct / (7 d) | CMS de obras y botón global | Incremento del Sprint 4; Sprint Review 4 |
| ACT-18 | Redacción y entrega del Informe 2 con validación de la contraparte | Hito académico | Cristian Fernández | 01-oct → 29-oct / (29 d) | Informe 2 y anexos de evidencia | Entrega académica (Certamen 2) |
| ACT-19 | Pruebas integrales en staging y pruebas de rendimiento ampliadas | Sprint 5 | Sebastián Pastine | 20-oct → 27-oct / (8 d) | Reporte de pruebas y defectos | Sprint Planning 5; Definición de Terminado |
| ACT-20 | Correcciones de defectos y endurecimiento de seguridad (OWASP ZAP, auditoría de dependencias) | Sprint 5 | Sebastián Pastine | 28-oct → 31-oct / (4 d) | Defectos cerrados y reporte de seguridad | Sprint Backlog |
| ACT-21 | Despliegue a producción, HTTPS, variables de entorno y monitoreo de disponibilidad | Sprint 5 | Sebastián Pastine | 01-nov → 02-nov / (2 d) | Sistema en producción | Incremento final; Sprint Review 5 |
| ACT-22 | Preparación y ensayo de la defensa técnica (presencial, semana siguiente a la entrega) | Hito académico | Equipo completo | 20-oct → 01-nov / (13 d) | Guion y banco de preguntas ensayado | Defensa (criterio 2.1.6.15) |

Nota. Las fechas están expresadas en 2026. Las duraciones cuentan días corridos. El detalle completo se mantiene en el Anexo B.

## 2.2 Dependencias y prioridades entre tareas

Regla de prioridad. Se asignó prioridad Alta a toda actividad que cumpla al menos una de estas condiciones: (a) pertenece a la ruta crítica; (b) implementa una necesidad calificada como alta en el Informe 1 (NTI-01, NTI-02, NTI-03 o NTI-05); (c) es un hito académico de fecha fija. Se asignó prioridad Media a las actividades que aportan valor pero cuyo atraso no bloquea otras (galería, guía visual, resumen ejecutivo, flujos de notificación y CMS). Las dependencias se clasifican en obligatorias (fin-inicio: la sucesora no puede comenzar sin terminar la predecesora), parciales (inicio-inicio: pueden solaparse) y paralelas (sin predecesora técnica).

Tabla 3. Matriz de dependencias y prioridades. Fuente: Elaboración propia.

| Actividad | Predecesora(s) | Tipo de dependencia | Prioridad | Justificación | Riesgo si se retrasa |
| --- | --- | --- | --- | --- | --- |
| ACT-01 | — | Inicial | Alta | Bloquea toda la construcción posterior | Sin repositorio común no hay integración continua |
| ACT-02 | — | Paralela | Media | Se ejecuta en paralelo a ACT-01; habilita todas las pantallas | Inconsistencia visual entre vistas |
| ACT-03 | ACT-01, ACT-02 | Obligatoria (fin-inicio) | Alta | NTI-01 es prerrequisito del resto del sistema (puntaje 5.0) | Sin sitio no existe plataforma para formulario ni portafolio |
| ACT-04 | ACT-03 | Parcial (inicio-inicio) | Media | Depende del layout del sitio; contenido lo provee SEFEL | Galería vacía si SEFEL no entrega fotografías |
| ACT-05 | ACT-01 | Obligatoria (fin-inicio) | Alta | Todas las historias de backend requieren las tablas | Retrasa API, panel y pruebas de integración |
| ACT-06 | ACT-05 | Obligatoria (fin-inicio) | Alta | Es el núcleo funcional (NTI-02, puntaje 4.9) | Sin registro de solicitudes no hay valor de negocio |
| ACT-07 | ACT-06 | Obligatoria (fin-inicio) | Alta | NTI-05: sin planos SEFEL no puede evaluar | Riesgo de carga de archivos maliciosos |
| ACT-08 | ACT-02, ACT-06 | Parcial (inicio-inicio) | Alta | Consume el contrato de la API definido en ACT-06 | Abandono del formulario en terreno si es extenso |
| ACT-09 | ACT-06 | Obligatoria (fin-inicio) | Alta | Da trazabilidad desde el primer contacto (NTI-03) | Cliente sin certeza de registro de su solicitud |
| ACT-10 | ACT-06, ACT-09 | Obligatoria (fin-inicio) | Alta | Cierra el ciclo del cliente (NTI-03) | Aumentan las llamadas de seguimiento a SEFEL |
| ACT-11 | ACT-05 | Obligatoria (fin-inicio) | Alta | Bloquea todo el panel interno y la autorización de Gerencia | Exposición de datos personales de clientes |
| ACT-12 | ACT-11, ACT-06 | Obligatoria (fin-inicio) | Alta | Base de las vistas de detalle, resumen y CMS | Bloquea ACT-13, ACT-15 y ACT-17 |
| ACT-13 | ACT-12, ACT-07 | Obligatoria (fin-inicio) | Alta | El administrador necesita todos los antecedentes sin re-contactar | Retrasa la gestión de estados |
| ACT-14 | ACT-11, ACT-13 | Obligatoria (fin-inicio) | Alta | Regla de negocio levantada con SEFEL (Anexo A) | Cotizaciones sin control de autorización |
| ACT-15 | ACT-12 | Paralela | Media | Solo requiere el listado; no bloquea otras tareas | Gerencia sin visibilidad ejecutiva |
| ACT-16 | ACT-09, ACT-14 | Obligatoria + paralela (contrato del webhook) | Media | Se acuerda el payload del webhook y se implementa en paralelo | Notificaciones manuales si el flujo falla |
| ACT-17 | ACT-12, ACT-04 | Obligatoria (fin-inicio) | Media | Requerimientos adicionales de SEFEL; requieren autenticación | Portafolio sin autonomía para SEFEL |
| ACT-18 | ACT-12 | Paralela | Alta | Fecha fija comunicada por el académico guía | Penalización académica por entrega tardía |
| ACT-19 | ACT-14, ACT-15, ACT-16, ACT-17 | Obligatoria (fin-inicio) | Alta | Requiere todas las historias terminadas | Defectos detectados tarde sin tiempo de corrección |
| ACT-20 | ACT-19 | Obligatoria (fin-inicio) | Alta | Depende de los defectos hallados en ACT-19 | Salida a producción con vulnerabilidades abiertas |
| ACT-21 | ACT-20 | Obligatoria (fin-inicio) | Alta | Último paso antes de la presentación final | Sin sistema desplegado para la defensa final |
| ACT-22 | ACT-18, ACT-19 | Paralela | Alta | Todos los integrantes deben explicar todo el proyecto | Respuestas imprecisas ante el académico |

Ruta crítica. La secuencia crítica es ACT-01 → ACT-05 → ACT-11 → ACT-12 → ACT-13 → ACT-14 → ACT-19 → ACT-20 → ACT-21: repositorio y CI, modelo de datos, autenticación, listado del panel, detalle, gestión de estados, pruebas integrales, correcciones y despliegue. Cualquier atraso en estas actividades desplaza directamente el cierre del 2 de noviembre. Las actividades con holgura (guía visual, galería, resumen ejecutivo, flujos n8n y CMS) pueden absorber atrasos de hasta unos días sin afectar el despliegue, y por eso se usan como colchón al reasignar capacidad.

Hay tres bloqueos relevantes. ACT-11 (autenticación) bloquea todo el panel interno. ACT-14 depende de que exista el detalle (ACT-13) y de la regla de autorización de Gerencia levantada con SEFEL. ACT-19 solo puede iniciar cuando ACT-14, ACT-15, ACT-16 y ACT-17 estén terminadas, por lo que el cierre del Sprint 4 (19 de octubre) es el hito más sensible de la planificación.

## 2.3 Cronograma consolidado y seguimiento

La figura siguiente consolida las 22 actividades en una carta Gantt. El relleno oscuro indica el avance planificado a la fecha de corte (01 de octubre) y el borde rojo marca las actividades de la ruta crítica.

[imagen]
Figura 1. Carta Gantt consolidada del proyecto (relleno oscuro: avance planificado a la fecha de corte; borde rojo: ruta crítica). Fuente: Elaboración propia.

Tabla 4. Hitos de revisión, entregas académicas y cierres de sprint. Fuente: Elaboración propia.

| Fecha | Hito | Tipo | Evidencia o resultado |
| --- | --- | --- | --- |
| 27-ago | Entrega del Informe 1 | Académico | Informe 1 entregado |
| 07-sep · 21-sep · 05-oct · 19-oct · 02-nov | Cierre de Sprint 1 a 5 con Sprint Review | Scrum | Incremento demostrado a la contraparte |
| 10-sep | Certamen 1 | Académico | Evaluación según calendario del ramo |
| 01-oct | Fecha de corte de este informe | Seguimiento | Avance planificado y plan de pruebas |
| 29-oct | Entrega del Informe 2 (Certamen 2) | Académico | Informe 2 y anexos |
| 05-nov | Defensa técnica presencial | Académico | Síntesis de decisiones técnicas (sección 8.1) |
| 01 al 02-nov | Despliegue a producción y cierre del Sprint 5 | Scrum | Sistema en producción con HTTPS |

Tabla 5. Avance planificado por fase a la fecha de corte. Fuente: Elaboración propia.

| Fase | Actividades | Avance planificado al 01-oct |
| --- | --- | --- |
| Sprint 1 | 4 | 100 % |
| Sprint 2 | 5 | 100 % |
| Sprint 3 | 3 | 78 % |
| Sprint 4 | 5 | 0 % |
| Sprint 5 | 3 | 0 % |
| Hito académico | 2 | 2 % |

El avance planificado es un valor teórico y lineal calculado según las fechas de cada actividad. Para evitar que sea optimista, el avance real se declara bajo la Definición de Terminado del equipo: una actividad solo se considera completa cuando cumple sus criterios de aceptación, tiene pruebas aprobadas en la integración continua y fue revisada por otro integrante.

Control de desviaciones. El equipo actualiza el tablero de sprint en cada seguimiento semanal. Si una actividad de la ruta crítica acumula más de dos días de atraso, el Scrum Master propone reasignar capacidad desde actividades con holgura y el Product Owner decide qué historia del backlog se posterga. Los cambios de alcance se registran en el control de cambios (sección 1.1) con aprobación del Product Owner y, cuando afectan a SEFEL, con su validación en la Sprint Review.

# III. Arquitectura de software 4+1 e infraestructura

La arquitectura se documenta con el modelo de vistas 4+1 (Kruchten, 1995). Para este informe la profesora guía acotó el alcance a tres entregables (CC-23): la vista de procesos (diagramas de secuencia y BPMN, sección 3.4) y la vista de escenarios (casos de uso con sus especificaciones, sección 3.6). Las vistas lógica, de desarrollo y física no se desarrollan en esta etapa. Los diagramas siguen la notación UML 2.5.1 (Object Management Group, 2017) y BPMN 2.0 (Object Management Group, 2013), y se mantienen como código fuente en el repositorio.

## 3.1 Vista de procesos

La vista de procesos se documenta con dos diagramas de secuencia (interacción entre componentes) y dos diagramas BPMN (proceso de negocio con responsables). Se modelaron los dos procesos críticos del negocio. El primero es el registro de una solicitud: el frontend valida RUT, correo y descripción antes de enviar; la API repite la validación en el servidor (la validación en cliente se considera solo una ayuda de usabilidad), verifica los adjuntos por su firma binaria, inserta la solicitud, los adjuntos y el historial inicial con consultas parametrizadas, guarda los archivos con nombre aleatorio y dispara el webhook de notificación.

[imagen]
Figura 3. Diagrama de secuencia: registro de una solicitud con adjuntos. Fuente: Elaboración propia.

El segundo proceso es el cambio de estado desde el panel. El middleware valida el token y el permiso; si el estado solicitado es «Cotizada» y el rol es Administrador, responde 403. Luego la máquina de estados verifica que la transición sea válida (409 si no lo es), actualiza la solicitud y la vigencia, registra el historial y notifica al cliente.

[imagen]
Figura 4. Diagrama de secuencia: cambio de estado con autorización de Gerencia. Fuente: Elaboración propia.

Ambos procesos son síncronos hasta la persistencia y asíncronos en la notificación (el webhook no bloquea la respuesta al usuario), por lo que una falla en n8n o en WhatsApp no impide registrar la solicitud. Como la API no mantiene estado de sesión, las peticiones concurrentes se resuelven en MySQL mediante restricciones únicas (por ejemplo, el código de seguimiento).

Modelo BPMN. Los mismos procesos se representan con BPMN 2.0 (Object Management Group, 2013), que muestra quién hace cada tarea. El primer diagrama cubre desde que el cliente necesita una evaluación hasta que recibe su código; el segundo, desde la alerta interna hasta que el cliente consulta el nuevo estado. Los carriles son los actores del sistema; las líneas continuas son flujo de secuencia y las punteadas, mensajes entre participantes.

[imagen]
Figura 5. Diagrama BPMN: solicitud de evaluación y obtención del código de seguimiento. Fuente: Elaboración propia.

[imagen]
Figura 6. Diagrama BPMN: gestión de la solicitud, cotización por Gerencia y aviso al cliente. Fuente: Elaboración propia.

## 3.2 Vista de escenarios (+1)

Los casos de uso priorizados describen cómo los actores usan el sistema. El diagrama muestra 14 casos de uso y sus actores; UC-14 (notificación automática) es un servicio incluido por el registro de solicitud y por el cambio de estado. Cada caso de uso se detalla luego en una especificación.

[imagen]
Figura 7. Diagrama de casos de uso del sistema. Fuente: Elaboración propia.

Tabla 7. Especificación de los casos de uso priorizados. Fuente: Elaboración propia.

| Caso de uso | Actor | Precondición | Flujo principal | Flujos alternativos y excepciones | Postcondición | HU / RF |
| --- | --- | --- | --- | --- | --- | --- |
| UC-03 Solicitar evaluación (incluye UC-04 Adjuntar archivos) | Cliente potencial | Ninguna; sitio público disponible. | 1. El cliente abre «Solicitar evaluación». 2. Ingresa sus datos (persona natural o empresa) con RUT. 3. Elige servicio, urgencia y describe el requerimiento. 4. Adjunta hasta 5 archivos. 5. Acepta el consentimiento y envía. 6. El sistema valida y registra. | RUT inválido, correo inválido, descripción de menos de 30 caracteres o falta de consentimiento: el sistema marca el campo y no envía. Archivo de tipo no permitido o mayor a 10 MB: se rechaza con mensaje. | Solicitud en estado Recibida con historial inicial; pasa a UC-05. | HU-03, HU-04 · RF-05, RF-06 |
| UC-05 Recibir código de seguimiento (incluye UC-14) | Cliente potencial; n8n | Solicitud registrada. | 1. El sistema genera el código SEF-XXXX único. 2. Lo muestra en pantalla con opción de copiar. 3. Dispara la notificación por correo y, si hay teléfono, por WhatsApp. | Si n8n o WhatsApp fallan, la solicitud igual queda registrada y el código se muestra en pantalla. | Cliente con código; alerta interna a SEFEL. | HU-05 · RF-07, RF-16 |
| UC-06 Consultar estado | Cliente potencial | Cliente con su código. | 1. Ingresa el código en «Consultar estado». 2. El sistema busca la solicitud. 3. Muestra estado, fecha, mensaje de SEFEL y días de vigencia de la cotización si corresponde. | Código inexistente o con formato inválido: mensaje de error específico, sin revelar datos. La respuesta nunca incluye RUT, nombre ni teléfono. | Cliente informado del estado actual. | HU-06 · RF-08, RF-14 |
| UC-07 Autenticarse en el panel (y UC-08 Revisar solicitudes) | Administrador; Gerencia | Usuario con cuenta activa. | 1. Ingresa correo y contraseña. 2. El sistema valida y entrega una sesión de 8 horas. 3. Muestra el listado ordenado por fecha con filtros por estado, fecha y tipo. 4. Abre el detalle con adjuntos e historial. | Credenciales erróneas: mensaje genérico. A los 5 intentos fallidos la cuenta se bloquea 15 minutos. Sin sesión, el panel redirige al login. | Usuario en el panel según su rol. | HU-07, HU-08, HU-10 · RF-09, RF-10, RF-17 |
| UC-09 Actualizar estado y mensaje | Administrador; Gerencia | Sesión iniciada; solicitud existente. | 1. Abre el detalle de la solicitud. 2. Elige el nuevo estado y escribe un mensaje para el cliente. 3. Guarda. 4. El sistema valida la transición, registra fecha, hora y usuario, y notifica al cliente (UC-14). | Transición no permitida (por ejemplo, de Recibida a Cotizada): se rechaza. El Administrador no puede elegir «Cotizada». | Estado y mensaje actualizados; historial ampliado. | HU-09 · RF-11, RF-16 |
| UC-13 Autorizar cotización | Gerencia | Sesión con rol Gerencia; solicitud En evaluación. | 1. Abre la solicitud. 2. Cambia el estado a «Cotizada». 3. El sistema fija la vigencia de 30 días (valor inicial configurable) y la muestra en la consulta pública. | Con rol Administrador la opción está deshabilitada y la API responde 403. | Solicitud Cotizada con fecha de vigencia. | HU-13 · RF-14, RF-15 |
| UC-12 Administrar portafolio | Administrador; Gerencia | Sesión iniciada. | 1. Entra a «Gestionar portafolio». 2. Crea una obra con título, categoría, descripción y año, o la oculta. 3. Marca una obra como destacada. 4. Guarda. | Campos obligatorios vacíos: no guarda. | Obra visible y destacada primero en la galería pública. | HU-12 · RF-12, RF-18 |

Tabla 8. Escenarios representativos para validar el sistema. Fuente: Elaboración propia.

| Escenario | Actor | Objetivo | Componentes | Datos utilizados | Resultado esperado | Trazabilidad |
| --- | --- | --- | --- | --- | --- | --- |
| E1. Solicitar evaluación | Cliente potencial | Enviar una solicitud con planos y obtener un código. | Frontend, API, validadores, MySQL, volumen, n8n | Datos del cliente, tipo de servicio, descripción, adjuntos | Solicitud en estado Recibida, código SEF-XXXX en pantalla y por correo | HU-03, HU-04, HU-05 · RF-05 a RF-07 · UC-03 a UC-05, UC-14 |
| E2. Consultar estado | Cliente potencial | Saber en qué etapa está su requerimiento y cuánto vigente su cotización. | Frontend, API, MySQL | Código de seguimiento | Estado, fecha, mensaje de SEFEL y días de vigencia, sin datos personales | HU-06 · RF-08, RF-14 · UC-06 |
| E3. Gestionar solicitudes | Administrador | Revisar el detalle y cambiar el estado con un mensaje al cliente. | Panel, API, middleware JWT/RBAC, MySQL, n8n | Token, id de solicitud, estado nuevo, mensaje | Estado actualizado, historial con responsable y aviso al cliente | HU-07 a HU-09 · RF-09 a RF-11 · UC-07 a UC-09 |
| E4. Autorizar una cotización | Gerencia | Cotizar con vigencia de 30 días; el administrador no puede hacerlo. | Panel, API, RBAC, MySQL, n8n | Token con rol GERENCIA, solicitud en evaluación | Estado Cotizada con vigencia; 403 si el rol es Administrador | HU-13 · RF-15 · UC-13 |
| E5. Publicar una obra | Administrador / Gerencia | Agregar y destacar una obra del portafolio. | Panel (CMS), API, MySQL | Título, categoría, descripción, imagen | Obra visible, destacada primero en la galería | HU-12 · RF-18 · UC-12 |

## 3.3 Tecnologías y herramientas requeridas para la infraestructura

El stack se eligió por tres criterios: experiencia previa del equipo en JavaScript, costo bajo o gratuito para una pyme y capacidad de crecimiento sin rediseño. Las versiones corresponden a las fijadas en el repositorio; las bibliotecas se actualizan con auditoría de dependencias en cada sprint. Las capacidades de cada tecnología se verificaron en su documentación oficial (Express, s. f.; Meta, s. f.; Meta Open Source, s. f.; n8n, s. f.; OpenJS Foundation, s. f.; Oracle, s. f.).

Tabla 9. Stack tecnológico, versiones y justificación. Fuente: Elaboración propia.

| Capa | Tecnología / herramienta | Versión | Uso en el proyecto | Justificación | Consideración futura / restricción |
| --- | --- | --- | --- | --- | --- |
| Frontend | React 18 + Vite | 18.x / estable vigente | Interfaz de componentes reutilizables; compilación rápida y build estático. | Ecosistema amplio y conocido por el equipo; el build estático permite CDN sin servidor propio. | Si el portafolio crece, evaluar renderizado en servidor para SEO. |
| Frontend | Tailwind CSS | estable vigente | Estilos utilitarios que implementan la guía visual y el diseño responsivo. | Hace consistente la interfaz y evita CSS disperso (RNF-02). | Licencia MIT; sin costo. |
| Backend | Node.js + Express | 22 LTS / 4.x | API REST, middlewares de seguridad y reglas de negocio. | Un solo lenguaje en toda la solución; Express es maduro y simple de auditar. Se fijó Node 22 LTS porque Node 20 figura como fin de vida (EOL) en el calendario oficial de Node.js (OpenJS Foundation, s. f.); las pruebas previstas se ejecutarán en Node 22. | Planificar el paso a Node 24 LTS cuando el proveedor de hosting lo ofrezca. |
| Backend | Sequelize | 6.x | ORM con consultas parametrizadas hacia MySQL. | Evita la concatenación de SQL (RNF-08) y versiona el esquema. | Revisar consultas complejas con SQL nativo parametrizado. |
| Base de datos | MySQL | 8.0 | Base relacional con columna JSON. | Integridad referencial, soporte JSON y servicio gestionado en Railway. | Respaldos cifrados y réplica de lectura si aumenta la carga. |
| Seguridad | bcryptjs, jsonwebtoken, helmet, express-rate-limit | 2.4, 9.0, 7.2, 7.5 | Hash de contraseñas, tokens, cabeceras HTTP seguras y límite de tasa. | Controles estándar OWASP con bajo costo de implementación (OWASP Foundation, 2021a). | Evaluar autenticación multifactor para Gerencia. |
| Automatización | n8n | 1.x (autoalojado) | Flujos de correo y WhatsApp a partir de webhooks. | Cambios de mensajes sin desplegar código; costo bajo. | Respaldar los flujos exportados en el repositorio. |
| Servicios externos | WhatsApp Business API (Meta) y SMTP | Cloud API | Mensajería hacia el cliente. | Canal preferido por los clientes de SEFEL. | Costos por conversación y aprobación de plantillas de Meta. |
| Hosting | Vercel y Railway | Planes gratuito / inicial | Frontend en CDN y API, base de datos y volumen. | Despliegue continuo desde GitHub y HTTPS automático. | Dependencia del proveedor; exportar datos y mantener scripts de despliegue. |
| Control de versiones y CI | GitHub + GitHub Actions | — | Monorepo, ramas, revisión de código y pipeline de lint y pruebas. | Integra el flujo de ramas con los despliegues. | Agregar análisis estático de seguridad (CodeQL). |
| Pruebas | Jest, Supertest, autocannon, Playwright | 29.7, 7.3, 7.15, estable vigente | Unitarias, integración, rendimiento y verificación del prototipo. | Misma plataforma Node; reportes automáticos y cobertura. | Agregar Lighthouse CI para RNF-01. |
| Diseño y documentación | Graphviz, Mermaid, Figma o prototipo HTML | — | Diagramas como código y prototipo. | Versionables y reproducibles. | — |

# IV. Prototipo interactivo, consistencia visual y retroalimentación

## 4.1 Alcance y funcionalidad del prototipo interactivo

Siguiendo el ajuste de la profesora guía (CC-24 y CC-25), primero se estructuró la información y después se prototipó. El orden fue: (1) la tabla de trazabilidad que conecta cada requerimiento funcional con su historia de usuario y con la funcionalidad que lo resuelve (primera tabla de esta sección); (2) la tabla 4.1 de la plantilla, completada con el actor, el requerimiento relacionado, la interacción específica y el resultado esperado de cada pantalla o flujo (segunda tabla); (3) la entrega de esa tabla, como especificación, a una herramienta de inteligencia artificial para generar y ajustar el prototipo funcional a partir de los requerimientos y funcionalidades, con la identidad visual del dossier corporativo de SEFEL (el prompt se documenta en el Anexo D); y (4) la revisión del equipo, que contrastó cada vista con la tabla 4.1.

El resultado es una aplicación web de un solo archivo (prototipo_SEFEL.html, entregado junto con este informe) que se abre en cualquier navegador sin instalación. Implementa 12 vistas con navegación real, validaciones, estado en memoria y dos roles de usuario, de modo que se puede recorrer la secuencia completa de negocio. Los datos son de demostración; las fotografías del portafolio y los datos de contacto reales los proveerá SEFEL.

Trazabilidad requerimiento, historia y funcionalidad. La tabla demuestra qué parte del sistema responde a cada necesidad: cada requerimiento funcional se liga a su historia de usuario, a la funcionalidad concreta que lo resuelve (por ejemplo, formulario de ingreso, modificación o eliminación), a la vista del prototipo y al caso de uso de la sección 3.6. Los RF-13 a RF-18 se incorporaron después del Informe 1 (sección 1.1).

Tabla 10. Trazabilidad requerimiento funcional, historia de usuario y funcionalidad. Fuente: Elaboración propia.

| RF | Requerimiento (resumen) | HU | Funcionalidad que lo resuelve | Vista del prototipo | Caso de uso |
| --- | --- | --- | --- | --- | --- |
| RF-01 | Página de inicio con logotipo, eslogan, servicios destacados y llamado a la acción | HU-01 | Pantalla de inicio | Inicio | UC-01 |
| RF-02 | Catálogo de las 6 líneas de negocio | HU-01 | Listado de servicios con nombre, descripción e imagen | Servicios | UC-01 |
| RF-03 | Sección «Quiénes somos» | HU-01 | Página institucional con misión, visión, valores e historia | Quiénes somos | UC-01 |
| RF-04 | Contacto y cobertura geográfica | HU-01 | Sección de contacto con correo, teléfono, dirección y cobertura | Contacto | UC-01 |
| RF-05 | Formulario de solicitud con validación de RUT | HU-03 | Formulario de ingreso en dos pasos (persona natural o empresa) | Solicitud, pasos 1 y 2 | UC-03 |
| RF-06 | Adjuntar hasta 5 archivos de 10 MB (PDF, JPG, PNG, DWG) | HU-04 | Carga de archivos con validación de tipo, tamaño y cantidad | Solicitud, paso 2 | UC-04 |
| RF-07 | Código de seguimiento SEF-XXXX y notificación | HU-05 | Pantalla de confirmación con código copiable; aviso por correo y WhatsApp | Confirmación | UC-05, UC-14 |
| RF-08 | Consulta de estado con el código | HU-06 | Buscador de estado con mensaje de SEFEL, sin datos personales | Consulta de estado | UC-06 |
| RF-09 | Panel interno autenticado con filtros | HU-07 | Inicio de sesión y listado filtrable por estado, fecha y tipo | Login y Panel | UC-07, UC-08 |
| RF-10 | Detalle de la solicitud con adjuntos e historial | HU-08 | Vista de detalle con descarga de adjuntos e historial de cambios | Detalle | UC-08 |
| RF-11 | Actualizar el estado con mensaje al cliente | HU-09 | Modificación del estado con registro de fecha, hora y usuario | Detalle (cambio de estado) | UC-09 |
| RF-12 | Portafolio por categoría y CMS de obras | HU-02 | Galería filtrable por categoría y alta, modificación y ocultamiento de obras | Portafolio y CMS | UC-02, UC-12 |
| RF-13 | Botón flotante de WhatsApp | HU-11 | Botón de contacto visible en todas las páginas públicas | Todas las vistas públicas | UC-11 |
| RF-14 | Vigencia de 30 días de la cotización | HU-13 | Cálculo de la vigencia al cotizar y aviso de días restantes | Detalle y Consulta de estado | UC-13, UC-06 |
| RF-15 | Solo Gerencia puede cotizar | HU-13 | Opción «Cotizada» habilitada solo para el rol Gerencia | Detalle (rol Gerencia) | UC-13 |
| RF-16 | Notificación al cliente en cada cambio de estado | HU-05, HU-09 | Aviso automático por correo y WhatsApp mediante n8n | Flujo n8n (sistema final) | UC-14 |
| RF-17 | Resumen de solicitudes por estado | HU-10 | Tarjetas con el conteo por estado en el panel | Panel | UC-10 |
| RF-18 | Publicar, ocultar y destacar obras | HU-12 | Formulario de ingreso y edición de obras del portafolio | CMS de obras | UC-12 |

[imagen]
Figura 8. Flujo de navegación del prototipo (flujo A: cliente; flujo B: personal de SEFEL). Fuente: Elaboración propia.

Tabla 11. Tabla 4.1 completada: pantalla, actor, requerimiento, interacción y resultado esperado. Fuente: Elaboración propia.

| Pantalla / flujo | Actor | HU / RF relacionado | Interacción que debe funcionar | Resultado esperado | Evidencia |
| --- | --- | --- | --- | --- | --- |
| Inicio y servicios | Cliente | HU-01 / RF-01, RF-02 | Ver propuesta de valor, 6 líneas de servicio y llamado a la acción. | Contenido completo y navegación por menú. | Figura de inicio |
| Portafolio | Cliente | HU-02 / RF-12 | Filtrar obras por categoría. | La galería muestra solo las obras de la categoría elegida. | Figura del portafolio (sección 4.1) |
| Solicitud, paso 1 | Cliente | HU-03 / RF-05 | Ingresar datos de contacto con validación de RUT y correo. | Campos vacíos o inválidos se marcan en rojo con mensaje específico; no avanza. | Figura del paso 1 |
| Solicitud, paso 2 | Cliente | HU-03, HU-04 / RF-05, RF-06, RNF-06 | Elegir servicio y urgencia, describir (mín. 30 caracteres), adjuntar archivos y aceptar el consentimiento. | Un ejecutable renombrado como .jpg es rechazado; sin consentimiento no se envía. | Figura del paso 2 |
| Confirmación | Cliente | HU-05 / RF-07 | Recibir el código SEF-XXXX y copiarlo. | El código se muestra en pantalla y se copia al portapapeles. | Figura de confirmación |
| Consulta de estado | Cliente | HU-06 / RF-08, RF-14 | Consultar con el código; un código inexistente muestra error. | Se ve el estado, el mensaje de SEFEL y la vigencia de la cotización, sin datos personales. | Figura de consulta de estado |
| Inicio de sesión | Administrador, Gerencia | HU-07 / RNF-04 | Ingresar con credenciales; el panel sin sesión redirige al login. | Mensaje genérico ante error y bloqueo al quinto intento. | Figura del login |
| Panel | Administrador, Gerencia | HU-07, HU-10 / RF-09, RF-17 | Listar y filtrar por estado; ver el resumen por estado. | Listado ordenado y filtro por estado. | Figura del panel |
| Detalle y cambio de estado | Administrador | HU-08, HU-09 / RF-10, RF-11 | Ver los antecedentes y cambiar el estado con un mensaje para el cliente. | El historial registra el cambio; «Cotizada» está deshabilitada para el administrador. | Figura del detalle |
| Cotización autorizada | Gerencia | HU-13 / RF-14, RF-15 | Cotizar una solicitud en evaluación. | El estado cambia a Cotizada y se muestra la vigencia de 30 días. | Figura de detalle con vigencia |
| CMS de obras | Administrador, Gerencia | HU-12 / RF-18 | Publicar y destacar una obra. | La obra destacada aparece primera en la galería pública. | Figura del CMS |
| Botón de WhatsApp | Cliente | HU-11 / RF-13 | Contactar a SEFEL desde cualquier página. | Botón flotante visible en todas las vistas públicas. | Presente en todas las capturas públicas |

Recorrido del cliente. Las capturas siguientes muestran el flujo A en escritorio. Se incluyen intencionalmente los estados de error, porque demuestran que la validación funciona.

|  |  |
| --- | --- |
| a) Inicio | b) Solicitud, paso 1, con errores |

Figura 9. Inicio y validación del paso 1 del formulario. Fuente: Prototipo interactivo del equipo.

|  |  |
| --- | --- |
| a) Paso 2 con errores | b) Confirmación con código |

Figura 10. Paso 2 del formulario y confirmación de la solicitud. Fuente: Prototipo interactivo del equipo.

|  |  |
| --- | --- |
| a) Consulta de estado por código | b) Inicio de sesión con error |

Figura 11. Consulta pública de estado e inicio de sesión del personal. Fuente: Prototipo interactivo del equipo.

Recorrido del personal de SEFEL. El panel lista las solicitudes con filtros y un resumen por estado; el detalle consolida datos, adjuntos e historial; y la cotización queda reservada a Gerencia.

|  |  |
| --- | --- |
| a) Panel | b) Detalle con rol Administrador |

Figura 12. Panel interno y detalle de una solicitud. Fuente: Prototipo interactivo del equipo.

|  |  |
| --- | --- |
| a) Cotización autorizada por Gerencia (vigencia de 30 días) | b) CMS de obras |

Figura 13. Cotización por Gerencia y gestión del portafolio. Fuente: Prototipo interactivo del equipo.

Revisión del prototipo. El equipo recorrió las 12 vistas contrastándolas con la tabla 4.1. Como revisión adicional del prototipo (no forma parte del plan del capítulo VII), un recorrido automatizado con Playwright ejecutó 30 comprobaciones de los flujos del cliente y del personal, el bloqueo de acceso, la restricción de Gerencia, el CMS y la responsividad; el detalle está en el Anexo D.

## 4.2 Consistencia visual y adaptabilidad

La guía visual aplica la identidad definida en el Dossier corporativo de SEFEL: negro carbón (#171717) para títulos, navegación y fondos sólidos, rojo SEFEL (#C62828) reservado para la acción principal de cada pantalla, gris acero (#8A8A8A) como apoyo secundario y blanco como fondo predominante. Así el prototipo conserva los colores de la empresa y el rojo guía la mirada hacia el siguiente paso. Todos los componentes se definen una sola vez como variables y clases reutilizables, por lo que una vista nueva hereda la misma apariencia.

Tabla 12. Mini guía de estilo, aplicación y evidencia. Fuente: Elaboración propia.

| Aspecto | Regla definida | Aplicación en el prototipo | Evidencia | Ajuste pendiente |
| --- | --- | --- | --- | --- |
| Colores | Negro carbón #171717 (y #2E2E2E para variaciones); rojo SEFEL #C62828 (y #9E1F1F al pasar el cursor); gris acero #8A8A8A, #E6E6E6 y #F5F5F5; estados: éxito #1E7B34, error #B3261E y aviso #8A5A00. | Barra de navegación, títulos, botones, fondo y etiquetas de estado. | Todas las capturas | No |
| Tipografía | Títulos en Poppins (respaldo Segoe UI); texto en Segoe UI; base de 16 px y interlineado de 1,5. | Todas las vistas; tamaño mínimo del texto de ayuda: 14 px. | Todas las capturas | No |
| Botones | Primario (rojo, texto blanco), secundario (borde negro) y terciario (negro); altura mínima de 44 px y radio de 8 px; estado deshabilitado con 50 % de opacidad. | Enviar, siguiente, consultar, guardar estado y publicar obra. | Figuras de solicitud y panel | No |
| Formularios | Etiqueta visible sobre cada campo, ayuda contextual del rubro, campo de 44 px, borde rojo y mensaje específico ante error, indicador de progreso en dos pasos. | Solicitud, consulta de estado, login y CMS. | Figuras de errores del paso 1 y 2 | No |
| Estados de la solicitud | Etiqueta redondeada con texto del estado; el color nunca es el único indicador. | Panel, detalle, consulta pública e historial. | Figuras del panel y detalle | No |
| Navegación | Barra superior con marca a la izquierda; menú tipo hamburguesa bajo 900 px; enlace «saltar al contenido»; botón flotante de WhatsApp. | Todas las vistas. | Figuras responsivas | No |
| Mensajes | Errores junto al campo; confirmaciones como aviso no bloqueante (role=status) con texto claro. | Validaciones y acciones de guardado. | Figuras de errores | No |
| Accesibilidad | Contraste de texto: 16,0:1 (texto sobre fondo), 17,9:1 (blanco sobre negro), 5,6:1 (blanco sobre rojo), 6,5:1 (error sobre blanco). Foco visible de 3 px, objetivos táctiles de 44 px, etiquetas ARIA en iconos y navegación. | Todos los componentes interactivos. | Cálculo de contraste (WCAG 2.1, AA exige 4,5:1) | Auditoría con lector de pantalla pendiente |
| Responsividad | Puntos de quiebre en 899 y 1023 px; cuadrículas de 3, 2 y 1 columna; objetivo de 360 a 1920 px sin desplazamiento horizontal. | Todas las vistas. | Figura comparativa y prueba a 360 y 768 px | Probar en dispositivos reales |

Los ratios de contraste se calcularon con la fórmula de luminancia relativa de WCAG 2.1 (World Wide Web Consortium [W3C], 2018); el criterio AA exige al menos 4,5:1 para texto normal. La adaptabilidad se verificó en los tres tamaños que corresponden a los dispositivos reales identificados en el Informe 1: smartphone (360 px), tablet (768 px) y escritorio (1280 px).

|  |  |  |
| --- | --- | --- |
| Móvil 360 px | Tablet 768 px | Escritorio 1280 px |

Figura 14. Vista de inicio en móvil, tablet y escritorio. Fuente: Prototipo interactivo del equipo.

|  |  |  |
| --- | --- | --- |
| Móvil 360 px | Tablet 768 px | Escritorio 1280 px |

Figura 15. Formulario de solicitud en móvil, tablet y escritorio. Fuente: Prototipo interactivo del equipo.

|  |  |  |
| --- | --- | --- |
| Móvil: consulta | Móvil: menú | Tablet: consulta |

Figura 16. Consulta de estado y menú de navegación en móvil y tablet. Fuente: Prototipo interactivo del equipo.

En la verificación automatizada se midió el ancho de desplazamiento del documento: 360 px a 360 px y 768 px a 768 px, es decir, sin desplazamiento horizontal. Esa misma prueba detectó un defecto en la primera ejecución (888 px de ancho a 768 px, causado por el punto de quiebre del menú), que se corrigió subiendo el punto de quiebre a 899 px.

## 4.3 Retroalimentación de usuarios y mejoras al diseño

La tabla registra la retroalimentación obtenida: las observaciones de la contraparte que originaron las historias HU-11, HU-12 y HU-13 (Anexo A), las de la verificación interna con el prototipo y las de la sesión de validación del prototipo con el representante de SEFEL (27 de octubre de 2026, con la participación de Oliver Price y Sebastián Pastine). El representante valoró el prototipo, en particular la gestión de estados, el código único de seguimiento y la presentación de la página de inicio, y pidió cuatro cambios, que se aplicaron al prototipo y se verificaron con las capturas de las figuras siguientes.

Tabla 13. Registro de retroalimentación y decisiones. Fuente: Elaboración propia.

| Usuario / rol | Fecha | Retroalimentación | Cambio realizado | Decisión | Evidencia antes / después |
| --- | --- | --- | --- | --- | --- |
| Equipo (verificación técnica con Playwright) | 01-oct-2026 | A 768 px el documento medía 888 px de ancho y aparecía scroll horizontal. | Se elevó el punto de quiebre del menú a 899 px y se evitó que la barra se desborde. | Aplicado | Antes: 888 px. Después: 768 px (comprobación del prototipo) |
| Entrevista a SEFEL (Anexo A) | 24-ago-2026 | Confirmó WhatsApp como su canal preferido de atención rápida (pregunta 16). | Se agregó el botón flotante de WhatsApp (HU-11). | Aplicado | Capturas de la sección 4.1 |
| Entrevista a SEFEL (Anexo A) | 24-ago-2026 | Requiere un panel sencillo para publicar obras nuevas y rotar las anteriores (pregunta 19). | Se agregó el CMS de obras con destacado (HU-12). | Aplicado | Figura del CMS |
| Entrevista a SEFEL (Anexo A) | 24-ago-2026 | Compras y presupuestos deben ser autorizados por uno de los dueños y la cotización debe indicar su tiempo de validez (los 30 días son un valor inicial propuesto por el equipo). | Se deshabilitó «Cotizada» para el administrador y se muestra la vigencia (HU-13). | Aplicado | Figuras de detalle |
| Representante de SEFEL (sesión de validación) | 27-oct-2026 | Pide explicar la ley de datos personales en el formulario, para quien no la entiende (CC-30). | Se agregó el enlace «Ley 19.628, ver resumen», que despliega una explicación en lenguaje simple junto al consentimiento. | Aplicado | Figura de resumen de la ley |
| Representante de SEFEL (sesión de validación) | 27-oct-2026 | La sección «Quiénes somos» le parece poco atractiva y sin sentido (CC-30). | Se reescribió con una frase de presentación, los cuatro pasos de trabajo de SEFEL y un botón para solicitar evaluación. | Aplicado | Figura de «Quiénes somos» |
| Representante de SEFEL (sesión de validación) | 27-oct-2026 | Pide poder subir PDF o planos para gestionar el estado del cliente, en lugar de depender solo de mensajes de texto, por la formalidad de la empresa (CC-29). | El personal adjunta un PDF (hasta 10 MB) en el detalle de la solicitud y el cliente lo descarga al consultar su código. | Aplicado | Figuras de adjuntar PDF y de consulta con documento |
| Representante de SEFEL (sesión de validación) | 27-oct-2026 | Detectó faltas de ortografía y de puntuación en los textos (CC-30). | Se revisaron y corrigieron los textos del prototipo. | Aplicado | Comprobación por revisión de textos |
| Representante de SEFEL (sesión de validación) | 27-oct-2026 | Valoró la gestión de estados, el código único de seguimiento, el inicio de la página y la subida de planos por el cliente. | Sin cambios; se mantienen. | Mantenido | Figuras de la sección 4.1 |

|  |  |
| --- | --- |
| a) Resumen de la Ley 19.628 en el formulario | b) Sección «Quiénes somos» rediseñada |

Figura 17. Cambios pedidos por SEFEL: resumen de la ley y «Quiénes somos». Fuente: Prototipo interactivo del equipo.

|  |  |
| --- | --- |
| a) El personal adjunta un PDF | b) El cliente ve y descarga el documento |

Figura 18. Cambio pedido por SEFEL: documentos PDF en la gestión del estado. Fuente: Prototipo interactivo del equipo.

Criterio de decisión. Se aplican los comentarios que no cambian el alcance acordado o que corrigen un riesgo de uso; se postergan al siguiente sprint los que requieren material externo (por ejemplo, fotografías reales del portafolio); y se rechazan, con justificación escrita, los que contradicen un requerimiento ya validado o la política de seguridad.

# V. Modelo de datos e implementación de bases

## 5.1 Entidades, relaciones e integridad de datos

El modelo relacional tiene cinco entidades. Solicitud es la entidad central; Adjunto e HistorialEstado dependen de ella y se eliminan en cascada con ella; Usuario es el responsable de los cambios y de las obras, y sus referencias pasan a nulas si se da de baja a un usuario (para conservar el historial); Obra sostiene el portafolio. El modelo está en tercera forma normal: no hay atributos repetidos ni dependencias transitivas, el historial está separado del estado actual y los datos variables van en una columna JSON en vez de columnas con muchos nulos.

[imagen]
Figura 19. Modelo entidad-relación de la base de datos SEFEL. Fuente: Elaboración propia.

Tabla 14. Entidades, claves y reglas de integridad. Fuente: Elaboración propia.

| Entidad | Propósito | PK | Atributos principales | FK / relación | Regla de integridad |
| --- | --- | --- | --- | --- | --- |
| usuarios | Personal de SEFEL que accede al panel. | id | nombre, email (único), password_hash, rol, activo | Ninguna FK; referenciada por solicitudes, historial_estados y obras | Rol restringido a ADMINISTRADOR o GERENCIA; correo único; contraseña solo como hash. |
| solicitudes | Requerimiento de servicio enviado por un cliente. | id | codigo (único), estado, tipo_servicio, descripcion, urgencia, datos del cliente, consentimiento, vigencia_hasta, datos_extra (JSON) | usuario_asignado → usuarios.id (0..1) | Estado y urgencia en catálogos cerrados; descripción de al menos 30 caracteres; consentimiento obligatorio igual a 1. |
| adjuntos | Archivo técnico de una solicitud. | id | nombre_original, nombre_sanitizado, mime_type, tamano_bytes, ruta_almacen | solicitud_id → solicitudes.id (1:0..5) | Tamaño positivo y máximo 10 MB; ON DELETE CASCADE. |
| historial_estados | Traza de cada cambio de estado. | id | estado_anterior, estado_nuevo, mensaje_cliente, creado_en | solicitud_id → solicitudes.id (1:1..*); usuario_id → usuarios.id (0..1) | ON DELETE CASCADE con la solicitud; ON DELETE SET NULL con el usuario. |
| obras | Elemento del portafolio. | id | titulo, categoria, descripcion, imagen_url, destacada, activo | creado_por → usuarios.id (0..1) | Imagen obligatoria; baja lógica mediante el campo activo. |

Reglas de cardinalidad. Una solicitud tiene entre 0 y 5 adjuntos (RF-06) y al menos un registro de historial (el estado inicial creado al registrarla). Una solicitud puede estar asignada a un usuario o a ninguno. Un usuario puede ser responsable de cero o más cambios de estado y de cero o más obras. Optimización. Se crearon índices en solicitudes(estado) y solicitudes(creado_en) porque el panel filtra por estado y ordena por fecha (el caso PR-03 del plan de rendimiento medirá el listado paginado con 500 solicitudes).

Tabla 15. Diccionario de datos. Fuente: Elaboración propia.

| Tabla | Campo(s) | Tipo y restricción | Descripción |
| --- | --- | --- | --- |
| usuarios | id | INT UNSIGNED, PK, autoincremental | Identificador del usuario. |
|  | nombre | VARCHAR(150), NOT NULL | Nombre del funcionario. |
|  | email | VARCHAR(255), NOT NULL, UNIQUE | Correo de acceso. |
|  | password_hash | VARCHAR(255), NOT NULL | Hash bcrypt (costo 12). |
|  | rol | ENUM(ADMINISTRADOR, GERENCIA), NOT NULL | Perfil de acceso. |
|  | activo / creado_en | TINYINT(1) / DATETIME | Habilitación y fecha de alta. |
| solicitudes | id | INT UNSIGNED, PK | Identificador interno. |
|  | codigo | VARCHAR(12), NOT NULL, UNIQUE | Código de seguimiento SEF-XXXX. |
|  | estado | ENUM de 6 estados, NOT NULL, defecto RECIBIDA | Etapa del requerimiento. |
|  | tipo_servicio | VARCHAR(100), NOT NULL | Una de las 6 líneas de servicio. |
|  | descripcion | TEXT, NOT NULL, CHECK ≥ 30 caracteres | Detalle del requerimiento. |
|  | urgencia | ENUM(NORMAL, URGENTE, MUY_URGENTE), NOT NULL | Prioridad declarada. |
|  | cliente_nombre, cliente_rut | VARCHAR, NOT NULL | Datos personales del cliente (RUT validado por módulo 11). |
|  | razon_social, ubicacion | VARCHAR, NULL | Datos opcionales. |
|  | cliente_email, cliente_tel | VARCHAR, NOT NULL | Contacto del cliente. |
|  | fecha_estimada | DATE, NULL | Fecha deseada para el servicio. |
|  | consentimiento | TINYINT(1), NOT NULL, CHECK = 1 | Aceptación de la política de privacidad. |
|  | vigencia_hasta | DATETIME, NULL | Vencimiento de la cotización (30 días). |
|  | datos_extra | JSON, NULL | Datos semiestructurados. |
|  | usuario_asignado | INT UNSIGNED, FK → usuarios, NULL | Responsable de la solicitud. |
|  | creado_en / actualizado_en | DATETIME, NOT NULL | Fechas de registro y modificación. |
| adjuntos | id, solicitud_id | INT UNSIGNED, PK; FK → solicitudes, NOT NULL | Archivo y solicitud a la que pertenece. |
|  | nombre_original, nombre_sanitizado | VARCHAR(255), NOT NULL | Nombre cargado y nombre saneado. |
|  | mime_type, tamano_bytes | VARCHAR(100); INT, CHECK > 0 y ≤ 10 MB | Tipo real (por firma) y tamaño. |
|  | ruta_almacen | VARCHAR(500), NOT NULL | Ubicación en el volumen privado. |
| historial_estados | id, solicitud_id, usuario_id | INT UNSIGNED, PK; FK; FK NULL | Registro, solicitud y responsable. |
|  | estado_anterior, estado_nuevo | VARCHAR(30); NOT NULL | Transición registrada. |
|  | mensaje_cliente, creado_en | TEXT NULL; DATETIME | Mensaje visible y fecha. |
| obras | id, titulo, categoria | INT UNSIGNED, PK; VARCHAR(200); VARCHAR(100) | Identificación y categoría. |
|  | descripcion, imagen_url | TEXT NULL; VARCHAR(500) NOT NULL | Texto y archivo de imagen. |
|  | destacada, activo, creado_por | TINYINT(1); TINYINT(1); FK NULL | Visibilidad y autor. |

Tabla 16. Ejemplos de registros de la tabla solicitudes (datos de prueba). Fuente: Elaboración propia.

| codigo | estado | tipo_servicio | urgencia | cliente_nombre | vigencia_hasta | datos_extra |
| --- | --- | --- | --- | --- | --- | --- |
| SEF-0002 | COTIZADA | Obras civiles | NORMAL | María González Soto | 2026-11-04 | {"metraje_m2": 300} |
| SEF-0003 | EN_EVALUACION | Mantención industrial | MUY_URGENTE | Forestal del Sur Ltda. | NULL | {"notas": "Detención programada solo 48 horas"} |
| SEF-0001 | RECIBIDA | Estructuras metálicas | URGENTE | Constructora Biobio SpA | NULL | {"metraje_m2": 36, "normativa": ["NCh 427","NCh 2369"]} |

## 5.2 Implementación de base estructurada

La base se implementó en MySQL 8 con motor InnoDB y juego de caracteres utf8mb4. El script sefel_db.mysql.sql (Anexo E) crea la base, las cinco tablas con sus claves, restricciones e índices, inserta datos de prueba y contiene las consultas CRUD relevantes. El script se ejecutó sin errores en MySQL 8.4.11 (resultados y capturas más abajo). Fragmento central:

| CREATE TABLE solicitudes ( / id INT UNSIGNED NOT NULL AUTO_INCREMENT, / codigo VARCHAR(12) NOT NULL, / estado ENUM('RECIBIDA','EN_EVALUACION','REQUIERE_INFO','COTIZADA','ACEPTADA','RECHAZADA') / NOT NULL DEFAULT 'RECIBIDA', / tipo_servicio VARCHAR(100) NOT NULL, / descripcion TEXT NOT NULL, / urgencia ENUM('NORMAL','URGENTE','MUY_URGENTE') NOT NULL DEFAULT 'NORMAL', / ... / consentimiento TINYINT(1) NOT NULL, / vigencia_hasta DATETIME NULL, / datos_extra JSON NULL, / usuario_asignado INT UNSIGNED NULL, / PRIMARY KEY (id), / UNIQUE KEY uq_solicitudes_codigo (codigo), / KEY idx_solicitudes_estado (estado), / KEY idx_solicitudes_creado (creado_en), / CONSTRAINT fk_solicitudes_usuario FOREIGN KEY (usuario_asignado) / REFERENCES usuarios (id) ON DELETE SET NULL, / CONSTRAINT ck_solicitudes_desc CHECK (CHAR_LENGTH(descripcion) >= 30), / CONSTRAINT ck_solicitudes_consent CHECK (consentimiento = 1) / ) ENGINE=InnoDB; |
| --- |

Datos de prueba. El script inserta 2 usuarios (uno por rol), 3 solicitudes en distintos estados, 2 adjuntos, 6 registros de historial y 2 obras. Los hashes de contraseña del script son marcadores que deben reemplazarse en cada ambiente.

Consultas CRUD. Todas se ejecutan desde la aplicación como sentencias parametrizadas (RNF-08).

Tabla 17. Operaciones CRUD relevantes y su evidencia de ejecución. Fuente: Elaboración propia.

| Operación | Sentencia | Uso | Evidencia |
| --- | --- | --- | --- |
| Crear | INSERT INTO solicitudes (...) VALUES (...) | Registro desde el formulario público; luego se insertan adjuntos y el historial inicial. | PI-01 |
| Leer | SELECT codigo, estado, vigencia_hasta FROM solicitudes WHERE codigo = ? | Consulta pública sin datos personales. | PI-04, PI-05 |
| Leer | SELECT ... FROM solicitudes WHERE estado = ? ORDER BY creado_en DESC LIMIT ? OFFSET ? | Listado paginado del panel (máximo 100 por página). | PI-07, PI-13, PR-03 |
| Leer | SELECT estado, COUNT(*) FROM solicitudes GROUP BY estado | Resumen ejecutivo. | PR-04 |
| Actualizar | UPDATE solicitudes SET estado = ?, vigencia_hasta = ? ... ; INSERT INTO historial_estados ... | Cambio de estado e historial en una transacción. | PI-08, PI-10, PI-12 |
| Eliminar | UPDATE obras SET activo = 0 / DELETE FROM obras WHERE id = ? | Baja lógica o física de una obra del portafolio. | Script SQL |
| Eliminar | DELETE FROM solicitudes WHERE id = ? | Elimina en cascada adjuntos e historial. | Prueba de integridad |

Conexión desde la aplicación. La API se conecta a MySQL por red privada mediante Sequelize con credenciales de variables de entorno. Para las pruebas automatizadas, la API de referencia usa un doble de pruebas SQLite en memoria con el mismo esquema (mismas tablas, claves, restricciones e índices), lo que permitirá ejecutar los 47 casos automatizados del plan sin infraestructura. Es una diferencia de ambiente declarada: esas pruebas confirmarán la lógica y las reglas de integridad, y deberán repetirse contra MySQL en el repositorio del equipo.

Evidencia de integridad en MySQL 8. El 8 de octubre de 2026 se ejecutó el script sefel_db.mysql.sql y luego verificacion_integridad.mysql.sql en un servidor MySQL Community 8.4.11 (imagen oficial mysql:8 en Docker). El primer script creó la base sefel_db sin errores; el segundo intentó violar cada regla con sentencias inválidas y registró el resultado de cada una. Las 12 pruebas resultaron conformes (cada regla aceptó lo válido y rechazó lo inválido), y los dos borrados actuaron como se diseñó:

Tabla 18. Pruebas de integridad referencial y de restricciones en MySQL 8.4.11. Fuente: Elaboración propia.

| Operación | Resultado | Mensaje del motor / efecto |
| --- | --- | --- |
| INSERT de solicitud válida | Aceptado | Fila insertada |
| INSERT con código duplicado (UNIQUE) | Rechazado | Error 1062: Duplicate entry para uq_solicitudes_codigo |
| INSERT con estado fuera del catálogo (ENUM) | Rechazado | Error 1265: Data truncated for column estado |
| INSERT con descripción de 29 caracteres (CHECK) | Rechazado | Error 3819: Check constraint ck_solicitudes_desc is violated |
| INSERT sin consentimiento (CHECK) | Rechazado | Error 3819: Check constraint ck_solicitudes_consent is violated |
| INSERT con urgencia inválida (ENUM) | Rechazado | Error 1265: Data truncated for column urgencia |
| INSERT de adjunto con solicitud inexistente (FK) | Rechazado | Error 1452: a foreign key constraint fails (fk_adjuntos_solicitud) |
| INSERT de adjunto con tamaño 0 (CHECK) | Rechazado | Error 3819: Check constraint ck_adjuntos_tamano is violated |
| INSERT de adjunto válido | Aceptado | Fila insertada |
| INSERT de historial válido | Aceptado | Fila insertada |
| INSERT de usuario con rol inválido (ENUM) | Rechazado | Error 1265: Data truncated for column rol |
| INSERT de usuario con correo duplicado (UNIQUE) | Rechazado | Error 1062: Duplicate entry para uq_usuarios_email |
| DELETE de un usuario (ON DELETE SET NULL) | Conforme | La solicitud asignada queda con usuario NULL y 2 registros de historial conservan la fila con usuario NULL |
| DELETE de una solicitud (ON DELETE CASCADE) | Conforme | 0 adjuntos y 0 registros de historial restantes |

[imagen]
Figura 20. Tabla solicitudes con datos de prueba en MySQL 8.4.11, vista en DBeaver. Fuente: Elaboración propia.

[imagen]
Figura 21. Diagrama entidad-relación de la base sefel_db, generado en DBeaver. Fuente: Elaboración propia.

## 5.3 Implementación de base no estructurada

Se usa almacenamiento semiestructurado en cuatro puntos, porque su forma varía de una solicitud a otra y no justifica columnas fijas con muchos valores nulos. Un cliente de estructuras metálicas informa metraje y normativa; uno de mantención, una ventana de detención; uno de obras civiles, la pendiente del terreno. Almacenar esas variaciones en una columna JSON evita alterar el esquema cada vez que SEFEL agrega un dato nuevo, y mantiene el modelo relacional limpio para lo que sí es estable (cliente, estado, fechas).

Tabla 19. Datos semiestructurados del proyecto y su integración. Fuente: Elaboración propia.

| Tipo de dato no estructurado / semiestructurado | Tecnología | Uso en el proyecto | Ejemplo | Integración con la aplicación |
| --- | --- | --- | --- | --- |
| Documento JSON | MySQL 8, columna datos_extra (tipo JSON) | Datos técnicos variables de cada solicitud. | {"metraje_m2": 36, "normativa": ["NCh 427","NCh 2369"], "notas": "Requiere galvanizado"} | La API recibe el objeto, lo serializa y lo guarda con una consulta parametrizada; el detalle lo devuelve y las consultas usan JSON_EXTRACT. |
| Archivos binarios | Volumen persistente, con metadatos en la tabla adjuntos | Planos (PDF, DWG), fotografías (JPG, PNG). | Archivo con nombre aleatorio; ruta_almacen registra la ubicación. | Se validan por firma binaria y se descargan solo mediante la API autenticada. |
| Carga útil del webhook | JSON sobre HTTPS hacia n8n | Datos mínimos para notificar. | {"codigo": "SEF-0001", "estado": "COTIZADA", "mensaje": "Cotización enviada"} | La API lo envía de forma asíncrona; n8n compone el correo y el mensaje. |
| Definición de flujos | JSON exportado de n8n, versionado en el repositorio | Respaldo y trazabilidad de las automatizaciones. | Archivo n8n/flujos.json | Se importa a n8n en cada ambiente. |

Ejemplo funcional ejecutado. Se registró una solicitud con un objeto datos_extra mediante la API, se recuperó desde el detalle del panel y se consultó por contenido:

| POST 201 {"codigo":"SEF-0001","estado":"RECIBIDA"} / GET 200 {"metraje_m2":36,"normativa":["NCh 427","NCh 2369"],"notas":"Requiere galvanizado en caliente"} / QUERY [{"codigo":"SEF-0001","metraje":36,"norma":"NCh 427"}] |
| --- |

La primera línea muestra el registro (HTTP 201 con el código generado). La segunda, la recuperación del JSON completo, con la lista de normas intacta. La tercera, una consulta que filtra por un valor dentro del JSON y extrae un elemento del arreglo; en MySQL se escribe con JSON_EXTRACT, y el script SQL incluye la consulta equivalente (Anexo E). Esta ejecución usó el doble de pruebas SQLite; la funcionalidad JSON es nativa en MySQL 8.

# VI. Seguridad de la solución y codificación segura

## 6.1 Políticas de autenticación y autorización

Se distingue autenticación (comprobar quién es el usuario) de autorización (decidir qué puede hacer). La autenticación se aplica solo al personal de SEFEL; el cliente que envía una solicitud o consulta un código es un usuario anónimo que no necesita cuenta, lo que reduce la fricción y la cantidad de datos personales almacenados. La autorización se aplica siempre en el servidor, nunca solo en la interfaz.

Política de autenticación.

Contraseñas de al menos 10 caracteres con mayúscula, minúscula, número y símbolo, almacenadas solo como hash bcrypt con costo 12 (OWASP Foundation, s. f.).

Sesión mediante token JWT firmado con HS256, que contiene el identificador y el rol del usuario y expira a las 8 horas. El algoritmo se fija en la verificación para impedir tokens sin firma. El secreto de firma se entrega por variable de entorno, con mínimo de 32 caracteres, y la API no inicia sin él.

Bloqueo de la cuenta durante 15 minutos tras 5 intentos fallidos. El mensaje de error es genérico («Credenciales inválidas») para no revelar si el correo existe.

Recuperación de acceso mediante un enlace de un solo uso con vigencia de 1 hora, enviado al correo registrado (planificado en el Sprint 4; todavía no implementado).

Autenticación multifactor para Gerencia: recomendada como mejora futura por manejar la autorización de cotizaciones.

Política de autorización. Se aplica control de acceso por rol (RBAC) con el principio de mínimo privilegio y con la regla «denegar por defecto»: un permiso que no figura en la matriz, o un rol desconocido, se rechaza. La regla de negocio levantada con SEFEL (solo Gerencia cotiza) se implementa como un permiso propio, panel:cotizar.

Tabla 20. Roles, mecanismo de autenticación y restricciones. Fuente: Elaboración propia.

| Rol / perfil | Cómo se autentica | Permisos principales | Acciones restringidas | Control adicional | Evidencia (prueba) |
| --- | --- | --- | --- | --- | --- |
| Público (cliente anónimo) | No requiere; solo canales públicos. | Crear solicitud y consultar el estado de un código. | Todo el panel interno; ver datos personales de otros clientes. | Límite de 30 solicitudes por minuto por IP; la consulta pública no devuelve datos personales. | PI-04, PI-07 |
| ADMINISTRADOR | Correo y contraseña; token JWT de 8 h. | Listar, ver el detalle, cambiar estados (excepto Cotizada), ver el resumen y publicar obras. | Cotizar (403); administrar usuarios. | Bloqueo tras 5 intentos; política de contraseñas. | PU-24, PU-32, PI-06, PI-08 |
| GERENCIA | Correo y contraseña; token JWT de 8 h. | Todo lo del administrador, más cotizar con vigencia de 30 días y administrar usuarios. | Transiciones inválidas de la máquina de estados (409). | Bloqueo tras 5 intentos; MFA recomendada. | PU-25, PU-34, PI-08, PI-12 |

Tabla 21. Matriz rol-permiso implementada (permisos.js). Fuente: Elaboración propia.

| Permiso | Público | Administrador | Gerencia |
| --- | --- | --- | --- |
| solicitud:crear | Sí | Sí | Sí |
| solicitud:consultar_estado | Sí | Sí | Sí |
| panel:listar | No | Sí | Sí |
| panel:detalle | No | Sí | Sí |
| panel:actualizar_estado | No | Sí | Sí |
| panel:resumen | No | Sí | Sí |
| panel:cotizar | No | No | Sí |
| obra:publicar | No | Sí | Sí |
| usuario:administrar | No | No | Sí |

Flujo de sesión. El usuario envía sus credenciales a /api/auth/login; si son válidas, la API responde con el token, que el frontend guarda solo en memoria (no en almacenamiento persistente del navegador) y envía en la cabecera Authorization de cada petición. En cada ruta protegida, el middleware valida la firma y la expiración y luego consulta la matriz de permisos: sin token responde 401; con token válido pero sin permiso, 403. Pruebas de accesos permitidos y denegados: el plan de pruebas (capítulo VII) incluye los casos PI-06, PI-07 y PI-08, que verificarán el login, el bloqueo (HTTP 423), los rechazos 401 y 403 y la cotización autorizada con historial por usuario; están pendientes de ejecución.

Limitación conocida. El contador de intentos fallidos se mantiene en memoria de la instancia; si el servidor se reinicia, se pierde, y si hay varias instancias no se comparte. Para producción se moverá a la base de datos o a un almacén compartido (Sprint 4).

## 6.2 Amenazas comunes y medidas de mitigación

La matriz relaciona cada amenaza con el activo y la tecnología concreta del proyecto y con las categorías de OWASP Top 10 (OWASP Foundation, 2021a). El nivel es el producto del impacto por la probabilidad, ambos de 1 a 5: Alto desde 15, Medio de 8 a 14 y Bajo hasta 7. Respecto del Informe 1 se recalibró el impacto de la carga de archivos maliciosos de 4 a 5 (un archivo ejecutable podría comprometer el servidor) y se agregaron cuatro amenazas surgidas al diseñar la arquitectura (control de acceso, dependencias, enumeración de usuarios y configuración).

Tabla 22. Matriz de amenazas, nivel de riesgo y mitigación. Fuente: Elaboración propia.

| Activo / componente | Amenaza | Vulnerabilidad | Imp. | Prob. | Nivel | Mitigación | Evidencia / prueba |
| --- | --- | --- | --- | --- | --- | --- | --- |
| T-01 Datos personales en tránsito | Interceptación (A02) | Transmisión sin cifrado por HTTP | 5 | 4 | Alto (20) | HTTPS obligatorio con redirección y cabecera HSTS (helmet). | Caso PI-11 (pendiente) verificará HSTS; calificación SSL Labs pendiente tras el despliegue. |
| T-02 Credenciales del panel | Fuerza bruta y contraseñas débiles (A07) | Sin límite de intentos ni política | 5 | 3 | Alto (15) | Política de contraseñas, bcrypt costo 12, bloqueo 5/15 min. | PU-27 a PU-29, PU-32, PI-06 |
| T-03 Archivos adjuntos | Carga de ejecutables disfrazados (A04, A08) | Validar solo la extensión | 5 | 3 | Alto (15) | Firma binaria, límite de 10 MB y 5 archivos, nombre saneado y aleatorio, almacén privado. | PU-11 a PU-17, PI-03 |
| T-04 Base de datos de solicitudes | Inyección SQL (A03) | Concatenar entradas en consultas | 5 | 3 | Alto (15) | Consultas parametrizadas, validación y catálogos cerrados. | PI-09 (intento de inyección sin efecto) |
| T-05 Panel y matriz de permisos | Control de acceso roto (A01) | Autorizar solo en la interfaz | 5 | 3 | Alto (15) | RBAC en servidor, denegar por defecto, permiso propio para cotizar. | PU-33, PU-34, PI-07, PI-08 |
| T-06 Formulario público | Envío masivo y saturación (A04) | Sin límite de tasa ni de tamaño | 3 | 4 | Medio (12) | Límite de 30 solicitudes por minuto por IP y de 100 kB por cuerpo JSON. | Configuración en app.js; PR-02 con carga sostenida |
| T-07 Dependencias de terceros | Componentes vulnerables (A06) | Paquetes desactualizados | 4 | 3 | Medio (12) | Auditoría npm audit y actualización por sprint; ZAP en staging. | Revisión de dependencias prevista en cada sprint; npm audit pendiente de ejecución |
| T-08 Respaldos y base de datos | Exposición masiva | Puerto público o respaldos sin cifrar | 5 | 2 | Medio (10) | BD sin puerto público, credenciales en variables de entorno, respaldos cifrados. | Diseño de despliegue (sección 3.7); verificación al desplegar |
| T-09 Mensajes de la API | Divulgación de información y mala configuración (A05) | Errores con trazas, cabecera x-powered-by | 3 | 3 | Medio (9) | Manejador de errores genérico, x-powered-by deshabilitado, helmet. | PI-11 |
| T-10 Inicio de sesión | Enumeración de usuarios (A07) | Mensajes distintos según el error | 3 | 3 | Medio (9) | Mensaje único «Credenciales inválidas». | PI-06 |
| T-11 Sesión del administrador | Robo de token (A07) | Token de larga duración | 4 | 2 | Medio (8) | HTTPS, expiración de 8 h, token en memoria, algoritmo fijo, CSP de helmet. | PU-30, PU-31 |
| T-13 Código de seguimiento | Enumeración de códigos SEF-XXXX (A01, A04) | Código secuencial y consulta pública sin límite propio | 3 | 4 | Medio (12) | Propuesto: SEF- más 6 caracteres aleatorios (32 símbolos, unos mil millones de combinaciones), límite de 10 consultas por minuto por IP y respuesta única que no revela qué falló. Hoy rige el límite general de 30 por minuto. | El caso PI-04 (pendiente) verificará que no se exponen datos personales; la mitigación propuesta no está probada |
| T-12 Datos personales (Ley 19.628) | Tratamiento sin consentimiento | Formulario sin consentimiento explícito | 4 | 2 | Medio (8) | Consentimiento obligatorio validado en cliente, servidor y restricción CHECK de la base. | PU-20; CHECK de la tabla solicitudes |

El nivel de T-12 se basa en las obligaciones de la Ley 19.628 (Biblioteca del Congreso Nacional de Chile, 1999). Riesgos abiertos. Quedan pendientes de verificación en el despliegue la calificación TLS (T-01), el análisis dinámico con OWASP ZAP (ACT-20) y el cifrado y acceso de respaldos (T-08). Los riesgos T-02 y T-11 se reducirían más con autenticación multifactor para Gerencia.

Respaldos y restauración (propuesta, no implementada). Respaldo diario cifrado de la base y del volumen de adjuntos, retención de 30 días, copia en otra región del proveedor y una prueba de restauración en staging antes de la defensa y luego una vez al mes, con un tiempo objetivo de restauración de 4 horas. Resguardo y traspaso (propuesta). Las fotografías y los documentos comerciales se almacenan fuera del directorio público y solo se descargan con sesión autenticada. Al entregar el sistema, SEFEL asume como responsable de los datos: titulares de las cuentas, custodia de claves y respaldos, un manual de operación del equipo y una política de retención y borrado de adjuntos.

## 6.3 Estándares de codificación segura

El equipo adopta reglas verificables, derivadas de OWASP ASVS y de las recomendaciones del OWASP Cheat Sheet Series para almacenamiento de contraseñas y carga de archivos (OWASP Foundation, 2021b; OWASP Foundation, s. f.). Cada regla indica dónde se aplica y cómo se comprueba.

Tabla 23. Estándares de codificación segura y su verificación. Fuente: Elaboración propia.

| Regla / estándar | Riesgo que reduce | Dónde se aplica | Cómo se implementa | Cómo se verifica | Estado |
| --- | --- | --- | --- | --- | --- |
| Validar toda entrada en el servidor con listas permitidas | Inyección y datos inválidos | validaciones.js, adjuntos.js | Catálogos cerrados de servicio, urgencia y estado; longitudes; RUT con módulo 11; formato del código. | PU-18 a PU-22, PI-02 | Implementado |
| Consultas parametrizadas, sin concatenar entradas | Inyección SQL | app.js (todas las consultas) | Marcadores de posición ? con valores separados; solo se concatenan fragmentos fijos del código. | PI-09; revisión de código | Implementado |
| Determinar el tipo de archivo por contenido y renombrarlo | Malware, path traversal | adjuntos.js, app.js | Firma binaria, nombre saneado y nombre físico aleatorio, almacén fuera del directorio público. | PU-11 a PU-17, PI-03 | Implementado |
| Control de acceso en el servidor, denegar por defecto | Control de acceso roto | permisos.js, middleware de autenticación | Cada ruta declara el permiso que exige. | PU-33, PU-34, PI-07, PI-08 | Implementado |
| Contraseñas con bcrypt y política de complejidad | Credenciales débiles o expuestas | auth.js | Costo 12, hash distinto por llamada, política de 10 caracteres. | PU-27 a PU-29 | Implementado |
| Secretos solo en variables de entorno | Fuga de credenciales | server.js | La API no inicia sin JWT_SECRET de al menos 32 caracteres; no hay secretos en el repositorio. | Ejecución sin variable: la API termina con error | Implementado |
| Errores genéricos y cabeceras seguras | Divulgación de información | app.js | Manejador central con mensaje genérico, helmet, x-powered-by deshabilitado, límite de cuerpo. | PI-11 | Implementado |
| Dependencias auditadas y actualizadas | Componentes vulnerables | package.json, CI | npm audit en cada sprint; dependencias de prueba separadas de las de producción. | Informe npm audit (previsto) | Implementado (automatizar en CI: pendiente) |
| Revisión de código por pares antes de integrar a develop | Defectos y vulnerabilidades | GitHub (solicitudes de integración) | Rama protegida con al menos una aprobación. | Historial de revisiones del repositorio | Planificado (Sprint 4) |
| Registrar eventos de seguridad sin datos personales | Detección tardía de ataques | API | Registro de intentos fallidos y bloqueos con identificador, sin contraseñas ni RUT. | Revisión de logs en staging | Pendiente (Sprint 4) |
| Análisis dinámico de seguridad | Vulnerabilidades no previstas | Ambiente de staging | OWASP ZAP contra la API y el frontend en ACT-20. | Informe de ZAP | Pendiente (ACT-20) |

Ejemplo de código (consulta parametrizada del listado del panel). Los filtros del usuario nunca forman parte del texto SQL:

| if (estado) { where += ' AND estado = ?'; p.push(String(estado)); } / if (tipo)   { where += ' AND tipo_servicio = ?'; p.push(String(tipo)); } / const datos = db.prepare('SELECT id,codigo,estado,tipo_servicio,urgencia,cliente_nombre,creado_en / FROM solicitudes' + where + ' ORDER BY creado_en DESC, id DESC LIMIT ? OFFSET ?') / .all(...p, limite, (pagina - 1) * limite); |
| --- |

Hallazgo de la auditoría de dependencias. La ejecución de npm audit detectó que la versión 1.4.4 de multer (carga de archivos) tenía dos vulnerabilidades de denegación de servicio de severidad alta. Se actualizó a la versión 2.4.0 y se repitieron las pruebas: la auditoría de dependencias de producción quedó en cero vulnerabilidades. Las 3 de severidad moderada que persisten corresponden a autocannon, una herramienta solo de pruebas que no se despliega.

# VII. Pruebas y validación técnica

## 7.1 Plan de pruebas y cobertura

El plan define tres niveles de prueba sobre las reglas de negocio y la API de referencia del proyecto, más pruebas de dependencias y manuales. Alcance de este informe: por indicación de la profesora guía (CC-26), este capítulo presenta únicamente el plan; ninguna prueba se aplica en este informe y, por lo tanto, todos los estados figuran como Pendiente. Declaración de ambiente previsto: las pruebas automatizadas se ejecutarán en Node.js 22 con Jest 29.7; la API de referencia usará un doble de pruebas SQLite en memoria con el mismo esquema que MySQL 8 (sección 5.2), y las pruebas deberán repetirse contra MySQL en el ambiente de staging (ACT-19).

Tabla 24. Plan de pruebas por nivel. Fuente: Elaboración propia.

| Tipo | Qué se prueba | Datos de prueba | Herramienta y ambiente | Responsable | Criterio de aprobación | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| Unitaria | Funciones de reglas de negocio: RUT, código, vigencia, adjuntos, validación, estados, autenticación y permisos. | Entradas válidas, inválidas y límite; archivos de prueba con firmas PDF, JPG, PNG, DWG y ejecutable. | Jest 29.7 en Node 22 | Sebastián Pastine | 100 % de casos aprobados; cobertura de líneas ≥ 90 %. | Pendiente |
| Integración | API completa con base de datos: registro, consulta, login, RBAC, cambio de estado, paginación y cabeceras. | Solicitudes con y sin adjuntos; usuarios Administrador y Gerencia; reloj controlado. | Jest + Supertest, SQLite en memoria | Sebastián Pastine | 100 % de casos aprobados. | Pendiente |
| Rendimiento | Consulta pública, registro, listado del panel y resumen bajo carga sostenida. | 500 solicitudes precargadas; 20 a 50 conexiones concurrentes durante 10 s. | autocannon 7.15 | Sebastián Pastine | Latencia p97,5 bajo el umbral y 0 errores. | Pendiente |
| Seguridad de dependencias | Vulnerabilidades conocidas en paquetes de producción. | package-lock.json. | npm audit | Sebastián Pastine | 0 vulnerabilidades en producción. | Pendiente |
| Manual y de aceptación | Revisión con dispositivos reales, Lighthouse (RNF-01) y validación con SEFEL. | Smartphone Android/iOS, conexión 4G. | Navegadores, Lighthouse | Cristian Fernández | Lighthouse móvil ≥ 80 (RNF-01). | Pendiente |

Tabla 25. Metas de cobertura de código por módulo. Fuente: Elaboración propia.

| Módulo | Requerimientos | Meta de cobertura de líneas | Estado |
| --- | --- | --- | --- |
| adjuntos.js | RF-06, RNF-07 | ≥ 90 % | Pendiente |
| app.js (API) | RF-05 a RF-11, RF-17 | ≥ 90 % | Pendiente |
| auth.js | RNF-04 | ≥ 90 % | Pendiente |
| codigo.js | RF-07 | ≥ 90 % | Pendiente |
| db.js | RF-05, RF-07, RF-11 | ≥ 90 % | Pendiente |
| estados.js | RF-11, RF-15 | ≥ 90 % | Pendiente |
| permisos.js | RF-09, RF-15 | ≥ 90 % | Pendiente |
| rut.js | RF-05 | ≥ 90 % | Pendiente |
| validaciones.js | RF-05, RNF-06 | ≥ 90 % | Pendiente |
| vigencia.js | RF-14 | ≥ 90 % | Pendiente |

La meta global es una cobertura de líneas de al menos 90 %, con atención especial a las ramas de error (límites de tamaño y de cantidad de archivos, que se prueban con PU-14 y PU-16). Cuando el plan se ejecute, el reporte de cobertura de Jest alimentará esta tabla.

Tabla 26. Cobertura de requerimientos por pruebas. Fuente: Elaboración propia.

| Requerimiento | Unitarias | Integración | Rendimiento / otras |
| --- | --- | --- | --- |
| RF-05 Formulario y RUT | PU-01 a PU-04, PU-18 a PU-22 | PI-01, PI-02 | — |
| RF-06 Adjuntos | PU-11 a PU-17 | PI-01, PI-03 | Prototipo: adjuntos |
| RF-07 Código de seguimiento | PU-05 a PU-07 | PI-01 | PR-02 |
| RF-08 Consulta de estado | PU-07 | PI-04, PI-05, PI-10 | PR-01 |
| RF-09 Panel con filtros | PU-34 | PI-07, PI-09, PI-13 | PR-03 |
| RF-10 Detalle | — | PI-08, PI-10 | — |
| RF-11 Cambio de estado | PU-23 a PU-26 | PI-08, PI-10, PI-12 | — |
| RF-17 Resumen ejecutivo | — | — | PR-04 |
| RF-14 Vigencia de 30 días | PU-08 a PU-10 | PI-08 | — |
| RF-15 Autorización de Gerencia | PU-24, PU-25, PU-34 | PI-08 | — |
| RNF-04 Autenticación | PU-27 a PU-33 | PI-06, PI-07 | — |
| RNF-06 Consentimiento | PU-20 | — | Prototipo |
| RNF-07 Adjuntos seguros | PU-12, PU-13, PU-17 | PI-03 | — |
| RNF-08 Consultas parametrizadas | — | PI-09 | — |
| RNF-03 HTTPS / cabeceras | — | PI-11 | Pendiente (SSL Labs) |

Los requerimientos RF-01 a RF-04, RF-12, RF-16, RF-13, RF-18 y RNF-01, RNF-02 y RNF-05 corresponden al frontend, a n8n o a la infraestructura; se verifican con el prototipo y con las pruebas manuales y de despliegue planificadas en ACT-19 (Lighthouse, dispositivos reales y monitoreo de disponibilidad).

## 7.2 Pruebas unitarias

Esta sección contiene solo el plan de pruebas unitarias; no se aplicaron en este informe. Los casos definen módulo, entrada y resultado esperado, e incluyen valores límite. Su ejecución y resultados se informarán en la etapa siguiente (CC-26).

Tabla 27. Plan de pruebas unitarias (casos y estado). Fuente: Elaboración propia.

| ID | Módulo · requerimiento | Objetivo | Entrada / condición | Resultado esperado | Estado |
| --- | --- | --- | --- | --- | --- |
| PU-01 | rut.js · RF-05 | RUT válido | 12.345.678-5 | Válido | Pendiente |
| PU-02 | rut.js · RF-05 | Dígito verificador incorrecto | 12.345.678-9 | Rechazado | Pendiente |
| PU-03 | rut.js · RF-05 | Dígito verificador K | 6.000.000-K y 6000000-k | Válido en ambos formatos | Pendiente |
| PU-04 | rut.js · RF-05 | Formato inválido o vacío | abc, vacío, nulo, 1-9, 12 dígitos | Rechazado | Pendiente |
| PU-05 | codigo.js · RF-07 | Código inicial | Último número 0 | SEF-0001 | Pendiente |
| PU-06 | codigo.js · RF-07 | Unicidad | 1000 códigos consecutivos | 1000 valores distintos | Pendiente |
| PU-07 | codigo.js · RF-07 | Formato del código | SEF-0042; SEF0042, ABC-0001, SEF-1; DROP TABLE | Solo el primero es válido | Pendiente |
| PU-08 | vigencia.js · RF-14 | Vigencia de 30 días | Emisión 01-oct 12:00 UTC | 31-oct 12:00 UTC | Pendiente |
| PU-09 | vigencia.js · RF-14 | Vigente o vencida | Fechas 30-oct y 01-nov; vigencia nula | Vigente, vencida y no vigente | Pendiente |
| PU-10 | vigencia.js · RF-14 | Días restantes no negativos | 21-oct y 01-ene-2027 | 10 y 0 | Pendiente |
| PU-11 | adjuntos.js · RF-06 | Tipos válidos por firma | PDF, JPG y PNG con su contenido real | Aceptados con su MIME | Pendiente |
| PU-12 | adjuntos.js · RNF-07 | Ejecutable renombrado | Contenido «MZ» con nombre foto.jpg | Rechazado: tipo no permitido | Pendiente |
| PU-13 | adjuntos.js · RNF-07 | Extensión distinta del contenido | PNG llamado informe.pdf | Rechazado | Pendiente |
| PU-14 | adjuntos.js · RF-06 | Tamaño máximo | PDF de 10 MB + 1 byte | Rechazado: supera 10 MB | Pendiente |
| PU-15 | adjuntos.js · RF-06 | Plano DWG | Cabecera AC1027 | Aceptado como DWG | Pendiente |
| PU-16 | adjuntos.js · RF-06 | Máximo de archivos | 6 PDF y 5 PDF | 6 rechazados; 5 aceptados | Pendiente |
| PU-17 | adjuntos.js · RNF-07 | Saneamiento de nombres | ../../etc/passwd, ..\..\boot.ini, nombre con espacios | passwd, boot.ini, Plano_Estructura__1_.pdf | Pendiente |
| PU-18 | validaciones.js · RF-05 | Solicitud completa | Datos válidos de ejemplo | Válida | Pendiente |
| PU-19 | validaciones.js · RF-05 | Descripción corta | 29 caracteres | Error: mínimo 30 | Pendiente |
| PU-20 | validaciones.js · RNF-06 | Consentimiento | consentimiento = false | Error en el campo | Pendiente |
| PU-21 | validaciones.js · RF-05 | Correo inválido | sin-arroba | «Correo electrónico inválido» | Pendiente |
| PU-22 | validaciones.js · RF-05 | Servicio fuera de catálogo | «Consultoria» | Rechazada | Pendiente |
| PU-23 | estados.js · RF-11 | Transición válida | RECIBIDA → EN_EVALUACION (Administrador) | Permitida | Pendiente |
| PU-24 | estados.js · RF-15 | Administrador no cotiza | EN_EVALUACION → COTIZADA (Administrador) | Rechazada | Pendiente |
| PU-25 | estados.js · RF-15 | Gerencia cotiza | EN_EVALUACION → COTIZADA (Gerencia) | Permitida | Pendiente |
| PU-26 | estados.js · RF-11 | Estados terminales y saltos | ACEPTADA → EN_EVALUACION; RECIBIDA → COTIZADA | Rechazadas | Pendiente |
| PU-27 | auth.js · RNF-04 | Hash bcrypt costo 12 | Misma contraseña dos veces | Prefijo $2a$12$ y hashes distintos | Pendiente |
| PU-28 | auth.js · RNF-04 | Verificación de contraseña | Correcta e incorrecta | Verdadero y falso | Pendiente |
| PU-29 | auth.js · RNF-04 | Política de contraseñas | Admin#2026seg, corta1A!, sinmayusculas#123 | Válida y dos rechazadas con motivo | Pendiente |
| PU-30 | auth.js · RNF-04 | Contenido y vigencia del JWT | Usuario 7, rol GERENCIA | Id y rol correctos; vigencia 8 h | Pendiente |
| PU-31 | auth.js · RNF-04 | Token expirado o manipulado | Token vencido; token con otro secreto | Ambos rechazados | Pendiente |
| PU-32 | auth.js · RNF-04 | Bloqueo por intentos | 4, 5 intentos y 15 min + 1 ms con reloj simulado | Bloqueo al quinto; desbloqueo a los 15 min | Pendiente |
| PU-33 | permisos.js · RNF-04 | Denegar por defecto | Permiso inexistente; rol INVITADO | Denegado | Pendiente |
| PU-34 | permisos.js · RF-15 | Cotizar y acceso público | Gerencia, Administrador, anónimo | Solo Gerencia cotiza; el anónimo no accede al panel | Pendiente |

Alcance del plan. 34 casos unitarios, que incluyen valores límite (29 y 30 caracteres, 10 MB + 1 byte, 5 y 6 archivos, 4 y 5 intentos fallidos), que es donde suelen aparecer los errores. Criterio de aprobación: 100 % de los casos aprobados.

## 7.3 Pruebas integrales o de integración

Plan de integración; no se aplicó en este informe. Cada caso ejercita la API junto con su base de datos y se ejecutará con Jest y Supertest.

Tabla 28. Plan de pruebas de integración (casos y estado). Fuente: Elaboración propia.

| ID | Ruta · requerimiento | Objetivo | Entrada / condición | Resultado esperado | Estado |
| --- | --- | --- | --- | --- | --- |
| PI-01 | POST /api/solicitudes · RF-05, RF-06, RF-07 | Registro con 2 adjuntos | Datos válidos, PDF y PNG | 201, código SEF-0001, 2 adjuntos y estado inicial en el historial | Pendiente |
| PI-02 | POST /api/solicitudes · RF-05 | Campos inválidos | RUT y descripción inválidos | 400 con detalle por campo; no se crea la solicitud | Pendiente |
| PI-03 | POST /api/solicitudes · RNF-07 | Ejecutable disfrazado | Archivo «MZ» llamado .jpg | 400; no se crea la solicitud | Pendiente |
| PI-04 | GET /api/estado/:codigo · RF-08 | Privacidad de la consulta pública | Código existente | 200 con estado; sin RUT, nombre ni teléfono | Pendiente |
| PI-05 | GET /api/estado/:codigo · RF-08 | Código inexistente o malformado | SEF-9999; DROP TABLE | 404 y 400 | Pendiente |
| PI-06 | POST /api/auth/login · RNF-04 | Login y bloqueo | Credenciales correctas; 5 fallidas | Token; 401 genérico; 423 al bloquear | Pendiente |
| PI-07 | GET /api/admin/solicitudes · RF-09 | Acceso al panel | Sin token; token falso; token válido | 401, 401 y 200 con filtro | Pendiente |
| PI-08 | PUT .../estado · RF-14, RF-15 | Cotización autorizada | Administrador y Gerencia | 403 y 200 con vigencia de 30 días; historial con usuario | Pendiente |
| PI-09 | GET /api/admin/solicitudes · RNF-08 | Inyección SQL en filtros | Cadena de inyección en el filtro | 200 sin resultados y sin alterar datos | Pendiente |
| PI-10 | Flujo completo · RF-08, RF-11 | Cliente, administrador y cliente | Registro, evaluación con mensaje, consulta | El cliente ve «En evaluación» y el mensaje | Pendiente |
| PI-11 | Cabeceras HTTP · RNF-03 | Seguridad de cabeceras | Cualquier respuesta | Sin x-powered-by; nosniff y HSTS presentes | Pendiente |
| PI-12 | PUT .../estado · RF-11 | Transición inválida | RECIBIDA → COTIZADA | 409 y el estado no cambia | Pendiente |
| PI-13 | GET /api/admin/solicitudes · RF-09 | Paginación | 30 solicitudes; límite pedido de 100 | 25 y 5 por página; límite máximo 100 | Pendiente |

Alcance del plan. 13 casos de integración. PI-10 recorre el proceso de negocio completo y PI-08 comprueba la regla de autorización de Gerencia de punta a punta. Criterio de aprobación: 100 % de los casos aprobados.

## 7.4 Pruebas de rendimiento

Plan de rendimiento; no se aplicó en este informe. Con 500 solicitudes precargadas se aplicará carga sostenida de 10 segundos a cuatro operaciones representativas con autocannon, y se informará la latencia en el percentil 97,5 como medida de la cola de la distribución. Los umbrales los definió el equipo para el servidor (sin red ni navegador): 300 ms para consultas simples, 500 ms para el resumen y 800 ms para escritura y listado. El objetivo de 3 segundos de RNF-01 se medirá aparte, de extremo a extremo, con Lighthouse.

Tabla 29. Plan de pruebas de rendimiento. Fuente: Elaboración propia.

| ID | Escenario | Conexiones simultáneas | Duración | Umbral p97,5 (ms) | Errores admitidos | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| PR-01 | Consulta pública de estado (GET /api/estado/:codigo) | 50 | 10 s | 300 | 0 | Pendiente |
| PR-02 | Registro de solicitud (POST /api/solicitudes) | 20 | 10 s | 800 | 0 | Pendiente |
| PR-03 | Listado del panel (500+ solicitudes) (GET /api/admin/solicitudes) | 20 | 10 s | 800 | 0 | Pendiente |
| PR-04 | Resumen ejecutivo (GET /api/admin/resumen) | 20 | 10 s | 500 | 0 | Pendiente |

SQLite en memoria es más rápido que MySQL por red; por eso los resultados del plan servirán para detectar problemas de diseño (por ejemplo, un listado sin paginar) y no como garantía de capacidad productiva, y se repetirán en staging.

## 7.5 Herramientas automatizadas y manuales utilizadas

Tabla 30. Herramientas de prueba automatizadas y manuales contempladas. Fuente: Elaboración propia.

| Herramienta / técnica | Automática o manual | Tipo de prueba | Qué valida | Evidencia prevista | Justificación |
| --- | --- | --- | --- | --- | --- |
| Jest 29.7 | Automática | Unitaria y cobertura | Reglas de negocio de los módulos de la API. | Log y tabla de cobertura (prevista) | Rápida, sin infraestructura y ejecutable en cada integración. |
| Supertest 7.3 | Automática | Integración | Rutas HTTP, estados, permisos y cabeceras con la base de datos. | Log de Jest (previsto) | Prueba la API real sin abrir puertos. |
| autocannon 7.15 | Automática | Rendimiento | Latencia y errores bajo carga concurrente. | Reporte JSON (previsto) | Reproducible; permite detectar cuellos de botella como un listado sin paginar. |
| npm audit | Automática | Seguridad de dependencias | Vulnerabilidades conocidas de producción. | Reporte de auditoría (previsto) | Barata y detecta riesgos de terceros. |
| Lighthouse (Chrome) | Automática | Rendimiento y accesibilidad del sitio | RNF-01 (≥ 80 en móvil) y accesibilidad. | Reporte Lighthouse (ACT-19) | Mide la experiencia real de carga que no cubre la API. |
| OWASP ZAP | Automática | Seguridad dinámica | Vulnerabilidades web en staging. | Reporte ZAP (ACT-20) | Complementa las pruebas dirigidas con un barrido amplio. |
| Revisión por pares | Manual | Calidad y seguridad del código | Reglas de la sección 6.3 en cada integración. | Historial de revisiones (previsto) | Detecta fallos de diseño que ninguna prueba automática prevé. |
| Pruebas en dispositivos reales | Manual | Usabilidad y responsividad | Formulario y panel en smartphones y tablet. | Pauta y capturas (ACT-19) | La usabilidad y el uso táctil requieren personas. |
| Validación con SEFEL | Manual | Aceptación | Flujo completo y reglas de negocio con la contraparte. | Acta (prevista) | Confirma que la solución resuelve la necesidad real. |

El equilibrio es deliberado: lo repetible y de alto riesgo (reglas de negocio, seguridad, regresión) se automatiza para ejecutarlo en cada integración, y lo que depende del juicio humano (usabilidad, aceptación del cliente) se mantiene manual. El plan contempla 51 casos automatizados de backend (34 unitarios, 13 de integración y 4 de rendimiento).

## 7.6 Resultados, defectos y re-pruebas

Como las pruebas no se aplican en este informe (CC-26), esta sección fija el procedimiento y el formato de registro que se usarán cuando se ejecute el plan, de modo que los defectos queden trazables hasta su corrección y su re-prueba.

Tabla 31. Criterios de severidad y tratamiento de defectos. Fuente: Elaboración propia.

| Severidad | Criterio | Tratamiento |
| --- | --- | --- |
| Alta | Impide una función principal, expone datos personales o permite saltarse la autorización. | Se corrige antes de continuar con el sprint y se re-prueba el caso y su regresión. |
| Media | Degrada el rendimiento o la usabilidad sin impedir el flujo principal. | Se corrige dentro del sprint y se re-prueba el caso. |
| Baja | Defecto menor de texto o presentación. | Se agenda en el backlog y se re-prueba al corregir. |

Tabla 32. Formato del registro de defectos, correcciones y re-pruebas. Fuente: Elaboración propia.

| ID | Detectado en | Descripción | Evidencia | Severidad | Corrección | Re-prueba | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| DEF-01 | [Por completar] | [Descripción] | [Evidencia] | [Severidad] | [Corrección] | [Re-prueba] | Sin registros: plan pendiente de ejecución |

Criterio de salida. El capítulo se dará por cumplido cuando los 51 casos automatizados estén aprobados, los defectos de severidad alta estén cerrados con su re-prueba, y las pruebas manuales y la validación con SEFEL (ACT-19 y ACT-20) cuenten con su evidencia.

# VIII. Conclusiones

Nivel de avance. A la fecha de corte (01 de octubre de 2026, Sprint 3 de 5) el proyecto cuenta con una planificación de 22 actividades con ruta crítica, los diagramas de procesos (secuencia y BPMN) y de escenarios (casos de uso con especificaciones), una tabla de trazabilidad entre requerimientos, historias y funcionalidades, un prototipo generado con IA que recorre el flujo completo de negocio, un modelo de datos de cinco tablas con script MySQL, políticas de seguridad con una matriz de 13 amenazas y un plan de pruebas.

Estado por componente. Para evitar confundir lo propuesto con lo construido, la tabla distingue tres estados: propuesto (diseñado y documentado), desarrollado (existe código o prototipo) y probado (con evidencia de ejecución). En este informe ningún componente figura como probado en el plan de pruebas.

Tabla 34. Estado de avance por componente. Fuente: Elaboración propia.

| Componente | Estado | Evidencia y pendientes |
| --- | --- | --- |
| Planificación, diagramas de procesos y escenarios, y modelo de datos | Propuesto y documentado | Script MySQL ejecutado en MySQL 8.4.11 (Docker) sin errores, con 12 de 12 verificaciones de integridad conformes (sección 5.2) |
| Prototipo ejecutable (12 vistas), generado con IA | Desarrollado | Revisado por el equipo contra la tabla 4.1 (Anexo D) |
| API de referencia (reglas de negocio, RBAC, adjuntos) | Desarrollada | Plan de pruebas definido (capítulo VII); ejecución pendiente |
| Sitio y panel finales (React, Express, MySQL) | Propuesto | Pendiente (ACT-12 a ACT-17) |
| Notificaciones con n8n y WhatsApp | Propuesto | Pendiente (ACT-16) |
| Código de seguimiento aleatorio y límite de consultas | Propuesto | Pendiente (Sprint 4) |
| Rendimiento (Lighthouse), TLS y análisis ZAP | Propuesto | Pendiente de despliegue |

Decisiones por comprobar. La arquitectura sin estado con JWT, la separación de adjuntos en un volumen, la validación de archivos por contenido, la restricción de la cotización a Gerencia y el uso de n8n están justificadas y cuentan con casos en el plan de pruebas (capítulo VII), que se ejecutará en la etapa siguiente. Los cambios respecto del Informe 1 (HU-11 a HU-13, RF-17 a RF-18, bcrypt costo 12, JWT de 8 horas y limitación de tasa) están registrados en el control de cambios.

Hallazgos de la revisión. Se constató que Node.js 20 está en fin de vida y se adoptó Node 22 LTS, y que el prototipo debía ajustarse a la identidad visual de SEFEL (rojo y negro), lo que ya se aplicó. Los defectos de ejecución se registrarán en la sección 7.6 cuando se aplique el plan.

Limitaciones y riesgos abiertos. (1) Ninguna prueba se ha aplicado todavía: el plan prevé ejecutarlas primero sobre un doble SQLite y repetirlas contra MySQL en staging. (2) El prototipo funciona con datos en memoria; la validación formal con el representante de SEFEL y la retroalimentación del Informe 1 deben registrarse en las secciones 1.1 y 4.3. (3) Siguen pendientes la medición de rendimiento del sitio (RNF-01), la calificación TLS (RNF-03), el análisis con OWASP ZAP, la recuperación de acceso y el registro de eventos de seguridad. (4) El contador de intentos fallidos está en memoria y debe pasar a un almacén compartido. (5) El contenido real del portafolio depende de material que debe entregar SEFEL.

Próximos pasos. Completar los Sprint 3 y 4 según la ruta crítica (panel, detalle, gestión de estados, CMS y flujos n8n), implementar los cambios pedidos por SEFEL en la validación del 27 de octubre (documentos PDF de SEFEL, ocultar el nombre del cliente en obras y la columna de origen de los adjuntos), ejecutar las pruebas integrales en staging (ACT-19), corregir y endurecer la seguridad (ACT-20) y desplegar en producción con HTTPS (ACT-21), de modo de llegar a la defensa con el producto mínimo viable operativo.

# IX. Referencias bibliográficas

Las referencias siguen el formato APA 7 y corresponden a las citas del cuerpo del informe. Las páginas de documentación oficial sin fecha de publicación se indican como «s. f.».

Biblioteca del Congreso Nacional de Chile. (1999). Ley N.º 19.628 sobre protección de la vida privada. https://www.bcn.cl/leychile/navegar?idNorma=141599

Express. (s. f.). Express: Fast, unopinionated, minimalist web framework for Node.js. https://expressjs.com/

Jones, M., Bradley, J., & Sakimura, N. (2015). JSON Web Token (JWT) (RFC 7519). Internet Engineering Task Force. https://doi.org/10.17487/RFC7519

Kruchten, P. (1995). The 4+1 view model of architecture. IEEE Software, 12(6), 42-50. https://doi.org/10.1109/52.469759

Meta Open Source. (s. f.). React. https://react.dev/

Meta. (s. f.). WhatsApp Business Platform: Cloud API. https://developers.facebook.com/docs/whatsapp/cloud-api

n8n. (s. f.). n8n documentation. https://docs.n8n.io/

Object Management Group. (2013). Business Process Model and Notation (BPMN) (Version 2.0.2). https://www.omg.org/spec/BPMN/2.0.2/

Object Management Group. (2017). Unified Modeling Language (Version 2.5.1). https://www.omg.org/spec/UML/2.5.1/

OpenJS Foundation. (s. f.). Node.js releases. https://nodejs.org/en/about/previous-releases

Oracle. (s. f.). MySQL 8.0 reference manual. https://dev.mysql.com/doc/refman/8.0/en/

OWASP Foundation. (2021a). OWASP Top 10:2021. https://owasp.org/Top10/

OWASP Foundation. (2021b). OWASP Application Security Verification Standard (Version 4.0.3). https://owasp.org/www-project-application-security-verification-standard/

OWASP Foundation. (s. f.). OWASP cheat sheet series. https://cheatsheetseries.owasp.org/

Schwaber, K., & Sutherland, J. (2020). The Scrum guide: The definitive guide to Scrum: The rules of the game. https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-US.pdf

SEFEL Ingeniería & Construcción. (2025). Dossier corporativo y contexto de proyecto [Documento de trabajo académico]. SEFEL Ltda.

World Wide Web Consortium. (2018). Web Content Accessibility Guidelines (WCAG) 2.1. https://www.w3.org/TR/WCAG21/

# X. Anexos

Los anexos contienen únicamente evidencias citadas en el cuerpo del informe, numeradas en orden de aparición. No contienen datos personales reales: los datos de las pruebas y del prototipo son de demostración.

Anexo A. Control de cambios desde el Informe 1 y evidencias de validación

Propósito: dejar actualizados los artefactos del Informe 1 afectados por los cambios de la sección 1.1.

Tabla 35. Historias de usuario incorporadas después del Informe 1 (HU-01 a HU-10 se mantienen sin cambios). Fuente: Elaboración propia.

| ID | Rol | Quiero | Para | Necesidad | Prioridad | Origen |
| --- | --- | --- | --- | --- | --- | --- |
| HU-11 | Cliente potencial | contactar a SEFEL por WhatsApp desde cualquier página | agilizar la comunicación en terreno | NTI-01 | Media | Nueva (SEFEL) |
| HU-12 | Administrador / Gerencia | publicar y destacar obras del portafolio | mantener el portafolio sin depender del equipo de desarrollo | NTI-04 | Media | Nueva (SEFEL) |
| HU-13 | Gerencia | autorizar las cotizaciones y fijar su vigencia (30 días por defecto, configurable) | controlar los compromisos comerciales de SEFEL | NTI-03 | Alta | Nueva (SEFEL) |

Tabla 36. Requerimientos funcionales incorporados (RF-01 a RF-12 se mantienen). Fuente: Elaboración propia.

| ID | Tipo | Descripción verificable | Fuente | Prioridad | Criterio / evidencia |
| --- | --- | --- | --- | --- | --- |
| RF-13 | Funcional | El sitio público debe mostrar un botón flotante de contacto por WhatsApp. | HU-11 / NTI-01 | Media | Prototipo |
| RF-14 | Funcional | Al marcar una solicitud como Cotizada, el sistema debe registrar una vigencia de 30 días e informar los días restantes en la consulta pública. | HU-13 / NTI-03 | Alta | PU-08 a PU-10, PI-08 |
| RF-15 | Funcional | Solo el rol Gerencia puede marcar una solicitud como Cotizada; el administrador recibe 403. | HU-13 / NTI-03 | Alta | PU-24, PU-25, PU-34, PI-08 |
| RF-16 | Funcional | Ante el registro y cada cambio de estado, el sistema debe notificar al cliente por correo y WhatsApp mediante n8n. | HU-05, HU-09 / NTI-03 | Media | Flujo n8n (Sprint 4) |
| RF-17 | Funcional | El sistema debe mostrar en el panel el número de solicitudes por estado. | HU-10 / NTI-03 | Media | Caso PR-04 del plan |
| RF-18 | Funcional | El panel debe permitir publicar, ocultar y destacar obras del portafolio. | HU-12 / NTI-04 | Media | Prototipo (CMS de obras) |

Tabla 37. Matriz de trazabilidad actualizada. Fuente: Elaboración propia.

| Necesidad | Historias | Requerimientos | Cobertura |
| --- | --- | --- | --- |
| NTI-01 | HU-01, HU-02, HU-11 | RF-01 a RF-04, RF-12, RF-13, RNF-01, RNF-02 | Total |
| NTI-02 | HU-03 | RF-05, RNF-06, RNF-08 | Total |
| NTI-03 | HU-05, HU-06, HU-07, HU-09, HU-10, HU-13 | RF-07 a RF-09, RF-11, RF-14 a RF-17 | Total |
| NTI-04 | HU-02, HU-12 | RF-12, RF-18 | Parcial (contenido de SEFEL) |
| NTI-05 | HU-04 | RF-06, RNF-07 | Total |

Evidencias de levantamiento. HU-11 a HU-13 y los cambios CC-09 y CC-10 provienen de la entrevista transcrita del 24 de agosto de 2026, realizada por Oliver Price según el registro del equipo. Respondió Sebastián, dueño de SEFEL, y por el equipo participó únicamente Oliver Price. Las respuestas a las preguntas 18, 20, 23 y 25, que habían quedado en blanco, se obtuvieron en una conversación posterior con el encargado de SEFEL y las informó el equipo el 27 de octubre de 2026 (Anexo A.2). Obtenido de Ambiente de aprendizaje: https://aai.inacap.cl/pluginfile.php/2965091/mod_folder/content/0/grabacion%20reunion%20sefel.mp3?forcedownload=1 (Reunion en formato audio)

Reunion transcrita:

| Entrevista a Encargado SEFEL. (Audio transcrito). / ¿Cómo realizan actualmente las cotizaciones y qué información necesitan solicitarle al cliente para generar una? / R: se realizan a mano / 2. ¿Les gustaría implementar un sistema de cotización online, donde el cliente pueda ingresar sus datos, describir lo que necesita y adjuntar fotografías, planos u otros documentos? / R: si / 3. ¿Necesitan un panel administrativo desde el cual puedan modificar el contenido del sitio, publicar proyectos y administrar solicitudes de cotización? / R: si / 4. ¿Qué procesos internos realizan actualmente utilizando Excel, documentos o registros manuales? / R: costos, calculo de ganancia, etc / 5. ¿Les gustaría contar con una intranet donde puedan administrar información relacionada con proyectos, clientes, trabajadores, proveedores, materiales u obras? / R: si / 7. ¿Qué tipos de usuarios utilizarían el sistema y qué permisos debería tener cada uno? Por ejemplo: administrador, jefe de obra, trabajador o cliente. / R: administrador / 8. ¿Qué tareas realizan actualmente de manera repetitiva o manual que les gustaría automatizar mediante el sistema? / R: el calculo de los costos / 11. ¿Qué significa exactamente "contratar" desde la web para ustedes? ¿Es enviar un formulario de solicitud detallado, agendar/reservar una visita técnica en terreno, o esperan que el cliente pueda cotizar y aceptar un presupuesto estandarizado en línea? / R: colocar servicios que ellos prestan y ver si se pueden contactar con ellos o agendar una visita en terreno con ellos. / 12. ¿Existen servicios o productos que tengan un precio fijo o estandarizado (por ejemplo, fabricación de un carro de arrastre estándar), o el 100% de los trabajos requiere evaluación técnica previa en terreno? / R: se requiere una evaluación técnica previa / 13. Si entra una solicitud urgente por la web, ¿debería el sistema emitir un ticket o confirmación automática al cliente, o solo enviar un correo de notificación interna? / R: se va a responder con n8n / 14. ¿Quién o qué área dentro de SEFEL se encargará de recibir y revisar las solicitudes que entren desde el sitio web? / R: sebastian y Felipe (dueños) / 15. ¿Esperan que el sitio web incluya un Área de Clientes (Portal/Login) para que los clientes entren a revisar el estado de sus cotizaciones o proyectos, o prefieren que todo el contacto posterior sea vía correo o WhatsApp? / R: no intranet / 16. Con respecto al botón de WhatsApp en la web, ¿es su canal preferido de atención rápida o prefieren centralizar todo por formularios para no perder la trazabilidad de la información? / R: si, es su canal preferido de atención rápida / 17. ¿Cuentan con fotografías en alta resolución y fichas técnicas de proyectos ya ejecutados (ej. Pasarela 12m, galpones, obras civiles)? / R: si cuentan / 18. ¿Tienen clientes industriales o contratos con cláusulas de confidencialidad (NDA) que nos impidan publicar sus nombres o fotografías de las obras realizadas en la web? / R: / 19. ¿Cómo gestionarán la actualización del portafolio a futuro? ¿Requieren un panel de administración sencillo (CMS) para subir sus propias fotos de obras nuevas, o prefieren que esa sección sea estática? / R: si, requieren un panel de administración sencillo para la publicación de sus obras nuevas, aparte de rotación en obras hechas previamente / 20. En el formulario para adjuntar antecedentes (planos, fotos, specs), ¿cuál es el tipo y peso máximo de archivo que suelen recibir de los clientes (ej. planos .dwg de CAD, PDFs pesados, varias fotos de celular)? / R: / 21. Para empresas o clientes corporativos, ¿necesitan campos específicos en el formulario como RUT Empresa, Razón Social, Orden de Compra o Centro de Costo? / R: si / 22. Teniendo la casa matriz en Coelemu (Región de Ñuble), ¿cuál es su cobertura geográfica real para trabajos en terreno (solo Ñuble, Biobío, o nivel nacional)? / R: biobio y ñuble, pero dependiendo de la magnitud del trabajo se pueden movilizar / 23. Para filtrar solicitudes no deseadas, ¿tienen un monto o tamaño mínimo de proyecto para aceptar un trabajo? / R: / 24. ¿Cuentan actualmente con un dominio web propio (ej. sefel.cl) y correos corporativos, o actualmente operan solo con la cuenta de Gmail? / R: No cuentan con página web, cuentan con instagram / 25. ¿Tienen un servicio de hosting o servidor contratado, o debemos incluir la propuesta de infraestructura web nosotros? / R: / Sebastián se encarga más de la parte administrativa y Felipe de la parte de operaciones, se les suele perder información, pierden trazabilidad de cada proyecto, su problema es la falta de la base de datos que les permita llevar registro de los costos enlazados con un APU y los presupuestos, llevan gasto en un Excel, suelen tener problemas de error es escritura humano, al no tener una base de datos con la que no pueden actualizar los precios se demora más en calcular el costo, se le llegan a olvidar el registro de algunos materiales, se separan los gastos generales; los gastos directos e indirectos. siempre calcula un 20% de utilidad, a veces varía y es difícil de calcular, / se dificulta mucho el seguimiento de costo entre proyectos ya que el cálculo es a mano / ¿Cuánto tiempo tiene la empresa? / 2022 empezaron y en 2023 sufrieron perdidas en el incendio de Coelemu / le gustaría que las compras y presupuestos sean autorizadas por él o su hermano / el sistema debe advertir que los precios se actualizan, debe tener un indicador de cantidad de tiempo en el cual es valida la cotización antes de que se deba hacer el cálculo otra vez / la pagina sirve para hacer solicitudes y contactarse directamente con ellos / la idea es que la pagina web deje claro lo que la empresa realiza, que de confianza, debe vender los servicios y ser interactivo con el mismo cliente / investigar n8n para la automatización de whatsapp |
| --- |

A.1 Entrevista de levantamiento (24-ago-2026): respuestas y uso en el proyecto. La tabla resume las respuestas de SEFEL que afectan el alcance. La entrevista también cubrió procesos internos de costos, APU y una posible intranet; esos temas pertenecen a la Necesidad 1 y quedan fuera de este proyecto.

Tabla 38. Respuestas de la entrevista a SEFEL que afectan el alcance. Fuente: Elaboración propia.

| Pregunta | Consulta | Respuesta de SEFEL | Uso en el proyecto |
| --- | --- | --- | --- |
| 16 | ¿WhatsApp es el canal preferido de atención rápida? | Sí | HU-11 / RF-13 |
| 19 | ¿Requieren un panel sencillo para publicar obras nuevas? | Sí, más la rotación de obras ya realizadas | HU-12 / RF-18; la rotación queda como mejora |
| 21 | ¿Necesitan RUT empresa, razón social, Orden de Compra o Centro de Costo? | Sí | RF-05 (modalidad empresa), Sprint 4; CC-10 |
| 13 | ¿Qué respuesta automática recibe el cliente ante una solicitud? | Se responderá con n8n | RF-07 y RF-16 |
| 14 | ¿Quién revisa las solicitudes del sitio? | Sebastián y Felipe, dueños de SEFEL | Roles administrador y Gerencia |
| 15 | ¿Esperan un portal de clientes con login? | No (respuesta registrada como «no intranet») | Se mantiene solo la consulta pública por código |
| 12 | ¿Algún servicio tiene precio fijo? | No, todos requieren evaluación técnica previa | El formulario es de solicitud de evaluación, no de contratación |
| 22 | ¿Cuál es la cobertura geográfica? | Biobío y Ñuble; puede moverse según la magnitud del trabajo | Campo de ubicación y RF-04 |
| Notas | Compras y presupuestos autorizados por uno de los dos dueños; indicador de tiempo de validez de la cotización | Aplicado como regla de negocio | HU-13 / RF-14, RF-15; CC-03 y CC-04 |

A.2 Preguntas pendientes de la transcripción, respondidas después. Cuatro preguntas quedaron en blanco en la transcripción del 24 de agosto. SEFEL las respondió después, según informó el equipo el 27 de octubre de 2026, y las respuestas confirman los supuestos que el equipo venía usando.

Tabla 39. Respuestas posteriores de SEFEL a las preguntas 18, 20, 23 y 25. Fuente: Elaboración propia.

| Pregunta | Tema | Respuesta de SEFEL | Uso en el proyecto |
| --- | --- | --- | --- |
| 18 | Confidencialidad y fotos de obras | SEFEL autoriza publicar fotografías de sus obras en el portafolio. Si un contrato tiene cláusula de confidencialidad, la obra se publica con el nombre del cliente en reserva o anónimo. | RF-18; CC-28 (opción de ocultar el cliente en el CMS) |
| 20 | Formato y peso de adjuntos | Hasta 5 archivos por solicitud; PDF, imágenes JPG y PNG y planos CAD (DWG); máximo 10 MB por archivo. | RF-06; CC-17 |
| 23 | Monto mínimo de proyecto | No hay un monto mínimo fijo: se cotizan desde fabricaciones metálicas menores hasta obras civiles e intervenciones industriales mayores. | Sin umbral en el formulario ni en RF-05 |
| 25 | Hosting y despliegue | SEFEL aprueba la propuesta del equipo: frontend en Vercel y API con base de datos en Railway en la etapa inicial de producción. | Sección 3.4; CC-11 |

A.3 NTI-06 y priorización. La tabla separa lo que SEFEL dijo en la entrevista de la interpretación del equipo.

Tabla 40. NTI-06: evidencia e interpretación. Fuente: Elaboración propia.

| Elemento | Evidencia de la entrevista | Interpretación del equipo |
| --- | --- | --- |
| Dominio y correo corporativo | Pregunta 24: «No cuentan con página web, cuentan con instagram». | Se interpreta que no tienen dominio propio; la respuesta no menciona el correo corporativo. |
| Hosting | Pregunta 25: SEFEL aprueba Vercel y Railway para la etapa inicial. | El dominio propio y el correo corporativo siguen sin definirse; mientras tanto se usan los subdominios de las plataformas. |
| Prioridad de NTI-06 | No hay una respuesta directa. | Puntajes propuestos: impacto 3, urgencia 3, alineación 4 y riesgo 2, con los pesos del Informe 1 (40, 30, 20 y 10 %), dan 3,1 (prioridad media). |

NTI-06 no cambia el orden de NTI-01, NTI-02, NTI-05 y NTI-03 (5,0; 4,9; 4,2 y 3,6) y queda empatada con NTI-04 (3,1). No bloquea el ciclo comercial, pero condiciona el despliegue (HTTPS y correo corporativo), por lo que debe resolverse antes del Sprint 5.

[imagen]
Evidencia de validación del prototipo. La retroalimentación de SEFEL llegó el 27 de octubre de 2026 en un mensaje de audio de los integrantes que participaron en la sesión (Oliver Price y Sebastián Pastine), que se resume en la sección 4.3.

Videollamada, Sebastián (Encargado SEFEL) adjunta a Profesora “pantallazo” de la reunion.

### Anexo B. Cronograma, backlog/EDT y dependencias completas

Propósito: relacionar el backlog de historias con las actividades y sprints. La carta Gantt y las tablas de actividades y dependencias están en las secciones 2.1 a 2.3.

Tabla 41. Backlog: historias de usuario, actividades y sprints. Fuente: Elaboración propia.

| Historia | Prioridad | Actividades | Sprint | Ventana de ejecución |
| --- | --- | --- | --- | --- |
| HU-01 | Alta | ACT-02, ACT-03 | Sprint 1 | 25-ago → 07-sep |
| HU-02 | Media | ACT-04 | Sprint 1 | 02-sep → 07-sep |
| HU-03 | Alta | ACT-06, ACT-08 | Sprint 2 | 09-sep → 17-sep |
| HU-04 | Alta | ACT-07, ACT-08 | Sprint 2 | 09-sep → 19-sep |
| HU-05 | Alta | ACT-09 | Sprint 2 | 16-sep → 21-sep |
| HU-06 | Alta | ACT-10 | Sprint 3 | 22-sep → 26-sep |
| HU-07 | Alta | ACT-11, ACT-12 | Sprint 3 | 22-sep → 05-oct |
| HU-08 | Alta | ACT-13 | Sprint 4 | 06-oct → 08-oct |
| HU-09 | Alta | ACT-14, ACT-16 | Sprint 4 | 08-oct → 17-oct |
| HU-10 | Media | ACT-15 | Sprint 4 | 13-oct → 16-oct |
| HU-11 | Media | ACT-17 | Sprint 4 | 13-oct → 19-oct |
| HU-12 | Media | ACT-17 | Sprint 4 | 13-oct → 19-oct |
| HU-13 | Alta | ACT-14 | Sprint 4 | 09-oct → 16-oct |

Tabla 42. Estructura de desglose del trabajo (EDT). Fuente: Elaboración propia.

| Paquete de trabajo (EDT) | Actividades |
| --- | --- |
| 1. Fundación (Sprint 1) | ACT-01, ACT-02, ACT-03, ACT-04 |
| 2. Núcleo de solicitudes (Sprint 2) | ACT-05, ACT-06, ACT-07, ACT-08, ACT-09 |
| 3. Consulta y acceso interno (Sprint 3) | ACT-10, ACT-11, ACT-12 |
| 4. Gestión y automatización (Sprint 4) | ACT-13, ACT-14, ACT-15, ACT-16, ACT-17 |
| 5. Calidad y puesta en producción (Sprint 5) | ACT-19, ACT-20, ACT-21 |
| 6. Hitos académicos | ACT-18 (Informe 2), ACT-22 (defensa) |

### Anexo C. Diagramas de arquitectura (procesos y escenarios) e infraestructura

Propósito: indicar dónde están los diagramas en alta resolución. Se entregan como imágenes de alta resolución y como código fuente versionable (Graphviz y Mermaid), de modo que puedan editarse sin redibujar.

Tabla 43. Diagramas y sus archivos fuente. Fuente: Elaboración propia.

| Diagrama | Archivos entregados | Sección |
| --- | --- | --- |
| Visión general | arq.png / arq.dot | 3.1 |
| Vista de procesos: secuencia | seq1.png, seq2.png / seq1.mmd, seq2.mmd | 3.4 |
| Vista de procesos: BPMN | bpmn1.png, bpmn2.png / bpmn_gen.py | 3.4 |
| Vista de escenarios (casos de uso) | casos.png / casos.dot | 3.6 |
| Modelo entidad-relación | der.png / der.dot | 5.1 |
| Flujo de navegación del prototipo | nav.png / navA.dot, navB.dot | 4.1 |
| Carta Gantt | gantt.png / gantt.py | 2.3 |

### Anexo D. Evidencias del prototipo y retroalimentación de usuarios

Propósito: documentar el prompt con que se generó el prototipo, completar sus capturas y registrar su revisión automatizada. Archivo del prototipo: prototipo_SEFEL.html. Credenciales de demostración (datos ficticios): admin@sefel.test con Admin#2026seg (Administrador) y gerencia@sefel.test con Gerencia#2026seg (Gerencia).

D.1 Prompt de generación del prototipo. La tabla 4.1 (y la tabla de trazabilidad de la sección 4.1) se entregó a la herramienta de inteligencia artificial con las instrucciones siguientes, que siguen el formato indicado por la profesora guía:

| Toma el rol de programador de software. Analiza la tabla 4.1 adjunta (pantalla/flujo, actor, HU y RF relacionados, / interacción que debe funcionar y resultado esperado) y la tabla de trazabilidad RF - HU - funcionalidad, y crea un / prototipo interactivo y funcional en un solo archivo HTML que responda a ese alcance y funcionalidad: sitio publico / (inicio, servicios, portafolio, quienes somos, contacto, solicitud de evaluacion en dos pasos con validacion de RUT y / adjuntos, confirmacion con codigo SEF-XXXX y consulta de estado) y panel interno (login con roles Administrador y / Gerencia, listado con filtros, detalle con historial, cambio de estado y CMS de obras). Solo Gerencia puede cotizar. / Toma como consistencia visual la identidad corporativa del dossier de SEFEL (rojo #C62828, negro #171717, gris / #8A8A8A y blanco; tipografia sans-serif). Debe ser responsivo (360 a 1920 px) y accesible, con datos de demostracion. |
| --- |

|  |  |
| --- | --- |
| a) Servicios | b) Portafolio |

Figura 22. Vistas públicas adicionales del prototipo. Fuente: Prototipo interactivo del equipo.

|  |  |
| --- | --- |
| Móvil 360 px | Tablet 768 px |

Figura 23. Panel interno en móvil y tablet (captura de página completa). Fuente: Prototipo interactivo del equipo.

Tabla 44. Resultado de las 30 comprobaciones automatizadas del prototipo (Playwright). Fuente: Elaboración propia.

| N.º | Comprobación | Detalle | Resultado |
| --- | --- | --- | --- |
| 1 | Portafolio filtra por categoría | — | Aprobada |
| 2 | Validación paso 1 bloquea campos vacios | — | Aprobada |
| 3 | RUT con DV incorrecto es rechazado | — | Aprobada |
| 4 | Avanza al paso 2 con datos validos | — | Aprobada |
| 5 | Archivo ejecutable renombrado .jpg es rechazado | — | Aprobada |
| 6 | Adjuntos validos aceptados (2) | — | Aprobada |
| 7 | Descripción < 30 caracteres bloquea el envio | — | Aprobada |
| 8 | Sin consentimiento no se envia | — | Aprobada |
| 9 | Se genera código SEF-XXXX | SEF-0007 | Aprobada |
| 10 | Boton copiar código funciona | SEF-0007 | Aprobada |
| 11 | Consulta pública muestra estado Recibida | — | Aprobada |
| 12 | Código inexistente muestra error | — | Aprobada |
| 13 | Panel sin sesión redirige a login | — | Aprobada |
| 14 | Credenciales inválidas muestran mensaje generico | — | Aprobada |
| 15 | Bloqueo tras 5 intentos fallidos | — | Aprobada |
| 16 | Login ADMINISTRADOR accede al panel | — | Aprobada |
| 17 | Filtro por estado | — | Aprobada |
| 18 | Cambio de estado registra historial | — | Aprobada |
| 19 | Opción Cotizada deshabilitada para ADMINISTRADOR | — | Aprobada |
| 20 | GERENCIA cotiza y se muestra vigencia de 30 días | Cotización vigente: 30 días restantes (vigencia de 30 días) | Aprobada |
| 21 | CMS publica y destaca obra | — | Aprobada |
| 22 | Obra destacada aparece primero en galeria | — | Aprobada |
| 23 | Quiénes somos muestra el proceso de trabajo en 4 pasos | — | Aprobada |
| 24 | El resumen de la Ley 19.628 se despliega al pulsar el enlace | — | Aprobada |
| 25 | El personal adjunta un PDF al detalle de la solicitud | — | Aprobada |
| 26 | Se rechaza un adjunto que no es PDF | — | Aprobada |
| 27 | El cliente ve el documento al consultar su código | — | Aprobada |
| 28 | Sin scroll horizontal a 360px | scrollWidth=360 | Aprobada |
| 29 | Sin scroll horizontal a 768px | scrollWidth=768 | Aprobada |
| 30 | Menu hamburguesa abre en movil | — | Aprobada |

### Anexo E. Modelo de datos, scripts y evidencias de bases estructuradas y no estructuradas

Propósito: entregar el script completo de la base de datos (sefel_db.mysql.sql), citado en las secciones 5.2 y 5.3.

| -- ===================================================================== / -- SEFEL Ingeniería & Construcción - Sitio Web Corporativo / -- Script de creación de base de datos (MySQL 8.0, InnoDB, utf8mb4) / -- Proyecto Integrado - Informe 2 (sección 5.2) / -- ===================================================================== / DROP DATABASE IF EXISTS sefel_db; / CREATE DATABASE sefel_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci; / USE sefel_db; / -- --------------------------------------------------------------------- / -- 1. DDL / -- --------------------------------------------------------------------- / CREATE TABLE usuarios ( / id            INT UNSIGNED NOT NULL AUTO_INCREMENT, / nombre        VARCHAR(150) NOT NULL, / email         VARCHAR(255) NOT NULL, / password_hash VARCHAR(255) NOT NULL COMMENT 'bcrypt costo 12; nunca texto plano', / rol           ENUM('ADMINISTRADOR','GERENCIA') NOT NULL DEFAULT 'ADMINISTRADOR', / activo        TINYINT(1) NOT NULL DEFAULT 1, / creado_en     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, / PRIMARY KEY (id), / UNIQUE KEY uq_usuarios_email (email) / ) ENGINE=InnoDB; / CREATE TABLE solicitudes ( / id               INT UNSIGNED NOT NULL AUTO_INCREMENT, / codigo           VARCHAR(12) NOT NULL COMMENT 'Formato SEF-0001', / estado           ENUM('RECIBIDA','EN_EVALUACION','REQUIERE_INFO','COTIZADA','ACEPTADA','RECHAZADA') NOT NULL DEFAULT 'RECIBIDA', / tipo_servicio    VARCHAR(100) NOT NULL, / descripcion      TEXT NOT NULL, / urgencia         ENUM('NORMAL','URGENTE','MUY_URGENTE') NOT NULL DEFAULT 'NORMAL', / cliente_nombre   VARCHAR(120) NOT NULL, / cliente_rut      VARCHAR(12) NOT NULL, / razon_social     VARCHAR(120) NULL, / cliente_email    VARCHAR(160) NOT NULL, / cliente_tel      VARCHAR(20) NOT NULL, / ubicacion        VARCHAR(160) NULL, / fecha_estimada   DATE NULL, / consentimiento   TINYINT(1) NOT NULL, / vigencia_hasta   DATETIME NULL COMMENT 'Fecha de cotización + 30 días', / datos_extra      JSON NULL COMMENT 'Datos no estructurados: metraje, normativa, notas', / usuario_asignado INT UNSIGNED NULL, / creado_en        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, / actualizado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, / PRIMARY KEY (id), / UNIQUE KEY uq_solicitudes_codigo (codigo), / KEY idx_solicitudes_estado (estado), / KEY idx_solicitudes_creado (creado_en), / CONSTRAINT fk_solicitudes_usuario FOREIGN KEY (usuario_asignado) REFERENCES usuarios (id) ON DELETE SET NULL, / CONSTRAINT ck_solicitudes_desc CHECK (CHAR_LENGTH(descripcion) >= 30), / CONSTRAINT ck_solicitudes_consent CHECK (consentimiento = 1) / ) ENGINE=InnoDB; / CREATE TABLE adjuntos ( / id               INT UNSIGNED NOT NULL AUTO_INCREMENT, / solicitud_id     INT UNSIGNED NOT NULL, / nombre_original  VARCHAR(255) NOT NULL, / nombre_sanitizado VARCHAR(255) NOT NULL, / mime_type        VARCHAR(100) NOT NULL, / tamano_bytes     INT UNSIGNED NOT NULL, / ruta_almacen     VARCHAR(500) NOT NULL COMMENT 'Fuera del directorio público', / creado_en        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, / PRIMARY KEY (id), / KEY idx_adjuntos_solicitud (solicitud_id), / CONSTRAINT fk_adjuntos_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id) ON DELETE CASCADE, / CONSTRAINT ck_adjuntos_tamano CHECK (tamano_bytes > 0 AND tamano_bytes <= 10485760) / ) ENGINE=InnoDB; / CREATE TABLE historial_estados ( / id              INT UNSIGNED NOT NULL AUTO_INCREMENT, / solicitud_id    INT UNSIGNED NOT NULL, / usuario_id      INT UNSIGNED NULL, / estado_anterior VARCHAR(30) NULL, / estado_nuevo    VARCHAR(30) NOT NULL, / mensaje_cliente TEXT NULL, / creado_en       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, / PRIMARY KEY (id), / KEY idx_historial_solicitud (solicitud_id), / CONSTRAINT fk_historial_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id) ON DELETE CASCADE, / CONSTRAINT fk_historial_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE SET NULL / ) ENGINE=InnoDB; / CREATE TABLE obras ( / id          INT UNSIGNED NOT NULL AUTO_INCREMENT, / titulo      VARCHAR(200) NOT NULL, / categoria   VARCHAR(100) NOT NULL, / descripcion TEXT NULL, / imagen_url  VARCHAR(500) NOT NULL, / destacada   TINYINT(1) NOT NULL DEFAULT 0, / activo      TINYINT(1) NOT NULL DEFAULT 1, / creado_por  INT UNSIGNED NULL, / creado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, / PRIMARY KEY (id), / KEY idx_obras_categoria (categoria), / CONSTRAINT fk_obras_usuario FOREIGN KEY (creado_por) REFERENCES usuarios (id) ON DELETE SET NULL / ) ENGINE=InnoDB; / -- --------------------------------------------------------------------- / -- 2. Datos de prueba (hashes bcrypt de ejemplo; reemplazar en cada entorno) / -- --------------------------------------------------------------------- / INSERT INTO usuarios (nombre, email, password_hash, rol) VALUES / ('Administrador de pruebas', 'admin@sefel.test',    '$2a$12$EJEMPLO.HASH.NO.VALIDO.REEMPLAZAR.EN.CADA.ENTORNO.aaaaaaaaaaaaa', 'ADMINISTRADOR'), / ('Gerencia de pruebas',      'gerencia@sefel.test', '$2a$12$EJEMPLO.HASH.NO.VALIDO.REEMPLAZAR.EN.CADA.ENTORNO.bbbbbbbbbbbbb', 'GERENCIA'); / INSERT INTO solicitudes / (codigo, estado, tipo_servicio, descripcion, urgencia, cliente_nombre, cliente_rut, razon_social, / cliente_email, cliente_tel, ubicacion, fecha_estimada, consentimiento, vigencia_hasta, datos_extra, usuario_asignado) / VALUES / ('SEF-0001','RECIBIDA','Estructuras metálicas','Fabricación de pasarela metálica de 12 metros para acceso a planta industrial', / 'URGENTE','Constructora Biobío SpA','12.345.678-5','Constructora Biobío SpA','contacto@biobio.cl','+56912345678', / 'Coronel, Región del Biobío','2026-12-15',1,NULL, / JSON_OBJECT('metraje_m2', 36, 'normativa', JSON_ARRAY('NCh 427','NCh 2369'), 'notas', 'Requiere galvanizado en caliente'), NULL), / ('SEF-0002','COTIZADA','Obras civiles','Construcción de radier y muros perimetrales para bodega de 300 metros cuadrados', / 'NORMAL','María González Soto','9.876.543-3',NULL,'maria.gonzalez@correo.cl','+56987654321', / 'Concepción','2027-01-20',1,DATE_ADD('2026-10-05', INTERVAL 30 DAY), / JSON_OBJECT('metraje_m2', 300, 'notas', 'Terreno con pendiente leve'), 2), / ('SEF-0003','EN_EVALUACION','Mantención industrial','Mantención preventiva de estructura de soporte de correa transportadora en planta', / 'MUY_URGENTE','Forestal del Sur Ltda.','76.123.456-0','Forestal del Sur Ltda.','mantencion@forestalsur.cl','+56944556677', / 'Santa Juana',NULL,1,NULL,JSON_OBJECT('notas','Detención programada solo 48 horas'), 1); / INSERT INTO adjuntos (solicitud_id, nombre_original, nombre_sanitizado, mime_type, tamano_bytes, ruta_almacen) VALUES / (1,'plano pasarela.pdf','plano_pasarela.pdf','application/pdf',482113,'/var/sefel/adjuntos/SEF-0001/plano_pasarela.pdf'), / (1,'foto sitio.jpg','foto_sitio.jpg','image/jpeg',912004,'/var/sefel/adjuntos/SEF-0001/foto_sitio.jpg'); / INSERT INTO historial_estados (solicitud_id, usuario_id, estado_anterior, estado_nuevo, mensaje_cliente) VALUES / (1,NULL,NULL,'RECIBIDA','Solicitud registrada'), / (2,NULL,NULL,'RECIBIDA','Solicitud registrada'), / (2,1,'RECIBIDA','EN_EVALUACION','Estamos revisando su solicitud'), / (2,2,'EN_EVALUACION','COTIZADA','Cotización enviada, vigente por 30 días'), / (3,NULL,NULL,'RECIBIDA','Solicitud registrada'), / (3,1,'RECIBIDA','EN_EVALUACION','Estamos revisando su solicitud'); / INSERT INTO obras (titulo, categoria, descripcion, imagen_url, destacada, creado_por) VALUES / ('Estructura de bodega industrial','Estructuras metálicas','Montaje de estructura principal','/img/obras/bodega.jpg',1,2), / ('Radier planta de acopio','Obras civiles','Radier de hormigón armado','/img/obras/radier.jpg',0,2); / -- --------------------------------------------------------------------- / -- 3. Consultas CRUD (todas se ejecutan en la aplicación como sentencias parametrizadas) / -- --------------------------------------------------------------------- / -- CREATE: registro de solicitud desde el formulario público / INSERT INTO solicitudes (codigo, tipo_servicio, descripcion, urgencia, cliente_nombre, cliente_rut, / cliente_email, cliente_tel, consentimiento) / VALUES ('SEF-0004','Estructuras metálicas','Fabricación e instalación de escalera metálica de emergencia en edificio', / 'NORMAL','Pedro Rojas Vera','11.111.111-1','pedro.rojas@correo.cl','+56911112222',1); / -- READ 1: consulta pública de estado (sin datos personales) / SELECT codigo, estado, vigencia_hasta, actualizado_en / FROM solicitudes WHERE codigo = 'SEF-0002'; / -- READ 2: panel interno, filtro por estado, paginado (25 por página) / SELECT id, codigo, estado, tipo_servicio, urgencia, cliente_nombre, creado_en / FROM solicitudes WHERE estado = 'RECIBIDA' / ORDER BY creado_en DESC LIMIT 25 OFFSET 0; / -- READ 3: detalle con adjuntos e historial / SELECT s.*, a.nombre_sanitizado, a.mime_type, a.tamano_bytes / FROM solicitudes s LEFT JOIN adjuntos a ON a.solicitud_id = s.id WHERE s.id = 1; / SELECT h.creado_en, h.estado_anterior, h.estado_nuevo, h.mensaje_cliente, u.nombre AS responsable / FROM historial_estados h LEFT JOIN usuarios u ON u.id = h.usuario_id / WHERE h.solicitud_id = 2 ORDER BY h.creado_en; / -- READ 4: resumen ejecutivo del pipeline / SELECT estado, COUNT(*) AS total FROM solicitudes GROUP BY estado; / -- READ 5: consulta sobre el campo JSON (datos no estructurados) / SELECT codigo, JSON_EXTRACT(datos_extra, '$.metraje_m2') AS metraje_m2 / FROM solicitudes WHERE JSON_EXTRACT(datos_extra, '$.metraje_m2') > 100; / -- UPDATE: cambio de estado con vigencia (transacción: estado + historial) / START TRANSACTION; / UPDATE solicitudes SET estado = 'COTIZADA', vigencia_hasta = DATE_ADD(CURDATE(), INTERVAL 30 DAY) / WHERE id = 3 AND estado = 'EN_EVALUACION'; / INSERT INTO historial_estados (solicitud_id, usuario_id, estado_anterior, estado_nuevo, mensaje_cliente) / VALUES (3, 2, 'EN_EVALUACION', 'COTIZADA', 'Cotización enviada, vigente por 30 días'); / COMMIT; / -- DELETE: baja lógica de una obra del portafolio (no se borran solicitudes) / UPDATE obras SET activo = 0 WHERE id = 2; / -- DELETE físico de una obra (CMS de Gerencia) / DELETE FROM obras WHERE id = 2; |
| --- |

### Anexo F. Políticas y evidencias de seguridad y codificación segura

Propósito: documentar la evidencia de configuración de seguridad citada en las secciones 6.1 a 6.3.

F.1 Cabeceras HTTP de seguridad de la API (salida real del script de demostración del código de referencia; el caso PI-11 del plan las verificará). Se omite x-powered-by.

| content-security-policy: default-src 'self';base-uri 'self';font-src 'self' https: data:;form-action 'self';frame-ancestors 'self';img-src 'self' data:;object-src 'none';script-src 'self';script-src-attr 'none';style-src 'self' https: 'unsafe-inline';upgrade-insecure-requests / cross-origin-opener-policy: same-origin / cross-origin-resource-policy: same-origin / origin-agent-cluster: ?1 / referrer-policy: no-referrer / strict-transport-security: max-age=15552000; includeSubDomains / x-content-type-options: nosniff / x-dns-prefetch-control: off / x-download-options: noopen / x-frame-options: SAMEORIGIN / x-permitted-cross-domain-policies: none / x-xss-protection: 0 / x-powered-by presente: false |
| --- |

F.2 Política de contraseñas, sesión y bloqueo. Longitud mínima 10; mayúscula, minúscula, número y símbolo; bcrypt costo 12; JWT HS256 de 8 horas con algoritmo fijado en la verificación; bloqueo de 15 minutos tras 5 intentos; mensaje de error genérico.

F.3 Auditoría de dependencias. Se ejecutará npm audit en cada sprint (sección 7.5); este informe no presenta resultados de esa auditoría.

### Anexo G. Plan de pruebas y paquete de referencia

Propósito: indicar dónde está el material del plan del capítulo VII. Por indicación de la profesora guía, las pruebas no se aplican en este informe (CC-26) y no se incluyen resultados de ejecución.

El paquete sefel-backend-pruebas.zip contiene el código fuente de la API de referencia y los casos del plan (34 unitarios, 13 de integración y 4 de rendimiento), junto con las instrucciones para ejecutarlos con npm install y npm test (rendimiento con npm run perf). Los resultados, los defectos y las re-pruebas se informarán en la sección 7.6 cuando se aplique el plan.

### Anexo H. Registro de uso de inteligencia artificial

H.3 Declaración de uso de inteligencia artificial. Declaración aprobada por todo el equipo. El equipo declara que utilizó una herramienta de inteligencia artificial generativa como apoyo en la redacción, en la preparación de diagramas, del prototipo (generado a partir de la tabla 4.1 con el prompt del Anexo D) y del código y los casos del plan de pruebas. La arquitectura, el diseño relacional de la base de datos y la planificación fueron estructurados y validados por el equipo; las decisiones de alcance y seguridad, así como la verificación de los resultados, son responsabilidad del equipo, cuyos integrantes pueden explicarlas y defenderlas. Este informe no presenta resultados de pruebas.

