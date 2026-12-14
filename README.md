# GitVerse

**[Jugar en el navegador](https://gitverse.amplify.app/)** · [Misión completa](https://gitverse.amplify.app/docs/arte/interfaz.html?libre) · [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html)

Una aventura en pixel art para aprender Git jugando. Bit necesita pisar dos placas a la vez para volver a casa. El jugador graba un eco en el pasado y otro en el futuro, explora qué cambia en cada rama y reúne ambos recorridos en `main`.

Prototipo público para la hackathon AWS desde Cero de Código Facilito. Incluye dos puzles, cartas de acciones, terminal simulada, mapa del historial y una partitura para resolver conflictos.

![Inicio de GitVerse con Bit y sus dos ecos entre los portales de Umbral](docs/arte/inicio-v1.png)

## Jugar

Abre la demo en un navegador de escritorio. Puedes jugar sin instalar dependencias ni conectar una cuenta. Elige un modo en la pantalla de inicio.

- **Jugar desde Silencio.** Elige los nombres de tus ramas y visita Rebobina y Altacielo en el orden que quieras.
- **Practicar un conflicto.** Empiezas con dos ramas divergentes. Elige «Reunir ecos» o escribe `git merge main` en la terminal. Ajusta las notas, prepara el resultado y crea un anclaje. Después lleva la mezcla a `main`.

**Aprender con Bit.** Al iniciar una aventura nueva en esta versión, Bit te cuenta cómo se dividió su luz. Elige **Aprender con Bit** para seguir sus indicaciones o **Jugar sin guía** para explorar por tu cuenta. Las aventuras en curso y la práctica se abren directamente. En la aventura, **? → Historia y tutorial** permite volver a leer la historia y activar la guía sin reiniciar. **Salir** oculta la guía y conserva la partida.

Empieza por pisar una placa y volver al círculo. Después, Bit señala dónde crear una rama, cómo consultar tus cambios con `git status` y qué diferencia hay entre preparar y confirmar. Tras guardar el primer eco en una rama propia, prueba a predecir qué pasará si abres otra desde `main`. Puedes cambiar de plan, omitir la pregunta y alternar entre cartas y terminal. Tú eliges qué comandos ejecutar.

**Recorre Umbral.** Mueve a Bit con las flechas o WASD. También puedes tocar el suelo o elegir un arco para que camine hasta él y entre. Prueba a pisar una placa y alejarte. Tu luz se apaga al salir y necesitas un eco que la mantenga encendida. Pulsa **E** cerca de un objeto para interactuar.

Visitar una época conserva la rama en la que estás. Al cambiar de rama con `git switch`, Bit se queda en su sitio y ves qué ecos hay en la nueva línea.

**Graba los ecos.** En cada puzle, toca un destino o pulsa **↑** o **W** para entrar desde el arco. Cada pulsación de las flechas o WASD mueve a Bit un paso.

- En **Rebobina**, sigue los cinco símbolos de la cinta. Una nota equivocada conserva tus aciertos. Usa **Ocultar pista** para probar de memoria.
- En **Altacielo**, salta por las quince losetas sin repetir ninguna. Guarda el cristal para el final. Con **Deshacer** o **Retroceso** puedes volver sobre tus pasos.

Al terminar, **Repetir eco** te muestra el recorrido. Puedes detener la reproducción en cualquier momento. Pulsa **Llevar eco a Umbral** para incorporar la grabación a los cambios de tu rama. Aún falta prepararla y confirmarla con Git.

**Escucha los ecos.** Las placas de Rebobina suenan a recreativa y las losetas de Altacielo, a cristal. Abre **Compás** para escuchar ambas voces al ritmo de las luces. Cuando las notas coinciden, suenan juntas. La puerta central se ilumina y suena un acorde al quedar lista en `main`.

El altavoz o la tecla **V** activan o silencian los efectos en los tres escenarios. El sonido comienza tras interactuar con el juego. El navegador recuerda tu elección si permite almacenamiento local. Puedes completar la aventura guiándote por las pistas visuales. La opción de movimiento reducido del sistema desactiva los barridos y los destellos animados de los arcos.

En el panel inferior, **Pista** abre la explicación de Bit y te permite ir a la acción sugerida. Pulsa el indicador de los ecos ámbar y cian para ver qué hay en tu rama y consultar `git status`.

Cada carta muestra el comando y su efecto. **Ejecutar** lo aplica a la partida. **Llevar a terminal** lo copia para que puedas editarlo antes de enviarlo. Si estás escribiendo un nombre de rama o un mensaje de anclaje, puedes consultar el mapa y volver a la carta sin perder el texto.

| Tecla | Acción |
| --- | --- |
| WASD o flechas | Caminar por Umbral, también en diagonal, o avanzar un paso por pulsación en cada puzle |
| Retroceso | Deshacer el último salto en Altacielo mientras grabas |
| E | Entrar en un arco, examinar una placa o la puerta, o usar el círculo central |
| C | Elegir una carta y ver el comando que ejecutará |
| T | Escribir comandos o editar el que enviaste desde una carta |
| M | Buscar ramas y consultar dónde se separan sus historias |
| P | Ajustar el compás cuando estén disponibles los dos recorridos |
| V | Activar o silenciar el sonido, también en los puzles |
| Enter | Confirmar el nombre de la rama o el mensaje de anclaje, o enviar el comando en la terminal |
| Esc | Cerrar un diálogo, salir del puzle sin llevar el eco, detener un desplazamiento o regresar a las cartas desde la terminal |

La puerta se abre cuando las dos grabaciones suenan al mismo tiempo en la versión confirmada de `main` y no quedan cambios pendientes. Una solución sin conflictos también es válida.

**Explora el desenlace.** Cuando Bit vuelve a casa, elige un punto de la historia o usa las flechas del resumen para repasar los commits que llegaron a `main`, incluido «Silencio». Puedes ver en qué rama se creó cada uno y por qué Git pudo avanzar, combinar los cambios o pedirte una decisión. Recorrer el gráfico deja intacta tu partida. Si completaste la aventura sin resolver un conflicto, el cierre ofrece un enlace a la práctica.

**Continuar una partida**. La aventura y la práctica se guardan por separado en este navegador. Para conservar un eco, termina el puzle y llévalo a Umbral. Puedes cerrar la pestaña incluso durante un conflicto y retomar la mezcla desde el inicio. El botón ↻ pide confirmación y reinicia solo el modo abierto. Si el navegador bloquea el guardado, aparece un aviso y puedes seguir jugando durante la sesión.

Para jugar en local, descarga o clona el proyecto y abre [index.html](index.html). Si recibiste el ZIP, descomprímelo primero y conserva la carpeta `docs` junto al archivo de inicio.

## Cómo funciona

El [simulador de Git](docs/arte/umbral-git.js) mantiene en memoria las dos rutas, la partitura, el área de preparación y el historial. Las cartas y la terminal usan el mismo motor. Los comandos del juego solo afectan la partida. Para [recuperar el progreso](docs/arte/partida.js), el juego reproduce las acciones guardadas en `localStorage`, incluidos nombres de ramas y mensajes de anclaje. Borrar los datos del sitio elimina las partidas.

**AWS en producción.** Amplify Gen 3 publica el juego. El navegador guarda cada partida y envía la solución a API Gateway al cruzar el portal. El [verificador de Lambda](api/validar.cjs) reproduce la partida con el mismo simulador. CloudFormation administra la API y la función en Ohio (`us-east-2`). La partida permanece en el dispositivo y el verificador funciona sin base de datos.

**Datos enviados.** El navegador envía el modo, la versión, un identificador aleatorio por partida y la secuencia de acciones. Sustituye los nombres de ramas propias por etiquetas y todos los mensajes de commit por «Eco». Excluye consultas, errores y borradores. La función reconstruye el historial y verifica la apertura de la puerta en `main`. Si falla la conexión, puedes reintentar desde el resumen.

## Verificar el prototipo

Desde la raíz del proyecto, con Node.js, Python 3 y Git instalados, ejecuta ambos conjuntos de pruebas.

```sh
node --test tests/*.test.cjs
python3 -m unittest discover -s tests -v
```

El primero prueba el movimiento de Bit, la cinta de Rebobina, las dos soluciones de Altacielo, el sonido, el simulador, las pistas, el tutorial, la recuperación de partidas, la validación y el código empaquetado de Lambda. El segundo comprueba el empaquetado del panel y de los puzles, y reproduce flujos equivalentes con Git real en repositorios temporales aislados. Para probar las ramas libres en el navegador, sigue el [recorrido manual](GITVERSE.md#6-validación-y-alcance-de-la-hackathon).

## Preparar la demo

El [guion de la demo de 4 min 30 s](docs/demo.md) recorre una partida desde Silencio con dos ramas propias, la resolución del conflicto y la verificación en AWS. Incluye las soluciones de los puzles.

Desde la raíz del repositorio, genera el ZIP y comprueba su contenido con Python 3.

```sh
python3 scripts/empaquetar.py
python3 -m zipfile -l dist/gitverse.zip
```

El script genera `dist/gitverse.zip` con `index.html` en la raíz y los recursos necesarios para jugar. Añade una versión a las direcciones de los scripts, los estilos, los SVG y la página de los puzles para que el navegador reconozca los cambios al actualizar el juego. Se puede probar descomprimiéndolo en una carpeta vacía.

El 13 de diciembre de 2026 se publicó la [primera demo](https://github.com/tarquibrian/gitverse/commit/c07f349f65532731d24e58a8a8a4eec555d72c7b). Ese mismo día, el despliegue `0my6wo929c` incorporó el [guardado](https://github.com/tarquibrian/gitverse/commit/545565a) y la [validación](https://github.com/tarquibrian/gitverse/commit/e177f58). La aplicación `gitverse` usa un [ZIP precompilado](https://docs.aws.amazon.com/cli/latest/reference/amplifygen3/deploy.html). Hacer push a GitHub solo actualiza el repositorio.

### Publicar con validación en AWS

1. Revisa el plan, el saldo de créditos y los [avisos de uso](https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/tracking-free-tier-usage.html). La API pública consume recursos. Los [límites de solicitudes](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-throttling.html) son aproximados y no fijan un presupuesto.
2. Ejecuta `node api/infraestructura.cjs`. En CloudFormation, en Ohio (`us-east-2`), crea o actualiza la pila `gitverse-validacion` con `dist/gitverse-api.json`. Revisa los siete recursos y el rol de ejecución de Lambda sin políticas asociadas. Solo la ruta `POST /v1/partidas` de esta API obtiene permiso para invocar la función. Se usa Node.js 24, 128 MB y 3 segundos de tiempo máximo.
3. Con la pila activa, obtén su salida `URL` y genera el ZIP con `--api`. Sin esa opción el ZIP funciona de forma autónoma. El origen web configurado para la verificación es `https://gitverse.amplify.app`.
4. Publica `dist/gitverse.zip` en Amplify. Completa la práctica y comprueba «Verificada · Conflicto resuelto». Repite desde Silencio en una sola rama y comprueba «Verificada · Historia lineal».

Con AWS CLI v2, una sesión autorizada y el perfil local `gitverse`, estos comandos preparan la actualización de la aplicación existente. Si cambia el motor, actualiza primero la pila para que Lambda y el navegador apliquen las mismas reglas.

```sh
export AWS_PROFILE=gitverse AWS_REGION=us-east-2
API_URL=$(aws cloudformation describe-stacks --stack-name gitverse-validacion \
  --query 'Stacks[0].Outputs[?OutputKey==`URL`].OutputValue | [0]' --output text)
python3 scripts/empaquetar.py --api "${API_URL:?Falta la URL de la pila}"
python3 -m zipfile -l dist/gitverse.zip
```

Tras revisar el contenido del ZIP y el destino, este comando actualiza la demo pública.

```sh
aws amplifygen3 deploy --app gitverse --env production --prebuilt dist/gitverse.zip
```

Para retirar el verificador, publica el ZIP autónomo y elimina la pila de validación. Las partidas permanecen en el navegador.

## Diseño y créditos

La [especificación](GITVERSE.md) documenta la misión, sus reglas y el alcance previsto. Las fichas de [Bit](docs/arte/bit-v1.md), [Umbral](docs/arte/umbral-v1.md) y [los escenarios](docs/arte/escenarios-v1.md) detallan el proceso artístico, incluidas las imágenes generadas con Codex y la hoja de animación dibujada por separado.
