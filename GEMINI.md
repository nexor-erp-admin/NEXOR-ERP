# REGLAS MAESTRAS DE ARQUITECTURA — NEXOR WMS (SAAS B2B)

1. **Multi-Tenant Estricto (`empresa_id` + RLS):**
   - Toda tabla operativa en Supabase/PostgreSQL debe incluir `empresa_id` (UUID), políticas RLS activas y llaves únicas compuestas `(empresa_id, codigo)`.
   - Ningún cliente puede ver ni consultar datos de otra empresa.
2. **Sistema Modular y Feature Flags:**
   - Cada módulo (estándar o exclusivo a la medida) valida dinámicamente en frontend y backend (API) que la empresa tenga ese módulo contratado y activo.
   - Los módulos exclusivos de un cliente deben permanecer ocultos e inaccesibles para el resto de empresas.
3. **Aislamiento de Código (Microcirugía):**
   - Cada módulo vive exclusivamente en `src/modules/<nombre_modulo>/`.
   - Prohibido modificar o resumir archivos de otros módulos ya funcionales.
   - Para conectar un módulo nuevo, solo se agrega su línea `app.use(...)` en `server.js`.
4. **Flujo de Entornos:**
   - Todo desarrollo ocurre en la rama `sandbox` o `feature/<modulo>`, jamás directamente en `main`.