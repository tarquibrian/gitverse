# GitVerse · Dirección artística de los escenarios

[Abrir la maqueta interactiva](escenarios.html) · [Diseño de Bit](bit-v1.md) · [Especificación de la aventura](../../GITVERSE.md)

**Una puerta que se recuerda por cómo suena.** Bit oye una parte de la melodía en una cinta del pasado. En el futuro, sus pisadas dibujan la otra. Las dos se oyen juntas en Umbral al sincronizar los ecos. Cada sonido tiene una señal visible equivalente.

En el [MVP](../../GITVERSE.md#alcance-de-la-entrega) Bit camina libremente por Umbral. En Rebobina y Altacielo se mueve un paso por pulsación o toque. Al completar cada puzle se puede ver y oír el eco repetir el recorrido. El [sintetizador](sonido.js) genera los efectos con Web Audio a partir de la primera interacción. Los portales y las transiciones tienen animación propia. Los demás movimientos ambientales de la tabla son propuestas para una ampliación.

## 1. Umbral · Escuchar

![El observatorio y los dos ecos](umbral-v1.png)

Umbral es el único lugar desde el que se ven las dos épocas a la vez. La luz de atardecer entra desde el arco izquierdo y la luz del cielo desde el derecho. La piedra índigo del centro deja destacar a Bit. El arco de salida repite en su puerta la bifurcación de la bufanda.

- **Comienzo.** Bit aparece en el círculo central. Los pasos dejan un rastro breve de luz. Al pisar el cuadrado o el rombo se ilumina la placa hasta que Bit se aleja.
- **Una grabación.** Cada vez que un eco llega, se ilumina la mitad correspondiente del símbolo central. El resto del tiempo se apaga. El jugador puede observar el ciclo completo sin abrir el mapa.
- **Dos grabaciones.** Si los pulsos se alternan, las mitades responden por turnos. Cuando coinciden, una línea de luz desciende hasta el círculo de Bit. La imagen muestra ese instante. La puerta se abre al cumplir las condiciones de la misión en `main`.

## 2. Rebobina · Recordar

![Un reproductor de casetes da una pista sobre la primera tecla del suelo](rebobina-v1.png)

Una sala de recreativas al cerrar. La pantalla de tubo y las dos bobinas son el centro de atención. Máquinas, taburetes y plantas encuadran el suelo. El sol bajo dibuja franjas en un lateral, lejos de las teclas. El mismo timbre de cinta acompaña la placa ámbar al volver a Umbral.

**Puzle.** Una cinta en la esquina superior derecha muestra cinco símbolos. Bit entra desde el arco por el pasillo central y camina de una tecla a otra. El primer símbolo coincide con el último, como una cinta que regresa al inicio.

| Posición | Izquierda | Derecha |
| --- | --- | --- |
| Arriba | Estrella ✦ | Luna ☾ |
| Abajo | Nota ♪ | Rayo ϟ |

La secuencia es **estrella → nota → rayo → luna → estrella**. Cada acierto hace avanzar la cinta. Una nota incorrecta se ilumina en rojo y Bit conserva los pasos correctos. Se puede ocultar la pista para intentarlo de memoria.

**Resultado.** Bit vuelve con el recorrido de la cinta. La placa cuadrada recibe el eco ámbar en el primer tiempo. El número de pasos del puzle y el compás de la puerta son independientes.

## 3. Altacielo · Anticipar

![Las losetas suspendidas entre la terraza de Bit y el cristal de salida](altacielo-v1.png)

Los arcos del observatorio reaparecen en piedra blanca. Las islas y el dirigible se concentran en los bordes. La pasarela de vidrio oscuro mantiene la silueta de Bit visible sobre las nubes. De la terraza al cristal, cada rombo iluminado se convierte en una huella.

**Puzle.** Cruzar un tablero de cinco columnas y tres filas. Empezar en el centro inferior y terminar en el centro superior, bajo el cristal. Se deben pisar las quince losetas una vez cada una con movimientos horizontales o verticales. El primer paso enseña la regla al dejar un rombo sólido. Se permite deshacer un paso o reiniciar la ruta. El cristal queda reservado para el final. No hay caídas ni pérdida de progreso de la otra época.

**Resultado.** La ruta llega a Umbral como eco cian en el tercer tiempo. Con ambos recorridos logrados, la puerta sigue sin abrirse. Los dos símbolos de la puerta muestran el desfase que el jugador debe resolver al reunir las historias.

<details>
<summary>Comprobación de diseño y soluciones</summary>

Al enumerar las rutas que visitan las quince posiciones sin repetir ninguna y respetan inicio y destino aparecen exactamente dos. Son imágenes especulares. Las dos se probaron en la maqueta.

```text
Salida hacia la izquierda         Salida hacia la derecha

05  06  15  14  13                13  14  15  06  05
04  07  08  09  12                12  09  08  07  04
03  02  01  10  11                11  10  01  02  03
```

Si hay atasco, la primera pista puede ser «Guarda el centro del puente para cambiar de lado». La segunda señala una de las dos esquinas inferiores.

</details>

## 4. Reglas comunes para producción

| Elemento | Umbral | Rebobina | Altacielo |
| --- | --- | --- | --- |
| Referencias de paleta | Índigo `#211944`, lavanda `#C5AFFF` | Ciruela `#38204C`, ámbar `#FFCB55` | Azul `#18335C`, menta `#70F4D5` |
| Silueta clave | Círculo y bifurcación | Cuadrado y dos bobinas | Rombo y torres |
| Movimiento ambiental | Polvo de estrellas | Bobinas y luces de válvulas | Nubes y dirigible |
| Señal de interacción | Mitad de la puerta iluminada | Símbolo en pantalla y placa | Rombo iluminado y rastro |
| Sonido | Acorde con dos voces | Barrido descendente y notas cortas de recreativa | Barrido ascendente y notas de cristal |

En Umbral una línea de luz recorre el borde de cada arco disponible. La entrada del pasado muestra un barrido horizontal y la del futuro, destellos ascendentes. El arco central responde a la mezcla confirmada en `main`. Con movimiento reducido se conservan los nombres, las placas y la luz de la puerta abierta.

- **Escala.** Cámara fija en tres cuartos. Lienzo de 480 × 270 px. Cuadrícula base de 30 × 16 baldosas de 16 px, con 7 px de margen superior e inferior. El personaje ocupa unos 32 px de alto. Los controles y las colisiones siguen los ejes de pantalla.
- **Lectura.** Reservar los tonos marfil y bermellón de mayor contraste para Bit. Separar las señales por forma, brillo y sonido. Mantener las decoraciones animadas en la periferia. Reducir su movimiento al iniciar cada puzle.
- **Capas.** En los puzles, el arco de regreso cubre la figura fija de Bit en la ilustración. Sobre el escenario se dibujan las placas, el rastro y el personaje animado. La sombra de Bit sigue el suelo durante los saltos. Con movimiento reducido, Bit pasa de un destino al siguiente sin animación.
- **Interfaz.** En las dos épocas, reservar el área de juego para el recorrido. Al abrir las cartas o la terminal se pausa la entrada de movimiento. En Umbral, conservar visibles la puerta y sus dos placas durante el ensayo.
- **Continuidad.** Cruzar un arco cambia la ambientación. Cambiar de rama conserva la posición de Bit en Umbral y actualiza las grabaciones. Los portales, las telas y los símbolos de las placas mantienen el mismo significado en ambas ramas.

## 5. Qué permite comprobar la maqueta

Abrir [escenarios.html](escenarios.html) en navegador, con las imágenes de la misma carpeta. Los dos arcos laterales del observatorio permiten entrar en cada puzle. La opción «Solo arte» oculta las zonas de interacción y permite comparar los tres encuadres. La maqueta conserva el avance al cambiar de vista durante la sesión.

El [prototipo integrado](interfaz.html?libre) usa los mismos puzles. Allí «Llevar eco a Umbral» entrega los pasos a la rama activa. En la maqueta, el botón permite probar la otra época.

## 6. Referencias y prompts

Las imágenes de Rebobina y Altacielo se generaron con la herramienta integrada de imágenes de Codex, a partir de [Umbral](umbral-v1.md) y la [lámina de Bit](bit-v1.md).

<details>
<summary>Prompt de Rebobina</summary>

Use case: stylized-concept. Create ONE full-bleed 16:9 landscape in-game screenshot for an original pixel art puzzle RPG called GitVerse. This is the room you discover after walking INSIDE THE LEFT amber portal in image 1. Rebuild the entire setting. Image 1 is the visual reference for the game camera, palette, pixel density, visual hierarchy and scale. Image 2 is the reference only for the one tiny ivory living star player character Bit with red forked scarf. No lettering from either image.
Scene: an atmospheric, warm, late-1980s arcade after closing time. A fully visible, playable, compact single room, meticulously crafted and nostalgic. High 3/4 top-down orthographic RPG camera with screen-aligned tile grid, back wall across top third, walkable floor fills lower two thirds, no horizon. Hand-placed crisp square pixel clusters as if a polished native 480x270 game. No vector shapes, no smooth 3D, no painterly smudge, no isometric.
Hero set piece: a splendid oversized old copper-and-cream tape deck in the middle of the NORTH wall with a transparent cassette window and TWO visible reels. Sitting atop it is one rounded CRT monitor displaying a single bright amber four-pointed star pictogram made of pixels. The chunky deck has tiny amber lamps and an array of silent speakers. Cables snake to the sides. Flank this centerpiece with richly detailed vintage arcade cabinets, stools and potted palms on both edges. Amber pendants, dusty peach sunlight through venetian blinds from the upper left, warm amber/copper trim, muted coral and lavender neon. Midnight-plum shadows unify it with the hub. Keep furnishings against the walls. The small return arch on the left edge offers a glimpse of the deep indigo observatory with stars.
Gameplay focus: A broad quiet dance floor of low-contrast checkerboard tiles in dark indigo and muted violet, open and easy to navigate. Exactly FOUR big isolated floor pads arranged as two columns and two rows, a centered 2 by 2 array, with generous WALKABLE SPACE between all four pads. Each is a metal square pressure plate with a simple large glowing pixel glyph in its center: upper left star, upper right crescent moon, lower left musical note, lower right lightning bolt. ONLY the upper left star pad glows very brightly in honey gold to match the CRT, the others are dimmer. Give a clear path around them. One tiny ivory star creature Bit with black eyes and flying orange-red scarf stands on the open floor BELOW the pads at bottom center, only 11 percent image height. The player's scarf is its most saturated red. Lower corners have a few silhouettes of speakers and cables. Quiet unoccupied perimeter around the pads. Delightful and playful, with strong silhouettes, golden pixel glints. Absolutely no other characters, no UI, no collage, no lettering, no labels, no legible words or numbers, no watermarks.

</details>

<details>
<summary>Prompt de Altacielo</summary>

Use case: stylized-concept. Create ONE full-bleed 16:9 landscape gameplay screenshot, exquisite 2D pixel art from the same original indie puzzle RPG GitVerse. We are now INSIDE the city through the RIGHT cyan portal of image 1. Replace the entire location. Use reference 1 only to match the world behind that right portal, in-game camera, pixel clustering, player scale and gameplay hierarchy. Reference 2 supplies ONLY the single small living star player character Bit. No lettering.
Scene: "Altacielo", a breathtaking bright futuristic floating city above billowing clouds, pearl white art deco towers, slender antennae, turquoise sky rails and hanging gardens on distant flying islands. Sky in the gaps between platforms. Enchanting, airy, slightly wistful. Centerpiece is a completely readable, compact light bridge puzzle. Sunlit, saturated cyan and aquamarine, lavender blue cloud shadows, highlights of jade leaves, dark midnight indigo for playable surfaces. Flat crisp square-pixel art as if a polished native 480x270 game. Strong clear pixel clusters, no vector illustration or blurry painting. Fixed high overhead RPG camera in three quarters looking down at screen-aligned horizontal and vertical grid, never diagonal or isometric.
Precise composition, a single approachable puzzle from bottom toward top centered on the screen: At the bottom center a floating white stone starting terrace with a dark indigo circular inlay. Standing on the inlay is ONE original tiny playable ivory star creature Bit with vermilion scarf and two black pixel eyes, matching reference 2, at most 11 percent screen height. It is the only warm red object. Directly above it, spanning most of the middle half of the screen, a large, PERFECTLY RECTANGULAR GRID of exactly FIFTEEN flat square floating stepping stones in THREE horizontal ROWS OF FIVE. Each row has five equal width panels with narrow clear spaces between. They are real thick levitating dark navy blue glass tiles with a luminous slim teal rim, inset diamond-shaped glyph at each center, no other details on the walking surfaces. The bottom middle stone is lit up in bright mint with a clear hollow diamond to invite the first step. All other tiles are dim. Top-middle stone leads directly to a raised pedestal at the top center with a single luminous floating turquoise rhombus crystal beneath a beautiful white and teal semicircular futuristic arch made of vertical twin spires. The puzzle is fully visible with no occlusion. Keep the strong silhouettes. No rails or lines through puzzle. No extra stepping stones outside this grid.
Frame the sides and the very top only with a few elegant pearl white/CYAN towers and gardens on flying islands, a distant tiny airship, wisps of clouds. Bright daylight, bloom very restrained, small bits of pixel sparkle, delightful sense of scale and wonder, visual emphasis on the dark azure puzzle tiles. Absolutely no UI, no collage, no captions, no lettering, no numbers, no logo, no other characters, no watermark.

</details>
