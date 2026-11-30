const supabase = require('../../../config/supabase');

// Empresa y usuario demo estipulados en la arquitectura Sandbox
const DEMO_EMPRESA_CODIGO = 'EMP-SANDBOX-01';
const DEMO_USUARIO_EMAIL = 'controlinterno2@gersalogistics.com.mx';

// Mapeo enriquecido para iconos y visuales de escritorio
const DESK_MODULES_BASE = [
  {
    modulo_id: '10000000-0000-0000-0000-000000000001',
    parent_id: null,
    codigo: 'desk_inventario',
    nombre: 'Inventario',
    descripcion: 'Control de existencias, ubicaciones en racks, lotes, caducidades y conteos cíclicos en tiempo real.',
    icono: 'inventory_2',
    nivel: 1,
    orden_menu: 1,
    tiene_interfaz: false,
    ruta_ui: '/wms/inventario',
    tiene_permiso: true,
    meta: {
      badge: 'En línea',
      badgeColor: 'emerald',
      statLabel: 'Ubicaciones activas',
      statValue: '1,420 racks ocupados',
      theme: 'amber',
      gradient: 'linear-gradient(145deg, #fef3c7 0%, #f59e0b 55%, #b45309 100%)',
      shadow: '0 10px 25px -4px rgba(217, 119, 6, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000002',
    parent_id: null,
    codigo: 'desk_recibo',
    nombre: 'Órdenes de Recibo',
    descripcion: 'Recepción de mercancía, cotejo contra orden de compra, escaneo ciego y tarimas LPN.',
    icono: 'move_to_inbox',
    nivel: 1,
    orden_menu: 2,
    tiene_interfaz: false,
    ruta_ui: '/wms/recibo',
    tiene_permiso: true,
    meta: {
      badge: 'Andenes',
      badgeColor: 'blue',
      statLabel: 'En bahía de descarga',
      statValue: '6 camiones en andén',
      theme: 'blue',
      gradient: 'linear-gradient(145deg, #bae6fd 0%, #0284c7 55%, #1e40af 100%)',
      shadow: '0 10px 25px -4px rgba(2, 132, 199, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000003',
    parent_id: null,
    codigo: 'desk_citas',
    nombre: 'Citas y Andenes',
    descripcion: 'Programación de slots de llegada, control de patio de remolques y tiempos de estadía.',
    icono: 'rv_hookup',
    nivel: 1,
    orden_menu: 3,
    tiene_interfaz: true,
    ruta_ui: '/wms/citas-andenes',
    tiene_permiso: true,
    meta: {
      badge: 'Slots / Patio',
      badgeColor: 'teal',
      statLabel: 'Llegadas programadas',
      statValue: '8 unidades en espera',
      theme: 'teal',
      gradient: 'linear-gradient(145deg, #a7f3d0 0%, #0d9488 55%, #115e59 100%)',
      shadow: '0 10px 25px -4px rgba(13, 148, 136, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000004',
    parent_id: null,
    codigo: 'desk_ajustes',
    nombre: 'Ajustes',
    descripcion: 'Ajustes de merma, diferencias de inventario, reclasificaciones de estado y autorizaciones.',
    icono: 'balance',
    nivel: 1,
    orden_menu: 4,
    tiene_interfaz: false,
    ruta_ui: '/wms/ajustes',
    tiene_permiso: true,
    meta: {
      badge: 'Auditoría',
      badgeColor: 'indigo',
      statLabel: 'Por autorizar',
      statValue: '3 folios pendientes',
      theme: 'indigo',
      gradient: 'linear-gradient(145deg, #c7d2fe 0%, #6366f1 55%, #4338ca 100%)',
      shadow: '0 10px 25px -4px rgba(99, 102, 241, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000005',
    parent_id: null,
    codigo: 'desk_salidas',
    nombre: 'Salidas',
    descripcion: 'Picking por olas, packing, validación de bultos, cartas porte y despacho logístico expedito.',
    icono: 'local_shipping',
    nivel: 1,
    orden_menu: 5,
    tiene_interfaz: false,
    ruta_ui: '/wms/salidas',
    tiene_permiso: true,
    meta: {
      badge: 'Picking',
      badgeColor: 'orange',
      statLabel: 'En surtido activo',
      statValue: '24 pedidos en curso',
      theme: 'orange',
      gradient: 'linear-gradient(145deg, #fed7aa 0%, #ea580c 55%, #9a3412 100%)',
      shadow: '0 10px 25px -4px rgba(234, 88, 12, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000006',
    parent_id: null,
    codigo: 'desk_reportes',
    nombre: 'Reportes',
    descripcion: 'Trazabilidad completa, KPIs de rotación ABC, reportes de estadía fiscal y exportación consolidada.',
    icono: 'analytics',
    nivel: 1,
    orden_menu: 6,
    tiene_interfaz: false,
    ruta_ui: '/wms/reportes',
    tiene_permiso: true,
    meta: {
      badge: 'BI & Excel',
      badgeColor: 'sky',
      statLabel: 'Cierre disponible',
      statValue: 'Auditoría mensual lista',
      theme: 'cyan',
      gradient: 'linear-gradient(145deg, #bae6fd 0%, #0891b2 55%, #0f766e 100%)',
      shadow: '0 10px 25px -4px rgba(8, 145, 178, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000007',
    parent_id: null,
    codigo: 'desk_cobranza',
    nombre: 'Cobranza',
    descripcion: 'Cálculo de días de estadía, tarifas por posición tarima, maniobras de descarga y servicios de valor.',
    icono: 'payments',
    nivel: 1,
    orden_menu: 7,
    tiene_interfaz: true,
    ruta_ui: '/wms/cobranza',
    tiene_permiso: false, // BLOQUEADO PARA COORDINADOR DE AUDITORÍA (Capa 2)
    meta: {
      badge: 'Tarifas',
      badgeColor: 'emerald',
      statLabel: 'Facturación periodo',
      statValue: '$148,200 MXN',
      theme: 'emerald',
      gradient: 'linear-gradient(145deg, #a7f3d0 0%, #10b981 55%, #047857 100%)',
      shadow: '0 10px 25px -4px rgba(16, 185, 129, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000008',
    parent_id: null,
    codigo: 'desk_cargos_extra',
    nombre: 'Cargos Extra',
    descripcion: 'Registro de maniobras especiales, etiquetado y servicios adicionales con tarifas pactadas.',
    icono: 'price_change',
    nivel: 1,
    orden_menu: 8,
    tiene_interfaz: true,
    ruta_ui: '/wms/cargos-extra',
    tiene_permiso: true,
    meta: {
      badge: 'Servicios',
      badgeColor: 'amber',
      statLabel: 'Maniobras especiales',
      statValue: '12 folios hoy',
      theme: 'amber',
      gradient: 'linear-gradient(145deg, #fef3c7 0%, #d97706 55%, #78350f 100%)',
      shadow: '0 10px 25px -4px rgba(217, 119, 6, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000009',
    parent_id: null,
    codigo: 'desk_integraciones',
    nombre: 'Integraciones Externas',
    descripcion: 'Conectores API en tiempo real con SAP ERP, Oracle SCM, aduanas, Mercado Libre y transportistas.',
    icono: 'sync_alt',
    nivel: 1,
    orden_menu: 9,
    tiene_interfaz: true,
    ruta_ui: '/wms/integraciones',
    tiene_permiso: true,
    meta: {
      badge: 'EDI / REST',
      badgeColor: 'purple',
      statLabel: 'Disponibilidad APIs',
      statValue: '99.98% Uptime',
      theme: 'purple',
      gradient: 'linear-gradient(145deg, #e9d5ff 0%, #9333ea 55%, #581c87 100%)',
      shadow: '0 10px 25px -4px rgba(147, 51, 234, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000010',
    parent_id: null,
    codigo: 'desk_configuracion',
    nombre: 'Configuración',
    descripcion: 'Topología del almacén, zonificación por temperatura, perfiles de acceso y terminales de radiofrecuencia.',
    icono: 'settings_suggest',
    nivel: 1,
    orden_menu: 10,
    tiene_interfaz: false,
    ruta_ui: '/wms/configuracion',
    tiene_permiso: false, // BLOQUEADO PARA COORDINADOR DE AUDITORÍA (Capa 2)
    meta: {
      badge: 'Admin',
      badgeColor: 'slate',
      statLabel: 'Topología general',
      statValue: '12 naves operativas',
      theme: 'slate',
      gradient: 'linear-gradient(145deg, #cbd5e1 0%, #475569 55%, #0f172a 100%)',
      shadow: '0 10px 25px -4px rgba(71, 85, 105, 0.45)'
    }
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000011',
    parent_id: null,
    codigo: 'desk_ayuda',
    nombre: 'Ayuda',
    descripcion: 'Manuales operativos, soporte técnico de terminales Honeywell/Zebra y base de conocimientos.',
    icono: 'help_outline',
    nivel: 1,
    orden_menu: 11,
    tiene_interfaz: true,
    ruta_ui: '/wms/ayuda',
    tiene_permiso: true,
    meta: {
      badge: 'Soporte',
      badgeColor: 'blue',
      statLabel: 'Base de conocimiento',
      statValue: 'Documentación v4.8',
      theme: 'blue',
      gradient: 'linear-gradient(145deg, #bfdbfe 0%, #2563eb 55%, #1e3a8a 100%)',
      shadow: '0 10px 25px -4px rgba(37, 99, 235, 0.45)'
    }
  },
  // Submódulos Anidados para Inventario
  {
    modulo_id: '10000000-0000-0000-0000-000000000012',
    parent_id: '10000000-0000-0000-0000-000000000001',
    codigo: 'desk_inv_existencias',
    nombre: 'Existencias en Racks',
    descripcion: 'Consulta multialmacén de existencias por rack, nivel, posición y tarima LPN.',
    icono: 'grid_view',
    nivel: 2,
    orden_menu: 1,
    tiene_interfaz: true,
    ruta_ui: '/wms/inventario/existencias',
    tiene_permiso: true
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000013',
    parent_id: '10000000-0000-0000-0000-000000000001',
    codigo: 'desk_inv_lotes',
    nombre: 'Lotes y Caducidades (FEFO)',
    descripcion: 'Control estricto de fechas de vencimiento, alertas preventivas y cuarentenas.',
    icono: 'event_busy',
    nivel: 2,
    orden_menu: 2,
    tiene_interfaz: true,
    ruta_ui: '/wms/inventario/lotes',
    tiene_permiso: true
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000014',
    parent_id: '10000000-0000-0000-0000-000000000001',
    codigo: 'desk_inv_conteos',
    nombre: 'Conteos Cíclicos',
    descripcion: 'Programación de rondas de conteo ciego rotativo ABC y conciliación de diferencias.',
    icono: 'fact_check',
    nivel: 2,
    orden_menu: 3,
    tiene_interfaz: true,
    ruta_ui: '/wms/inventario/conteos-ciclicos',
    tiene_permiso: true
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000015',
    parent_id: '10000000-0000-0000-0000-000000000001',
    codigo: 'desk_inv_kardex',
    nombre: 'Kárdex de Movimientos',
    descripcion: 'Pista de auditoría forense de entradas, salidas, mermas y reubicaciones.',
    icono: 'history',
    nivel: 2,
    orden_menu: 4,
    tiene_interfaz: true,
    ruta_ui: '/wms/inventario/kardex',
    tiene_permiso: true
  },
  // Submódulos Anidados para Recibo
  {
    modulo_id: '10000000-0000-0000-0000-000000000016',
    parent_id: '10000000-0000-0000-0000-000000000002',
    codigo: 'desk_rec_asn',
    nombre: 'ASN y Pre-alertas',
    descripcion: 'Validación de avisos de embarque de proveedores previo al arribo físico.',
    icono: 'mark_email_read',
    nivel: 2,
    orden_menu: 1,
    tiene_interfaz: true,
    ruta_ui: '/wms/recibo/asn',
    tiene_permiso: true
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000017',
    parent_id: '10000000-0000-0000-0000-000000000002',
    codigo: 'desk_rec_tarimas',
    nombre: 'Generación de Tarimas LPN',
    descripcion: 'Tarjeo ciego, cubicaje, estiba y etiquetado industrial con código GS1-128.',
    icono: 'qr_code_2',
    nivel: 2,
    orden_menu: 2,
    tiene_interfaz: true,
    ruta_ui: '/wms/recibo/tarimas',
    tiene_permiso: true
  },
  // Submódulos Anidados para Salidas
  {
    modulo_id: '10000000-0000-0000-0000-000000000018',
    parent_id: '10000000-0000-0000-0000-000000000005',
    codigo: 'desk_sal_olas',
    nombre: 'Olas de Picking',
    descripcion: 'Planificación y agrupación de pedidos por transportista, ruta y hora de corte.',
    icono: 'waves',
    nivel: 2,
    orden_menu: 1,
    tiene_interfaz: true,
    ruta_ui: '/wms/salidas/olas',
    tiene_permiso: true
  },
  {
    modulo_id: '10000000-0000-0000-0000-000000000019',
    parent_id: '10000000-0000-0000-0000-000000000005',
    codigo: 'desk_sal_packing',
    nombre: 'Mesas de Empaque y Báscula',
    descripcion: 'Validación de contenido por peso, impresión de Waybills y sellos de seguridad.',
    icono: 'package_2',
    nivel: 2,
    orden_menu: 2,
    tiene_interfaz: true,
    ruta_ui: '/wms/salidas/packing',
    tiene_permiso: true
  }
];

// Mapeo enriquecido para módulos móviles
const MOVIL_MODULES_BASE = [
  // Nivel 1: Categorías
  {
    modulo_id: '20000000-0000-0000-0000-000000000001',
    parent_id: null,
    codigo: 'mob_recibos',
    nombre: 'RECIBOS',
    icono: 'inbox',
    nivel: 1,
    orden_menu: 1,
    tiene_interfaz: false,
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000002',
    parent_id: null,
    codigo: 'mob_movimientos',
    nombre: 'MOVIMIENTOS INTERNOS',
    icono: 'refresh-cw',
    nivel: 1,
    orden_menu: 2,
    tiene_interfaz: false,
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000003',
    parent_id: null,
    codigo: 'mob_inventario',
    nombre: 'INVENTARIO',
    icono: 'layout-grid',
    nivel: 1,
    orden_menu: 3,
    tiene_interfaz: false,
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000004',
    parent_id: null,
    codigo: 'mob_picking',
    nombre: 'SURTIDO / PICKING',
    icono: 'shopping-cart',
    nivel: 1,
    orden_menu: 4,
    tiene_interfaz: false,
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000005',
    parent_id: null,
    codigo: 'mob_batch',
    nombre: 'BATCH DE TAREAS & INDUCCIÓN',
    icono: 'boxes',
    nivel: 1,
    orden_menu: 5,
    tiene_interfaz: false,
    badgeTag: 'LOTE / LÍNEA',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000006',
    parent_id: null,
    codigo: 'mob_putwall',
    nombre: 'PUT-TO-WALL & WALL OPERATIVO',
    icono: 'grid',
    nivel: 1,
    orden_menu: 6,
    tiene_interfaz: false,
    badgeTag: 'PARED ACTIVA',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000007',
    parent_id: null,
    codigo: 'mob_packing',
    nombre: 'PACKING & EMPAQUETADO',
    icono: 'package-check',
    nivel: 1,
    orden_menu: 7,
    tiene_interfaz: false,
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000008',
    parent_id: null,
    codigo: 'mob_salidas',
    nombre: 'SHIPPING & SALIDAS',
    icono: 'send',
    nivel: 1,
    orden_menu: 8,
    tiene_interfaz: false,
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000009',
    parent_id: null,
    codigo: 'mob_manuf',
    nombre: 'MANUFACTURA & VAS',
    icono: 'cpu',
    nivel: 1,
    orden_menu: 9,
    tiene_interfaz: false,
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Recibo
  {
    modulo_id: '20000000-0000-0000-0000-000000000010',
    parent_id: '20000000-0000-0000-0000-000000000001',
    codigo: 'mob_rec_nueva_orden',
    nombre: 'Crear nueva orden',
    descripcion: 'Apertura y registro de entrada ASN',
    icono: 'file-plus',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/recibos/nueva-orden',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000011',
    parent_id: '20000000-0000-0000-0000-000000000001',
    codigo: 'mob_rec_recibir',
    nombre: 'Recibir',
    descripcion: 'Captura de material y bultos ciegos',
    icono: 'package-plus',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/recibos/recibir',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000012',
    parent_id: '20000000-0000-0000-0000-000000000001',
    codigo: 'mob_rec_por_orden',
    nombre: 'Recibir por orden',
    descripcion: 'Validación estricta con remisión/ASN',
    icono: 'clipboard-list',
    nivel: 2,
    orden_menu: 3,
    ruta_ui: '/movil/recibos/por-orden',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000013',
    parent_id: '20000000-0000-0000-0000-000000000001',
    codigo: 'mob_rec_buscar',
    nombre: 'Buscar orden',
    descripcion: 'Consulta y trazabilidad de ingresos',
    icono: 'file-search',
    nivel: 2,
    orden_menu: 4,
    ruta_ui: '/movil/recibos/buscar',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000014',
    parent_id: '20000000-0000-0000-0000-000000000001',
    codigo: 'mob_rec_anexos',
    nombre: 'Agregar anexos e imágenes',
    descripcion: 'Evidencias fotográficas, sellos y precintos',
    icono: 'package-search',
    nivel: 2,
    orden_menu: 5,
    ruta_ui: '/movil/recibos/anexos',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Movimientos Internos
  {
    modulo_id: '20000000-0000-0000-0000-000000000015',
    parent_id: '20000000-0000-0000-0000-000000000002',
    codigo: 'mob_mov_cambio_loc',
    nombre: 'Cambio de localidad',
    descripcion: 'Reubicación unitaria de tarima o caja',
    icono: 'move',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/movimientos/cambio-localidad',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000016',
    parent_id: '20000000-0000-0000-0000-000000000002',
    codigo: 'mob_mov_cambio_masivo',
    nombre: 'Cambiar todo a otra localidad',
    descripcion: 'Vaciado y transferencia masiva de rack',
    icono: 'truck',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/movimientos/cambio-masivo',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000017',
    parent_id: '20000000-0000-0000-0000-000000000002',
    codigo: 'mob_mov_reubicacion_lpn',
    nombre: 'Reubicación de tarimas LPN',
    descripcion: 'Asignación de posición en racks altos',
    icono: 'boxes',
    nivel: 2,
    orden_menu: 3,
    ruta_ui: '/movil/movimientos/reubicacion-lpn',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Inventario
  {
    modulo_id: '20000000-0000-0000-0000-000000000018',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_solver',
    nombre: 'Problem Solver & Bloqueos por Discrepancia',
    descripcion: 'Bloqueo auto de bin/rack por faltante en picking, empaque incompleto o tote discrepante',
    icono: 'badge-check',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/inventario/problem-solver',
    highlight: true,
    badgeTag: 'SOLVER',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000019',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_consolidar',
    nombre: 'Consolidar paquetes',
    descripcion: 'Compactación de bultos y tarimas parciales',
    icono: 'layers',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/inventario/consolidar',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000020',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_dividir',
    nombre: 'Dividir paquete',
    descripcion: 'Desconsolidación o fraccionamiento LPN',
    icono: 'git-pull-request',
    nivel: 2,
    orden_menu: 3,
    ruta_ui: '/movil/inventario/dividir',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000021',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_ubicacion',
    nombre: 'Comprobación de la ubicación',
    descripcion: 'Validación física y capacidad de posición',
    icono: 'map',
    nivel: 2,
    orden_menu: 4,
    ruta_ui: '/movil/inventario/comprobar-ubicacion',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000022',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_disponibilidad',
    nombre: 'Consulta la disponibilidad',
    descripcion: 'Consulta de existencias, FIFO y caducidades',
    icono: 'boxes',
    nivel: 2,
    orden_menu: 5,
    ruta_ui: '/movil/inventario/disponibilidad',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000023',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_etiqueta',
    nombre: 'Info. de etiqueta',
    descripcion: 'Lectura de código QR/barra e historial',
    icono: 'barcode',
    nivel: 2,
    orden_menu: 6,
    ruta_ui: '/movil/inventario/info-etiqueta',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000024',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_reposicion',
    nombre: 'Reporte de reposición',
    descripcion: 'Solicitudes y alertas de reabastecimiento',
    icono: 'truck',
    nivel: 2,
    orden_menu: 7,
    ruta_ui: '/movil/inventario/reposicion',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000025',
    parent_id: '20000000-0000-0000-0000-000000000003',
    codigo: 'mob_inv_contabilizar',
    nombre: 'Contabilizar localidad',
    descripcion: 'Inventario ciego programado por pasillo',
    icono: 'layout-grid',
    nivel: 2,
    orden_menu: 8,
    ruta_ui: '/movil/inventario/contabilizar',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Surtido / Picking
  {
    modulo_id: '20000000-0000-0000-0000-000000000026',
    parent_id: '20000000-0000-0000-0000-000000000004',
    codigo: 'mob_sal_lista_surtido',
    nombre: 'Lista de surtido (Mono-orden)',
    descripcion: 'Surtir 1 orden individual a la vez paso a paso',
    icono: 'clipboard-list',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/salidas/lista-surtido',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000027',
    parent_id: '20000000-0000-0000-0000-000000000004',
    codigo: 'mob_sal_surtido_multi',
    nombre: 'Surtido multi-orden (Batch Picking)',
    descripcion: 'Surtir N órdenes simultáneamente en carro/totes',
    icono: 'boxes',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/salidas/surtido-multi',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000028',
    parent_id: '20000000-0000-0000-0000-000000000004',
    codigo: 'mob_sal_olas',
    nombre: 'Surtido por Ola (Wave Picking)',
    descripcion: 'Agrupación prioritaria por corte de hora',
    icono: 'layers',
    nivel: 2,
    orden_menu: 3,
    ruta_ui: '/movil/salidas/ola',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000029',
    parent_id: '20000000-0000-0000-0000-000000000004',
    codigo: 'mob_sal_zona',
    nombre: 'Surtido por Zona / Pasillo',
    descripcion: 'Segmentación por estantería o nivel de piso',
    icono: 'map',
    nivel: 2,
    orden_menu: 4,
    ruta_ui: '/movil/salidas/zona',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Batch & Inducción
  {
    modulo_id: '20000000-0000-0000-0000-000000000030',
    parent_id: '20000000-0000-0000-0000-000000000005',
    codigo: 'mob_bat_clasificacion',
    nombre: 'Acomodo y Clasificación de Totes por Línea',
    descripcion: 'Recepción con N totes asignados a carritos/bahías por línea',
    icono: 'truck',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/batch/clasificacion',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000031',
    parent_id: '20000000-0000-0000-0000-000000000005',
    codigo: 'mob_bat_consolidacion',
    nombre: 'Consolidación de Lote de Totes',
    descripcion: 'Agrupación física de totes surtidos previa a inducción en pared',
    icono: 'layers',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/batch/consolidacion',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Put-to-Wall
  {
    modulo_id: '20000000-0000-0000-0000-000000000032',
    parent_id: '20000000-0000-0000-0000-000000000006',
    codigo: 'mob_wall_induccion',
    nombre: 'Inducción de Tarea desde Batch',
    descripcion: 'El Wall solicita o toma una tarea completa proveniente de Batch',
    icono: 'link',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/wall/induccion',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000033',
    parent_id: '20000000-0000-0000-0000-000000000006',
    codigo: 'mob_wall_distribucion',
    nombre: 'Distribución Guiada Tote a Bin (Flujo Estricto)',
    descripcion: 'Tote -> Bin -> pieza a pieza bloqueante hasta liquidar SKU',
    icono: 'layout-dashboard',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/wall/distribucion',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000034',
    parent_id: '20000000-0000-0000-0000-000000000006',
    codigo: 'mob_wall_andon',
    nombre: 'Cambio de Tote por Faltante & Alerta Andón',
    descripcion: 'Retención de Tote discrepante en buffer + disparo de Andón para soporte',
    icono: 'zap',
    nivel: 2,
    orden_menu: 3,
    ruta_ui: '/movil/wall/andon',
    highlight: true,
    badgeTag: 'ANDÓN',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Packing
  {
    modulo_id: '20000000-0000-0000-0000-000000000035',
    parent_id: '20000000-0000-0000-0000-000000000007',
    codigo: 'mob_pack_inteligente',
    nombre: 'Mesa de Empaque Inteligente',
    descripcion: 'Escaneo Tote (mono/multi auto) -> Validación pieza -> Bolsa -> Guía',
    icono: 'zap',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/packing/inteligente',
    highlight: true,
    badgeTag: 'AUTO-DETECT',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000036',
    parent_id: '20000000-0000-0000-0000-000000000007',
    codigo: 'mob_pack_mono',
    nombre: 'Empaque Mono-orden Dedicado',
    descripcion: 'Tote con 1 orden -> producto por producto -> bolsa -> guía',
    icono: 'package',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/packing/mono',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Shipping
  {
    modulo_id: '20000000-0000-0000-0000-000000000037',
    parent_id: '20000000-0000-0000-0000-000000000008',
    codigo: 'mob_sal_crear_envio',
    nombre: 'Crear Envío / Carta Porte',
    descripcion: 'Generación y alta de orden de despacho oficial',
    icono: 'file-text',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/salidas/crear-envio',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000038',
    parent_id: '20000000-0000-0000-0000-000000000008',
    codigo: 'mob_sal_consolidacion_anden',
    nombre: 'Consolidación en Andén / Muelle',
    descripcion: 'Armado de tarimas maestras y precintado',
    icono: 'container',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/salidas/consolidacion-anden',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000039',
    parent_id: '20000000-0000-0000-0000-000000000008',
    codigo: 'mob_sal_envio_rapido',
    nombre: 'Envío Rápido & Cierre de Manifiesto',
    descripcion: 'Cierre de manifiesto de carga y salida de rampa',
    icono: 'check-square',
    nivel: 2,
    orden_menu: 3,
    ruta_ui: '/movil/salidas/envio-rapido',
    tiene_permiso: true
  },

  // Nivel 2: Opciones de Manufactura
  {
    modulo_id: '20000000-0000-0000-0000-000000000040',
    parent_id: '20000000-0000-0000-0000-000000000009',
    codigo: 'mob_manuf_imei',
    nombre: 'Diagnóstico IMEI / Serial',
    descripcion: 'Control de celulares reparados y electrónica',
    icono: 'smartphone',
    nivel: 2,
    orden_menu: 1,
    ruta_ui: '/movil/manufactura/imei',
    tiene_permiso: true
  },
  {
    modulo_id: '20000000-0000-0000-0000-000000000041',
    parent_id: '20000000-0000-0000-0000-000000000009',
    codigo: 'mob_manuf_kitting',
    nombre: 'Órdenes de Ensamble & Kitting',
    descripcion: 'Integración de kits comerciales multiproducto',
    icono: 'layers',
    nivel: 2,
    orden_menu: 2,
    ruta_ui: '/movil/manufactura/kitting',
    tiene_permiso: true
  }
];

class MenuService {
  constructor() {
    this._cachedContext = null;
  }

  /**
   * Resuelve el ID de empresa y de usuario demo en Supabase
   */
  async resolverContextoDemo() {
    if (this._cachedContext) {
      return this._cachedContext;
    }

    try {
      // 1. Intentar llamar función RPC para resolver IDs de demo
      const { data: ids, error: errRpc } = await supabase.rpc('fn_obtener_ids_demo', {
        p_codigo_cliente: DEMO_EMPRESA_CODIGO,
        p_email: DEMO_USUARIO_EMAIL
      });

      if (!errRpc && ids && ids.length > 0) {
        this._cachedContext = {
          empresaId: ids[0].empresa_id,
          usuarioId: ids[0].usuario_id
        };
        return this._cachedContext;
      }
    } catch (err) {
      // Continuar al siguiente método de resolución
    }

    try {
      // 2. Intentar consulta directa (si las políticas RLS lo permiten)
      const { data: emp } = await supabase
        .from('empresas')
        .select('id')
        .eq('codigo_cliente', DEMO_EMPRESA_CODIGO)
        .maybeSingle();

      if (emp?.id) {
        const { data: usr } = await supabase
          .from('empresa_usuarios')
          .select('id')
          .eq('email', DEMO_USUARIO_EMAIL)
          .eq('empresa_id', emp.id)
          .maybeSingle();

        if (usr?.id) {
          this._cachedContext = {
            empresaId: emp.id,
            usuarioId: usr.id
          };
          return this._cachedContext;
        }
      }
    } catch (err) {
      // Manejar gracefully
    }

    return null;
  }

  /**
   * Obtiene el menú WMS para la plataforma solicitada ('escritorio' o 'movil')
   */
  async obtenerMenu(plataforma = 'escritorio') {
    // 1. Intentar llamar RPC fn_obtener_menu_wms_demo directamente
    try {
      const { data: demoMenu, error: errDemoRpc } = await supabase.rpc('fn_obtener_menu_wms_demo', {
        p_plataforma: plataforma,
        p_codigo_cliente: DEMO_EMPRESA_CODIGO,
        p_email: DEMO_USUARIO_EMAIL
      });

      if (!errDemoRpc && Array.isArray(demoMenu) && demoMenu.length > 0) {
        return this._enriquecerMenu(demoMenu, plataforma);
      }
    } catch (err) {
      // Continuar con resolución por IDs
    }

    // 2. Intentar llamar RPC fn_obtener_menu_wms(p_empresa_id, p_usuario_id, p_plataforma)
    const ctx = await this.resolverContextoDemo();
    if (ctx?.empresaId && ctx?.usuarioId) {
      try {
        const { data: menuRpc, error: errRpc } = await supabase.rpc('fn_obtener_menu_wms', {
          p_empresa_id: ctx.empresaId,
          p_usuario_id: ctx.usuarioId,
          p_plataforma: plataforma
        });

        if (!errRpc && Array.isArray(menuRpc) && menuRpc.length > 0) {
          return this._enriquecerMenu(menuRpc, plataforma);
        }
      } catch (err) {
        console.warn('[wms_shell] Error invocando fn_obtener_menu_wms:', err.message);
      }
    }

    // 3. Fallback inteligente y fiel a la semilla oficial de Sandbox
    return this._obtenerMenuBase(plataforma);
  }

  /**
   * Enriquecer los resultados de Supabase con los metadatos visuales del diseño Stitch
   */
  _enriquecerMenu(items, plataforma) {
    const baseList = plataforma === 'movil' ? MOVIL_MODULES_BASE : DESK_MODULES_BASE;
    const baseMap = new Map(baseList.map(m => [m.codigo, m]));

    return items.map(item => {
      const baseItem = baseMap.get(item.codigo);
      return {
        ...item,
        meta: baseItem?.meta || {},
        highlight: baseItem?.highlight || false,
        badgeTag: baseItem?.badgeTag || null,
        // Mantener icono fiel si la bd trae nombre genérico
        icono: baseItem?.icono || item.icono
      };
    });
  }

  /**
   * Fallback que garantiza que la UI se renderice al 100% con la estética exacta
   */
  _obtenerMenuBase(plataforma) {
    if (plataforma === 'movil') {
      return MOVIL_MODULES_BASE;
    }
    return DESK_MODULES_BASE;
  }
}

module.exports = new MenuService();
