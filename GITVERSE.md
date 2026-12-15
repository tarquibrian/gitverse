# GitVerse

**Especificación v1.0 · Alcance del MVP · 13 de diciembre de 2026**

Aventura de puzles en pixel art para una persona, en español y en navegador de escritorio. Duración objetivo de 8 a 12 minutos. El jugador aprende las reglas de Git al explorar las consecuencias de sus decisiones. Puede empezar y terminar con cartas, usar la terminal desde el primer momento o combinar ambas a su ritmo.

### Alcance de la entrega

**Una misión completa.** Bit necesita dos ecos para volver a casa. Al terminar, el jugador debería poder explicar qué heredó al crear una rama, qué cambió al integrarla y por qué dos historias pueden requerir una decisión humana. El juego propone un recorrido que enseña estos conceptos y reconoce otras soluciones válidas.

| Incluido en el MVP | Cómo comprobarlo |
| --- | --- |
| Entrada en español, para una persona, desde un enlace público | En una ventana privada se entiende el objetivo y se puede comenzar desde «Silencio» o practicar una fusión. Sin cuenta ni instalación. |
| Umbral, Rebobina y Altacielo | Se completan la secuencia de cinco símbolos y el camino de quince losetas en cualquier orden. Cada recorrido vuelve a la línea activa como edición local. |
| Cartas, terminal, ayuda contextual y mapa | Se puede crear una rama con nombre propio, inspeccionar el efecto de una carta, pasarla a la terminal y seguir con cartas sin duplicar la acción. |
| Integración y recuperación | El jugador puede cancelar un conflicto, reintentarlo y corregir una mezcla desfasada después del commit. La puerta también admite una historia lineal. |
| Continuar y reiniciar | Al recargar se recuperan los anclajes, la rama activa, las ediciones, lo preparado y una posible fusión pendiente. La práctica final se guarda aparte. Reiniciar pide confirmación. |
| Desenlace y aprendizaje | Solo se cruza con ambas rutas sincronizadas y confirmadas en `main`, sin cambios pendientes. El resumen explica el historial real y permite volver a jugar. |
| Demo en AWS | El enlace abre la misión y, al terminar, se solicita la validación del recorrido. Una interrupción del servicio deja disponible el desenlace local y permite reintentar. |

**Límite para una entrega individual.** Bit camina por Umbral con límites de suelo y zonas de interacción. En Rebobina camina entre placas y en Altacielo salta entre losetas. Un motor de físicas, la migración a Phaser y TypeScript, la música de fondo, más mundos, cuentas, multijugador, clasificación, tutor de IA y sincronización entre dispositivos quedan fuera de esta entrega. La terminal incluye las operaciones de la tabla de la sección 2. Se posponen `reset`, `restore`, `revert`, `stash`, `rebase`, borrado y renombrado de ramas, remotos y conexión a repositorios reales.

**Qué cuenta como aprendizaje.** Acabar la misión y haber resuelto un conflicto son logros distintos. Si el jugador siguió un camino lineal, el cierre puede invitarle a practicar una fusión. Un conflicto artificial enseñaría una regla equivocada.

### Estado actual

La [demo pública en AWS Amplify](https://gitverse.amplify.app/) permite completar la misión y practicar el conflicto sin iniciar sesión. Ambos modos guardan su progreso por separado y verifican la solución en AWS al cruzar el portal. Quedan pendientes las pruebas con jugadores y el video de entrega.

**Prueba local.** Abre la [pantalla de inicio](index.html) en el navegador. «Empezar aventura» inicia una [partida libre](docs/arte/interfaz.html?libre) en `main` con los dos arcos disponibles. «Practicar un conflicto» abre el [último compás](docs/arte/interfaz.html) con las grabaciones en ramas divergentes. El inicio ofrece continuar cada modo por separado. La [galería de escenarios](docs/arte/escenarios.html) sigue disponible por separado.

El panel de Umbral evolucionó desde el [primer diseño](docs/arte/interfaz-v1.png) hasta las [cartas ilustradas](docs/arte/cartas.svg) y las pistas de Bit.

### Estado del diseño

| Estado | Decisiones |
| --- | --- |
| Definido para el prototipo | Bit, Umbral, vista fija en tres cuartos, épocas retro y futura, puzles de ecos, una misión con desenlace, cartas y terminal intercambiables, ayuda contextual y reglas de Git coherentes. |
| Por calibrar jugando | Duración, cantidad de cartas visibles y momento de ofrecer una pista. Los 8 a 12 minutos son un objetivo de diseño. |
| Referencia visual disponible | [Bit y sus ecos](docs/arte/bit-v1.md), con lámina de personaje, paleta, gestos y hoja de sprites de reposo frontal. |
| Escenarios | [Dirección artística de los tres mundos](docs/arte/escenarios-v1.md) y [maqueta interactiva de los puzles](docs/arte/escenarios.html). Las fichas de arte también contienen ideas para versiones posteriores. |
| Interfaz en prueba | [Cartas, terminal, mapa y compás](docs/arte/interfaz.html) con ramas propias, puzles enlazados, fusiones y desenlace según el historial. |
| Publicado | [Repositorio en GitHub](https://github.com/tarquibrian/gitverse) y [demo en Amplify](https://gitverse.amplify.app/). |
| Pendiente de entrega | Probar con principiantes y personas con experiencia, grabar el video y enviar los enlaces. |

## 1. El encargo

**«La puerta de casa necesita tres presencias. Haz que tus dos ecos pisen las placas al mismo tiempo y cruza tú por el centro».**

Bit es una pequeña estrella con bufanda naranja. En Umbral, un observatorio fuera del tiempo, descubre una puerta y dos placas. Puede encender cualquiera de ellas al pisarla, pero se apaga en cuanto se aleja. Necesita construir un mecanismo que reproduzca dos recorridos mientras él está ante la puerta.

![Bit y sus ecos en el instante de la sincronización](docs/arte/umbral-v1.png)

*El concepto muestra el resultado. Al comenzar solo aparece Bit. [Ficha de arte](docs/arte/umbral-v1.md).*

**Identidad de Bit.** La estrella marfil conserva su bufanda bermellón en todas las líneas temporales. Las dos puntas de la bufanda repiten la bifurcación de la puerta. Los ecos conservan su silueta y toman el color y la figura de su placa. La [guía de personaje](docs/arte/bit-v1.md) incluye la [prueba animada de reposo](docs/arte/bit-reposo-v1.gif) y la especificación de los fotogramas.

**Primero se juega.** En la introducción, Bit cuenta que su luz se partió entre pasado y futuro. «Aprender con Bit» invita a pisar una placa y volver al círculo. «Pisa aquí» y «Vuelve aquí» señalan el suelo. Al alejarse se apaga la luz y aparece la primera carta. «Viajar al crear» viene marcado en las nuevas ramas sugeridas por la guía. El jugador puede cambiar esa elección y empezar por cualquiera de los dos arcos. «Jugar sin guía» omite el tutorial.

**Acompañamiento opcional.** La [guía interactiva](docs/arte/tutorial.js) lee las ramas, los archivos y el estado de la fusión para sugerir el siguiente paso. «Pista» explica el motivo. El jugador puede abrir la carta sugerida, llevarla a la terminal o tomar otra decisión. «Ver misión» resume los dos puzles y el estado de la puerta. Al empezar y cuando toca cruzar un portal, el resumen ocupa el lugar de las cartas en el recorrido guiado. «Ver cartas y terminal» o los atajos permiten abrir los controles en cualquier momento. «Ocultar guía» conserva los avances. «Ver guía» o «? → Historia y tutorial» permiten retomar la guía. La práctica de conflicto tiene acceso directo.

El navegador guarda la preferencia del tutorial aparte de las dos partidas. Las respuestas, las pistas y las pisadas quedan fuera del historial que valida el servidor. Reiniciar la aventura vuelve a ofrecer la introducción.

Los objetivos en pantalla hablan de Bit y su mundo, por ejemplo «Deja un eco en la placa ámbar». Los nombres de Git se ven en las cartas y la terminal. Las instrucciones técnicas de este documento sirven para diseñar y comprobar la misión. La partida evita exigir al jugador que reproduzca una lista de comandos.

### Cuándo puede volver Bit a casa

1. Una grabación válida del arcade activa el cuadrado ámbar. Otra de la ciudad activa el rombo cian.
2. En un ciclo de cuatro tiempos, cada eco llega a su placa una vez y ambos coinciden en el mismo tiempo. Vale cualquiera de los cuatro. El propio juego reproduce el ciclo, sin exigir reflejos ni oído musical.
3. La versión confirmada de `main` contiene ambas grabaciones y la partitura sincronizada. No quedan ediciones pendientes ni una fusión abierta.
4. El jugador elige «Cruzar el portal». Bit vuelve a casa y el resumen explica los pasos que condujeron al desenlace.

**Historia al cruzar.** El [resumen interactivo](docs/arte/desenlace.js) reconstruye la partida en el navegador. El gráfico conserva los números originales y los padres de los commits alcanzables desde `main`. El total incluye «Silencio» y, en la práctica, las dos grabaciones iniciales. Cada punto revela la rama de creación y el mensaje de ese momento. Si `main` avanzó hasta un commit ya creado, el gráfico muestra el destino y la explicación distingue el avance de la creación. Las ramas que quedaron fuera de la integración siguen en el mapa general.

El desenlace conserva la misma prioridad que el verificador. Un conflicto resuelto se reconoce incluso si el último paso fue un avance rápido. También distingue la fusión automática, el avance rápido en `main` y la historia lineal. La explicación local sigue disponible mientras se valida la partida. Explorar los puntos no ejecuta comandos ni envía datos.

**El juego evalúa el resultado y permite ensayar.** En una rama de trabajo se puede hacer la prueba completa. El regreso a casa se activa desde `main` porque Umbral usa esa versión para su puerta real. Es una regla narrativa. Los nombres de las ramas de trabajo, el orden de visita y el número exacto de comandos no determinan la victoria.

## 2. Qué controla el jugador

**Diseño de la próxima iteración.** Las [reglas de los fantasmas](docs/fantasmas.md) definen qué huella deja Bit al viajar, cómo se activa una placa y qué ocurre con los cambios sin confirmar. Incluyen los casos donde el simulador aún restringe viajes que Git permite. Las instrucciones de juego de esta página describen la versión actual.

### Una sala, dos tipos de viaje

| Acción | Resultado observable | Equivalencia |
| --- | --- | --- |
| Atravesar el arco izquierdo o derecho | Bit viaja a una época para construir un recorrido. El nombre de la rama no cambia. | Trabajar en una parte del proyecto. |
| Abrir una línea | Aparece un acceso con nombre en el anclaje de origen elegido. Hasta entrar, Bit sigue en la misma historia. | `git branch` |
| Entrar en ese portal | La cámara y Bit conservan su posición en Umbral. Cambian los recorridos y la partitura disponibles. | `git switch` |
| Ensayar un recorrido | El eco reproduce el trazo. Se puede corregir antes de guardarlo. | Editar y probar localmente. |
| Marcar una versión para conservarla | El mapa muestra lo que entraría en el siguiente anclaje. | `git add` |
| Crear un anclaje | El mapa añade un punto con el mensaje elegido. Solo avanza la rama activa. | `git commit` |
| Traer cambios de otra historia | La vista previa muestra origen, destino y qué se puede incorporar. | `git merge` |

Cada época conserva su color y su arquitectura en todas las ramas. Los arcos disponibles para grabar un eco se distinguen por su etiqueta y sus luces. Crear dos ramas en el mismo punto deja las dos versiones idénticas. Solo se dibujan historias divergentes cuando los commits las separan.

### Libertad para elegir las ramas

El jugador decide qué quiere aislar. Puede abrir una rama por época, una por idea o una para ensayar el resultado sin tocar los originales. El juego sugiere dos líneas desde «Silencio» para descubrir el conflicto. La misión también acepta otra estrategia.

| Decisión del jugador | Consecuencia en Umbral | Aprendizaje |
| --- | --- | --- |
| Llama a sus líneas `ayer` y `mañana` y crea varias copias antes de grabar. | Todas muestran el mismo número de anclaje. Al confirmar el primer recorrido solo avanza la activa. | Crear una rama añade un nombre al historial. |
| Graba un eco en cada línea partiendo de «Silencio». | Al reunirlas, las rutas se incorporan y el jugador elige cómo reconciliar los dos cambios de `pulso.txt`. | La relación entre los cambios determina el conflicto. |
| Crea `mezcla` desde `ayer` y allí integra `mañana`. | Puede experimentar, cancelar la fusión o confirmar. Las dos ramas de origen quedan intactas. Lleva el resultado a `main` cuando esté listo. | La rama activa recibe la integración. |
| Abre la segunda línea después de confirmar el primer eco, partiendo de ese anclaje. | Hereda ese eco. Si `main` sigue siendo un ancestro, basta un avance rápido para recibir el resultado. | El punto de partida importa. |
| Graba todo en `main` o evita la divergencia. | Aún tiene que resolver los dos puzles, ajustar el compás y confirmar el resultado. Puede ganar. | Sin ediciones incompatibles, la sincronización sigue siendo un puzle del mundo. |

**Mapa y orientación.** El mapa dibuja un punto por anclaje y las conexiones con sus padres. La lista marca la rama activa y permite filtrar los nombres. No hay una cuota de ramas definida por la misión. Una rama extra sin integrar puede quedarse abierta al cruzar la puerta. «Abrir línea» muestra el anclaje de origen y los ecos que heredará. «Viajar al crear» permite entrar inmediatamente. Las ayudas se calculan desde el estado actual, sin exigir nombres concretos.

![Partida con dos recorridos y una tercera rama para integrarlos](docs/arte/mapa-ramas-v1.png)

*En esta partida se crearon 16 ramas contando `main`. El mapa tiene solo cuatro anclajes. Las líneas `mi/ayer` y `mañana` siguen en sus grabaciones originales y `main` ya apunta al dueto.*

**Cierre pedagógico.** Al cruzar, el resumen explica si la historia que llegó a `main` fue lineal, combinó cambios compatibles o incluyó un conflicto resuelto. Quien completó el objetivo sin resolver conflictos puede elegir «Probar solo el final» para practicar uno por separado.

### Espacios y controles

- **Umbral.** Cámara fija desde arriba en tres cuartos. Las dos placas y la puerta siempre están a la vista. E en el círculo central abre el mapa temporal o el compás cuando están disponibles ambos ecos.
- **Desplazamiento.** WASD, flechas o un toque en el suelo. E activa la acción que aparece al acercarse. Elegir un portal lleva a Bit hasta el arco y lo activa al llegar. Una nueva dirección o Esc cancelan ese viaje. Las pisadas iluminan las placas momentáneamente, sin modificar la partitura. Al recargar, Bit reaparece en el círculo. Los pasos por la sala quedan fuera del historial de Git y de la verificación en AWS.
- **Rebobina · Pasado.** Entre recreativas y casetes, Bit repite una secuencia de cinco símbolos sobre cuatro placas. Puede consultar la cinta y conservar sus aciertos al equivocarse. El arcade marca el primer tiempo para ensayar la pista ámbar.
- **Altacielo · Futuro.** Bit cruza una pasarela sobre las nubes. Tiene que pisar las quince losetas una vez cada una, desde el centro inferior hasta el cristal del centro superior. Puede deshacer pasos. La ciudad marca el tercer tiempo para ensayar la pista cian.
- **Grabación.** En las dos épocas se empieza con ↑ o W desde el arco o tocando el primer destino. Cada pulsación mueve a Bit un paso. Los aciertos se registran al llegar. En Altacielo, Retroceso o «Deshacer» cancela el salto en curso o retira el último paso. «Repetir eco» reproduce una copia del recorrido completo. «Llevar eco a Umbral» lo incorpora a la rama activa como edición local.
- **Proyección.** La partitura controla en qué tiempo se ilumina cada eco en su placa. La silueta y la forma de cada placa permiten reconocer ambas voces.
- **Sonido.** Al ensayar en Compás, cada voz se oye en el mismo tiempo en que se ilumina. La mezcla simultánea comparte el mismo instante del reloj de audio. Las repeticiones conservan las notas a menor volumen. V o el altavoz permiten silenciar todo. La preferencia se guarda aparte de las partidas.
- **Viajes.** Al entrar en una época y regresar a Umbral, un barrido de luz parte del lado de su arco. Las transiciones respetan la opción de movimiento reducido, conservan el control del personaje y dejan la rama activa intacta.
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

**Ayuda progresiva.** Cada carta resume el efecto y «ⓘ» permite consultar el detalle. Quien domina Git puede escribir desde el inicio. La terminal ofrece sugerencias de comandos, ramas y archivos. Un error conserva el texto y, cuando reconoce el fallo, propone una corrección sin ejecutarla. Las cartas siguen disponibles toda la partida y usarlas permite alcanzar el mismo final.

**Límite de la simulación.** Las acciones de Git se pueden completar por cualquiera de las dos vías. Moverse, grabar el recorrido y combinar notas siguen siendo acciones del mundo. La terminal interpreta el subconjunto de la tabla en el juego. Los comandos ajenos a la misión se identifican como fuera de alcance, aunque existan en Git. Se puede consultar la ayuda durante una fusión sin interrumpirla.

## 3. Una misión en tres actos

### I. La huella que se desvanece · 3 minutos

**Recorrido sugerido.** Bit descubre dos caminos que nacen del mismo punto. El jugador investiga la carta «Abrir línea». Los nombres y pasos de los tres actos ilustran una de las soluciones posibles.

El tutorial propone guardar la primera voz en una rama propia. Si `main` sigue en «Silencio» y falta abrir la segunda línea, Bit pregunta dónde quedará la grabación al crear una rama desde `main`. Se puede responder, cambiar de respuesta u omitir la pregunta. Crear la segunda rama desde la primera ya terminada haría que heredara el eco. El juego nunca inventa una divergencia al fusionar.

Otra opción, la que se muestra a continuación, es abrir las dos ramas desde «Silencio» antes de grabar. Bit reconoce la segunda rama y sugiere viajar a ella cuando haga falta.

```bash
git branch feat/ambar
git branch feat/cian
git switch feat/ambar
```

Se puede comenzar por cualquiera. Este ejemplo empieza en el pasado. El jugador recorre la combinación del arcade, vuelve a Umbral y conecta la grabación a la primera casilla del compás. La prueba enciende el cuadrado. El panel de cambios muestra dos archivos y permite inspeccionarlos antes de preparar.

```bash
git status
git add ambar.ruta pulso.txt
git commit -m "Proyectar el eco del arcade"
git switch main
git merge feat/ambar
```

**Momento de aprendizaje.** Al volver a `main` desaparece el eco. Sigue guardado en `feat/ambar`. Al integrarlo vuelve a aparecer. Como `main` no había avanzado, se mueve su etiqueta hasta el commit ámbar sin crear otro punto. Es un avance rápido.

### II. La ciudad suspendida · 3 minutos

La rama cian nació antes de integrar el primer eco. Antes del salto, el mapa deja anticipar qué placa funcionará allí. El jugador entra, completa la ruta de la ciudad, conecta la grabación al tercer tiempo y prueba el rombo.

```bash
git switch feat/cian
# El jugador construye la ruta cian y modifica la partitura.
git add cian.ruta pulso.txt
git commit -m "Proyectar el eco de la ciudad"
```

Cada eco enciende su placa en una historia distinta. El mapa muestra dónde se separaron. El jugador ve el objetivo «Reúne a tus dos ecos». Con `feat/cian` activa, puede elegir la carta «Reunir ecos» y seleccionar `main`, o escribir el mismo comando en la terminal.

```bash
git merge main
```

### III. El último compás · 4 minutos

La incorporación de `ambar.ruta` es automática. `cian.ruta` sigue presente. La consola muestra «Dos recorridos disponibles. Falta decidir cuándo se reproducen». El conflicto nace de dos ediciones distintas de la única línea de `pulso.txt` desde el mismo punto de partida. Mientras se resuelve, las dos ramas siguen apuntando a sus commits anteriores y el ensayo usa una vista previa.

| Vista de la consola | Tiempo 1 | Tiempo 2 | Tiempo 3 | Tiempo 4 | Contenido de la línea |
| --- | :---: | :---: | :---: | :---: | --- |
| Base común | · | · | · | · | `-\|-\|-\|-` |
| Actual · feat/cian | · | · | ◆ | · | `-\|-\|C\|-` |
| Entrante · main | ■ | · | · | · | `A\|-\|-\|-` |
| Ensayo desfasado | ■ | · | ◆ | · | `A\|-\|C\|-` |
| Una solución | · | · | ■ ◆ | · | `-\|-\|AC\|-` |

**El jugador edita una tercera versión.** Puede comparar los dos lados y seleccionar una casilla por nota. Si conserva los dos tiempos originales, las placas se iluminan por turnos. Al superponer las notas, los ecos coinciden y las dos mitades del símbolo se iluminan. El juego acepta cualquier casilla común y representa las notas superpuestas en orden canónico `AC`.

«Ver las versiones» permite comparar los pulsos. Este es el conflicto equivalente en Git real.

  ```text
  <<<<<<< HEAD
  -|-|C|-
  =======
  A|-|-|-
  >>>>>>> main
  ```

Al aplicar una solución, el editor reemplaza el bloque entero por una sola línea, por ejemplo `-|-|AC|-`. Después se prepara la decisión y se termina la fusión.

```bash
git add pulso.txt
git commit -m "Sincronizar ambos ecos en el tercer tiempo"
```

**Resolver el conflicto y cumplir el encargo son dos comprobaciones diferentes.** Se puede confirmar un compás desfasado. Git habrá terminado la fusión y la prueba de la puerta seguirá fallando. El jugador puede editar, preparar y confirmar la corrección sin repetir los mundos.

Cuando funciona, Bit regresa a la línea principal. Por un instante solo se ve el eco ámbar. Falta llevar el dueto a casa.

```bash
git switch main
git merge feat/cian
```

En el recorrido de referencia, esta última integración es otro avance rápido. El jugador se coloca frente al portal y los dos ecos llegan juntos. No hay una segunda paradoja generada por el guion.

```text
       A ─────────╮   A = pista ámbar y su compás
      ╱           │
     O            M   M = fusión con el compás elegido
      ╲          ╱
       C ───────╯     C = pista cian y su compás

Antes de resolver      main → A      feat/cian → C
Tras confirmar         main → A      feat/cian → M
Tras integrar          main → M      feat/cian → M
```

## 4. Reglas y casos que el juego debe respetar

### Modelo mínimo

- **Archivos.** `ambar.ruta` y `cian.ruta` guardan recorridos por la cuadrícula. `pulso.txt` contiene una línea de cuatro tiempos separados por `|`. La base solo tiene la partitura vacía. Se versionan datos reproducibles. La posición del personaje, el audio y las pistas de ayuda quedan fuera del historial.
- **Tres estados visibles.** El ensayo usa el contenido local. El panel «Preparado» enseña la copia tomada por `git add`. El historial contiene las versiones confirmadas. Si se edita tras preparar, el panel avisa que hay cambios posteriores. Se puede volver a preparar antes de confirmar.
- **Historial.** Cada rama referencia un commit. En el mapa, un círculo blanco señala la posición de `HEAD` y la lista destaca la rama activa. Una fusión divergente completada registra los dos padres. Un avance rápido solo mueve la referencia.
- **Alcance.** Para este prototipo basta comparar la base, la versión activa y la entrante por archivo. Las rutas son independientes y el conflicto previsto afecta a un archivo de una sola línea. Si ambos lados coinciden, conservar el valor común. Si solo cambió uno, aplicar su cambio. Dos cambios incompatibles requieren intervención. Este modelo acotado no implementa el algoritmo general de fusión de texto.
- **Validez.** La simulación acepta solo datos que su editor puede representar. Comprobar que las rutas cumplen las reglas de sus mapas, existen los dos archivos y la partitura emite una vez cada eco en el mismo pulso. La victoria exige que pase la versión confirmada de `main`, con el trabajo limpio.

**Límites de esta prueba.** El simulador codifica la partitura con dos números y muestra cuatro casillas al comparar versiones. Conserva en memoria la primera toma válida de cada época. Si falta en otra línea, el jugador puede recuperar esa toma desde el arco como una edición local o integrar el historial mediante una fusión. La recuperación por sí sola deja intactos los commits. El origen de una rama puede ser otra rama o `HEAD`. La terminal admite un subconjunto de los nombres y comandos de Git. Si hay varias bases comunes máximas, el simulador solo aplica automáticamente un cambio unilateral cuando todas las bases concuerdan sobre el lado que quedó intacto.

### Qué ocurre cuando el jugador se sale del recorrido

| Situación | Respuesta |
| --- | --- |
| Elige primero el futuro | Se invierten las funciones de las ramas. Los rótulos de «Actual» y «Entrante» se calculan según la rama activa. |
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

**Decisión técnica.** Mantener HTML, CSS, JavaScript y SVG. El juego resuelve los dos puzles con controles del navegador. Reutilizar [UmbralGit](docs/arte/umbral-git.js) permite que las cartas, la terminal y la validación en Lambda compartan las mismas reglas. Python se usa para probar el diseño con Git real y preparar la distribución estática.

**Arquitectura de entrega.** El navegador ejecuta el juego y guarda el progreso. La pila de CloudFormation `gitverse-validacion` mantiene API Gateway y Lambda en `us-east-2`. El diagrama muestra el flujo activo.

```mermaid
flowchart LR
    A["AWS Amplify Hosting"] -->|Juego y arte| B["Navegador"]
    B <-->|Continuar partida| C["localStorage"]
    B -->|POST /v1/partidas al cruzar| D["API Gateway"]
    D --> E["AWS Lambda"]
    E -->|Resumen validado| D
    D -->|Resultado| B
```

1. **Distribución activa.** La aplicación `gitverse` de AWS Amplify sirve el [paquete estático](README.md#preparar-la-demo). El ZIP incluye `index.html` en la raíz y todos los recursos de la partida. La publicación es manual e independiente de GitHub.
2. **Continuidad local.** [Partida](docs/arte/partida.js) guarda por modo una secuencia versionada de acciones válidas y el ensayo del compás por separado. Al abrir, reproduce las acciones desde el estado inicial. Se recupera la última toma llevada a Umbral. Si la partida está dañada o el navegador bloquea el almacenamiento, el juego avisa y permite seguir. Al detectar cambios desde otra pestaña, pide recargar para proteger el avance más reciente.
3. **Verificación del aprendizaje.** En el [paquete con API](README.md#publicar-con-validación-en-aws), al cruzar se envían a [API Gateway y Lambda](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-develop-integrations-lambda.html) la versión, modo, identificador aleatorio y acciones de la partida. El [cliente](docs/arte/verificacion.js) sustituye nombres libres por etiquetas y mensajes de commit por texto fijo. Excluye borradores, consultas y entradas inválidas. La [función](api/validar.cjs) valida formato y tamaño, reconstruye las rutas, las operaciones de Git y la partitura, y exige `ready`. Nunca ejecuta una shell. Devuelve si la solución es válida, qué tipo de integración llegó a `main` y qué conceptos se practicaron. Esto comprueba la coherencia del recorrido, sin identificar al jugador ni medir su comprensión.
4. **Fallo de red.** El juego conserva el resumen local, indica «Validación pendiente» y permite reintentar con el mismo identificador. Una secuencia rechazada se distingue de un servicio inaccesible. Solo una respuesta válida para esa partida recibe el estado «Verificada».
5. **Ampliación si sobra tiempo.** DynamoDB guardaría únicamente el identificador y el resumen de un resultado verificado, con [escritura condicional](https://docs.aws.amazon.com/amazondynamodb/latest/APIReference/API_PutItem.html) para evitar duplicados. La recuperación de la partida queda en el navegador.

**Operación.** La [plantilla](api/infraestructura.cjs) configura una tasa objetivo de dos solicitudes por segundo y ráfagas de cinco. Lambda acepta hasta 64 KiB y 512 acciones por verificación. Estos límites se aplican a la validación remota. La partida local puede continuar. Revisar el consumo de créditos y los avisos de gasto mientras la API esté activa.

## 6. Validación y alcance de la hackathon

La [prueba de interfaz](docs/arte/interfaz.html) usa una [simulación en JavaScript](docs/arte/umbral-git.js) acotada a las dos grabaciones y la edición de `pulso.txt`. Ejecutar `node --test tests/umbral.test.cjs` para validar esta lógica. En la prueba del final, se puede elegir «Reunir ecos», llevar `git merge main` a la terminal y pulsar Enter. Después de ensayar la mezcla, volver a las cartas para preparar, anclar e integrar.

**Prueba de ramas propias desde Silencio**

1. Abrir `ayer` con «Viajar al crear», completar Rebobina, preparar y anclar. Dejar `main` en el inicio.
2. Escribir `git switch -c mañana main`. Verificar que Bit sigue en Umbral y que el eco ámbar quedó en `ayer`. Completar Altacielo, preparar y anclar.
3. Ejecutar `git switch -c mezcla ayer` y luego `git merge mañana`. Sincronizar, aplicar, preparar y anclar. Verificar en el mapa que se preservan las dos líneas originales.
4. Volver con `git switch main` y ejecutar `git merge mezcla`. La puerta se abre. Repetir desde Silencio grabando todo en una sola línea y comparar los dos desenlaces.

**Prueba reproducible del diseño.** Ejecutar `python3 tests/test_flujo_git.py -v` desde la raíz. El [guion de pruebas](tests/test_flujo_git.py) usa Git real en repositorios locales temporales y rutas de ejemplo. Comprueba doce casos de historial, preparación, fusión y recuperación, incluidos la tercera rama de integración y los caminos lineales. Ejecutar `node --test tests/paseo.test.cjs tests/recorrido.test.cjs` para verificar los límites de la sala, las placas, la velocidad, la llegada a cada destino y la entrega de los recorridos al simulador.

### Orden de construcción y comprobación

| Hito | Evidencia para darlo por terminado |
| --- | --- |
| 1. Inicio y paquete web | Descomprimir el [paquete de la demo](README.md#preparar-la-demo) en un directorio vacío. Completar la misión desde «Silencio» y entrar directamente al conflicto de práctica. |
| 2. Enlace de prueba | El 13 de diciembre se completaron las dos modalidades en Amplify desde un navegador separado de la consola de AWS. Se verificaron el recorrido lineal y el conflicto resuelto en el tercer tiempo. |
| 3. Guardado y reproducción | Se verificó en el navegador la recuperación de una toma, el ensayo de un conflicto, el índice preparado y la victoria. Reiniciar la práctica conservó la aventura. |
| 4. Validación | En el despliegue `0my6wo929c` se completaron ambos modos y aparecieron «Verificada · Historia lineal» y «Verificada · Conflicto resuelto». La API devolvió 200 para ambas soluciones, 422 para una partida vacía y 400 para una ruta imposible. En local, una respuesta 503 simulada conservó el resumen y permitió reintentar con la misma partida. |
| 5. Entrega | Probar el enlace final con alguien ajeno al desarrollo. Verificar las rutas del README, grabar la demo y entregar los tres enlaces. |

### Prueba con una persona que está aprendiendo Git

- ¿Entiende por qué Bit necesita dos ecos y qué debe hacer primero?
- ¿Puede consultar una carta, editar su comando en la terminal y volver a las cartas sin perder el hilo?
- Antes de entrar en la segunda rama, ¿puede anticipar por qué no estará el primer eco?
- Durante la fusión, ¿identifica qué dos cambios se conservaron y qué decisión sigue pendiente?
- Si la partitura se confirma desfasada, ¿entiende que toca corregirla y no repetir la fusión?
- Tras completar la misión, ¿puede explicar cómo integraría dos funciones de una aplicación que modifican un control compartido?

## 7. Entrega

- Verificar que la demo pública permite iniciar, completar, reiniciar y volver a jugar sin credenciales.
- Publicar el repositorio con README, instrucciones, créditos de recursos, arquitectura y límites de la simulación.
- Grabar un video de hasta cinco minutos con objetivo educativo, demostración funcional y explicación de AWS. El [guion de 4 min 30 s](docs/demo.md) sigue una partida verificada en producción con las ramas `ayer` y `futuro`.
