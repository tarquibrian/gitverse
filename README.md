# GitVerse

**[Jugar en el navegador](https://gitverse.amplify.app/)** · [Misión completa](https://gitverse.amplify.app/docs/arte/interfaz.html?libre) · [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html)

Una aventura en pixel art para aprender Git jugando. Bit necesita pisar dos placas a la vez para volver a casa. El jugador graba un eco en el pasado y otro en el futuro, explora qué cambia en cada rama y reúne ambos recorridos en `main`.

Prototipo público para la hackathon AWS desde Cero de Código Facilito. Incluye dos puzles, cartas de acciones, terminal simulada, mapa del historial y una partitura para resolver conflictos.

![Inicio de GitVerse con Bit y sus dos ecos entre los portales de Umbral](docs/arte/inicio-v1.png)

## Jugar

Abre la demo en un navegador de escritorio. Puedes jugar sin instalar dependencias ni conectar una cuenta. Elige un modo en la pantalla de inicio.

- **Jugar desde Silencio.** Elige los nombres de tus ramas y visita Rebobina y Altacielo en el orden que quieras.
- **Practicar un conflicto.** Empiezas con dos ramas divergentes. Elige «Reunir ecos» o escribe `git merge main` en la terminal. Ajusta las notas, prepara el resultado y crea un anclaje. Después lleva la mezcla a `main`.

| Tecla | Acción |
| --- | --- |
| C | Elegir una carta y ver el comando que ejecutará |
| T | Escribir comandos o editar el que enviaste desde una carta |
| M | Buscar ramas y consultar dónde se separan sus historias |
| P | Ajustar el compás cuando estén disponibles los dos recorridos |

La puerta se abre cuando las dos grabaciones suenan al mismo tiempo en la versión confirmada de `main` y no quedan cambios pendientes. Una solución sin conflictos también es válida.

**Continuar una partida**. La aventura y la práctica se guardan por separado en este navegador. Para conservar un eco, termina el puzle y llévalo a Umbral. Puedes cerrar la pestaña incluso durante un conflicto y retomar la mezcla desde el inicio. El botón ↻ pide confirmación y reinicia solo el modo abierto. Si el navegador bloquea el guardado, aparece un aviso y puedes seguir jugando durante la sesión.

Para jugar en local, descarga o clona el proyecto y abre [index.html](index.html). Si recibiste el ZIP, descomprímelo primero y conserva la carpeta `docs` junto al archivo de inicio.

## Cómo funciona

El [simulador de Git](docs/arte/umbral-git.js) mantiene en memoria las dos rutas, la partitura, el área de preparación y el historial. Las cartas y la terminal usan el mismo motor. Los comandos del juego solo afectan la partida. Para [recuperar el progreso](docs/arte/partida.js), el juego reproduce las acciones guardadas en `localStorage`, incluidos nombres de ramas y mensajes de anclaje. Borrar los datos del sitio elimina las partidas.

**AWS en uso.** AWS Amplify aloja el sitio estático con HTML, CSS, JavaScript, SVG y recursos de pixel art. El navegador ejecuta la simulación y comprueba la victoria. La validación con API Gateway y Lambda sigue pendiente en la [arquitectura del MVP](GITVERSE.md#5-arquitectura-del-mvp). DynamoDB es opcional.

## Verificar el prototipo

Desde la raíz del proyecto, con Node.js, Python 3 y Git instalados, ejecuta ambos conjuntos de pruebas.

```sh
node --test tests/*.test.cjs
python3 tests/test_flujo_git.py -v
```

El primero prueba el simulador y la recuperación de partidas. El segundo reproduce flujos equivalentes con Git real en repositorios temporales aislados. Para probar las ramas libres en el navegador, sigue el [recorrido manual](GITVERSE.md#6-validación-y-alcance-de-la-hackathon).

## Preparar la demo

Desde la raíz del repositorio, genera el ZIP y comprueba su contenido con Python 3.

```sh
python3 scripts/empaquetar.py
python3 -m zipfile -l dist/gitverse.zip
```

El script genera `dist/gitverse.zip` con `index.html` en la raíz y los recursos necesarios para jugar. Se puede probar descomprimiéndolo en una carpeta vacía.

La primera publicación en AWS Amplify se realizó el 13 de diciembre de 2026 con el ZIP de [`c07f349`](https://github.com/tarquibrian/gitverse/commit/c07f349f65532731d24e58a8a8a4eec555d72c7b). La aplicación `gitverse` usa [carga manual de ZIP](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html) con la compilación desactivada. Para publicar cambios del juego, genera un ZIP actualizado, despliega en la misma aplicación y prueba ambos modos en el enlace público. Hacer push a GitHub solo actualiza el repositorio.

## Diseño y créditos

La [especificación](GITVERSE.md) documenta la misión, sus reglas y el alcance previsto. Las fichas de [Bit](docs/arte/bit-v1.md), [Umbral](docs/arte/umbral-v1.md) y [los escenarios](docs/arte/escenarios-v1.md) detallan el proceso artístico, incluidas las imágenes generadas con Codex y la hoja de animación dibujada por separado.
