# Base UI de ALTTEZ Torneos

Cada componente existe una sola vez aquí. Las pantallas importan de `src/app/torneos/ui` y no repiten estilos en línea.
Galería para revisar todos los estados: `/torneos/ui-kit` (solo en desarrollo o modo demo).

## Cuándo usar cada uno

- `Button`: `primary` es la acción principal (una por vista), `secondary` y `ghost` acompañan, `danger` destruye. `loading` bloquea clics y conserva el ancho. `asChild` envuelve un `<a>` o `Link`.
- `Field` con `Input`, `Textarea`, `NativeSelect`: conecta etiqueta, ayuda y error. Sin `Field`, usa `aria-label`. El `<select>` es nativo a propósito, por móvil.
- `Checkbox` y `Switch` traen su propia etiqueta. Casilla para elegir, interruptor para algo que se aplica al instante.
- `Dialog`: exige `title` y `description`. Bajo 640px es una hoja inferior. Acciones en `DialogFooter`.
- `Tabs`: `TabsList` exige `aria-label`. Scrollea dentro de su contenedor.
- `Badge`: estado corto, siempre con ícono o punto y texto. `Notice`: mensaje en línea (`status` o `alert` según el tono).
- `EmptyState`: enseña el siguiente paso y trae la acción principal. `Skeleton` y `Spinner`: carga.
- `Table*`: scroll propio con foco por teclado. Las cifras usan `numeric`.

## Reglas de tokens

- Color, radio, espacio, tipografía, movimiento y fuentes salen de `var(--tz-*)` (`torneos-tokens.css`).
- Transparencias con `color-mix(in oklch, var(--tz-x) 14%, transparent)`.
- Objetivos táctiles de 44px (`--tz-control-height`). Campos a 16px para que el móvil no haga zoom.
- Foco visible: anillo de 2px en `--tz-focus`. Un estado nunca depende solo del color.

## Color estricto

`src/app/torneos/ui/` es ruta estricta de `node scripts/check-torneos-colors.mjs`: cero colores literales (hex, `rgb()`, `hsl()`, `white`, `black`), sin excepción de línea base.
