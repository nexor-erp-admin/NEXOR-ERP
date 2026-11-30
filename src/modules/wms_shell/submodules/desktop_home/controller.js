const path = require('path');
const menuService = require('../../services/menuService');

class DesktopHomeController {
  async renderDesktop(req, res) {
    try {
      res.sendFile(path.join(__dirname, 'views', 'desktop.html'));
    } catch (error) {
      res.status(500).send('Error cargando el entorno de escritorio WMS');
    }
  }

  async getMenuData(req, res) {
    try {
      const modules = await menuService.obtenerMenu('escritorio');
      res.json({
        success: true,
        user: {
          nombre: 'Control Interno 2',
          email: 'controlinterno2@gersalogistics.com.mx',
          rol: 'Coordinador de Auditoría',
          empresa: 'GERSA Logistics (Demo Sandbox)',
          codigoCliente: 'EMP-SANDBOX-01',
          sede: 'Sede México Central (DIV-01)'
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
      const modules = await menuService.obtenerMenu('escritorio');
      const modulo = modules.find(m => m.codigo === codigo);

      if (!modulo) {
        // Capa 1: Módulo no activo o inexistente para la empresa
        return res.status(404).json({
          success: false,
          error: 'Módulo no disponible para esta organización.'
        });
      }

      if (!modulo.tiene_permiso) {
        // Capa 2: Rol sin permiso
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

module.exports = new DesktopHomeController();
