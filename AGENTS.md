# Trabajo en GitVerse

Proyecto individual. Mantén el flujo de Git sencillo y el historial fácil de revisar.

## Commits

- Trabaja directamente en `main` para los cambios habituales. Reserva una rama temporal para un experimento que pueda dejar la demo inestable.
- Encárgate de crear un commit local al completar y verificar cada cambio coherente, salvo que el usuario pida otra cosa. Incluye las pruebas y documentación relacionadas con el cambio.
- Usa Conventional Commits con tipo en inglés, ámbito opcional y descripción breve en español. Por ejemplo, `feat(mapa): permite buscar ramas`, `fix(mezcla): conserva el pulso al cancelar` o `docs: actualiza la guía de juego`. También se pueden usar `test`, `refactor`, `chore` y `ci`.
- Antes de editar, revisa `git status --short --branch`. Añade solo los archivos o fragmentos de la tarea. Revisa el diff preparado y ejecuta `git diff --cached --check` antes de confirmar.
- Conserva las fechas reales y los cambios ajenos. Evita commits de relleno, reescribir el historial y subir credenciales. Publica en un remoto solo cuando el usuario lo haya autorizado.
- Al terminar, informa del hash corto, las comprobaciones realizadas y cualquier cambio pendiente.

## Verificación

- Consulta `GITVERSE.md` para las reglas del mundo y del simulador. Mantén las cartas y la terminal conectadas al mismo motor. La terminal del juego debe operar sobre la partida en memoria.
- Al modificar el simulador, ejecuta `node --test tests/umbral.test.cjs` y `python3 tests/test_flujo_git.py -v`. Al modificar la interfaz, comprueba el recorrido afectado en navegador.
- Si el cambio afecta cómo jugar, probar o desplegar, actualiza el README y distingue los servicios activos de los previstos.
