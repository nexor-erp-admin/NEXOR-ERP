-- =========================================================================
-- MIGRACIÓN 001: NÚCLEO SAAS MULTI-TENANT, SOPORTE SUPER_SU Y USUARIOS
-- Seguro para re-ejecutar (Idempotente)
-- =========================================================================

-- 1. BACKOFFICE DE SOPORTE (CREADOR SUPER_SU + N USUARIOS DE SOPORTE)
CREATE TABLE IF NOT EXISTS soporte_usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    es_super_su BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS soporte_modulos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(80) UNIQUE NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    activo BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS soporte_usuario_modulos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    soporte_usuario_id UUID NOT NULL REFERENCES soporte_usuarios(id) ON DELETE CASCADE,
    soporte_modulo_id UUID NOT NULL REFERENCES soporte_modulos(id) ON DELETE CASCADE,
    puede_ver BOOLEAN NOT NULL DEFAULT TRUE,
    puede_editar BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(soporte_usuario_id, soporte_modulo_id)
);

-- 2. MULTI-TENANT: EMPRESAS CLIENTES Y CATÁLOGO DE MÓDULOS
CREATE TABLE IF NOT EXISTS empresas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_cliente VARCHAR(50) UNIQUE NOT NULL,
    nombre_comercial VARCHAR(150) NOT NULL,
    razon_social VARCHAR(200),
    estatus_suscripcion VARCHAR(30) NOT NULL DEFAULT 'activo'
        CHECK (estatus_suscripcion IN ('activo', 'suspendido', 'prueba', 'cancelado')),
    plan VARCHAR(50) NOT NULL DEFAULT 'basico',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wms_modulos_catalogo (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(80) UNIQUE NOT NULL,
    nombre VARCHAR(120) NOT NULL,
    descripcion TEXT,
    icono VARCHAR(50),
    orden_menu INT NOT NULL DEFAULT 0,
    es_exclusivo BOOLEAN NOT NULL DEFAULT FALSE,
    empresa_exclusiva_id UUID REFERENCES empresas(id) ON DELETE CASCADE,
    activo_global BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS empresa_modulos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    modulo_id UUID NOT NULL REFERENCES wms_modulos_catalogo(id) ON DELETE CASCADE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    fecha_activacion TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(empresa_id, modulo_id)
);

-- 3. USUARIOS DE CADA EMPRESA CLIENTE (N USUARIOS CON N MÓDULOS)
CREATE TABLE IF NOT EXISTS empresa_usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    auth_user_id UUID UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    rol_tipo VARCHAR(40) NOT NULL DEFAULT 'basico'
        CHECK (rol_tipo IN ('admin_empresa', 'supervisor', 'operador', 'basico')),
    pin_acceso VARCHAR(10),
    es_dummy BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(empresa_id, email)
);

CREATE TABLE IF NOT EXISTS empresa_usuario_modulos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES empresa_usuarios(id) ON DELETE CASCADE,
    modulo_id UUID NOT NULL REFERENCES wms_modulos_catalogo(id) ON DELETE CASCADE,
    puede_ver BOOLEAN NOT NULL DEFAULT TRUE,
    puede_crear BOOLEAN NOT NULL DEFAULT FALSE,
    puede_editar BOOLEAN NOT NULL DEFAULT FALSE,
    puede_eliminar BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(empresa_id, usuario_id, modulo_id)
);

-- 4. BLINDAJE DE SEGURIDAD (RLS) E ÍNDICES
ALTER TABLE soporte_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE soporte_modulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE soporte_usuario_modulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE wms_modulos_catalogo ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresa_modulos ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresa_usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresa_usuario_modulos ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_empresa_modulos_empresa ON empresa_modulos(empresa_id);
CREATE INDEX IF NOT EXISTS idx_empresa_usuarios_empresa ON empresa_usuarios(empresa_id);
CREATE INDEX IF NOT EXISTS idx_empresa_usuario_modulos_usuario ON empresa_usuario_modulos(empresa_id, usuario_id);