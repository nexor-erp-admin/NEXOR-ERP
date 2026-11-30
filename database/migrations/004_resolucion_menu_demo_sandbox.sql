-- =========================================================================
-- MIGRACIÓN 004: RESOLUCIÓN DE CONTEXTO DEMO SANDBOX PARA MENÚ WMS
-- Seguro para re-ejecutar (Idempotente)
-- =========================================================================

-- 1. Función RPC para obtener el menú pasando códigos o usando los valores demo por defecto
CREATE OR REPLACE FUNCTION fn_obtener_menu_wms_demo(
    p_plataforma VARCHAR DEFAULT 'escritorio',
    p_codigo_cliente VARCHAR DEFAULT 'EMP-SANDBOX-01',
    p_email VARCHAR DEFAULT 'controlinterno2@gersalogistics.com.mx'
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
    v_empresa_id UUID;
    v_usuario_id UUID;
BEGIN
    SELECT id INTO v_empresa_id
    FROM empresas
    WHERE codigo_cliente = p_codigo_cliente;

    IF v_empresa_id IS NULL THEN
        RETURN;
    END IF;

    SELECT id INTO v_usuario_id
    FROM empresa_usuarios
    WHERE email = p_email AND empresa_id = v_empresa_id;

    RETURN QUERY
    SELECT * FROM fn_obtener_menu_wms(v_empresa_id, v_usuario_id, p_plataforma);
END;
$$;

-- 2. Función RPC para obtener los UUIDs de la empresa y usuario demo para fn_obtener_menu_wms
CREATE OR REPLACE FUNCTION fn_obtener_ids_demo(
    p_codigo_cliente VARCHAR DEFAULT 'EMP-SANDBOX-01',
    p_email VARCHAR DEFAULT 'controlinterno2@gersalogistics.com.mx'
)
RETURNS TABLE (
    empresa_id UUID,
    usuario_id UUID
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
    RETURN QUERY
    SELECT e.id AS empresa_id, u.id AS usuario_id
    FROM empresas e
    JOIN empresa_usuarios u ON u.empresa_id = e.id
    WHERE e.codigo_cliente = p_codigo_cliente
      AND u.email = p_email
    LIMIT 1;
END;
$$;
