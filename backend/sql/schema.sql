-- =====================================================================
-- SEFEL Ingeniería & Construcción - Sitio Web Corporativo
-- Esquema de base de datos (MySQL 8, InnoDB, utf8mb4)
-- Basado en el Anexo E del Informe 2, con los cambios de la Evaluación 3:
--   CC-10  modalidad persona/empresa (tipo_cliente, rut_empresa, orden_compra)
--   CC-19  código de seguimiento aleatorio SEF-XXXXXX
--   CC-28  reserva del nombre del cliente en obras (cliente, cliente_reservado)
--   CC-29  origen del adjunto (CLIENTE o SEFEL)
--   Bloqueo de login persistente (intentos_fallidos, bloqueado_hasta)
--   CC-33  registro de notificaciones (tabla notificaciones)
-- Los datos de demostración los carga la API al iniciar (src/seed.js).
-- =====================================================================

CREATE TABLE IF NOT EXISTS usuarios (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre            VARCHAR(150) NOT NULL,
  email             VARCHAR(255) NOT NULL,
  password_hash     VARCHAR(255) NOT NULL COMMENT 'bcrypt costo 12; nunca texto plano',
  rol               ENUM('ADMINISTRADOR','GERENCIA') NOT NULL DEFAULT 'ADMINISTRADOR',
  activo            TINYINT(1) NOT NULL DEFAULT 1,
  intentos_fallidos TINYINT UNSIGNED NOT NULL DEFAULT 0,
  bloqueado_hasta   DATETIME NULL,
  creado_en         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS solicitudes (
  id               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo           VARCHAR(12) NOT NULL COMMENT 'Formato SEF-XXXXXX (aleatorio)',
  estado           ENUM('RECIBIDA','EN_EVALUACION','REQUIERE_INFO','COTIZADA','ACEPTADA','RECHAZADA') NOT NULL DEFAULT 'RECIBIDA',
  tipo_servicio    VARCHAR(100) NOT NULL,
  descripcion      TEXT NOT NULL,
  urgencia         ENUM('NORMAL','URGENTE','MUY_URGENTE') NOT NULL DEFAULT 'NORMAL',
  tipo_cliente     ENUM('PERSONA','EMPRESA') NOT NULL DEFAULT 'PERSONA',
  cliente_nombre   VARCHAR(120) NOT NULL,
  cliente_rut      VARCHAR(12) NOT NULL,
  razon_social     VARCHAR(120) NULL,
  rut_empresa      VARCHAR(12) NULL,
  orden_compra     VARCHAR(60) NULL COMMENT 'Orden de compra o centro de costo (empresas)',
  cliente_email    VARCHAR(160) NOT NULL,
  cliente_tel      VARCHAR(20) NOT NULL,
  ubicacion        VARCHAR(160) NULL,
  fecha_estimada   DATE NULL,
  consentimiento   TINYINT(1) NOT NULL,
  vigencia_hasta   DATETIME NULL COMMENT 'Fecha de cotización + 30 días',
  datos_extra      JSON NULL COMMENT 'Datos no estructurados: metraje, normativa, notas',
  usuario_asignado INT UNSIGNED NULL,
  creado_en        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_solicitudes_codigo (codigo),
  KEY idx_solicitudes_estado (estado),
  KEY idx_solicitudes_creado (creado_en),
  CONSTRAINT fk_solicitudes_usuario FOREIGN KEY (usuario_asignado) REFERENCES usuarios (id) ON DELETE SET NULL,
  CONSTRAINT ck_solicitudes_desc CHECK (CHAR_LENGTH(descripcion) >= 30),
  CONSTRAINT ck_solicitudes_consent CHECK (consentimiento = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS adjuntos (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  solicitud_id      INT UNSIGNED NOT NULL,
  origen            ENUM('CLIENTE','SEFEL') NOT NULL DEFAULT 'CLIENTE' COMMENT 'CC-29',
  nombre_original   VARCHAR(255) NOT NULL,
  nombre_sanitizado VARCHAR(255) NOT NULL,
  mime_type         VARCHAR(100) NOT NULL,
  tamano_bytes      INT UNSIGNED NOT NULL,
  ruta_almacen      VARCHAR(500) NOT NULL COMMENT 'Nombre físico aleatorio, fuera del directorio público',
  subido_por        INT UNSIGNED NULL,
  creado_en         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_adjuntos_solicitud (solicitud_id),
  CONSTRAINT fk_adjuntos_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id) ON DELETE CASCADE,
  CONSTRAINT fk_adjuntos_usuario FOREIGN KEY (subido_por) REFERENCES usuarios (id) ON DELETE SET NULL,
  CONSTRAINT ck_adjuntos_tamano CHECK (tamano_bytes > 0 AND tamano_bytes <= 10485760)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS historial_estados (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  solicitud_id    INT UNSIGNED NOT NULL,
  usuario_id      INT UNSIGNED NULL,
  estado_anterior VARCHAR(30) NULL,
  estado_nuevo    VARCHAR(30) NOT NULL,
  mensaje_cliente TEXT NULL,
  creado_en       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_historial_solicitud (solicitud_id),
  CONSTRAINT fk_historial_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id) ON DELETE CASCADE,
  CONSTRAINT fk_historial_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS obras (
  id                INT UNSIGNED NOT NULL AUTO_INCREMENT,
  titulo            VARCHAR(200) NOT NULL,
  categoria         VARCHAR(100) NOT NULL,
  descripcion       TEXT NULL,
  anio              SMALLINT UNSIGNED NULL,
  cliente           VARCHAR(150) NULL,
  cliente_reservado TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'CC-28: ocultar el nombre del cliente',
  imagen_url        VARCHAR(500) NOT NULL DEFAULT '' COMMENT 'Archivo en el volumen; vacío = imagen genérica',
  destacada         TINYINT(1) NOT NULL DEFAULT 0,
  activo            TINYINT(1) NOT NULL DEFAULT 1,
  creado_por        INT UNSIGNED NULL,
  creado_en         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_obras_categoria (categoria),
  CONSTRAINT fk_obras_usuario FOREIGN KEY (creado_por) REFERENCES usuarios (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS notificaciones (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  solicitud_id INT UNSIGNED NOT NULL,
  evento       VARCHAR(30) NOT NULL COMMENT 'REGISTRO o CAMBIO_ESTADO',
  canal        ENUM('N8N','EMAIL','WHATSAPP') NOT NULL,
  destino      VARCHAR(160) NULL,
  resultado    ENUM('ENVIADO','SIMULADO','FALLIDO') NOT NULL,
  detalle      VARCHAR(500) NULL,
  creado_en    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_notif_solicitud (solicitud_id),
  CONSTRAINT fk_notif_solicitud FOREIGN KEY (solicitud_id) REFERENCES solicitudes (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
