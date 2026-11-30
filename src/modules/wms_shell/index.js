const express = require('express');
const router = express.Router();

const desktopHomeRoutes = require('./submodules/desktop_home/routes');
const movilHomeRoutes = require('./submodules/movil_home/routes');
const menuService = require('./services/menuService');

// Redirección base del shell WMS
router.get('/', (req, res) => {
  res.redirect('/wms/desktop');
});

// Enchufes de submódulos aislados
router.use('/desktop', desktopHomeRoutes);
router.use('/movil', movilHomeRoutes);

// Endpoint unificado de consulta de menú para el Shell
router.get('/api/menu', async (req, res) => {
  try {
    const plataforma = req.query.plataforma || 'escritorio';
    const modules = await menuService.obtenerMenu(plataforma);
    res.json({
      success: true,
      empresa: 'EMP-SANDBOX-01',
      usuario: 'controlinterno2@gersalogistics.com.mx',
      plataforma,
      modules
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Endpoint de verificación de permisos (Capa 1 y Capa 2)
router.get('/api/access/:codigo', async (req, res) => {
  try {
    const { codigo } = req.params;
    const plataforma = req.query.plataforma || 'escritorio';
    const modules = await menuService.obtenerMenu(plataforma);
    const modulo = modules.find(m => m.codigo === codigo);

    if (!modulo) {
      return res.status(404).json({
        success: false,
        error: 'Módulo no disponible para esta organización.'
      });
    }

    if (!modulo.tiene_permiso) {
      return res.status(403).json({
        success: false,
        error: 'Acceso denegado: No cuentas con permisos para este módulo. Consulta a tu administrador.'
      });
    }

    res.json({ success: true, modulo });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
