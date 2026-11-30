# REGLAS MAESTRAS DE ARQUITECTURA — NEXOR WMS (SAAS B2B)

1. **Multi-Tenant Estricto (`empresa_id` + RLS):**
   - Toda tabla operativa en Supabase/PostgreSQL debe incluir `empresa_id` (UUID), políticas RLS (`ENABLE ROW LEVEL SECURITY`) activas y llaves únicas compuestas `(empresa_id, codigo)`.
   - El servidor (`Express`) jamás debe confiar en un `empresa_id` enviado desde el navegador; siempre lo tomará de la sesión autenticada.
   - Ningún cliente puede ver, buscar ni consultar datos de otra empresa.

2. **Sistema Modular Extensible y Permisos en 2 Capas:**
   - El catálogo de módulos (`wms_modulos_catalogo`) soporta crecimiento infinito de módulos principales (ej. Inventario, Recibo, Salidas, Manufactura, Packing, Surtido, Maquila) y árboles profundos de submódulos (`parent_id`).
   - **Capa 1 (Empresa - Feature Flags):** Si `empresa_modulos.activo` es `false` (o es un módulo exclusivo de otro cliente), el módulo o submódulo desaparece por completo de la UI (Escritorio y Móvil) y devuelve `404` en la API.
   - **Capa 2 (Usuario - Roles):** Si la empresa SÍ tiene activo el módulo, pero el usuario tiene `puede_ver = false` en `empresa_usuario_modulos` / `empresa_rol_modulos`, al intentar entrar se muestra el bloqueo: *"Acceso denegado: No cuentas con permisos para este módulo. Consulta a tu administrador"* y la API responde `403`.

3. **Aislamiento Fractal (Microcirugía por Módulo y Submódulo):**
   - Cada módulo principal vive en `src/modules/<modulo>/` y cada submódulo hijo en `src/modules/<modulo>/submodules/<submodulo>/` (y así sucesivamente para sub-submódulos), con sus propias vistas HTML, controladores y rutas.
   - Prohibido modificar, resumir o refactorizar archivos de otros módulos o submódulos hermanos ya existentes.
   - Para conectar un módulo principal nuevo al servidor, únicamente se agrega su línea `app.use(...)` en `server.js` sin alterar el resto del archivo.

4. **Base de Datos y Flujo de Entornos (`Sandbox` -> `Producción`):**
   - Todo cambio de tablas o funciones SQL debe guardarse numerado e idempotente (`IF NOT EXISTS` / `ON CONFLICT`) dentro de `database/migrations/`.
   - Todo desarrollo ocurre exclusivamente en la rama `sandbox` o en ramas `feature/<modulo>`, jamás directamente en `main`.