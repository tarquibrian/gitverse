# GitVerse · El último compás

**[Jugar en el navegador](https://gitverse.amplify.app/)** · [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html) · [Cómo jugar](#jugar) · [Arquitectura en AWS](#cómo-se-valida-una-partida-en-aws) · [Prueba local](#una-misión-tres-desenlaces) · [Guion de la demo](docs/demo.md)

**Hice un commit, cambié de rama y mi trabajo desapareció. ¿Dónde quedó?**

GitVerse convierte esa duda en una aventura de pixel art para quienes empiezan con Git. Bit necesita mantener dos placas encendidas mientras cruza la puerta de casa. Bit puede dividir su historia en líneas paralelas. Resuelve un puzle en cada una y reúne ambos ecos en `main`.

Proyecto individual para la hackathon **AWS desde Cero** de Código Facilito. Se juega en español desde un navegador de escritorio, sin cuenta ni instalación.

![Inicio de GitVerse con Bit y sus dos ecos entre los portales de Umbral](docs/arte/inicio-v2.png)

## Qué puedes descubrir jugando

- **El origen de una rama importa.** En la [misión completa](https://gitverse.amplify.app/), elige «Nueva partida» y «Aprender con Bit». Tras tu primer commit en una rama propia, Bit te pide predecir qué heredará una rama creada desde `main`. Comprueba tu respuesta al cambiar de rama y busca el eco en el mapa.
- **Una fusión puede ser válida y dejar la puerta cerrada.** En la [práctica de conflictos](https://gitverse.amplify.app/docs/arte/interfaz.html), las rutas ocupan archivos distintos, pero ambas ramas editaron la misma línea de `pulso.txt`. Puedes confirmar una mezcla desfasada. Para abrir la puerta tendrás que corregir el ritmo y guardar el cambio, sin repetir la fusión.

## Cómo funciona

Las cartas muestran el comando y su efecto antes de ejecutarlo. Con **Llevar a terminal** puedes editarlo y seguir jugando sobre el mismo historial. El [simulador](docs/arte/umbral-git.js) mantiene en memoria los archivos de la misión, el índice, las ramas y los commits. La terminal solo opera sobre la partida.

Puedes crear ramas con nombres propios, preparar archivos por separado o cancelar una fusión. En modo libre también puedes ganar en una sola línea. El [desenlace](docs/arte/desenlace.js) recorre los commits que llegaron a `main` y explica las decisiones de tu partida. Las [pruebas con Git real](tests/test_flujo_git.py) reproducen casos equivalentes en repositorios temporales.

### Cómo se valida una partida en AWS

![Amplify sirve el juego. Al cruzar el portal, el navegador envía las acciones a API Gateway y Lambda reconstruye la partida.](docs/arquitectura.svg)

1. **Durante la partida**, AWS Amplify Gen 3 sirve el juego. El navegador ejecuta los comandos sin esperar una respuesta de la API. El [guardado local](docs/arte/partida.js) conserva las acciones, los nombres de ramas y los mensajes en `localStorage`. Borrar los datos del sitio elimina las partidas.
2. **Al cruzar el portal**, el [cliente](docs/arte/verificacion.js) envía un `POST /v1/partidas` a Amazon API Gateway con la versión, el modo, un identificador aleatorio y las acciones. Sustituye nombres de ramas propias por etiquetas y mensajes de commit por «Eco». Omite consultas, errores y borradores.
3. **En AWS Lambda**, el [verificador](api/validar.cjs) reproduce las acciones desde el inicio. Comprueba que los dos ecos estén sincronizados y confirmados en `main`, sin cambios pendientes. Devuelve el tipo de integración y los conceptos practicados. Si se interrumpe la conexión, el resumen local sigue disponible y puedes reintentar.

La [plantilla de AWS CloudFormation](api/infraestructura.cjs) define la API, la función y sus permisos en Ohio (`us-east-2`). El código que la genera empaqueta para Lambda los mismos módulos de JavaScript que usa el navegador. Así mantenemos **una sola implementación de las reglas** y podemos reconstruir cada solución sin una base de datos.

### Una misión, tres desenlaces

Desde la raíz del repositorio, con Node.js, reproduce la partida del modo libre y dos variantes. La [prueba](tests/demo.test.cjs) conecta el cliente al código de Lambda en local, sin red ni credenciales de AWS.

```sh
node --test --test-reporter=spec tests/demo.test.cjs
```

| Qué cambia en el recorrido | Acciones | Cuerpo JSON | HTTP | Qué ocurre |
| --- | ---: | ---: | ---: | --- |
| Vuelves a `main` y omites `git merge luz` | 13 | 476 bytes | 422 | El dueto sigue en `luz` |
| Integras las voces en tiempos distintos | 14 | 499 bytes | 422 | Las placas se encienden por separado |
| Integras las dos voces en el tercer tiempo | 14 | 499 bytes | 200 | Bit vuelve a casa |

Las dos últimas partidas tienen el mismo tamaño. **Solo cambia el ritmo** y el verificador detecta la diferencia al reconstruir `main`. El juego solo permite cruzar con una solución válida. La prueba envía también los intentos fallidos, una vez por caso. Las cifras excluyen cabeceras y archivos del juego.

La validación demuestra que la secuencia funciona. Para evaluar si alguien puede aplicar lo aprendido a otro problema, el piloto propone casos nuevos antes y después de jugar.

## Piloto autónomo por invitación

Cada participante recibe un enlace individual. Tras aceptar, responde tres preguntas, juega la aventura del castillo con un guardado independiente y responde tres casos nuevos. Puede pasar al cierre aunque se atasque. El informe privado separa las victorias verificadas de los aciertos en ramas, preparación y conflictos.

El [piloto](docs/piloto.md) está activo en Amplify. Usa una API y una Lambda independientes en Ohio. DynamoDB conserva las elecciones por código y el tipo de integración verificado. Los códigos caducan a los 30 días. El juego normal sigue sin guardar resultados en la tabla. El [informe privado](scripts/piloto.py) se genera en el equipo del organizador con su perfil de AWS. Las invitaciones y las respuestas quedan fuera del sitio y del repositorio.

## Jugar

La [demo pública](https://gitverse.amplify.app/) tiene tres modos con guardados independientes. Si es tu primera vez, elige **Nueva partida** y luego **Aprender con Bit**.

- **[Aventura](https://gitverse.amplify.app/docs/arte/interfaz.html?aventura&nueva)**. Abre el castillo y crea dos líneas paralelas desde el commit de entrada.
- **[Modo libre](https://gitverse.amplify.app/docs/arte/interfaz.html?libre)**. Conserva las partidas de la aventura anterior. Permite completar todo en `main`.
- **[Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html)**. Empiezas con dos ramas divergentes. Usa «Reunir ecos» o `git merge main` y sincroniza las voces.

**Nueva partida** empieza en el patio sin borrar aventuras anteriores. La primera vez que creas la llave se guarda la aventura en este navegador. **Continuar** abre la única aventura guardada o permite elegir una por su número, escenario, rama y commit. El guardado de versiones anteriores aparece como Aventura 1. El botón ↻ pide confirmación y reinicia solo la partida abierta.

**Historia de Bit.** En «Aprender con Bit», las viñetas cuentan por qué necesita la llave y cómo dos ramas pueden reunir la canción que lo guía a casa. Elige «Saltar» o pulsa Esc para pasar a la acción. Puedes releer una escena desde **? → Historia de Bit**. «Jugar sin guía» omite las viñetas automáticas después del patio.

**Diálogos.** Bit parpadea y mueve la boca al ritmo de pequeños sonidos musicales. Para leer de inmediato, toca el texto o elige «Ver texto». Con el foco en la acción principal también puedes pulsar Enter o espacio. La página queda abierta hasta que decidas avanzar. Elige «Repetir» para volver a escucharla. Si al entrar todavía no se oye a Bit, ese toque permite al navegador iniciar el audio. El altavoz de la viñeta y **V** controlan el sonido de todo el juego. Con movimiento reducido, el texto aparece completo y Bit se queda en silencio.

**Interfaz.** La llave inicia una aventura y el diario abre las guardadas. El retrato de Bit cambia según la escena y las palabras resaltadas dan pistas. La tipografía de píxeles Umbral se incluye en el juego para leer las viñetas sin conexión. La terminal y los comandos usan letra monoespaciada. Para editar los glifos y regenerar las dos fuentes, consulta [el generador de Umbral](scripts/tipografia.py).

### Tu primera partida

1. **Abre el castillo.** En el patio, toca «Resolver cerradura» o acércate a la puerta y pulsa **E**. Gira las tres piezas hasta iluminar los dos sellos. Pulsa «Crear llave». En la plataforma dorada, ejecuta «Preparar» y «Anclar» para guardar la llave (`nucleo.txt`) en `main`. Elige «Entrar al castillo».
2. **Crea una línea.** En el círculo central de Umbral, ejecuta «Abrir línea» con «Viajar al crear». Bit entra en la nueva rama sin moverse. Da un paso para descubrir la silueta de `main`. Los dos portales siguen disponibles.
3. **Deja tu primer eco.** Por ejemplo, entra en Rebobina, repite la cinta y pulsa «Llevar eco a Umbral». Aparecerá el cuadrado ámbar. Toca «Dejar mi eco» o pisa la marca y pulsa **E**. Prepara y ancla la ruta y el ritmo.
4. **Bifurca desde el mismo commit.** Desde la plataforma, ejecuta `git switch -c linea-2 main`. Pulsa **M** para comprobar el origen de cada rama. Al salir del cuadrado verás la silueta de `main` en el círculo y la de la primera línea en la placa. Completa Altacielo, vuelve y deja el eco en el rombo cian. Prepara y ancla. Puedes empezar por cualquiera de las salas.
5. **Reúne las líneas.** En la segunda rama, trae la primera con «Reunir ecos». Ante un conflicto, pon ambas notas en la misma columna, aplica la mezcla, prepara y ancla.
6. **Vuelve a casa.** Usa «Viajar» para regresar a `main`, integra la rama que contiene la mezcla y cruza la puerta central.

**Dónde usar Git.** En Aventura, los puzles revelan las plataformas. El círculo central y cualquier plataforma visible activan las cartas, la terminal, el mapa y sus atajos. El Compás requiere ambos ecos. Cada eco se coloca en su propia marca. Al alejarte conservas las ediciones y lo preparado. Usa «Ir al círculo» o vuelve a la placa para seguir trabajando.

**Volver a main** ejecuta `git switch main` desde el suelo. Las ediciones compatibles viajan contigo. Si se sobrescribirían, sigues en tu rama. Durante una fusión, vuelve al círculo para terminarla o cancelarla. Estas restricciones de posición solo pertenecen a Aventura. Tras guardar la llave, recargar te sitúa dentro del castillo.

Las ramas avanzan en paralelo desde un punto común. Juegas una por vez, sin cronómetro. Si resolviste un puzle en `main`, puedes abrir una línea y colocar allí la grabación.

En Aventura, **cada fantasma marca dónde dejaste una rama y cada nota representa una grabación**. Toca el nombre de un fantasma o pulsa **F** cerca de él para comparar los dos commits. La nota indica «Sin preparar», «Parcial» o «Preparado» mientras editas. Solo el commit incorpora esos cambios a la historia. Puedes atravesar los fantasmas sin cambiar de rama. Las siluetas que coinciden comparten rótulo. Al volver con `git switch main`, retomas el control donde dejaste a Bit en `main`. En partidas antiguas sin esa posición, vuelves al círculo central.

Para volver a jugar el circuito sin modificar tu partida, abre **? → Practicar la cerradura** en Aventura.

**Ver misión** muestra qué ecos tienes en la rama actual y qué falta para cruzar. **Pista** explica la sugerencia. Puedes usar **Ocultar guía** y **Ver guía** sin perder la partida. Si prefieres explorar, elige **Jugar sin guía**. Puedes empezar por cualquiera de los dos arcos.

<details>
<summary>Ver los controles y cómo retomar la partida</summary>

**Recorre Umbral.** Mueve a Bit con las flechas o WASD. También puedes tocar el suelo o elegir un arco para que camine hasta él y entre. Prueba a pisar una placa y alejarte. Tu luz se apaga al salir y necesitas un eco que la mantenga encendida. Pulsa **E** cerca de un objeto para interactuar.

Visitar una sala conserva la rama en la que estás. El comando `git switch` conserva las ediciones compatibles y lo preparado. Si el viaje sobrescribiría tu trabajo, el juego señala el archivo y te quedas en tu rama.

**Graba los ecos.** En cada puzle, toca un destino o pulsa **↑** o **W** para entrar desde el arco. Cada pulsación de las flechas o WASD mueve a Bit un paso.

- En **Rebobina**, sigue los cinco símbolos de la cinta. Una nota equivocada conserva tus aciertos. Usa **Ocultar pista** para probar de memoria.
- En **Altacielo**, salta por las quince losetas sin repetir ninguna. Guarda el cristal para el final. Con **Deshacer** o **Retroceso** puedes volver sobre tus pasos.

Al terminar, **Repetir eco** te muestra el recorrido. Puedes detener la reproducción en cualquier momento. Pulsa **Llevar eco a Umbral**. En modo libre se edita la ruta al regresar. En aventura se edita al dejar el eco en la placa. Aún falta prepararla y confirmarla con Git.

**Escucha los ecos.** Las placas de Rebobina suenan a recreativa y las losetas de Altacielo, a cristal. Abre **Compás** para escuchar ambas voces al ritmo de las luces. Cuando las notas coinciden, suenan juntas. La puerta central se ilumina y suena un acorde al quedar lista en `main`.

**Reto de Bit.** En Compás pulsa **▶ Reto de Bit**. Verás cuatro tiempos con tres golpes (●) y un silencio (○). Coloca las dos voces en el silencio para ganar la estrella del ensayo. Puedes repetir la señal y jugar sin sonido. El reto es opcional. Cualquier columna en la que suenen juntas sirve para la puerta.

**Ver las versiones** compara la base común, tu rama y la entrante durante una fusión. El ensayo es una vista previa. **Aplicar mezcla** edita `pulso.txt`, **Preparar** marca el conflicto como resuelto y **Anclar** termina la fusión. Git también permite confirmar una mezcla desfasada. Puedes corregirla después en otro commit.

El altavoz o la tecla **V** activan o silencian los efectos en los tres escenarios. El sonido comienza tras interactuar con el juego. El navegador recuerda tu elección si permite almacenamiento local. Puedes completar la aventura guiándote por las pistas visuales. La opción de movimiento reducido del sistema desactiva los barridos y los destellos animados de los arcos.

En el panel inferior, **Pista** abre la explicación de Bit y te permite ir a la acción sugerida. Pulsa el indicador de los ecos ámbar y cian para ver qué hay en tu rama y consultar `git status`.

Cada carta muestra el comando y su efecto. **Ejecutar** lo aplica a la partida. **Llevar a terminal** lo copia para que puedas editarlo antes de enviarlo. Si estás escribiendo un nombre de rama o un mensaje de anclaje, puedes consultar el mapa y volver a la carta sin perder el texto.

| Tecla | Acción |
| --- | --- |
| WASD o flechas | Caminar por el patio o Umbral, también en diagonal, o avanzar un paso por pulsación en cada puzle |
| Retroceso | Deshacer el último salto en Altacielo mientras grabas |
| E | Resolver la cerradura, entrar en un arco, dejar un eco o usar el círculo central |
| F | Consultar el fantasma cercano y comparar los últimos commits. También puedes tocar el nombre de la silueta |
| C | Elegir una carta y ver el comando que ejecutará |
| T | Escribir comandos o editar el que enviaste desde una carta |
| M | Buscar ramas y consultar dónde se separan sus historias |
| P | Ajustar el compás cuando estén disponibles los dos recorridos |
| V | Activar o silenciar el sonido, también en los puzles |
| Enter | Confirmar el nombre de la rama o el mensaje de anclaje, o enviar el comando en la terminal |
| Esc | Cerrar un diálogo, salir del puzle sin llevar el eco, detener un desplazamiento o regresar a las cartas desde la terminal |

La puerta se abre cuando las dos grabaciones suenan al mismo tiempo en la versión confirmada de `main` y no quedan cambios pendientes. En aventura ambas líneas independientes deben haberse integrado en `main`.

**Lee el mapa.** Cada punto numerado representa un commit. En Aventura, «#0 Inicio» es la versión inicial y «#1 Llave» es el primer cambio que confirmaste en `main`. Toca un punto o selecciónalo con Tab y Enter para consultar su contenido sin cambiar de rama. El círculo blanco sigue marcando tu posición.

**Explora el desenlace.** Cuando Bit vuelve a casa, elige un punto de la historia o usa las flechas del resumen para repasar los commits que llegaron a `main`, desde «Inicio» en la aventura o «Silencio» en los otros modos. Puedes ver en qué rama se creó cada uno y por qué Git pudo avanzar, combinar los cambios o pedirte una decisión. Recorrer el gráfico deja intacta tu partida. Si completaste la aventura sin resolver un conflicto, el cierre ofrece un enlace a la práctica.

**Continuar una partida.** La aventura, el modo libre y la práctica se guardan por separado en este navegador. Para conservar un eco, termina el puzle y llévalo a Umbral. Puedes cerrar la pestaña incluso durante un conflicto y retomar la mezcla desde el inicio. Si el navegador bloquea el guardado, aparece un aviso y puedes seguir jugando durante la sesión.

</details>

Para jugar en local, descarga o clona el proyecto y abre [index.html](index.html). Si recibiste el ZIP, descomprímelo primero y conserva la carpeta `docs` junto al archivo de inicio. Al abrir el archivo directamente puedes completar la misión sin verificación remota.

## Verificar el prototipo

Desde la raíz del proyecto, con Node.js, Python 3 y Git instalados, ejecuta ambos conjuntos de pruebas.

```sh
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -v
```

El primero prueba el movimiento de Bit, la cinta de Rebobina, las dos soluciones de Altacielo, el sonido, el simulador, las pistas, el tutorial, la recuperación de partidas, la validación y el código empaquetado de Lambda. El segundo comprueba el empaquetado del panel y de los puzles, y reproduce flujos equivalentes con Git real en repositorios temporales aislados. Para probar las ramas libres en el navegador, sigue el [recorrido manual](GITVERSE.md#6-validación-y-alcance-de-la-hackathon).

## Preparar la demo

El [guion de 4 min 30 s](docs/demo.md) incluye la pregunta de Bit, las teclas de ambos puzles y la fusión en dos ramas. Para la explicación técnica prepara el [diagrama a pantalla completa](docs/arquitectura.svg) y la [prueba de los tres desenlaces](#una-misión-tres-desenlaces).

Desde la raíz del repositorio, genera el ZIP y comprueba su contenido con Python 3.

```sh
python3 scripts/empaquetar.py
python3 -m zipfile -l dist/gitverse.zip
```

El script genera `dist/gitverse.zip` con `index.html` en la raíz y los recursos necesarios para jugar. Añade una versión a las direcciones de los scripts, los estilos, los SVG y la página de los puzles para que el navegador reconozca los cambios al actualizar el juego. Se puede probar descomprimiéndolo en una carpeta vacía.

El 13 de diciembre de 2026 se publicó la [primera demo](https://github.com/tarquibrian/gitverse/commit/c07f349f65532731d24e58a8a8a4eec555d72c7b). Ese mismo día, el despliegue `0my6wo929c` incorporó el [guardado](https://github.com/tarquibrian/gitverse/commit/545565a) y la [validación](https://github.com/tarquibrian/gitverse/commit/e177f58). La aplicación `gitverse` usa un [ZIP precompilado](https://docs.aws.amazon.com/cli/latest/reference/amplifygen3/deploy.html). Hacer push a GitHub solo actualiza el repositorio.

El despliegue `2fj7d3vin6` del 15 de diciembre publica [la aventura del castillo con los diálogos de Bit](https://github.com/tarquibrian/gitverse/commit/a8425fc). Comprobamos en el sitio público que la aventura y la práctica terminan con «Verificada · Conflicto resuelto» y que una partida lineal en modo libre termina con «Verificada · Historia lineal».

### Publicar con validación en AWS

> **Pendiente antes de la próxima actualización.** CloudFormation revirtió el cambio de `gitverse-validacion` al recibir un error de credencial temporal. Actualizamos directamente el código de Lambda con el verificador generado por la misma plantilla. La pila conserva la definición anterior. Antes de modificar la infraestructura, revisa la sesión de despliegue y sincroniza la pila con la plantilla generada para la versión activa.

1. Revisa el plan, el saldo de créditos y los [avisos de uso](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/tracking-free-tier-usage.html). La API pública consume recursos. Los [límites de solicitudes](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html) son aproximados y no fijan un presupuesto.
2. Ejecuta `node api/infraestructura.cjs`. En CloudFormation, en Ohio (`us-east-2`), crea o actualiza la pila `gitverse-validacion` con `dist/gitverse-api.json`. Revisa los siete recursos y el rol de ejecución de Lambda sin políticas asociadas. Solo la ruta `POST /v1/partidas` de esta API obtiene permiso para invocar la función. Se usa Node.js 24, 128 MB y 3 segundos de tiempo máximo.
3. Con la pila activa, obtén su salida `URL` y genera el ZIP con `--api`. Sin esa opción el ZIP funciona de forma autónoma. El origen web configurado para la verificación es `https://gitverse.amplify.app`.
4. Publica `dist/gitverse.zip` en Amplify. Completa la práctica y comprueba «Verificada · Conflicto resuelto». Comprueba la aventura con las dos líneas desde la entrada. En modo libre, juega en una sola rama y comprueba «Verificada · Historia lineal».

Con AWS CLI v2, una sesión autorizada y el perfil local `gitverse`, estos comandos preparan la actualización de la aplicación existente. Si cambia el motor, actualiza primero la pila para que Lambda y el navegador apliquen las mismas reglas.

```sh
export AWS_PROFILE=gitverse AWS_REGION=us-east-2
API_URL=$(aws cloudformation describe-stacks --stack-name gitverse-validacion \
  --query 'Stacks[0].Outputs[?OutputKey==`URL`].OutputValue | [0]' --output text)
PILOTO=$(aws apigatewayv2 get-apis \
  --query "Items[?Name=='gitverse-piloto'].ApiEndpoint | [0]" --output text)
python3 scripts/empaquetar.py --api "${API_URL:?Falta la URL de la pila}" --piloto "$PILOTO/v1/piloto"
python3 -m zipfile -l dist/gitverse.zip
```

El despliegue `6q41qhm1gg` añadió el piloto. Conserva `--piloto` mientras haya invitaciones activas. Revisa el [estado de los recursos del piloto](docs/piloto.md#despliegue-y-mantenimiento) antes de cambiar el motor o la infraestructura. Tras revisar el contenido del ZIP y el destino, este comando actualiza la demo pública.

```sh
aws amplifygen3 deploy --app gitverse --env production --prebuilt dist/gitverse.zip
```

Para retirar el verificador, publica el ZIP autónomo y elimina la pila de validación. Las partidas permanecen en el navegador.

## Diseño y créditos

La [especificación](GITVERSE.md) documenta la misión, sus reglas y el alcance previsto. Las fichas de [Bit](docs/arte/bit-v1.md), [Umbral](docs/arte/umbral-v1.md) y [los escenarios](docs/arte/escenarios-v1.md) detallan el proceso artístico, incluidas las imágenes generadas con Codex y la hoja de animación dibujada por separado.

Las [reglas de los fantasmas](docs/fantasmas.md) explican qué queda en cada línea al viajar. Las pruebas en repositorios temporales documentan cuándo Git conserva el trabajo al cambiar de rama y cuándo bloquea el viaje.
