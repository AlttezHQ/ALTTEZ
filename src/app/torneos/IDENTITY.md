# Identidad de ALTTEZ Torneos

Estado: aprobado por el usuario (decisiones D1 a D8 del plan). Rige para `/torneos/**`, `/t/**`, `/auth/**` y `/` cuando la pantalla pertenezca a Torneos.
Prevalece sobre DESIGN.md y sobre la sección 5 de AGENTS.md en esas rutas.
Los valores de color viven en `src/app/torneos/torneos-tokens.json` y se verifican con `npm run check:tokens`.

## 1. Idea

**La planilla.** Todo organizador de barrio conoce la planilla de partido: papel ordenado, líneas, números claros, nada sobra. Torneos es esa planilla hecha herramienta. Da la misma sensación de control, pero con calidad de transmisión deportiva.

Tres rasgos la hacen reconocible.

| Rasgo | Qué es | Dónde aparece |
|---|---|---|
| **Marcador** | Cifras grandes en JetBrains Mono con números tabulares | Resultados, posiciones, conteos de equipos y partidos, la pantalla final |
| **Línea de cancha** | Una sola línea fina como separador y conector | Divisores de sección, conectores del stepper, tablas. Sin rejillas decorativas |
| **Firma de cobre** | Cobre en un único momento por pantalla | Torneo creado, campeón, paso completado. Nunca en botones de acción |

## 2. Reglas de color

- **Azul es acción.** Botones primarios, enlaces, selección, foco.
- **Cobre es firma.** Máximo un uso por pantalla, solo para logro o marca.
- **Neutros cálidos.** Tinte leve hacia el matiz 75 a 85 (marfil y grafito con calor), croma entre 0.004 y 0.012.
- **Prohibido** `#000`, `#fff` y hex fijos fuera de `torneos-tokens.json`.
- **Estados** (éxito, advertencia, peligro, información) siempre con ícono y texto, nunca solo color.
- Estrategia de color: Restringida en pantallas de trabajo; Comprometida solo en la pantalla final del wizard.

## 3. Temas

Claro y oscuro desde los mismos tokens. Siguen la preferencia del sistema, con selector y valor guardado. Se aplican con `data-theme` en la raíz de Torneos antes de pintar, para evitar el parpadeo. Cada par de color cumple WCAG AA (texto 4.5:1, bordes de control y foco 3:1), verificado por script.

Escena que fija el tema: una organizadora en la oficina del club con el Excel de inscripciones abierto de noche, o junto a la cancha con el celular bajo sol fuerte. Ambas existen, por eso hay dos temas.

## 4. Tipografía

| Uso | Familia | Notas |
|---|---|---|
| Títulos y encabezados | Sora Bold | Solo H1 a H3 |
| Interfaz, formularios, tablas | Inter Regular, Medium, SemiBold | Texto corrido de 65 a 75 caracteres como máximo |
| Cifras y marcadores | JetBrains Mono | `font-variant-numeric: tabular-nums` |

Escala fija en rem, razón 1.2: 12, 14, 16, 20, 24, 32. Mínimo 12px para texto; las etiquetas en mayúscula de 9 a 11px desaparecen. Campos de formulario a 16px en móvil para evitar el zoom automático. Se dejan de cargar Manrope y Geist.

## 5. Espacio, forma y profundidad

- Escala de 4px: 4, 8, 12, 16, 24, 32, 48, 64. El ritmo varía entre secciones; el mismo margen en todas partes es monotonía.
- Radios: 8px en controles, 12px en paneles. Sin esquinas de 20px.
- Profundidad por borde y superficie, no por sombra en el tema oscuro; sombra mínima en el claro.
- Sin glassmorphism, sin degradados de texto, sin tarjetas dentro de tarjetas, sin franjas de color en los bordes.
- Íconos lineales de 2px, esquinas redondeadas.

## 6. Contrato de página

Toda ruta de Torneos usa el mismo esqueleto.

1. `PageHeader` con una sola `h1`, línea superior opcional (migas o sección) y acciones a la derecha.
2. Contenedor con margen lateral de 16px (móvil), 24px (tablet) y 32px (escritorio), ancho máximo de 1280px.
3. En escritorio, menú lateral. En menos de 1024px, barra inferior con "Más".
4. Contenido en una columna por defecto. Un panel lateral solo si cabe sin recortar ni tapar controles, medido por el ancho de su contenedor.
5. Todo lo que no cabe se apila o scrollea dentro de su propio contenedor, nunca recorta.

## 7. Componentes y estados

Cada componente base existe una sola vez, en `src/app/torneos/ui/` (fase 2), y trae todos sus estados: normal, hover, foco visible, activo, deshabilitado, cargando, error, éxito y vacío.

Botón, campo, selector, casilla, interruptor, diálogo, pestañas, tabla, insignia de estado, estado vacío, esqueleto, aviso. Objetivos táctiles de al menos 44px. Los estados vacíos enseñan qué hacer, no dicen "no hay nada".

## 8. Movimiento

De 150 a 250 ms, curva ease-out (quart). Solo para comunicar un cambio de estado. Sin coreografías de carga. `prefers-reduced-motion` respetado en toda la aplicación (`MotionConfig reducedMotion="user"`).

## 9. Texto de la interfaz

- Español neutro, tuteo, en minúscula de oración ("Guardar y continuar", no "Guardar Y Continuar").
- Lenguaje del deporte: jornada, grupo, clasificados, fixture. Sin jerga de software.
- Un solo formato de fecha: corta "1 mar 2027", larga "lunes 1 de marzo de 2027". Siempre desde `utils/dateOnly.ts`.
- Los errores dicen qué pasó y cómo arreglarlo, junto al campo.
- Sin rayas largas ni `--`.

## 10. Lo que cambia respecto a las reglas anteriores

| Antes | Ahora |
|---|---|
| AGENTS.md: Torneos solo oscuro | Claro y oscuro |
| DESIGN.md: Manrope única, Inter prohibida | Sora, Inter y JetBrains Mono en Torneos |
| `--color-bronce` resuelto a azul; `PALETTE.bronce` cobre real | Azul = `action`; cobre = `signature`. Se elimina el nombre `bronce` en la fase 2 |
| Azul en unas pantallas, cobre en otras para la acción | Azul siempre |
| Hex y `style={{}}` de color en componentes | Solo tokens; lint en la fase 2 |

## 11. Verificación

- `npm run check:tokens` falla si algún par pierde su contraste mínimo.
- La fase 2 añade una regla de lint que prohíbe color fijo en `app/torneos`.
- Cada ruta migrada pasa `impeccable audit` en ambos temas a 360, 390, 768, 1024 y escritorio.
