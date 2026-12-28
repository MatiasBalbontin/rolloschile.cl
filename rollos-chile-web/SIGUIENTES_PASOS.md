# Siguientes Pasos — Lanzamiento Rollos Chile (`rolloschile.cl`)

Checklist ordenado para retomar la sesión y dejar **Rollos Chile** en producción (GitHub + Supabase + Vercel + Cloudflare + GitHub Actions).

---

## Estado Actual (Completado)
- [x] Frontend MVP en `rollos-chile-web/` (`React 18+` + `TypeScript` estricto + `Vite`).
- [x] Diseño Apple Light Glassmorphism + tokens en `src/styles/tokens.css` y precios con **IVA incluido**.
- [x] Vistas `/`, `/catalogo`, `/producto/:sku`, `/seguimiento` y `/contacto` con fallback en `src/data/mockData.ts`.
- [x] Esquema Supabase en `supabase/schema.sql` (proveedores de productos, logística y servicios, costos históricos, pedidos, `order_events`, RLS y RPC `get_public_order_tracking`).
- [x] Automatización en `scripts/check_stock.py` (`--dry-run` validado) y `.github/workflows/stock-check.yml`.
- [x] Documentación operativa para agente/operador en `OPERACION_AGENTE.md`.
- [x] Compilación verificada con `npx tsc --noEmit` y `npm run build`.

---

## Paso 1 — Crear repositorio en GitHub y hacer primer push
- [ ] Crear un repositorio nuevo vacío en GitHub (ej. `rollos-chile-web`), sin README ni `.gitignore`.
- [ ] Ejecutar en `rollos-chile-web/`:
  ```powershell
  cd C:\Users\matia\OneDrive\Escritorio\RollosCH\rollos-chile-web
  git init
  git add .
  git commit -m "feat: MVP Rollos Chile B2B con catálogo, seguimiento y control de stock"
  git branch -M main
  git remote add origin https://github.com/TU-USUARIO/rollos-chile-web.git
  git push -u origin main
  ```

---

## Paso 2 — Configurar Supabase
- [ ] Crear proyecto en [supabase.com](https://supabase.com) (región recomendada: `sa-east-1` São Paulo).
- [ ] Ir a **SQL Editor → New Query**, pegar el contenido de `supabase/schema.sql` y ejecutar (**Run**).
- [ ] Verificar en **Table Editor** las tablas (`providers`, `products`, `provider_products`, `purchase_price_history`, `service_fee_schedules`, `orders`, `order_items`, `order_events`, `supplier_checks`) y los datos semilla (`9` SKUs, `RC-00104`, `RC-00105`).
- [ ] Copiar credenciales desde **Project Settings → API**:
  - `Project URL` → `VITE_SUPABASE_URL` / `SUPABASE_URL`
  - `anon / public` → `VITE_SUPABASE_ANON_KEY`
  - `service_role` (solo backend/scripts) → `SUPABASE_SERVICE_ROLE_KEY`

---

## Paso 3 — Conectar repositorio a Vercel y desplegar
- [ ] En [vercel.com](https://vercel.com), ir a **Add New → Project** e importar el repositorio de GitHub.
- [ ] Confirmar configuración:
  - **Framework Preset:** `Vite`
  - **Build Command:** `npm run build`
  - **Output Directory:** `dist`
- [ ] Cargar variables de entorno en Vercel:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_ANON_KEY`
  - `VITE_WHATSAPP_NUMBER` (`56994388261` o número definitivo sin `+`)
- [ ] Hacer clic en **Deploy** y validar en la URL `*.vercel.app` las rutas `/catalogo`, `/producto/RC-RT-8080` y `/seguimiento` (incluyendo recarga F5 para confirmar `vercel.json`).

---

## Paso 4 — Apuntar `rolloschile.cl` desde Cloudflare a Vercel
- [ ] En Vercel (**Project Settings → Domains → Add**), agregar `rolloschile.cl` y `www.rolloschile.cl`.
- [ ] En **Cloudflare → DNS → Records**:
  - Registro `A` para `@` → `76.76.21.21` (recomendado iniciar en *DNS only* hasta emitir SSL en Vercel, luego pasar a Proxied con **SSL/TLS → Full (strict)**).
  - Registro `CNAME` para `www` → `cname.vercel-dns.com`.
- [ ] Confirmar que `https://rolloschile.cl` cargue con certificado SSL válido.

---

## Paso 5 — Configurar Secrets y probar GitHub Actions
- [ ] En GitHub (**Settings → Secrets and variables → Actions → New repository secret**), cargar:
  - `SUPABASE_URL`
  - `SUPABASE_SERVICE_ROLE_KEY`
  - `SMTP_HOST`
  - `SMTP_PORT` (`587`)
  - `SMTP_USER`
  - `SMTP_PASSWORD`
  - `ALERT_EMAIL`
- [ ] Ir a **Actions → Control de Stock cada 3 días → Run workflow** y verificar recepción de correo y registro en `supplier_checks`.

---

## Paso 6 — Cierre y Puesta en Marcha Comercial
- [ ] Actualizar correos reales de proveedores, costos de compra en `purchase_price_history` y precios/stock finales en `products` desde Supabase.
- [ ] Probar flujo completo en móvil y desktop: `/` → `/catalogo` → `/producto/RC-RT-8080` → **Pedir por WhatsApp**.
- [ ] Probar `/seguimiento` con `RC-00104` (botón **Copiar** y enlace a Bluexpress) y `RC-00105`.
