# GitVerse

Una aventura en pixel art para aprender Git jugando. Bit necesita pisar dos placas a la vez para volver a casa. El jugador graba un eco en el pasado y otro en el futuro, explora qué cambia en cada rama y reúne ambos recorridos en `main`.

**Estado · Prototipo jugable local** para la hackathon AWS desde Cero de Código Facilito. Incluye dos puzles, cartas de acciones, terminal simulada, mapa del historial y una partitura para resolver conflictos.

![Inicio de GitVerse con Bit y sus dos ecos entre los portales de Umbral](docs/arte/inicio-v1.png)

## Jugar

Descarga o clona el proyecto y abre [index.html](index.html) en un navegador de escritorio. Si recibiste el ZIP, descomprímelo primero y conserva la carpeta `docs` junto al archivo de inicio. Puedes jugar sin instalar dependencias ni conectar una cuenta.

- **Jugar desde Silencio.** Elige los nombres de tus ramas y visita Rebobina y Altacielo en el orden que quieras.
- **Practicar un conflicto.** Empiezas con dos ramas divergentes. Elige «Reunir ecos» o escribe `git merge main` en la terminal. Ajusta las notas, prepara el resultado y crea un anclaje. Después lleva la mezcla a `main`.

| Tecla | Acción |
| --- | --- |
| C | Elegir una carta y ver el comando que ejecutará |
| T | Escribir comandos o editar el que enviaste desde una carta |
| M | Buscar ramas y consultar dónde se separan sus historias |
| P | Ajustar el compás cuando estén disponibles los dos recorridos |

La puerta se abre cuando las dos grabaciones suenan al mismo tiempo en la versión confirmada de `main` y no quedan cambios pendientes. Una solución sin conflictos también es válida.

## Cómo funciona

El [simulador de Git](docs/arte/umbral-git.js) mantiene en memoria las dos rutas, la partitura, el área de preparación y el historial. Las cartas y la terminal usan el mismo motor. Los comandos del juego solo afectan la partida. Recargar la página o cambiar de modo reinicia el progreso.

El [alcance del MVP](GITVERSE.md#alcance-de-la-entrega) mantiene HTML, CSS, JavaScript y SVG. Quedan pendientes el guardado local y la [integración con AWS](GITVERSE.md#5-arquitectura-del-mvp). El plan es publicar el juego en Amplify Hosting y validar las soluciones con API Gateway y Lambda. El registro de resultados en DynamoDB es opcional.

## Verificar el prototipo

Desde la raíz del proyecto, con Node.js, Python 3 y Git instalados, ejecuta ambos conjuntos de pruebas.

```sh
node --test tests/umbral.test.cjs
python3 tests/test_flujo_git.py -v
```

El primero prueba el simulador. El segundo reproduce flujos equivalentes con Git real en repositorios temporales aislados. Para probar las ramas libres en el navegador, sigue el [recorrido manual](GITVERSE.md#6-validación-y-alcance-de-la-hackathon).

## Preparar la demo

Desde la raíz del repositorio, genera el ZIP y comprueba su contenido con Python 3.

```sh
python3 scripts/empaquetar.py
python3 -m zipfile -l dist/gitverse.zip
```

El script genera `dist/gitverse.zip` con `index.html` en la raíz y los recursos necesarios para jugar. Se puede probar descomprimiéndolo en una carpeta vacía. Es el archivo previsto para el [despliegue manual en AWS Amplify Hosting](https://docs.aws.amazon.com/amplify/hosting/userguide/manual-deploys.html). El comando solo prepara la distribución local.

## Diseño y créditos

La [especificación](GITVERSE.md) documenta la misión, sus reglas y el alcance previsto. Las fichas de [Bit](docs/arte/bit-v1.md), [Umbral](docs/arte/umbral-v1.md) y [los escenarios](docs/arte/escenarios-v1.md) detallan el proceso artístico, incluidas las imágenes generadas con Codex y la hoja de animación dibujada por separado.
