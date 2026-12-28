# Sistema de Diseño — Rollos Chile (`rolloschile.cl`)

## 1. Dirección Estética
**Minimalismo industrial limpio inspirado en Apple (Light Glassmorphism)**.
- Fondos claros de alta respiración (`#F5F5F7` base, `#FFFFFF` superficie elevada).
- Superficies translúcidas con `backdrop-filter: blur(16px) saturate(160%)` y bordes sutiles de 1px (`rgba(15, 23, 42, 0.08)`).
- Cero gradientes saturados de IA, cero emojis como iconos; iconografía técnica SVG de trazo uniforme (`1.5px`).
- Todo elemento decorativo sirve a la legibilidad técnica (medidas, núcleos, materiales, compatibilidad).

## 2. Paleta de Alto Contraste (WCAG 2.1 AA)
| Token | Valor | Uso | Contraste sobre `#FFFFFF` / `#F5F5F7` |
|---|---|---|---|
| `--rc-bg` | `#F5F5F7` | Fondo principal de página | — |
| `--rc-surface` | `#FFFFFF` | Tarjetas sólidas, inputs, tablas | — |
| `--rc-glass` | `rgba(255, 255, 255, 0.78)` | Superficies translúcidas (cards, barra sticky) | — |
| `--rc-border` | `rgba(15, 23, 42, 0.10)` | Bordes sutiles de tarjetas y divisores | — |
| `--rc-border-strong` | `rgba(15, 23, 42, 0.22)` | Bordes de inputs y controles activos | — |
| `--rc-ink` | `#111827` | Títulos y texto principal | **17.7:1** (AAA) |
| `--rc-ink-secondary` | `#374151` | Subtítulos y descripciones | **10.3:1** (AAA) |
| `--rc-muted` | `#4B5563` | Metadatos técnicos y labels | **7.5:1** (AAA) |
| `--rc-accent` | `#0369A1` | CTA primario, enlaces, foco | **5.9:1** (AA+) |
| `--rc-accent-hover` | `#075985` | Hover CTA primario | **7.4:1** (AAA) |
| `--rc-on-accent` | `#FFFFFF` | Texto sobre CTA primario | **5.9:1** (AA+) |
| `--rc-success` | `#15803D` | Indicador de stock inmediato | **5.1:1** (AA) |

## 3. Escala Tipográfica
- **Familia**: `"Helvetica Neue", Helvetica, Arial, -apple-system, BlinkMacSystemFont, sans-serif`
- **Suavizado**: `-webkit-font-smoothing: antialiased`
- **Escala fluida (`clamp`)**:
  - Display / Hero `h1`: `clamp(2rem, 4.2vw, 3.25rem)`, `line-height: 1.08`, `letter-spacing: -0.03em`, `font-weight: 700`
  - Sección `h2`: `clamp(1.5rem, 2.8vw, 2.25rem)`, `line-height: 1.15`, `letter-spacing: -0.025em`, `font-weight: 700`
  - Subtítulo / Card `h3`: `1.125rem` (18px), `line-height: 1.3`, `letter-spacing: -0.015em`, `font-weight: 600`
  - Cuerpo base: `1rem` (16px), `line-height: 1.55`, `max-width: 65ch`
  - Ficha técnica / spec: `0.875rem` (14px), `line-height: 1.45`

## 4. Espaciado y Layout
- Contenedor máximo: `1200px`, padding lateral `clamp(16px, 4vw, 32px)`.
- Ritmo vertical de secciones: `clamp(48px, 7vw, 88px)`.
- Radio de bordes: `20px` (paneles/cards principales), `12px` (inputs y sub-bloques), `999px` (botones pill y filtros).
- Objetivos táctiles mínimos: `44px × 44px` en todos los botones, filtros y campos.

## 5. Accesibilidad y Movimiento
- `:focus-visible` con anillo de `3px solid #0369A1` y `outline-offset: 2px`.
- Transiciones `180ms cubic-bezier(0.22, 1, 0.36, 1)` solo en `transform`, `box-shadow`, `background-color`, `border-color`.
- `@media (prefers-reduced-motion: reduce)` desactiva transiciones y desplazamientos en hover.
- Cero cambios de layout (CLS = 0): alturas estables, grillas CSS explícitas, sin inyección tardía de fuentes externas bloqueantes.
