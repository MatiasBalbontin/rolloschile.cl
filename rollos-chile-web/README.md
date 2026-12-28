# Rollos Chile (`rolloschile.cl`) — MVP B2B

Catálogo B2B minimalista de rollos térmicos, etiquetas de envío/retail, etiquetas industriales, ribbons, cintas y sellos MINSAL con cotización directa por WhatsApp y seguimiento público de pedidos.

Todos los precios publicados incluyen **IVA incluido** y permiten emitir **Factura Electrónica DTE (33)** o Boleta.

---

## Estructura del proyecto

```text
rollos-chile-web/
├── .env.example
├── .gitignore
├── .github/workflows/stock-check.yml
├── OPERACION_AGENTE.md
├── README.md
├── index.html
├── package.json
├── public/
│   ├── rc-favicon.svg
│   └── images/
├── scripts/
│   ├── check_stock.py
│   └── requirements.txt
├── src/
│   ├── App.tsx
│   ├── components/
│   ├── data/mockData.ts
│   ├── lib/supabase.ts
│   ├── pages/
│   └── styles/
│       ├── tokens.css
│       └── global.css
├── supabase/schema.sql
└── vercel.json
```

---

## 1. Desarrollo local

```bash
npm install
npm run dev
```

Si no defines `.env`, la aplicación funciona en modo fallback cargando datos realistas desde `src/data/mockData.ts` sin errores en consola (incluyendo pedidos demo `RC-00104` y `RC-00105` en `/seguimiento`).

---

## 2. Configurar Supabase

1. Crea un proyecto en [Supabase](https://supabase.com).
2. Abre **SQL Editor** y ejecuta el archivo completo [`supabase/schema.sql`](./supabase/schema.sql).
3. Copia tus credenciales en `.env.local` (basado en `.env.example`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_WHATSAPP_NUMBER`

---

## 3. Probar automatización de stock (`check_stock.py`)

```bash
pip install -r scripts/requirements.txt
python scripts/check_stock.py --dry-run
```

---

## 4. Secrets para GitHub Actions (`.github/workflows/stock-check.yml`)

En tu repositorio de GitHub ve a **Settings → Secrets and variables → Actions** y crea:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASSWORD`
- `ALERT_EMAIL`

---

## 5. Subir a GitHub

```bash
git init
git add .
git commit -m "feat: MVP Rollos Chile B2B con catálogo, seguimiento y control de stock"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/rollos-chile-web.git
git push -u origin main
```

---

## 6. Despliegue en Vercel y dominio `rolloschile.cl` (Cloudflare)

1. Importa el repositorio en **Vercel** (Framework: `Vite`, Build Command: `npm run build`, Output Directory: `dist`).
2. Configura en Vercel las variables de entorno: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_NUMBER`.
3. En **Vercel → Project Settings → Domains**, agrega `rolloschile.cl` y `www.rolloschile.cl`.
4. En **Cloudflare DNS** para `rolloschile.cl`:
   - Crea registro `A` para `@` apuntando a `76.76.21.21` (Proxied o DNS Only según SSL Full Strict).
   - Crea registro `CNAME` para `www` apuntando a `cname.vercel-dns.com`.
