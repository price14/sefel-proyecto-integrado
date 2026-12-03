# SEFEL – Proyecto Integrado (INACAP)

Proyecto académico: **Sitio web corporativo y contratación de servicios** para SEFEL Ingeniería & Construcción (Coelemu, Región de Ñuble; cobertura Biobío y Ñuble). Todo el contenido y la documentación están en **español (Chile)**.

- Asignatura: Proyecto Integrado, sección D-IEI-N4-P2-C1. Académico guía: Silvia Sanhueza Marabolí.
- Equipo: Cristian Fernández (Product Owner; n8n, coordinación con SEFEL, documentación), Sebastián Pastine (Scrum Master; backend, BD, seguridad), Oliver Price (frontend y diseño).
- Contraparte SEFEL: Sebastián (administración) y Felipe (operaciones), hermanos y dueños.
- Metodología: Scrum, sprints de 2 semanas.

## Documentos (`docs/`)

Leer primero las versiones en texto de `docs/txt/` (los .docx/.xlsx originales son la fuente de verdad, pero no se leen directamente):

| Archivo | Contenido |
| --- | --- |
| [docs/txt/Informe2_SEFEL_...md](docs/txt/Informe2_SEFEL_FernandezDelgado_PastineBueno_PriceHazbun.md) | Informe 2 completo (entregado 29-oct-2026): control de cambios CC-01..CC-30, actividades ACT-01..22, casos de uso, stack, trazabilidad RF/HU, guía visual, modelo de datos + script SQL (Anexo E), seguridad/RBAC, plan de pruebas PU/PI/PR, entrevista con SEFEL (Anexo A). Las imágenes aparecen como `[imagen]`. |
| [docs/txt/Matriz_4-1_y_Registro_de_cambios_SEFEL.md](docs/txt/Matriz_4-1_y_Registro_de_cambios_SEFEL.md) | Matriz 4.1 para la **Evaluación 3** (filas E-01..E-35, columna «Sistema funcional» pendiente), registro de cambios CC-01..CC-33 y caso de demostración. |
| [docs/prototipo_SEFEL.html](docs/prototipo_SEFEL.html) | Prototipo interactivo de un solo archivo (12 vistas, datos en memoria). Credenciales demo: `admin@sefel.test` / `Admin#2026seg`, `gerencia@sefel.test` / `Gerencia#2026seg`. |

Si se modifica un .docx/.xlsx, regenerar `docs/txt/` con `powershell -File docs\convertir_a_texto.ps1 -DocsDir docs -OutDir docs\txt` (no hay Python instalado; el script lee directamente el XML de Office).

## Estado actual (3-dic-2026)

**Sistema funcional de la Evaluación 3 construido y probado** (entrega: 3-dic-2026). Ver [README.md](README.md) para instalarlo y [docs/Evaluacion3_Resultados.md](docs/Evaluacion3_Resultados.md) para la Matriz 4.1 completa (35/35 filas), las pruebas, los defectos DEF-01..04 y los cambios nuevos CC-34..CC-41.
- **CC-31**: despliegue local con Docker Compose (`docker compose up -d --build` → http://localhost:8080; Mailpit :8025; n8n :5678; MySQL 127.0.0.1:3307).
- **CC-32**: solo dos roles: `ADMINISTRADOR` y `GERENCIA`.
- **CC-33**: correo real a Mailpit vía n8n; WhatsApp simulado y registrado en la tabla `notificaciones`.

Estructura: `backend/` (API, `sql/schema.sql`, `tests/`), `frontend/` (React), `n8n/` (flujo con importación automática), `e2e/` (recorrido Playwright de la Matriz 4.1, genera `docs/evidencias/`).

Comandos: `cd backend && npm test` (63 pruebas; requiere el MySQL de Compose, usa la base `sefel_test`), `npm run perf`, `cd e2e && npm run evidencias`. `docker compose down -v` reinicia los datos de demostración.

Notas para trabajar en el código:
- El token JWT vive solo en memoria: en las pruebas E2E no use `page.goto` a rutas del panel (cierra la sesión); navegue con los enlaces.
- La consulta pública tiene un límite de 10 peticiones por minuto; las pruebas que consultan mucho deben esperar a que se renueve la ventana, no relajar el límite.
- No usar nombres de utilidades Tailwind que choquen con los colores del tema (por ejemplo, `shadow-sefel` tiñó las sombras de rojo).
- Al pasar acentos como argumentos de `curl` en Windows se rompe el UTF-8; para probar la API use Node (`fetch`).

## Arquitectura definida

- Frontend: React 18 + Vite + Tailwind.
- Backend: Node.js 22 LTS + Express 4 + Sequelize 6; JWT HS256 (8 h, token en memoria del cliente), bcryptjs costo 12, helmet, express-rate-limit (30 req/min/IP, cuerpo JSON ≤ 100 kB).
- BD: MySQL 8 (InnoDB, utf8mb4). Tablas: `usuarios`, `solicitudes` (con `datos_extra` JSON y `vigencia_hasta`), `adjuntos`, `historial_estados`, `obras`. Script completo en el Anexo E del informe.
- Notificaciones: n8n vía webhook asíncrono (`{codigo, estado, mensaje}`); si falla, la solicitud igual se registra.
- Pruebas: Jest 29, Supertest, autocannon; Playwright para el prototipo.

## Reglas de negocio clave

- Estados: `RECIBIDA → EN_EVALUACION → (REQUIERE_INFO) → COTIZADA → ACEPTADA | RECHAZADA`. Transición inválida → 409.
- Solo **GERENCIA** puede pasar a `COTIZADA` (permiso `panel:cotizar`); ADMINISTRADOR → 403. Al cotizar, vigencia de 30 días (configurable).
- RBAC con «denegar por defecto». Sin token → 401; sin permiso → 403; cuenta bloqueada → 423 (5 intentos, 15 min); mensaje genérico «Credenciales inválidas».
- Contraseñas: ≥ 10 caracteres con mayúscula, minúscula, número y símbolo.
- Formulario: RUT validado por módulo 11; descripción ≥ 30 caracteres; consentimiento obligatorio (Ley 19.628, con resumen desplegable); hasta 5 adjuntos PDF/JPG/PNG/DWG de ≤ 10 MB, validados por firma binaria, nombre saneado y aleatorio, fuera del directorio público.
- Consulta pública por código: nunca devuelve RUT, nombre, correo ni teléfono.
- Validación siempre también en el servidor; consultas SQL siempre parametrizadas; secretos solo en variables de entorno (`JWT_SECRET` ≥ 32 caracteres o la API no inicia).

## Guía visual

Negro carbón `#171717` (`#2E2E2E`), rojo SEFEL `#C62828` (hover `#9E1F1F`) solo para la acción principal, gris acero `#8A8A8A` / `#E6E6E6` / `#F5F5F5`, blanco de fondo. Éxito `#1E7B34`, error `#B3261E`, aviso `#8A5A00`. Títulos Poppins, texto Segoe UI, base 16 px. Botones y campos ≥ 44 px, radio 8 px. Responsivo 360–1920 px sin scroll horizontal; menú hamburguesa bajo 900 px.

## Convenciones al trabajar

- Mantener la trazabilidad: usar los IDs existentes (NTI, HU, RF, RNF, UC, ACT, CC, PU/PI/PR, E-xx) y continuar la numeración al agregar elementos.
- En los documentos, distinguir siempre propuesto / desarrollado / probado; no afirmar resultados de pruebas sin evidencia.
- Datos de prueba ficticios (dominios `sefel.test`, `example.com`); nunca datos personales reales.
