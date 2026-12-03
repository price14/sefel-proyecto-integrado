# SEFEL Ingeniería & Construcción — Sitio web y gestión de solicitudes

Proyecto Integrado INACAP (sección D-IEI-N4-P2-C1) · Evaluación 3: sistema funcional.
Equipo: Cristian Fernández Delgado, Sebastián Pastine Bueno y Oliver Price Hazbún.

El sistema permite que un cliente solicite la evaluación de un servicio, adjunte planos, reciba un código de seguimiento `SEF-XXXXXX` y consulte el avance. El personal de SEFEL gestiona las solicitudes en un panel interno con dos roles, Administrador y Gerencia (solo Gerencia autoriza cotizaciones). Desde el mismo panel se publica el portafolio de obras.

## Arquitectura

```
Navegador ──► web (nginx + React)  :8080 ──► /api ──► api (Node 22 + Express + Sequelize) ──► db (MySQL 8.4)
                                                         │
                                                         └─ webhook ─► n8n :5678 ─► correo ─► mailpit :8025 (buzón de pruebas)
```

| Servicio | Tecnología | Dirección local |
| --- | --- | --- |
| `web` | React 18 + Vite + Tailwind, servido por nginx | http://localhost:8080 |
| `api` | Node.js 22, Express 4, Sequelize 6, JWT, bcrypt, helmet | http://localhost:8080/api (vía nginx) |
| `db` | MySQL 8.4 (InnoDB, utf8mb4) | 127.0.0.1:3307 (solo este equipo) |
| `n8n` | Flujo «SEFEL · Notificaciones de solicitudes» | http://localhost:5678 |
| `mailpit` | Buzón de pruebas SMTP | http://localhost:8025 |

Despliegue local con Docker Compose según la decisión CC-31. WhatsApp se simula y se registra (CC-33), porque la API de WhatsApp Business exige una cuenta aprobada por Meta.

## Instalación desde cero

Requisitos: Docker Desktop (con la virtualización activada en la BIOS) y Git. Para correr las pruebas se necesita además Node.js 22 o superior.

```bash
git clone https://github.com/price14/sefel-proyecto-integrado.git sefel && cd sefel
cp .env.example .env          # y cambie las claves de ejemplo
docker compose up -d --build
```

La primera vez tarda unos minutos (descarga imágenes y compila). Cuando `docker compose ps` muestre todo en `Up`, abra http://localhost:8080.

Al iniciar, la API crea las tablas (`backend/sql/schema.sql`), las dos cuentas iniciales y los datos de demostración. n8n importa y activa el flujo de notificaciones automáticamente.

### Cuentas de demostración

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | admin@sefel.test | Admin#2026seg |
| Gerencia | gerencia@sefel.test | Gerencia#2026seg |

Se definen en `.env` (`ADMIN_*`, `GERENCIA_*`) y solo se crean si la tabla `usuarios` está vacía.

### Códigos de demostración para la consulta pública

| Código | Estado | Qué muestra |
| --- | --- | --- |
| SEF-CTZA25 | Cotizada | Vigencia con días restantes y un PDF de SEFEL descargable |
| SEF-EVAL22 | En evaluación | Mensaje de SEFEL e historial |
| SEF-NF4X7K | Requiere información | Mensaje pidiendo antecedentes |
| SEF-RCBD34 | Recibida | Solicitud nueva (muy urgente) |
| SEF-ACPT56 / SEF-RCHZ78 | Aceptada / Rechazada | Estados finales |

### Comandos útiles

```bash
docker compose ps                 # estado de los servicios
docker compose logs -f api        # registro de la API
docker compose down               # detener (los datos se conservan)
docker compose down -v            # detener y BORRAR datos (vuelve a la demostración inicial)
```

## Caso de demostración (guía 5.1)

1. En http://localhost:8080 → **Servicios** → *Estructuras metálicas* → **Solicitar evaluación**.
2. Paso 1: «Cliente Demo», RUT `12.345.678-5`, `cliente.demo@example.com`, `+56 9 1234 5678`.
3. Paso 2: deje la descripción vacía y pulse **Enviar**: el sistema indica qué falta y conserva los demás campos. Escriba «Fabricación de estructura para bodega», comuna «Coelemu», adjunte un PDF, acepte el consentimiento y envíe.
4. Copie el código. En http://localhost:8025 están el correo al cliente y la alerta interna, enviados por n8n.
5. **Acceso interno** con la cuenta de Administrador: busque el folio y compruebe que servicio, comuna y descripción coinciden.
6. Cambie el estado a *En evaluación* con un mensaje. En **Consultar estado** el cliente ve el cambio.
7. Compruebe que el Administrador no puede cotizar: la opción aparece deshabilitada. Cierre sesión, ingrese como Gerencia y cotice: aparece la vigencia de 30 días.
8. En **Efectividad** revise la comparativa de aceptadas y rechazadas (tasa de aceptación, por servicio y por mes).
9. Cierre sesión e intente volver al detalle: el sistema exige autenticación.
10. Repita el formulario con el navegador a 360 px de ancho.

> El token de sesión vive solo en memoria (decisión de seguridad del Informe 2), así que **recargar la página del panel obliga a iniciar sesión otra vez**. Los datos sí quedan guardados.

## Pruebas

Las pruebas usan el MySQL de Docker Compose (`127.0.0.1:3307`) con una base aparte, `sefel_test`. No tocan los datos de demostración.

```bash
cd backend
npm install
npm run test:unit          # 36 pruebas unitarias (PU-01 a PU-34 + 2 adicionales)
npm run test:integration   # 23 pruebas de integración (PI-01 a PI-13 + casos CC-10, CC-28, CC-29, CC-41)
npm run test:coverage      # ambas, con reporte de cobertura
npm run perf               # PR-01 a PR-04 con autocannon (500 solicitudes precargadas)
```

Recorrido de la **Matriz 4.1** en el navegador real (Playwright). Ejecuta las 35 filas E-01 a E-35 y guarda las capturas y los resultados en `docs/evidencias/`:

```bash
cd e2e
npm install && npx playwright install chromium
npm run evidencias
```

## Estructura del repositorio

```
backend/              API REST
  src/lib/            reglas de negocio puras (rut, código, vigencia, adjuntos, estados, auth, permisos)
  src/routes/         rutas públicas, autenticación y panel
  sql/schema.sql      esquema MySQL (Anexo E + cambios de la Evaluación 3)
  tests/              unitarias, integración y rendimiento
frontend/             sitio público y panel (React)
n8n/                  flujo de notificaciones y su importación automática
e2e/                  recorrido automatizado de la Matriz 4.1
docs/                 informes, matriz, prototipo y evidencias
```

## Seguridad implementada

- Validación en el servidor con listas permitidas: RUT módulo 11, catálogos cerrados y descripción ≥ 30 caracteres. Consultas siempre parametrizadas (Sequelize).
- Adjuntos validados por firma binaria: PDF, JPG, PNG y DWG, máximo 5 archivos de 10 MB. Se guardan con nombre saneado y nombre físico aleatorio, fuera del directorio público.
- bcrypt con costo 12. JWT HS256 de 8 h con el algoritmo fijado. Bloqueo de 15 min tras 5 intentos, persistente en la base de datos. Mensaje genérico ante credenciales inválidas.
- RBAC con «denegar por defecto». `panel:cotizar` está reservado a Gerencia (403 para el Administrador). Las transiciones inválidas responden 409.
- Límites de peticiones: 30/min para el formulario, 10/min para la consulta pública (CC-19) y 20/min para el inicio de sesión.
- Código de seguimiento aleatorio (`SEF-` + 6 caracteres, 32⁶ combinaciones). La consulta pública nunca devuelve datos personales.
- Cabeceras seguras (helmet en la API y CSP en nginx). Sin `x-powered-by`. La API no inicia si `JWT_SECRET` tiene menos de 32 caracteres.

## Limitaciones conocidas

- WhatsApp está simulado: el mensaje queda registrado en la tabla `notificaciones` y en la ejecución de n8n.
- Datos de contacto, número de WhatsApp y fotografías son de demostración. Se cambian en `frontend/src/lib/datos.js` y en el CMS.
- Sin HTTPS en el entorno local. En producción hay que ponerlo delante de nginx (pendiente de la decisión del dominio, NTI-06).
- El editor de n8n pide crear una cuenta de propietario la primera vez que se abre. No es necesaria para que el flujo funcione.
