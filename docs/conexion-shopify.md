# Conexión a Shopify — RollosCH

Guía rápida para conectar el tema local con la tienda `sipvju-kc.myshopify.com` sin repetir pasos innecesarios.

## 1. Comando diario (Terminal 1)

Abre PowerShell en la raíz del proyecto y ejecuta:

```powershell
cd C:\Users\matia\OneDrive\Escritorio\RollosCH
shopify theme dev --path theme --store sipvju-kc.myshopify.com --store-password "tuti"
```

> **Importante:** **NO** ejecutes `shopify auth logout` en el uso diario. Tu sesión queda guardada en tu PC; si haces logout tendrás que volver a iniciar sesión en el navegador con tu llave de paso.

Deja esta terminal abierta mientras trabajas.
- **Vista previa local:** `http://127.0.0.1:9292`
- **Admin de la tienda:** `https://sipvju-kc.myshopify.com/admin`

## 2. Trabajar con `agy` (Terminal 2)

Abre una **segunda terminal** en la raíz del proyecto y ejecuta `agy`:

```powershell
cd C:\Users\matia\OneDrive\Escritorio\RollosCH
agy
```

Todo lo que se edite dentro de `theme/` se sincronizará en vivo con la vista previa de la Terminal 1.

## 3. Otros comandos útiles (opcionales)

- **Listar temas de la tienda:**
  ```powershell
  shopify theme list --path theme --store sipvju-kc.myshopify.com
  ```
- **Descargar cambios hechos desde el editor web de Shopify:**
  ```powershell
  shopify theme pull --path theme --store sipvju-kc.myshopify.com
  ```
- **Subir cambios locales a un tema en Shopify:**
  ```powershell
  shopify theme push --path theme --store sipvju-kc.myshopify.com
  ```

## 4. Consultas de datos de la tienda (productos, inventario y pedidos)

Shopify CLI permite consultar (y editar) datos de la tienda usando la Admin GraphQL API sin tocar el código del tema.

1. **Autorizar permisos (una sola vez):**
   ```powershell
   shopify store auth --store sipvju-kc.myshopify.com --scopes read_products,read_inventory,read_orders --json
   ```

2. **Listar los primeros 10 productos:**
   ```powershell
   shopify store execute --store sipvju-kc.myshopify.com --query "{ products(first: 10) { nodes { id title status } } }" --json
   ```

3. **Listar los últimos 10 pedidos:**
   ```powershell
   shopify store execute --store sipvju-kc.myshopify.com --query "{ orders(first: 10, reverse: true) { nodes { id name createdAt displayFinancialStatus displayFulfillmentStatus totalPriceSet { shopMoney { amount currencyCode } } } } }" --json
   ```

*(Si necesitas crear o modificar datos desde la terminal, autoriza los scopes de escritura correspondientes como `write_products` o `write_inventory` y agrega `--allow-mutations` a `shopify store execute`.)*

## 5. Si alguna vez caduca la sesión (`Error 401`)

Solo si aparece un error `401: Service is not valid for authentication`, refresca la sesión así:

```powershell
shopify auth logout
shopify theme dev --path theme --store sipvju-kc.myshopify.com --store-password "tuti"
```
