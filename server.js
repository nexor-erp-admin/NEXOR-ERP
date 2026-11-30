const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config({ path: `.env.${process.env.NODE_ENV || 'sandbox'}` });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'src/public')));

// Verificación de estado del servidor SaaS
app.get('/', (req, res) => {
    res.send(`
    <div style="font-family: sans-serif; padding: 2rem;">
      <h1>🟢 NEXOR WMS SaaS B2B Activo</h1>
      <p>Entorno: <strong>${process.env.NODE_ENV || 'sandbox'}</strong></p>
      <p>Arquitectura Multi-Tenant y Modular lista.</p>
    </div>
  `);
});

// ========================================================
// ZONA DE ENCHUFES MODULARES (MICROCIRUGÍA SAAS)
// ========================================================
// app.use('/api/super-admin', require('./src/modules/super_admin/routes'));
// app.use('/api/inventario', require('./src/modules/inventario_base/routes'));
app.use('/wms', require('./src/modules/wms_shell'));

app.listen(PORT, () => {
    console.log(`[NEXOR WMS] Servidor corriendo en puerto ${PORT} | Entorno: ${process.env.NODE_ENV || 'sandbox'}`);
});