# Bit · Guía de personaje v1

**Bit es una estrella pequeña que intenta volver a casa siguiendo los rastros de luz que deja al caminar.** Es curioso, se toma un segundo para pensar cuando algo sale mal y celebra con un salto breve. Se expresa con los ojos, la postura y la bufanda.

![Lámina de Bit con vistas, gestos y ecos](bit-v1.png)

## Qué se reconoce al jugar

- **Silueta.** Una punta alta, dos salientes cortos por lado, ojos verticales oscuros, manos pequeñas y dos pies separados. La cabeza ocupa algo más de la mitad de la altura. La espalda se reconoce por la ausencia de ojos.
- **Bufanda.** Dos puntas de distinto largo se separan desde el mismo nudo. Repiten la forma de la puerta de Umbral y hacen visible el movimiento. En reposo flotan hacia la derecha. Al caminar quedan atrás con un ligero retraso.
- **Control.** La estrella marfil con bufanda bermellón siempre responde al jugador, incluso al cambiar de rama. Los ecos de color reproducen recorridos. Al pausar una captura, el jugador debería poder señalar a quién controla.
- **Expresión.** Al investigar, Bit se inclina hacia el rastro. Durante una paradoja concentra la mirada y acerca las manos. Cuando las dos placas coinciden, cierra los ojos en arco y da un saltito. Los gestos acompañan lo que sucede. La información sobre el conflicto sigue disponible en el panel.

## Prueba de reposo

![Animación. A la izquierda, el eco ámbar. En el centro, Bit. A la derecha, el eco cian.](bit-reposo-v1.gif)

La prueba reúne a los tres personajes para comparar su lectura. En la partida, cada eco aparece según los recorridos y el compás. El círculo, las placas, las partículas y la iluminación se dibujan aparte.

| Figura | Color base | Acento | Forma en el suelo |
| --- | --- | --- | --- |
| Bit | Marfil `#FFF6D9` | Bufanda `#F4512C` con luz `#FF893B` | Círculo |
| Eco del arcade | Ámbar `#FFCB55` | Cobre `#AF452F` | Cuadrado |
| Eco de la ciudad | Menta `#70F4D5` | Turquesa `#149DA3` | Rombo |

Los colores identifican a cada grabación y su procedencia. Las ramas se identifican por su nombre en el mapa. El mismo eco puede aparecer en distintas ramas.

### Hoja de sprites para el prototipo

[PNG transparente de reposo frontal](bit-reposo-v1.png) · 768 × 120 px · 16 columnas × 3 filas · celdas de 48 × 40 px sin separación. Numeración desde cero, por filas.

| Animación | Fotogramas inclusivos | Reproducción |
| --- | --- | --- |
| `bit.idle.sur` | 0–15 | 8 fps, bucle de 2 s |
| `eco.ambar.idle.sur` | 16–31 | 8 fps, bucle de 2 s |
| `eco.cian.idle.sur` | 32–47 | 8 fps, bucle de 2 s |

- La figura mide entre 32 y 33 px de alto. El espacio libre lateral permite ondear la bufanda sin mover el centro de los pies.
- En cada celda, el punto de apoyo es `(24, 35)` desde la esquina superior izquierda, justo debajo de la última fila de los pies. En Phaser corresponde a `setOrigin(0.5, 0.875)`. Probar una zona de colisión de 10 × 6 px centrada entre los pies. La bufanda no activa placas.
- Usar coordenadas enteras, escalado sin suavizado y brillo en una capa independiente. La vista previa está ampliada cinco veces. Los valores de la tabla corresponden al PNG.
- Comprobación técnica realizada sobre la hoja de sprites. Las 48 celdas tienen contenido distinto, conservan la misma línea de apoyo y dejan margen transparente en los cuatro bordes. Falta probarlas dentro del mapa jugable de 480 × 270.

## Caminar por Umbral

La [hoja de pasos](bit-pasos.svg) usa la misma cuadrícula de 48 × 40 y la misma línea de apoyo que el reposo. Hay cuatro fotogramas por fila para frente, espalda y perfil izquierdo. El perfil derecho se obtiene por reflexión. El cambio de cuadro depende de la distancia recorrida. Las huellas y la iluminación de las placas se dibujan por separado.

La posición se mide en los pies. Al cambiar de rama se conserva esa posición y una franja de luz recorre el escenario. Al desbloquear la puerta, Bit da un salto corto. Con movimiento reducido, se omiten los pasos animados, las huellas, la franja y el salto. La rama y las acciones disponibles siguen indicadas por texto.

## Próximas poses

| Prioridad | Movimiento | Criterio visual |
| --- | --- | --- |
| 1 | Investigar y grabar | Bit se inclina y aparece la primera huella en el suelo. Al preparar un cambio se marca el rastro elegido. |
| 2 | Anclar | Al confirmar, una chispa sale del nudo hacia el mapa. |
| 3 | Resolver el compás | Al coincidir las dos placas, las puntas de la bufanda se elevan. |

## Origen de los recursos

La [referencia de Umbral](umbral-v1.md) sirvió de base para la lámina de personaje, generada con la herramienta de imágenes integrada de Codex. La lámina es una referencia artística. El perfil dibujado mira a la izquierda. La hoja de reposo se dibujó por separado en una cuadrícula de píxeles y el GIF reproduce sus fotogramas.

<details>
<summary>Prompt de la lámina de personaje</summary>

Use case: stylized-concept. Create a landscape 3:2 premium pixel-art character model sheet for the indie puzzle game GitVerse. Reference: use only the tiny luminous ivory playable hero in the lower center of the supplied image, and its two echoes, as the source designs. Replace the environment entirely with a beautifully art-directed clean character reference on deep midnight indigo, very subtle sparse star pixels and a few thin muted periwinkle pixel separators. Concept art of one original hero, Bit. Crisp pixel art with visible square pixel clusters, deliberately limited palette, 2D orthographic, flat controlled 3-tone shading with amber rim, tiny elliptical pixel shadow, soft restrained halo. No vector drawing, no painterly gradients, no 3D. Match the original silhouette: cute small incandescent ivory living star, one high point at top of its head and two very short points on each side like the reference, two dark vertical black oval pixel eyes, no mouth, tiny mitten arms, tiny separated boot feet, no clothes except a single bold vermilion-orange scarf that waves in two tapered tails like a fork in a path. Its head is just over half of its height.
Precise visual hierarchy and spacious editorial layout. Top left title “BIT” in large off-white custom pixel lettering with tiny “GITVERSE” in lavender above it. Left 43 percent: one very large and readable front-facing full-body idle Bit, heroic friendly, scarf tails flowing right. Below it a row of six small square color swatches (ivory, pale gold, orange, vermilion, inky indigo, turquoise). Right 57 percent: three evenly spaced compact rows, each with three smaller poses of the same exact Bit, generous negative space. Top row heading “VISTAS” with exactly three FULL BODY sprites, front, right profile, back, same proportions, feet on the same baseline, absolutely no eyes on the back. Middle row heading “GESTOS” with three head and scarf portraits: inquisitive tilt, focused eyes, delighted closed happy curved pixel eyes. Bottom row heading “ECOS” with three FULL BODY sprites in a line: active ivory Bit with vermilion scarf over a thin circle ring at the feet, a fully amber tinted echo with a floating pixelated square near its feet, a fully cyan-mint tinted echo with a floating pixelated diamond near its feet. The echoes keep the same face and silhouette and wear monochrome scarves, with small fading pixel particles. Accurate restrained lettering. Only include these exact five texts: “GITVERSE”, “BIT”, “VISTAS”, “GESTOS”, “ECOS”. No other writing or decoration, no logos, no UI, no watermark, no anatomy labels or extra poses.

</details>
