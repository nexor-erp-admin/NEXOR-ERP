-- =========================================================================
-- MIGRACIÓN 002: ÁRBOL JERÁRQUICO EXTENSIBLE (N NIVELES) Y CATÁLOGO BASE
-- Seguro para re-ejecutar (Idempotente)
-- =========================================================================

-- 1. Agregar columnas de jerarquía si no existen
ALTER TABLE wms_modulos_catalogo
    ADD COLUMN IF NOT EXISTS parent_id UUID REFERENCES wms_modulos_catalogo(id) ON DELETE CASCADE,
    ADD COLUMN IF NOT EXISTS plataforma VARCHAR(20) NOT NULL DEFAULT 'escritorio',
    ADD COLUMN IF NOT EXISTS nivel INT NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS tiene_interfaz BOOLEAN NOT NULL DEFAULT TRUE,
    ADD COLUMN IF NOT EXISTS ruta_ui VARCHAR(200);

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'chk_wms_modulos_plataforma'
    ) THEN
        ALTER TABLE wms_modulos_catalogo
            ADD CONSTRAINT chk_wms_modulos_plataforma CHECK (plataforma IN ('escritorio', 'movil', 'ambos'));
    END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_wms_modulos_arbol ON wms_modulos_catalogo(plataforma, parent_id, orden_menu);

-- 2. Módulos Principales de ESCRITORIO (Nivel 1)
INSERT INTO wms_modulos_catalogo (codigo, nombre, descripcion, icono, plataforma, nivel, orden_menu, tiene_interfaz, ruta_ui) VALUES
('desk_inventario', 'Inventario', 'Control de existencias, ubicaciones en racks, lotes, caducidades y conteos.', 'box', 'escritorio', 1, 1, FALSE, '/wms/inventario'),
('desk_recibo', 'Órdenes de Recibo', 'Recepción de mercancía, cotejo contra orden de compra, escaneo ciego y tarimas.', 'inbox', 'escritorio', 1, 2, FALSE, '/wms/recibo'),
('desk_citas', 'Citas y Andenes', 'Programación de slots de llegada, control de patio de remolques y tiempos.', 'truck-clock', 'escritorio', 1, 3, TRUE, '/wms/citas-andenes'),
('desk_ajustes', 'Ajustes', 'Ajustes de merma, diferencias de inventario y reclasificaciones de estado.', 'scale', 'escritorio', 1, 4, FALSE, '/wms/ajustes'),
('desk_salidas', 'Salidas', 'Picking por olas, packing, validación de bultos, cartas porte y despacho.', 'truck', 'escritorio', 1, 5, FALSE, '/wms/salidas'),
('desk_reportes', 'Reportes', 'Trazabilidad completa, KPIs de rotación ABC y reportes de estadía fiscal.', 'bar-chart', 'escritorio', 1, 6, FALSE, '/wms/reportes'),
('desk_cobranza', 'Cobranza', 'Cálculo de días de estadía, tarifas por posición tarima y maniobras.', 'receipt', 'escritorio', 1, 7, TRUE, '/wms/cobranza'),
('desk_cargos_extra', 'Cargos Extra', 'Registro de maniobras especiales, etiquetado y servicios adicionales.', 'plus-square', 'escritorio', 1, 8, TRUE, '/wms/cargos-extra'),
('desk_integraciones', 'Integraciones Externas', 'Conectores API en tiempo real con SAP ERP, Oracle SCM, aduanas y marketplaces.', 'refresh-cw', 'escritorio', 1, 9, TRUE, '/wms/integraciones'),
('desk_configuracion', 'Configuración', 'Topología del almacén, zonificación por temperatura, roles y permisos.', 'settings', 'escritorio', 1, 10, FALSE, '/wms/configuracion'),
('desk_ayuda', 'Ayuda', 'Manuales operativos, soporte técnico y documentación del sistema.', 'help-circle', 'escritorio', 1, 11, TRUE, '/wms/ayuda')
ON CONFLICT (codigo) DO NOTHING;

-- 3. Categorías Principales de MÓVIL OPERACIONES (Nivel 1)
INSERT INTO wms_modulos_catalogo (codigo, nombre, icono, plataforma, nivel, orden_menu, tiene_interfaz) VALUES
('mob_recibos', 'RECIBOS', 'inbox', 'movil', 1, 1, FALSE),
('mob_movimientos', 'MOVIMIENTOS INTERNOS', 'repeat', 'movil', 1, 2, FALSE),
('mob_inventario', 'INVENTARIO', 'grid', 'movil', 1, 3, FALSE),
('mob_salidas', 'SALIDAS', 'send', 'movil', 1, 4, FALSE)
ON CONFLICT (codigo) DO NOTHING;

-- 4. Submódulos Nivel 2 de MÓVIL OPERACIONES
INSERT INTO wms_modulos_catalogo (parent_id, codigo, nombre, descripcion, plataforma, nivel, orden_menu, ruta_ui)
SELECT id, 'mob_rec_nueva_orden', 'Crear nueva orden', 'Apertura de orden de entrada', 'movil', 2, 1, '/movil/recibos/nueva-orden' FROM wms_modulos_catalogo WHERE codigo = 'mob_recibos'
UNION ALL
SELECT id, 'mob_rec_recibir', 'Recibir', 'Captura de material y bultos', 'movil', 2, 2, '/movil/recibos/recibir' FROM wms_modulos_catalogo WHERE codigo = 'mob_recibos'
UNION ALL
SELECT id, 'mob_rec_por_orden', 'Recibir por orden', 'Validación con remisión/ASN', 'movil', 2, 3, '/movil/recibos/por-orden' FROM wms_modulos_catalogo WHERE codigo = 'mob_recibos'
UNION ALL
SELECT id, 'mob_rec_buscar', 'Buscar orden', 'Consulta de estatus de ingresos', 'movil', 2, 4, '/movil/recibos/buscar' FROM wms_modulos_catalogo WHERE codigo = 'mob_recibos'
UNION ALL
SELECT id, 'mob_rec_anexos', 'Agregar anexos e imágenes', 'Evidencias de descarga y daños', 'movil', 2, 5, '/movil/recibos/anexos' FROM wms_modulos_catalogo WHERE codigo = 'mob_recibos'
UNION ALL
SELECT id, 'mob_mov_cambio_loc', 'Cambio de localidad', 'Reubicación de tarima o caja', 'movil', 2, 1, '/movil/movimientos/cambio-localidad' FROM wms_modulos_catalogo WHERE codigo = 'mob_movimientos'
UNION ALL
SELECT id, 'mob_mov_cambio_masivo', 'Cambiar todo a otra localidad', 'Vaciado o transferencia masiva de rack', 'movil', 2, 2, '/movil/movimientos/cambio-masivo' FROM wms_modulos_catalogo WHERE codigo = 'mob_movimientos'
UNION ALL
SELECT id, 'mob_inv_consolidar', 'Consolidar paquetes', NULL, 'movil', 2, 1, '/movil/inventario/consolidar' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_inv_dividir', 'Dividir paquete', NULL, 'movil', 2, 2, '/movil/inventario/dividir' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_inv_ubicacion', 'Comprobación de la ubicación', NULL, 'movil', 2, 3, '/movil/inventario/comprobar-ubicacion' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_inv_disponibilidad', 'Consulta la disponibilidad', NULL, 'movil', 2, 4, '/movil/inventario/disponibilidad' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_inv_etiqueta', 'Info. de etiqueta', NULL, 'movil', 2, 5, '/movil/inventario/info-etiqueta' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_inv_reposicion', 'Reporte de reposición', NULL, 'movil', 2, 6, '/movil/inventario/reposicion' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_inv_contabilizar', 'Contabilizar localidad', NULL, 'movil', 2, 7, '/movil/inventario/contabilizar' FROM wms_modulos_catalogo WHERE codigo = 'mob_inventario'
UNION ALL
SELECT id, 'mob_sal_crear_envio', 'Crear envío', NULL, 'movil', 2, 1, '/movil/salidas/crear-envio' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_enviar_orden', 'Enviar orden', NULL, 'movil', 2, 2, '/movil/salidas/enviar-orden' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_surtido_multi', 'Surtido multi-orden', NULL, 'movil', 2, 3, '/movil/salidas/surtido-multi' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_lista_surtido', 'Lista de surtido', NULL, 'movil', 2, 4, '/movil/salidas/lista-surtido' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_empaquetado', 'Empaquetado de salidas', NULL, 'movil', 2, 5, '/movil/salidas/empaquetado' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_zona_prep', 'Zona de preparación', NULL, 'movil', 2, 6, '/movil/salidas/zona-preparacion' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_verificacion', 'Verificación de envío', NULL, 'movil', 2, 7, '/movil/salidas/verificacion' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
UNION ALL
SELECT id, 'mob_sal_envio_rapido', 'Envío rápido', NULL, 'movil', 2, 8, '/movil/salidas/envio-rapido' FROM wms_modulos_catalogo WHERE codigo = 'mob_salidas'
ON CONFLICT (codigo) DO NOTHING;