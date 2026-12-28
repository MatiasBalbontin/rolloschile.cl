# Resumen de Sesión — Rollos Chile (Shopify)

**Fecha:** 2026-12-18  
**Tienda:** `sipvju-kc.myshopify.com` (`Development (cd4cb0-AsusULTRA)`, preview local `http://127.0.0.1:9292`)

---

## 1. Qué se completó en esta sesión

### Identidad Visual B2B Industrial (Apple Light Glassmorphism)
- **Paleta global (`:root`):** migración completa a fondo `#F5F5F7`, superficies cristalinas `rgba(255, 255, 255, 0.78)`, tarjetas `#FFFFFF`, texto principal `#0A0A0A`, secundario `#52525B` y acento industrial `#FF4D00`.
- **Tipografía unificada:** `Barlow` (`--font-display`) para títulos `h1`/`h2` y marca en el header; `IBM Plex Sans` (`--font-body`) con `font-variant-numeric: tabular-nums` para cuerpo, botones, tarjetas y precios.
- **Header flotante único:** se eliminó el header duplicado del Hero y la línea horizontal de `.announcement-bar`. Los 5 enlaces (`Inicio | Rollos Térmicos | Etiquetas Envío y POS | Industriales y Ribbons | Contacto WS`) quedan en una sola línea sin colapsar en `More`.
- **Estética sobria sin clichés de IA:** se reemplazaron las pastillas pastel por *eyebrows* en mayúsculas (`11px`, `letter-spacing: 0.12em`) con marcador cuadrado `#FF4D00` (`6px × 6px`), botones con esquinas técnicas (`border-radius: 6px`), y se eliminó el ícono de destellos (`✦`) en `Cotizar WhatsApp`.
- **Proporciones al 100% y animaciones:** encuadre compacto calibrado al ~90% de densidad visual sobre 100% de zoom en desktop (`html { font-size: 90%; }`, Hero `max-width: 680px`, grid `max-width: 900px`, imagen `156px`, header `max-width: 1080px` y 1 columna en `max-width: 768px`), *split-line reveal* en títulos (`0.8s cubic-bezier(0.16, 1, 0.3, 1)`), subrayado técnico progresivo `2px` `#FF4D00` en `:hover`, conteo tabular en métricas (`24h`, `100%`) y soporte `@media (prefers-reduced-motion: reduce)`.

### Catálogo Rápido e Internas
- **Modal "Explorar catálogo" (Efecto Cine):** expansión `clip-path: circle(...)` en `0.7s` desde el botón, filtros por categoría, botón `← Volver al inicio`, cierre `✕` / `Escape` y soporte de apertura automática vía `?open_catalog=true` o evento `rc:open-catalog`.
- **Páginas internas conectadas:**
  - `/collections/*` → [rollos-collection.liquid](theme/sections/rollos-collection.liquid) (buscador en vivo, ordenamiento, grid 3/4/1 columnas).
  - `/products/[handle]` → [rollos-product.liquid](theme/sections/rollos-product.liquid) (galería, badge DTE, variantes, cantidad, agregar al carrito, WhatsApp, acordeones técnicos y de despacho).
  - `/pages/contacto` → [rollos-contact.liquid](theme/sections/rollos-contact.liquid) (formulario con Empresa/RUT + tarjetas de contacto y DTE).
  - `/cart` y Cart Drawer → [rollos-cart.liquid](theme/sections/rollos-cart.liquid), [cart-products.liquid](theme/snippets/cart-products.liquid), [en.default.json](theme/locales/en.default.json) (traducido al español es-CL, contraste corregido, `Seguir comprando` conectado a `/?open_catalog=true` o al modal).

### Catálogo Real en Shopify Admin
- Se autenticó `shopify store auth` sobre `sipvju-kc.myshopify.com`.
- Se activaron (`ACTIVE`), publicaron en **`Tienda online`** y asignaron los **9 productos** a sus **3 colecciones**:
  - `/collections/rollos-termicos` → 2 productos
  - `/collections/etiquetas-envio-y-pos` → 2 productos
  - `/collections/etiquetas-industriales-y-ribbons` → 5 productos
  - `/collections/all` → 9 productos

---

## 2. Plan Piloto — Carrito de Compras y Logística (Próxima Sesión)

### Fase 1: Carrito B2B y Facturación DTE
1. **Agregar al carrito vía AJAX (`/cart/add.js`):**
   - Interceptar los formularios `.rc-mh-card__form` (Home, Overlay Cine y Colecciones) y `#rc-prod-form` para enviar por `fetch('/cart/add.js')`, actualizar el contador del header y abrir el Cart Drawer automáticamente sin recargar la página.
2. **Datos estructurados para Factura Electrónica (DTE):**
   - Incorporar en el Cart Drawer y en `/cart` un selector `Boleta` / `Factura DTE` usando `attributes[tipo_documento]`, `attributes[rut_empresa]`, `attributes[razon_social]` y `attributes[giro]`, con validación simple de RUT chileno en JS antes de pasar a `/checkout`.
3. **UX de cantidades y cajas:**
   - Controles `−` / `+` directos en el Cart Drawer y `/cart` con actualización instantánea (`/cart/change.js`).

### Fase 2: Logística y Despacho (Chile)
1. **Configuración de zonas en Shopify Admin (`Configuración → Envío y entrega`):**
   - **Región Metropolitana (Santiago):** tarifa plana despacho mismo día (compras antes de las `14:00 hrs`) + opción **Retiro en bodega ($0)**.
   - **Regiones (todo Chile):** definir tarifas por peso/cajas o modalidad **Por pagar (Starken / Chilexpress / Bluexpress)**.
2. **Visibilidad logística en tienda:**
   - Mostrar en `/products/[handle]` y `/cart` la regla de corte horario (`Despacho hoy en Santiago comprando antes de las 14:00 hrs`) y el resumen de envío estimado antes de ir al checkout.

### Fase 3: Pagos y Validación End-to-End
1. **Medios de pago Chile:** revisar/activar pasarela local (Webpay Plus / Mercado Pago / Flow) y transferencia bancaria para compras mayoristas.
2. **Prueba completa (Desktop y Móvil):**
   - Flujo: `Explorar catálogo` o `/collections/*` → `Comprar` → verificar Cart Drawer con atributos DTE → `/cart` → `/checkout` de prueba → confirmar que la orden en Shopify Admin reciba productos, tarifa de envío y datos DTE.
