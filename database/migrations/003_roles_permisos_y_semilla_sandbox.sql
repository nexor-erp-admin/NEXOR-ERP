-- =========================================================================
-- MIGRACIÓN 003: ROLES DE EMPRESA, MOTOR DE PERMISOS Y DATOS DEMO SANDBOX
-- Seguro para re-ejecutar (Idempotente)
-- =========================================================================

-- 1. Tablas de Roles configurables por cada empresa cliente
CREATE TABLE IF NOT EXISTS empresa_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    nombre VARCHAR(100) NOT NULL, -- ej: 'Coordinador de Auditoría', 'Operador Recibo'
    descripcion TEXT,
    es_admin_total BOOLEAN NOT NULL DEFAULT FALSE,
    activo BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(empresa_id, nombre)
);

CREATE TABLE IF NOT EXISTS empresa_rol_modulos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID NOT NULL REFERENCES empresas(id) ON DELETE CASCADE,
    rol_id UUID NOT NULL REFERENCES empresa_roles(id) ON DELETE CASCADE,
    modulo_id UUID NOT NULL REFERENCES wms_modulos_catalogo(id) ON DELETE CASCADE,
    puede_ver BOOLEAN NOT NULL DEFAULT TRUE,
    puede_crear BOOLEAN NOT NULL DEFAULT FALSE,
    puede_editar BOOLEAN NOT NULL DEFAULT FALSE,
    puede_eliminar BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE(empresa_id, rol_id, modulo_id)
);

ALTER TABLE empresa_usuarios
    ADD COLUMN IF NOT EXISTS rol_id UUID REFERENCES empresa_roles(id) ON DELETE SET NULL;

ALTER TABLE empresa_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE empresa_rol_modulos ENABLE ROW LEVEL SECURITY;

-- 2. Función inteligente: Devuelve SOLO los módulos contratados por la empresa
--    e indica si el usuario tiene permiso o debe ver "Acceso Denegado"
CREATE OR REPLACE FUNCTION fn_obtener_menu_wms(
    p_empresa_id UUID,
    p_usuario_id UUID,
    p_plataforma VARCHAR
)
RETURNS TABLE (
    modulo_id UUID,
    parent_id UUID,
    codigo VARCHAR,
    nombre VARCHAR,
    descripcion TEXT,
    icono VARCHAR,
    nivel INT,
    orden_menu INT,
    tiene_interfaz BOOLEAN,
    ruta_ui VARCHAR,
    tiene_permiso BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_es_admin BOOLEAN := FALSE;
    v_rol_id UUID;
BEGIN
    SELECT (rol_tipo = 'admin_empresa'), rol_id
    INTO v_es_admin, v_rol_id
    FROM empresa_usuarios
    WHERE id = p_usuario_id AND empresa_id = p_empresa_id AND activo = TRUE;

    RETURN QUERY
    SELECT
        m.id AS modulo_id,
        m.parent_id,
        m.codigo,
        m.nombre,
        m.descripcion,
        m.icono,
        m.nivel,
        m.orden_menu,
        m.tiene_interfaz,
        m.ruta_ui,
        CASE
            WHEN v_es_admin THEN TRUE
            WHEN eum.puede_ver IS NOT NULL THEN eum.puede_ver
            WHEN erm.puede_ver IS NOT NULL THEN erm.puede_ver
            ELSE FALSE
        END AS tiene_permiso
    FROM wms_modulos_catalogo m
    INNER JOIN empresa_modulos em
        ON em.modulo_id = m.id
        AND em.empresa_id = p_empresa_id
        AND em.activo = TRUE
    LEFT JOIN empresa_rol_modulos erm
        ON erm.modulo_id = m.id
        AND erm.rol_id = v_rol_id
        AND erm.empresa_id = p_empresa_id
    LEFT JOIN empresa_usuario_modulos eum
        ON eum.modulo_id = m.id
        AND eum.usuario_id = p_usuario_id
        AND eum.empresa_id = p_empresa_id
    WHERE m.activo_global = TRUE
      AND (m.plataforma = p_plataforma OR m.plataforma = 'ambos')
      AND (m.es_exclusivo = FALSE OR m.empresa_exclusiva_id = p_empresa_id)
    ORDER BY m.nivel ASC, m.orden_menu ASC;
END;
$$;

-- 3. Datos Semilla (Empresa Demo para Sandbox)
INSERT INTO empresas (codigo_cliente, nombre_comercial, razon_social, estatus_suscripcion, plan)
VALUES ('EMP-SANDBOX-01', 'GERSA Logistics (Demo Sandbox)', 'Gersa Logística S.A. de C.V.', 'activo', 'enterprise')
ON CONFLICT (codigo_cliente) DO NOTHING;

-- Activar todos los módulos base para la empresa demo en Sandbox
INSERT INTO empresa_modulos (empresa_id, modulo_id, activo)
SELECT e.id, m.id, TRUE
FROM empresas e
CROSS JOIN wms_modulos_catalogo m
WHERE e.codigo_cliente = 'EMP-SANDBOX-01'
ON CONFLICT (empresa_id, modulo_id) DO NOTHING;

-- Crear un Rol de prueba con permisos parciales (para probar "Acceso Denegado")
INSERT INTO empresa_roles (empresa_id, nombre, descripcion, es_admin_total)
SELECT id, 'Coordinador de Auditoría', 'Acceso operativo sin cobranza ni configuración', FALSE
FROM empresas WHERE codigo_cliente = 'EMP-SANDBOX-01'
ON CONFLICT (empresa_id, nombre) DO NOTHING;

-- Dar permiso al rol en todo EXCEPTO Cobranza y Configuración
INSERT INTO empresa_rol_modulos (empresa_id, rol_id, modulo_id, puede_ver, puede_crear, puede_editar)
SELECT e.id, r.id, m.id, TRUE, TRUE, TRUE
FROM empresas e
JOIN empresa_roles r ON r.empresa_id = e.id AND r.nombre = 'Coordinador de Auditoría'
CROSS JOIN wms_modulos_catalogo m
WHERE e.codigo_cliente = 'EMP-SANDBOX-01'
  AND m.codigo NOT IN ('desk_cobranza', 'desk_configuracion')
ON CONFLICT (empresa_id, rol_id, modulo_id) DO NOTHING;

-- Crear Usuario Demo de prueba vinculado a ese rol
INSERT INTO empresa_usuarios (empresa_id, nombre, email, rol_tipo, rol_id, activo)
SELECT e.id, 'Control Interno 2', 'controlinterno2@gersalogistics.com.mx', 'supervisor', r.id, TRUE
FROM empresas e
JOIN empresa_roles r ON r.empresa_id = e.id AND r.nombre = 'Coordinador de Auditoría'
WHERE e.codigo_cliente = 'EMP-SANDBOX-01'
ON CONFLICT (empresa_id, email) DO NOTHING;