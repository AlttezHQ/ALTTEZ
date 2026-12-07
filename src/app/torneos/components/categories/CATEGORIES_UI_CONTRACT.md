# UI Contract — Categorías ALTTEZ

## Densidad operativa
- La pantalla presenta un único flujo de lectura vertical y categorías como filas operativas.
- La franja de estados muestra conteos compactos y se adapta al ancho disponible.
- Las métricas usan cuatro columnas en escritorio y dos en móvil.
- Las acciones se mantienen visibles, con cuatro columnas en pantallas amplias y dos en móvil.

## Jerarquía visual
- `PageContainer` + `PageHeader` proporcionan los márgenes, el ancho y el único `h1`.
- El encabezado reúne el título, el resumen del torneo y la búsqueda, los filtros y la acción primaria.
- Cada fila conserva nombre, estado con insignia accesible, cuatro métricas, actividad, aviso operativo y las cuatro acciones.
- Las filas se separan con líneas sutiles; no usan gradientes, bordes tintados, tarjetas anidadas ni efectos decorativos.

## Estados y color
- `categoryStateTheme.ts` asocia cada estado operativo con un tono Badge y un icono.
- El tono nunca es la única señal: cada estado tiene icono y texto.
- Las acciones principales usan el azul de los componentes de UI; el cobre no se usa para botones.
- Superficies, texto, divisores, foco y bordes usan exclusivamente tokens `--tz-*`.

## Interacción y accesibilidad
- Buscar filtra por nombre; Filtros conserva orden, enfoque de alertas y limpieza.
- Los conteos por estado siguen filtrando y se indican con `aria-pressed`.
- Los botones usan componentes UI con foco visible y objetivos táctiles de al menos 44px.
- El nombre largo de una categoría o un partido puede envolver, sin recortar los controles.
- Las acciones de categoría y de alerta conservan sus destinos existentes.

## Responsive
- La vista conserva una sola columna de categorías a 360px y no desplaza horizontalmente la página.
- La franja de estados se envuelve; no fuerza una cuadrícula de tarjetas ni scroll horizontal.
- Las acciones nunca se recortan: pasan a dos columnas en anchos reducidos.
