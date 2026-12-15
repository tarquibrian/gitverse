# GitVerse

**Especificación v1.3 · Las aventuras de Bit · 15 de diciembre de 2026**

Aventura de puzles en pixel art para una persona, en español y en navegador de escritorio. Duración objetivo de 8 a 12 minutos. El jugador aprende las reglas de Git al explorar las consecuencias de sus decisiones. Puede empezar y terminar con cartas, usar la terminal desde la primera plataforma o combinar ambas a su ritmo.

**Poder de Bit.** En el círculo de Umbral, Bit puede dividir una historia en dos líneas de tiempo paralelas. Ambas empiezan con los mismos portales encendidos. Las salas son lugares, las ramas son versiones del mundo. Es posible visitar ambas salas desde una misma rama. El paralelismo describe cómo se bifurca la historia. Una sola persona juega por turnos, sin límite de tiempo.

### Alcance de la entrega

**Una misión completa.** Bit necesita dos ecos para volver a casa. Al terminar, el jugador debería poder explicar qué heredó al crear una rama, qué cambió al integrarla y por qué dos historias pueden requerir una decisión humana. El juego propone un recorrido que enseña estos conceptos y reconoce otras soluciones válidas.

| Incluido en el MVP | Cómo comprobarlo |
| --- | --- |
| Entrada en español, para una persona, desde un enlace público | En una ventana privada se puede empezar desde el patio del castillo, jugar en modo libre o practicar una fusión. Sin cuenta ni instalación. |
| Patio, Umbral, Rebobina y Altacielo | Se completan la secuencia de cinco símbolos y el camino de quince losetas en cualquier orden. En aventura cada grabación se convierte en una edición local al colocarla en su placa. |
| Cartas, terminal, ayuda contextual y mapa | Se puede crear una rama con nombre propio, inspeccionar el efecto de una carta, pasarla a la terminal y seguir con cartas sin duplicar la acción. |
| Integración y recuperación | El jugador puede cancelar un conflicto, reintentarlo y corregir una mezcla desfasada después del commit. El modo libre admite una historia lineal. |
| Continuar y reiniciar | Al recargar se recuperan los anclajes, la rama activa, las ediciones, lo preparado y una posible fusión pendiente. La práctica final se guarda aparte. Reiniciar pide confirmación. |
| Desenlace y aprendizaje | Solo se cruza con ambas rutas sincronizadas y confirmadas en `main`, sin cambios pendientes. El resumen explica el historial real y permite volver a jugar. |
| Demo en AWS | El enlace abre la misión y, al terminar, se solicita la validación del recorrido. Una interrupción del servicio deja disponible el desenlace local y permite reintentar. |

**Límite para una entrega individual.** Bit camina por el patio y por Umbral con límites de suelo y zonas de interacción. En Rebobina camina entre placas y en Altacielo salta entre losetas. Un motor de físicas, la migración a Phaser y TypeScript, la música de fondo, más mundos, cuentas, multijugador, clasificación, tutor de IA y sincronización entre dispositivos quedan fuera de esta entrega. La terminal incluye las operaciones de la tabla de la sección 2. Se posponen `reset`, `restore`, `revert`, `stash`, `rebase`, borrado y renombrado de ramas, remotos y conexión a repositorios reales.

**Qué cuenta como aprendizaje.** Acabar la misión y haber resuelto un conflicto son logros distintos. Si el jugador siguió un camino lineal, el cierre puede invitarle a practicar una fusión. Un conflicto artificial enseñaría una regla equivocada.

### Estado actual

La [demo pública en AWS Amplify](https://gitverse.amplify.app/) permite jugar los tres modos sin iniciar sesión. El navegador guarda el progreso por separado y solicita la verificación en AWS al cruzar el portal. Quedan pendientes las pruebas con jugadores y el video de entrega.

«Nueva partida» usa un espacio libre de Aventura. «Continuar» elige entre los guardados de este navegador y conserva la partida anterior como Aventura 1. Las partidas se guardan desde la primera acción del mundo, al crear la llave.

| Modo | Objetivo |
| --- | --- |
| [Aventura](https://gitverse.amplify.app/docs/arte/interfaz.html?aventura&nueva) | Abre el castillo en `main`, crea dos líneas desde ese commit, deja un eco en cada una e integra ambas historias. |
| [Libre](https://gitverse.amplify.app/docs/arte/interfaz.html?libre) | Conserva las partidas del recorrido original. Permite ganar sin ramas y graba el eco al volver del puzle. |
| [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html) | Empieza con dos grabaciones en ramas divergentes y la fusión pendiente de iniciar. |

Para jugar sin verificación remota abre [index.html](index.html) en tu copia local. La [galería de escenarios](docs/arte/escenarios.html) sigue disponible por separado.

El panel de Umbral evolucionó desde el [primer diseño](docs/arte/interfaz-v1.png) hasta las [cartas ilustradas](docs/arte/cartas.svg) y las pistas de Bit.

### Estado del diseño

| Estado | Decisiones |
| --- | --- |
| Definido para el prototipo | Bit, Umbral, vista fija en tres cuartos, salas de estética retro y futurista, puzles de ecos, una misión con desenlace, cartas y terminal intercambiables, ayuda contextual y reglas de Git coherentes. |
| Por calibrar jugando | Duración, cantidad de cartas visibles y momento de ofrecer una pista. Los 8 a 12 minutos son un objetivo de diseño. |
| Referencia visual disponible | [Bit y sus ecos](docs/arte/bit-v1.md), con lámina de personaje, paleta, gestos y hoja de sprites de reposo frontal. |
| Escenarios | [Dirección artística de los tres mundos](docs/arte/escenarios-v1.md) y [maqueta interactiva de los puzles](docs/arte/escenarios.html). Las fichas de arte también contienen ideas para versiones posteriores. |
| Interfaz publicada | [Cartas, terminal, mapa y compás](https://gitverse.amplify.app/) con ramas propias, puzles enlazados, fusiones y desenlace según el historial. |
| Publicado | [Repositorio en GitHub](https://github.com/tarquibrian/gitverse) y [demo en Amplify](https://gitverse.amplify.app/). |
| Pendiente de entrega | Probar con principiantes y personas con experiencia, grabar el video y enviar los enlaces. |

## 1. El encargo

**«La puerta de casa necesita tres presencias. Haz que tus dos ecos pisen las placas al mismo tiempo y cruza tú por el centro».**

Bit es una pequeña estrella con bufanda naranja. Tras abrir el castillo, Bit descubre en Umbral una puerta que necesita dos voces. Cada sala revela una placa. Puede encender cualquiera de ellas al pisarla, pero se apaga en cuanto se aleja. Necesita construir un mecanismo que reproduzca dos recorridos mientras él está ante la puerta.

![Bit y sus ecos en el instante de la sincronización](docs/arte/umbral-v1.png)

*El concepto muestra el resultado. Al comenzar solo aparece Bit. [Ficha de arte](docs/arte/umbral-v1.md).*

**Identidad de Bit.** La estrella marfil conserva su bufanda bermellón en todas las líneas temporales. Las dos puntas de la bufanda repiten la bifurcación de la puerta. En aventura las siluetas identifican ramas visitadas. Los ecos aparecen como notas de color sobre las placas. La [guía de personaje](docs/arte/bit-v1.md) incluye la [prueba animada de reposo](docs/arte/bit-reposo-v1.gif) y la especificación de los fotogramas.

**Primero se juega.** El patio tiene una puerta de entrada. Su cerradura revela la primera plataforma y permite confirmar la llave en `main`. La puerta central del interior es la salida a casa y exige ambas grabaciones sincronizadas. Los [fondos del castillo](docs/arte/escenarios-v2.md) dejan las marcas laterales en una capa interactiva.

**Líneas paralelas.** La carta «Abrir línea» sugiere un nombre editable y activa «Viajar al crear». Al entrar en una rama nueva, Bit conserva su posición. Al moverse revela la silueta de la rama que dejó. Puedes entrar en cualquiera de las dos salas. Cuando vuelves con una toma, «Dejar mi eco» te lleva a la placa y aplica la grabación. También puedes llegar caminando y pulsar E.

**Historia de Bit.** La canción que guía a Bit a casa se interrumpe en el patio. Cada [escena](docs/arte/relato.js) muestra qué observa y qué se le ocurre probar. En Umbral descubre que puede crear líneas paralelas desde la llave. Rebobina y Altacielo admiten ambos órdenes. Si surge un conflicto real, Bit relaciona las versiones de `pulso.txt` con el problema musical. Al sincronizar ambos ecos en `main`, reconoce la canción y puede cruzar.

Las viñetas se muestran al descubrir cada escena con la guía activa. Se puede avanzar, retroceder o saltar. «? → Historia de Bit» permite repasar las escenas descubiertas incluso sin guía. Leer no mueve a Bit, no resuelve puzles y no genera comandos. El registro de lectura pertenece a cada aventura y se guarda fuera del historial de acciones.

La escritura progresiva reserva el espacio de la página completa. La puntuación marca las pausas y las vocales guían los gestos y tonos de Bit. «Ver texto» revela la página sin avanzar y «Repetir» reproduce solo esa página. Cambiar de viñeta, cerrar el diálogo u ocultar el juego detiene la lectura. Las acciones de inicio siguen disponibles durante el diálogo. El lector de pantalla recibe el texto entero una vez por página. Con movimiento reducido se omiten la escritura, los gestos animados y los tonos de voz. La guía de acciones y la terminal siempre muestran sus mensajes de inmediato.

**Acompañamiento opcional.** La [guía](docs/arte/tutorial.js) usa los archivos y los ancestros de cada rama para sugerir el siguiente paso. «Ver misión» muestra qué grabaste, qué puedes colocar y qué conservan otras ramas. «Pista» explica la acción. «Ver cartas y terminal» mantiene las dos formas de practicar Git. En el modo libre, el tutorial enseña primero a pisar una placa y regresar al círculo.

El navegador guarda la preferencia del tutorial por separado para cada aventura y el modo libre. Las respuestas, las pistas y las pisadas quedan fuera del historial que valida el servidor. Reiniciar la aventura vuelve a ofrecer la introducción.

Los objetivos en pantalla hablan de Bit y su mundo, por ejemplo «Deja un eco en la placa ámbar». Los nombres de Git se ven en las cartas y la terminal. Las instrucciones técnicas de este documento sirven para diseñar y comprobar la misión. La partida evita exigir al jugador que reproduzca una lista de comandos.

### Cuándo puede volver Bit a casa

1. Una grabación válida del arcade activa el cuadrado ámbar. Otra de la ciudad activa el rombo cian.
2. En un ciclo de cuatro tiempos, cada eco llega a su placa una vez y ambos coinciden en el mismo tiempo. Vale cualquiera de los cuatro. El propio juego reproduce el ciclo, sin exigir reflejos ni oído musical.
3. En aventura se exigen dos grabaciones independientes confirmadas en ramas distintas de `main` desde el commit de entrada. La versión confirmada de `main` contiene ambas grabaciones y la partitura sincronizada. No quedan ediciones pendientes ni una fusión abierta.
4. El jugador elige «Cruzar el portal». Bit vuelve a casa y el resumen explica los pasos que condujeron al desenlace.

**Historia al cruzar.** El [resumen interactivo](docs/arte/desenlace.js) reconstruye la partida en el navegador. El gráfico conserva los números originales y los padres de los commits alcanzables desde `main`. El total incluye «Silencio» y, en la práctica, las dos grabaciones iniciales. Cada punto revela la rama de creación y el mensaje de ese momento. Si `main` avanzó hasta un commit ya creado, el gráfico muestra el destino y la explicación distingue el avance de la creación. Las ramas que quedaron fuera de la integración siguen en el mapa general.

El desenlace conserva la misma prioridad que el verificador. Un conflicto resuelto se reconoce incluso si el último paso fue un avance rápido. También distingue la fusión automática, el avance rápido en `main` y la historia lineal. La explicación local sigue disponible mientras se valida la partida. Explorar los puntos no ejecuta comandos ni envía datos.

**El juego evalúa el resultado y permite ensayar.** En una rama de trabajo se puede hacer la prueba completa. El regreso a casa se activa desde `main` porque Umbral usa esa versión para su puerta real. Es una regla narrativa. Los nombres de las ramas de trabajo, el orden de visita y el número exacto de comandos no determinan la victoria.

## 2. Qué controla el jugador

Las [reglas de los fantasmas](docs/fantasmas.md) explican qué ocurre al dejar una línea con trabajo pendiente y al volver a integrar ambas grabaciones.

### Una sala, dos tipos de viaje

| Acción | Resultado observable | Equivalencia |
| --- | --- | --- |
| Atravesar el arco izquierdo o derecho | Bit viaja a una sala para construir un recorrido. El nombre de la rama no cambia. | Trabajar en una parte del proyecto. |
| Abrir una línea | Aparece un acceso con nombre en el anclaje de origen elegido. Hasta entrar, Bit sigue en la misma historia. | `git branch` |
| Cambiar de línea | En aventura la silueta permanece en el punto de salida. Cambian los recorridos y la partitura disponibles. | `git switch` |
| Ensayar un recorrido | El eco reproduce el trazo. Se puede corregir antes de guardarlo. | Editar y probar localmente. |
| Marcar una versión para conservarla | El mapa muestra lo que entraría en el siguiente anclaje. | `git add` |
| Crear un anclaje | El mapa añade un punto con el mensaje elegido. Solo avanza la rama activa. | `git commit` |
| Traer cambios de otra historia | La vista previa muestra origen, destino y qué se puede incorporar. | `git merge` |

Cada sala conserva su color y su arquitectura en todas las ramas. Los arcos disponibles para grabar un eco se distinguen por su etiqueta y sus luces. Crear dos ramas en el mismo punto deja las dos versiones idénticas. Solo se dibujan historias divergentes cuando los commits las separan.

### Libertad para elegir las ramas

Se pueden elegir los nombres, el orden y el lugar de la integración. La aventura pide que cada eco proceda de una línea independiente. El modo libre permite explorar otros flujos.

| Decisión del jugador | Consecuencia en Umbral | Aprendizaje |
| --- | --- | --- |
| Llama a sus líneas `onda` y `luz` y crea varias copias antes de grabar. | Todas muestran el mismo número de anclaje. Al confirmar el primer recorrido solo avanza la activa. | Crear una rama añade un nombre al historial. |
| Graba un eco en cada línea partiendo de la entrada. | Al reunirlas, las rutas se incorporan y el jugador elige cómo reconciliar los dos cambios de `pulso.txt`. | La relación entre los cambios determina el conflicto. |
| Crea `mezcla` desde `onda` y allí integra `luz`. | Puede experimentar, cancelar la fusión o confirmar. Las dos ramas de origen quedan intactas. Lleva el resultado a `main` cuando esté listo. | La rama activa recibe la integración. |
| Abre la segunda línea después de confirmar el primer eco, partiendo de ese anclaje. | Hereda ese eco. En aventura, la guía propone abrir otra línea desde el commit de entrada. En modo libre puede continuar allí. | El punto de partida importa. |
| En modo libre graba todo en `main` o evita la divergencia. | Aún tiene que resolver los dos puzles, ajustar el compás y confirmar el resultado. Puede ganar. | Sin ediciones incompatibles, la sincronización sigue siendo un puzle del mundo. |

**Mapa y orientación.** El mapa dibuja un punto por anclaje y las conexiones con sus padres. La lista marca la rama activa y permite filtrar los nombres. No hay una cuota de ramas definida por la misión. Una rama extra sin integrar puede quedarse abierta al cruzar la puerta. «Abrir línea» muestra el anclaje de origen y los ecos que heredará. «Viajar al crear» permite entrar inmediatamente. Las ayudas se calculan desde el estado actual, sin exigir nombres concretos.

![Partida con dos recorridos y una tercera rama para integrarlos](docs/arte/mapa-ramas-v1.png)

*En esta partida se crearon 16 ramas contando `main`. El mapa tiene solo cuatro anclajes. Las ramas de trabajo siguen en sus grabaciones originales y `main` ya apunta al dueto.*

**Cierre pedagógico.** Al cruzar, el resumen explica si la historia que llegó a `main` fue lineal, combinó cambios compatibles o incluyó un conflicto resuelto. Quien completó el objetivo sin resolver conflictos puede elegir «Probar solo el final» para practicar uno por separado.

### Espacios y controles

- **Umbral.** Cámara fija desde arriba en tres cuartos. El círculo central está disponible al entrar. Cada placa lateral aparece al entregar la toma válida de su sala. La placa se conserva al cambiar de rama o recargar. El ritmo y la nota dependen de los archivos de la rama activa. E en el círculo central abre el mapa temporal o el compás cuando están disponibles ambos ecos.
- **Plataformas.** En Aventura la posición de los pies activa el panel. El patio ofrece consultas, preparación y commit de la llave. Dentro, cualquier plataforma visible o el círculo habilitan cartas, terminal y mapa. El Compás requiere además las dos rutas. Para colocar una toma se exige su propia placa. El botón «Dejar mi eco» lleva a Bit hasta ella antes de aplicarla. Cancelar el trayecto mantiene la toma disponible.
- **Fuera de las plataformas.** Se puede caminar, consultar la misión, pedir pistas, examinar fantasmas y entrar en las salas o cruzar una puerta abierta. Las pestañas y los atajos de edición se desactivan. «Volver a main» usa el mismo `git switch main` del simulador y conserva las ediciones compatibles. Si hay una fusión pendiente el regreso queda bloqueado. Se puede caminar al círculo para resolverla o cancelarla. La posición y los desbloqueos son reglas del juego. El modo libre y la práctica mantienen acceso continuo al panel.
- **Desplazamiento.** WASD, flechas o un toque en el suelo. E activa la acción que aparece al acercarse. Elegir un portal lleva a Bit hasta el arco y lo activa al llegar. Una nueva dirección o Esc cancelan ese viaje. Las pisadas iluminan las placas momentáneamente, sin modificar la partitura. Al recargar, Bit reaparece en el patio si falta confirmar la llave en main y en el círculo interior en cuanto se confirma. El navegador conserva las grabaciones, las ramas y la última posición de salida de cada línea visitada. Al regresar a una línea, Bit retoma esa posición. Los pasos por la sala quedan fuera del historial de Git y de la verificación en AWS.
- **Rebobina · Arcade.** Entre recreativas y casetes, Bit repite una secuencia de cinco símbolos sobre cuatro placas. Puede consultar la cinta y conservar sus aciertos al equivocarse. El arcade marca el primer tiempo para ensayar la pista ámbar.
- **Altacielo · Pasarela.** Bit cruza una pasarela sobre las nubes. Tiene que pisar las quince losetas una vez cada una, desde el centro inferior hasta el cristal del centro superior. Puede deshacer pasos. La ciudad marca el tercer tiempo para ensayar la pista cian.
- **Grabación.** En las dos salas se empieza con ↑ o W desde el arco o tocando el primer destino. Cada pulsación mueve a Bit un paso. Los aciertos se registran al llegar. En Altacielo, Retroceso o «Deshacer» cancela el salto en curso o retira el último paso. «Repetir eco» reproduce una copia del recorrido completo. En aventura, «Llevar eco a Umbral» conserva la toma y «Dejar mi eco» crea la edición en la placa.
- **Fantasmas interactivos.** Tocar el nombre o pulsar F cerca de una silueta abre una consulta del commit al que apunta su rama. La ficha compara las grabaciones confirmadas con las del commit activo. Si hay varias ramas superpuestas, se puede elegir cuál consultar. Cerrar la ficha conserva la partida sin ejecutar comandos.
- **Proyección.** La partitura controla en qué tiempo se ilumina cada eco en su placa. El cuadrado y el rombo permiten reconocer ambas voces. En aventura, las grabaciones se representan con notas. La rama activa tiene a Bit y cada línea visitada que dejaste tiene como máximo una silueta. Las salidas que coinciden comparten rótulo.
- **Sonido.** Al ensayar en Compás, cada voz se oye en el mismo tiempo en que se ilumina. La mezcla simultánea comparte el mismo instante del reloj de audio. Las repeticiones conservan las notas a menor volumen. V o el altavoz permiten silenciar todo. La preferencia se guarda aparte de las partidas.
- **Viajes.** Al entrar en una sala y regresar a Umbral, un barrido de luz parte del lado de su arco. Las transiciones respetan la opción de movimiento reducido, conservan el control del personaje y dejan la rama activa intacta.
- **Entrada.** Clic o selección con Tab y Enter para los controles. M para el mapa, C para las cartas, T para la terminal y P para el compás. Al escribir en un campo de texto las letras solo introducen texto. Escape permite regresar a las cartas desde la terminal.
- **Legibilidad.** La partitura muestra cuatro casillas, formas y un cursor de reproducción. Todas las pistas necesarias son visuales y textuales.

### Cartas y terminal en el mismo panel

En Umbral, C abre las cartas, T la terminal y M el mapa. La pestaña Compás (P) está disponible al reunir los dos recorridos, incluso si la historia es lineal. El signo de interrogación muestra ayuda general. El icono de información explica la carta elegida o el comando escrito. El botón superior con la rama activa abre el mapa. Tras sincronizar los ecos en `main`, el botón «Cruzar el portal» abre el desenlace de la misión.

Bit indica el siguiente paso en la parte inferior de la escena y distingue los avisos de conflicto de los errores de comando. «Pista» explica el motivo y ofrece abrir la carta, el mapa o el compás sin ejecutar comandos. El indicador de los dos ecos muestra qué grabaciones hay en la rama activa y permite consultar `git status`. Cambiar de pestaña conserva el nombre de rama o el mensaje de anclaje que se está escribiendo en la carta.

1. **Explorar.** Seleccionar una carta muestra qué ocurrirá y el comando exacto con sus parámetros. La selección por sí sola no cambia el mundo. Se eligen ramas o archivos disponibles. Al abrir una línea se puede editar el nombre sugerido. Al confirmar se puede editar el mensaje.
2. **Entender.** El botón «ⓘ» abre una explicación con un ejemplo y el efecto en la partida actual. Funciona con ratón y teclado. Al escribir un comando reconocido se puede abrir la misma ficha desde la terminal.
3. **Actuar.** «Ejecutar» realiza una vez la acción. «Llevar a terminal» solo rellena la línea para revisarla, modificarla o enviarla con Enter. Si ya hay un borrador, se conserva al volver a las cartas y se consulta antes de reemplazarlo.
4. **Observar.** El escenario responde y la terminal registra el comando y su resultado, incluso si se usó una carta. Desde la terminal se puede recuperar un comando anterior para editarlo. El historial de comandos se mantiene separado del grafo de commits.

#### Ejemplo de carta con información desplegada

```text
REUNIR ECOS                             ⓘ
git merge main

Estás en feat/cian. Traerás aquí lo que hay en main.
La línea main seguirá como está.

Las dos historias cambiaron la partitura.
Podrás comparar sus versiones antes de decidir.

[ Ejecutar ]    [ Llevar a terminal ]
```

La advertencia del ejemplo aparece si el estado actual la justifica. Una fusión compatible muestra qué cambiaría. Si la rama ya está incorporada se explica por qué no aparecerá otro punto. Al cambiar argumentos o rama se recalcula la vista previa.

| Carta o consulta | Sintaxis de la terminal del juego | Información disponible |
| --- | --- | --- |
| Estado | `git status` | Distingue cambios locales, preparados y conflictos pendientes. |
| Consultar líneas | `git branch` | Lista las ramas y marca la activa con un asterisco. |
| Abrir línea | `git branch <nombre> [origen]` | Crea una rama desde la elegida o la actual si se omite el origen. Bit permanece en su línea. |
| Viajar al crear | `git switch -c <nombre> [origen]` | Crea una rama y la activa en el mismo paso. |
| Viajar | `git switch <rama>` | Indica a qué línea se viaja y qué ecos se verán allí. |
| Preparar | `git add <archivo> [archivo…]` o `git add .` | Prepara la selección o todas las ediciones locales. |
| Anclar | `git commit -m "mensaje"` | Explica qué se guardará y qué quedará pendiente. |
| Reunir ecos | `git merge <rama>` | Distingue la línea que aporta cambios de la que los recibe. |
| Cancelar | `git merge --abort` | Explica qué ensayo se descartará al recuperar el estado anterior. |
| Historia | `git log` | Recorre los anclajes de la línea activa. El mapa completo muestra también las demás ramas. |

**Ayuda progresiva.** Cada carta resume el efecto y «ⓘ» permite consultar el detalle. Se puede escribir desde la primera plataforma. La terminal ofrece sugerencias de comandos, ramas y archivos. Un error conserva el texto y, cuando reconoce el fallo, propone una corrección sin ejecutarla. Se puede llegar al mismo final usando solo cartas.

**Límite de la simulación.** Las acciones de Git se pueden completar por cualquiera de las dos vías. Moverse, grabar el recorrido y combinar notas siguen siendo acciones del mundo. La terminal interpreta el subconjunto de la tabla en el juego. Los comandos ajenos a la misión se identifican como fuera de alcance, aunque existan en Git. Se puede consultar la ayuda durante una fusión sin interrumpirla.

## 3. Una misión en tres actos

### I. La cerradura del castillo

En el patio, toca «Resolver cerradura» o acércate a la puerta y pulsa E. Toca las tres piezas o usa las teclas 1, 2 y 3. Cada giro es de un cuarto de vuelta en sentido horario. La pieza central recibe la luz desde abajo y debe enviarla a ambos lados. Los dos codos la dirigen hacia arriba. Se puede conectar cualquier lado primero. Hay una pista por estado y ningún límite de tiempo.

Con las dos conexiones activas, «Crear llave» revela la plataforma dorada y modifica `nucleo.txt` en el área de trabajo. Los giros son locales. El historial de la partida sigue registrando solo la acción `nucleo`. Puedes salir sin aplicarla o repetir el circuito desde la ayuda en modo práctica. Preparar y confirmar el archivo en `main` abre la puerta del castillo. Pulsa «Entrar al castillo» para llegar al círculo interior. Cada rama se crea más adelante con su propio comando.

```bash
git add nucleo.txt
git commit -m "Abrir el castillo"
# Entra al castillo y usa el círculo de Umbral.
git switch -c feat/ambar
```

### II. Dos líneas desde el mismo punto

Entra en Rebobina, repite la cinta y vuelve con la grabación. Usa «Dejar mi eco» en el cuadrado. El mundo edita la ruta y el ritmo. Confírmalos.

```bash
git add ambar.ruta pulso.txt
git commit -m "Activar la placa ámbar"
git switch -c feat/cian main
```

Bit permanece en el cuadrado al crear la rama. Al alejarse, ve la silueta de `main` en el círculo y la de `feat/ambar` en el cuadrado. La rama de salida es `feat/ambar`. La referencia que da origen a `feat/cian` es `main`. Desde una plataforma, el mapa (M) muestra esa referencia y el commit de partida registrados por el juego. En Aventura, «Inicio» representa el commit inicial sin ecos y «Llave» el commit compartido de entrada. Seleccionar un punto explica su contenido sin mover la rama activa. Elige Altacielo, cruza la pasarela y deja el eco sobre el rombo. Las salas se pueden resolver en orden inverso y los nombres de las líneas son libres.

```bash
git add cian.ruta pulso.txt
git commit -m "Activar la placa cian"
git merge feat/ambar
```

En el mapa, `main` aún apunta al commit de entrada. Si integraste la primera grabación antes de abrir la segunda línea, «Desde» ofrece el commit de entrada por su referencia de ancestro, por ejemplo `main~1` tras un avance de un commit.

### III. El último compás · 4 minutos

La incorporación de `ambar.ruta` es automática. `cian.ruta` sigue presente. La consola muestra «Dos recorridos disponibles. Falta decidir cuándo se reproducen». El conflicto nace de dos ediciones distintas de la única línea de `pulso.txt` desde el mismo punto de partida. Mientras se resuelve, las dos ramas siguen apuntando a sus commits anteriores y el ensayo usa una vista previa.

| Vista de la consola | Tiempo 1 | Tiempo 2 | Tiempo 3 | Tiempo 4 | Contenido de la línea |
| --- | :---: | :---: | :---: | :---: | --- |
| Base común | · | · | · | · | `-\|-\|-\|-` |
| Actual · feat/cian | · | · | ◆ | · | `-\|-\|C\|-` |
| Entrante · feat/ambar | ■ | · | · | · | `A\|-\|-\|-` |
| Ensayo desfasado | ■ | · | ◆ | · | `A\|-\|C\|-` |
| Una solución | · | · | ■ ◆ | · | `-\|-\|AC\|-` |

**El jugador edita una tercera versión.** Puede comparar los dos lados y seleccionar una casilla por nota. Si conserva los dos tiempos originales, las placas se iluminan por turnos. Al superponer las notas, los ecos coinciden y las dos mitades del símbolo se iluminan. El juego acepta cualquier casilla común y representa las notas superpuestas en orden canónico `AC`.

**Reto de Bit.** Una señal opcional dura cuatro tiempos de 660 ms. Tres golpes dejan un silencio en el segundo o cuarto tiempo para que el jugador mueva las dos notas de su posición inicial. Los símbolos ● y ○ y el texto hacen visible la señal sin sonido. La posición del silencio es estable para la partida. Al terminar la señal se reanuda el ensayo. La estrella es una recompensa visual para ese ensayo. No forma parte de la validación, del índice ni de los commits.

«Ver las versiones» compara la línea de `pulso.txt` en cada commit relevante. Durante una fusión muestra la base común calculada por el simulador, la versión actual y la entrante. Cuando corresponde distingue la versión preparada, el área de trabajo y el ensayo. Fuera de una fusión se omiten la base y la entrante. Consultar, escuchar y repetir son acciones de lectura.

Este es el conflicto equivalente en Git real.

  ```text
  <<<<<<< HEAD
  -|-|C|-
  =======
  A|-|-|-
  >>>>>>> feat/ambar
  ```

Al aplicar una solución, el editor reemplaza el bloque entero por una sola línea, por ejemplo `-|-|AC|-`. Después se prepara la decisión y se termina la fusión.

```bash
git add pulso.txt
git commit -m "Sincronizar ambos ecos en el tercer tiempo"
```

**Resolver el conflicto y cumplir el encargo son dos comprobaciones diferentes.** Se puede confirmar un compás desfasado. Git habrá terminado la fusión y la prueba de la puerta seguirá fallando. El jugador puede editar, preparar y confirmar la corrección sin repetir los mundos.

Cuando funciona, Bit regresa a la línea principal. Las notas de las otras ramas siguen apagadas en `main`. Falta llevar el dueto a casa.

```bash
git switch main
git merge feat/cian
```

En el recorrido de referencia, esta última integración es un avance rápido. El jugador se coloca frente al portal y los dos ecos llegan juntos. No hay una segunda paradoja generada por el guion.

```text
       A ─────────╮   A = ruta ámbar
      ╱           │
 S ─ N            M   N = entrada compartida, M = mezcla
      ╲          ╱
       C ───────╯     C = ruta cian

Antes de resolver      main → N      feat/ambar → A      feat/cian → C
Tras confirmar         main → N      feat/ambar → A      feat/cian → M
Tras el avance         main → M      feat/ambar → A      feat/cian → M
```

## 4. Reglas y casos que el juego debe respetar

### Modelo mínimo

- **Archivos.** `ambar.ruta` y `cian.ruta` guardan recorridos por la cuadrícula. `pulso.txt` contiene una línea de cuatro tiempos separados por `|`. Silencio solo tiene la partitura vacía. En aventura el primer anclaje incorpora `nucleo.txt`. Se versionan datos reproducibles. La posición del personaje, el audio y las pistas de ayuda quedan fuera del historial.
- **Tres estados visibles.** El ensayo usa el contenido local. El panel «Preparado» enseña la copia tomada por `git add`. El historial contiene las versiones confirmadas. Si se edita tras preparar, el panel avisa que hay cambios posteriores. Se puede volver a preparar antes de confirmar.
- **Historial.** Cada rama referencia un commit. En el mapa, un círculo blanco señala la posición de `HEAD` y la lista destaca la rama activa. Una fusión divergente completada registra los dos padres. Un avance rápido solo mueve la referencia.
- **Alcance.** Para este prototipo basta comparar la base, la versión activa y la entrante por archivo. Las rutas son independientes y el conflicto previsto afecta a un archivo de una sola línea. Si ambos lados coinciden, conservar el valor común. Si solo cambió uno, aplicar su cambio. Dos cambios incompatibles requieren intervención. Este modelo acotado no implementa el algoritmo general de fusión de texto.
- **Validez.** La simulación acepta solo datos que su editor puede representar. Comprobar que las rutas cumplen las reglas de sus mapas, existen los dos archivos y la partitura emite una vez cada eco en el mismo pulso. La victoria exige que pase la versión confirmada de `main`, con el trabajo limpio.

**Límites de esta prueba.** El simulador codifica la partitura con dos números y muestra cuatro casillas al comparar versiones. Conserva en memoria la primera toma válida de cada sala. En modo libre, si falta en otra línea, el jugador puede recuperar esa toma desde el arco como una edición local o integrar el historial mediante una fusión. La recuperación por sí sola deja intactos los commits. El origen de una rama puede ser otra rama o `HEAD`. Se admite el sufijo `~N` para seguir N primeros padres. La terminal admite un subconjunto de los nombres y comandos de Git. Si hay varias bases comunes máximas, el simulador solo aplica automáticamente un cambio unilateral cuando todas las bases concuerdan sobre el lado que quedó intacto.

### Qué ocurre cuando el jugador se sale del recorrido

| Situación | Respuesta |
| --- | --- |
| Elige primero Altacielo | Se invierten las funciones de las ramas. Los rótulos de «Actual» y «Entrante» se calculan según la rama activa. |
| Pide traer una historia ya incorporada | No se crea un punto nuevo. Se muestra dónde están ambas etiquetas. |
| Repite un nombre o elige un origen inexistente | Se explica el problema sin alterar la partida. Si la rama ya existe, se le indica cómo viajar a ella. |
| Crea una rama al recordar que estaba trabajando en `main` | `git switch -c prueba` en el anclaje actual conserva las ediciones locales y lo que ya preparó. El siguiente commit avanza solo `prueba`. |
| Intenta viajar con cambios locales | Los cambios compatibles viajan con Bit. Si un viaje sobrescribiría archivos o lo preparado, se conserva la rama activa y se señala el archivo. La misión exige empezar las fusiones en limpio. Durante una fusión, hay que terminarla o cancelarla antes de crear más líneas. |
| Intenta confirmar un conflicto sin prepararlo | Mantener la fusión abierta y señalar el archivo pendiente. Editar por sí solo no actualiza el índice. |
| Cancela la fusión | Ofrecer `git merge --abort` antes del commit. Como se empezó con el trabajo limpio, se recupera el estado previo y ambas ramas conservan sus grabaciones. |
| Fusiona directamente en `main` | Aceptar la dirección elegida, invertir actual y entrante y evaluar el mismo resultado. Si ya resolvió y confirmó en `main`, puede cruzar sin repetir la integración. |
| Integra dos cambios compatibles | Aplicarlos automáticamente. Se muestra el tablero de resolución solo si existe un conflicto real. |
| Resuelve mal y confirma | La historia queda integrada. La puerta indica qué placa falta o en qué tiempos se activaron. Un nuevo commit puede corregir el resultado. |

**Referencia técnica.** [Ramificación y fusión en Pro Git](https://git-scm.com/book/es/v2/Ramificaciones-en-Git-Procedimientos-B%C3%A1sicos-para-Ramificar-y-Fusionar), [git merge](https://git-scm.com/docs/git-merge) y [git add](https://git-scm.com/docs/git-add).

## 5. Arquitectura del MVP

**Decisión técnica.** Mantener HTML, CSS, JavaScript y SVG. El circuito y los dos puzles de los portales se juegan en el navegador. Reutilizar [UmbralGit](docs/arte/umbral-git.js) permite que las cartas, la terminal y la validación en Lambda compartan las mismas reglas. Python se usa para probar el diseño con Git real y preparar la distribución estática.

**Arquitectura de entrega.** El navegador ejecuta el juego y guarda el progreso. La pila de CloudFormation `gitverse-validacion` mantiene API Gateway y Lambda en `us-east-2`. El diagrama muestra el flujo activo.

```mermaid
flowchart LR
    A["AWS Amplify Hosting"] -->|Juego y arte| B["Navegador"]
    B <-->|Continuar partida| C["localStorage"]
    B -->|POST /v1/partidas al cruzar| D["API Gateway"]
    D --> E["AWS Lambda"]
    E -->|Resumen validado| D
    B -->|Solo por invitación| F["API del piloto"]
    F --> G["Lambda del piloto"]
    G --> H["DynamoDB"]
    I["Informe local con perfil AWS"] -->|Consulta por código| H
    D -->|Resultado| B
```

1. **Distribución activa.** La aplicación `gitverse` de AWS Amplify sirve el [paquete estático](README.md#preparar-la-demo). El ZIP incluye `index.html` en la raíz y todos los recursos de la partida. La publicación es manual e independiente de GitHub.
2. **Continuidad local.** [Partida](docs/arte/partida.js) guarda por modo y número de aventura una secuencia versionada de acciones válidas y el ensayo del compás por separado. Al abrir, reproduce las acciones desde el estado inicial. Se recupera la última toma llevada a Umbral. Si la partida está dañada o el navegador bloquea el almacenamiento, el juego avisa y permite seguir. Al detectar cambios desde otra pestaña, pide recargar para proteger el avance más reciente.
3. **Verificación del recorrido.** En el [paquete con API](README.md#publicar-con-validación-en-aws), al cruzar se envían a [API Gateway y Lambda](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html) la versión, modo, identificador aleatorio y acciones de la partida. El [cliente](docs/arte/verificacion.js) sustituye nombres libres por etiquetas y mensajes de commit por texto fijo. Excluye borradores, consultas y entradas inválidas. La [función](api/validar.cjs) valida formato y tamaño, reconstruye las rutas, las operaciones de Git y la partitura, y exige `ready`. Nunca ejecuta una shell. Devuelve si la solución es válida, qué tipo de integración llegó a `main` y qué conceptos se practicaron. Esto comprueba la coherencia del recorrido, sin identificar al jugador ni medir su comprensión.
4. **Fallo de red.** El juego conserva el resumen local, indica «Validación pendiente» y permite reintentar con el mismo identificador. Una secuencia rechazada se distingue de un servicio inaccesible. Solo una respuesta válida para esa partida recibe el estado «Verificada».
5. **Piloto activo.** Solo la [aventura por invitación](docs/piloto.md) utiliza la API del piloto. Al aceptar, la persona puede responder dos rondas y jugar en un espacio de guardado independiente. Al cruzar, la función del piloto usa el mismo verificador y conserva el tipo de integración. DynamoDB registra las elecciones por código con escritura condicional y caducidad. La recuperación de la partida queda en el navegador.

**Operación.** La [plantilla](api/infraestructura.cjs) configura una tasa objetivo de dos solicitudes por segundo y ráfagas de cinco. Lambda acepta hasta 64 KiB y 512 acciones por verificación. Estos límites se aplican a la validación remota. La partida local puede continuar. Revisar el consumo de créditos y los avisos de gasto mientras la API esté activa.

## 6. Validación y alcance de la hackathon

La [prueba de interfaz](docs/arte/interfaz.html) usa una [simulación en JavaScript](docs/arte/umbral-git.js) que reproduce los anclajes, los recorridos y la partitura. Ejecutar `node --test tests/umbral.test.cjs` para validar esta lógica. En la prueba del final, se puede elegir «Reunir ecos», llevar `git merge main` a la terminal y pulsar Enter. Después de ensayar la mezcla, volver a las cartas para preparar, anclar e integrar.

**Prueba de ramas propias desde el commit de entrada**

1. Resuelve la cerradura del patio y confirma `nucleo.txt`. Entra al castillo. Abre `onda`, completa Rebobina, deja el eco en el cuadrado y confirma.
2. Ejecuta `git switch -c luz main`. Comprueba que Bit sigue en el mismo sitio. Sal del cuadrado y verifica que ves las siluetas de `main` y `onda` sin que se reproduzca el ritmo ámbar. Completa Altacielo, deja el eco en el rombo y confirma.
3. Ejecuta `git switch -c mezcla onda` y luego `git merge luz`. Sincroniza, aplica, prepara y confirma. Comprueba en el mapa que se preservan ambas líneas.
4. Vuelve con `git switch main` y ejecuta `git merge mezcla`. Cruza la puerta. Repite desde el modo libre con una sola línea y compara los desenlaces.

**Prueba reproducible del diseño.** Ejecutar `python3 tests/test_flujo_git.py -v` desde la raíz. El [guion de pruebas](tests/test_flujo_git.py) usa Git real en repositorios locales temporales y rutas de ejemplo. Comprueba casos de historial, preparación, fusión y recuperación, incluidos la tercera rama de integración y los caminos lineales. Ejecutar `node --test tests/paseo.test.cjs tests/recorrido.test.cjs` para verificar los límites de la sala, las placas, la velocidad, la llegada a cada destino y la entrega de los recorridos al simulador.

### Orden de construcción y comprobación

| Hito | Evidencia para darlo por terminado |
| --- | --- |
| 1. Inicio y paquete web | Descomprimir el [paquete de la demo](README.md#preparar-la-demo) en un directorio vacío. Completar la misión desde «Silencio» y entrar directamente al conflicto de práctica. |
| 2. Enlace de prueba | El 13 de diciembre se completaron las dos modalidades en Amplify desde un navegador separado de la consola de AWS. Se verificaron el recorrido lineal y el conflicto resuelto en el tercer tiempo. |
| 3. Guardado y reproducción | Se verificó en el navegador la recuperación de una toma, el ensayo de un conflicto, el índice preparado y la victoria. Reiniciar la práctica conservó la aventura. |
| 4. Validación | En el despliegue `0my6wo929c` se completaron ambos modos y aparecieron «Verificada · Historia lineal» y «Verificada · Conflicto resuelto». La API devolvió 200 para ambas soluciones, 422 para una partida vacía y 400 para una ruta imposible. En local, una respuesta 503 simulada conservó el resumen y permitió reintentar con la misma partida. |
| 5. Aventura publicada | El 15 de diciembre se completaron los tres modos en el despliegue `2fj7d3vin6`. En la aventura se recuperó la partida durante la fusión y se verificó la resolución del conflicto en AWS. La [nota de despliegue](README.md#publicar-con-validación-en-aws) detalla el estado de CloudFormation. |
| 6. Entrega | Probar el enlace final con alguien ajeno al desarrollo. Verificar las rutas del README, grabar la demo y entregar los tres enlaces. |

### Prueba con una persona que está aprendiendo Git

Para las sesiones autónomas, sigue el [protocolo del piloto](docs/piloto.md). El informe solo compara rondas completas. Las siguientes preguntas también sirven para una sesión observada.

- ¿Entiende por qué Bit necesita dos ecos y qué debe hacer primero?
- ¿Puede consultar una carta, editar su comando en la terminal y volver a las cartas sin perder el hilo?
- Antes de entrar en la segunda rama, ¿puede anticipar por qué se verá el primer fantasma sin que encienda la placa?
- Durante la fusión, ¿identifica qué dos cambios se conservaron y qué decisión sigue pendiente?
- Si la partitura se confirma desfasada, ¿entiende que toca corregirla y no repetir la fusión?
- Tras completar la misión, ¿puede explicar cómo integraría dos funciones de una aplicación que modifican un control compartido?

## 7. Entrega

- Verificar que la demo pública permite iniciar, completar, reiniciar y volver a jugar sin credenciales.
- Publicar el repositorio con README, instrucciones, créditos de recursos, arquitectura y límites de la simulación.
- Grabar un video de hasta cinco minutos con objetivo educativo, demostración funcional y explicación de AWS. El [guion de 4 min 30 s](docs/demo.md) propone jugar en producción con las ramas `onda` y `luz`.
