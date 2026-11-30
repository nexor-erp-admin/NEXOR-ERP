const path = require('path');
const menuService = require('../../services/menuService');

class MovilHomeController {
  async renderMovil(req, res) {
    try {
      res.sendFile(path.join(__dirname, 'views', 'movil.html'));
    } catch (error) {
      res.status(500).send('Error cargando el entorno móvil WMS');
    }
  }

  async getMenuData(req, res) {
    try {
      const modules = await menuService.obtenerMenu('movil');
      res.json({
        success: true,
        user: {
          nombre: 'Control Interno 2',
          email: 'controlinterno2@gersalogistics.com.mx',
          rol: 'Coordinador de Auditoría',
          empresa: 'GERSA Logistics (Demo Sandbox)',
          codigoCliente: 'EMP-SANDBOX-01',
          cedis: 'CEDIS Norte | Muelle 04',
          terminal: 'Zebra TC26'
        },
        modules
      });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async checkAccess(req, res) {
    try {
      const { codigo } = req.params;
      const modules = await menuService.obtenerMenu('movil');
      const modulo = modules.find(m => m.codigo === codigo);

      if (!modulo) {
        return res.status(404).json({
          success: false,
          error: 'Módulo móvil no disponible.'
        });
      }

      if (!modulo.tiene_permiso) {
        return res.status(403).json({
          success: false,
          error: 'Acceso denegado: No cuentas con permisos para este módulo. Consulta a tu administrador.'
        });
      }

      return res.json({ success: true, modulo });
    } catch (error) {
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new MovilHomeController();
