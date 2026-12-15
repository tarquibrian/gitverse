# ¿Dónde queda Bit cuando cambias de rama?

**Diseño para la próxima iteración.** La [versión actual](../GITVERSE.md#2-qué-controla-el-jugador) incorpora la grabación al volver del puzle y muestra los ecos locales. Aquí se propone dejar a Bit en el escenario y colocar cada grabación en su placa.

**El viaje deja una silueta. El puzle permite grabar una acción. El commit conserva la acción que preparaste.** Una rama señala un commit. Puede contener dos grabaciones, una o ninguna.

## La primera vez que viajas

1. En `main`, pisa el cuadrado ámbar. Mientras estás encima, la luz responde a tus pies. Elige «Abrir línea» y viaja a `ayer`.
2. Al separarte verás tu silueta de `main` justo donde estabas. La placa se apaga. Si la examinas, Bit dice «Ahí me quedé en main. Para que mi otro yo pueda pisar la placa, necesito aprender el recorrido de Rebobina».
3. Completa Rebobina y vuelve con la grabación. Acércate al cuadrado señalado y pulsa **Dejar mi eco**. Aparece una copia que prueba el paso en el primer tiempo. Puedes alejarte y verla ensayar.
4. Prepara la ruta y el ritmo. Ancla ambos en `ayer`. Al volver a `main` queda la figura de `ayer` sobre la placa, con el rótulo «En ayer». El cuadrado permanece apagado cuando te alejas.
5. Desde `main`, usa «Reunir ecos» para integrar `ayer`. La misma figura cobra color y pulsa. Si ambas ramas partían del mismo punto y solo avanzó `ayer`, el mapa muestra un avance rápido.

Para comprobar la comprensión, Bit pregunta «Ya me veías antes de reunir las historias. ¿Qué puedo hacer ahora que antes no podía?». La grabación ya forma parte de la historia de `main` y puede activar su placa.

## Qué queda en el escenario

| Presencia | Cómo reconocerla | Qué puede hacer |
| --- | --- | --- |
| Bit actual | Bufanda naranja y movimiento bajo tu control | Caminar, resolver puzles y encender momentáneamente una placa al pisarla. |
| Silueta de la rama que dejaste | Contorno quieto en la posición de salida, con el nombre de la rama | Recordar dónde estabas. Por sí sola nunca activa una placa. |
| Grabación de otra rama | Figura translúcida sobre su placa y rótulo «En ayer» | Mostrar dónde existe la acción. Al examinarla puedes ver su origen y previsualizar la integración. |
| Eco local | Figura intermitente con «En ensayo» o «Preparado» | Probar la luz de la placa. Los cambios siguen en el área de trabajo o en el índice. |
| Eco confirmado en la historia actual | Figura con símbolo de su placa y pulso visible | Repetir el recorrido según la partitura. Si falta su tiempo, se queda quieta y muestra «Falta el ritmo». |

- **Cuándo aparece la silueta.** Solo al cambiar efectivamente de rama. Crear una rama sin viajar, visitar un mundo, repetir el destino actual o fallar un comando mantiene la escena. Bit conserva el control al llegar. Si coincide con su silueta, esta se descubre al dar un paso.
- **Dónde se queda.** Cada rama visitada recuerda localmente la última posición de salida. Al volver, la silueta de esa rama desaparece y recuperas el control allí. En la primera visita partes de la posición actual. Si falta la posición al reanudar, usa el círculo. Las coordenadas quedan fuera de los commits.
- **Cuántas se ven.** La sala muestra la última silueta de salida y hasta un eco por placa. El mapa permite localizar las demás siluetas. Si dos figuras ocupan la misma placa, se dibuja una y al inspeccionarla se distinguen sus orígenes. Prevalece el estado de la línea activa. Diez nombres que apuntan al mismo commit no multiplican el efecto.
- **Qué sigue funcionando.** Si anclas el ámbar y después caminas al centro, tu próxima silueta queda en el centro y tu acción grabada permanece en el cuadrado. Moverte jamás reescribe un commit.

## Del puzle al commit

| Acción | Resultado en el juego | Efecto sobre Git |
| --- | --- | --- |
| Salir a mitad del puzle | Se pierde el intento incompleto. Bit avisa antes de salir. | Ninguno. |
| Resolver y volver a Umbral | Bit trae una toma para el cuadrado de Rebobina o el rombo de Altacielo. La placa correcta se señala por forma y texto. | La toma queda disponible en la partida. Todavía no hay archivos editados. |
| Pisar otra placa o alejarse | Bit conserva la toma. Puede ir a la placa indicada. | Ninguno. |
| «Dejar mi eco» en la placa correcta | Comienza el ensayo. El ámbar usa el tiempo 1 y el cian el 3. | Edita la ruta correspondiente y `pulso.txt` en el área de trabajo. |
| «Preparar» | Se ve la selección exacta para el anclaje. | [`git add`](https://git-scm.com/docs/git-add) copia al índice las versiones elegidas en ese momento. |
| «Anclar» | Queda registrada la acción preparada en la rama activa. | [`git commit -m`](https://git-scm.com/docs/git-commit) registra el índice. Si editaste después de preparar, la edición posterior sigue pendiente. |

El autoguardado recupera la sesión, incluidas las tomas y los cambios pendientes. **Cerrar y abrir el juego nunca ejecuta un commit.** Una toma resuelta puede reutilizarse sin repetir el puzle. Colocarla en otra rama genera una edición local independiente. Si quieres incorporar también su historia, usa «Reunir ecos».

## ¿Qué ocurre si viajas sin confirmar?

**No se borra el puzle al viajar.** Tu silueta se queda quieta. Al consultar la rama de origen solo verás ancladas las acciones que ya figuran en sus commits. El trabajo pendiente puede viajar contigo. Si el cambio de rama lo sobrescribiría, el viaje normal se detiene. Estas son las reglas de [`git switch`](https://git-scm.com/docs/git-switch) para los casos de la misión.

| Caso | Resultado esperado |
| --- | --- |
| Llevas una toma sin colocar. | Puedes viajar. La toma sigue disponible, sin activar placas ni modificar ramas. |
| Preparaste solo la ruta en `main` y viajas a una rama que apunta al mismo commit. | Viajan la ruta preparada y el ritmo pendiente. Si confirmas ahora, solo la rama de destino recibe el commit con la ruta. El ritmo sigue pendiente. |
| Después de ese commit vuelves a `main`. | La ruta queda en la otra rama. El ritmo sin confirmar viaja contigo porque ambas historias todavía comparten la misma partitura confirmada. Un ritmo sin su ruta no puede activar la placa. |
| Abres `git switch -c ayer` en el punto actual porque empezaste a trabajar en la rama equivocada. | Conservas el ensayo y la selección. Ninguna rama recibe un commit por el viaje. |
| El destino solo añade `cian.ruta` y tú editaste `pulso.txt`. | Viajas con tu ritmo local y aparece la ruta de destino. El commit de destino sigue intacto. |
| Tu ritmo local y el del destino cambiaron de forma incompatible. | Te quedas en la rama actual. Se conservan la posición, la toma, el índice y los archivos. Si era `switch -c` desde otro origen, la rama solicitada tampoco se crea. |
| Tienes una ruta nueva sin seguimiento y el destino ya contiene ese archivo. | Git protege la ruta local. No se reemplaza a escondidas, aunque las dos copias coincidan. |
| El ritmo local coincide con el del destino, pero difiere de tu base. | En el caso probado, Git detiene el viaje con el ritmo sin preparar. Con esa misma versión ya en el índice, permite viajar y el ritmo queda limpio respecto del destino. Preparar no garantiza que cualquier viaje sea seguro. |

**Mensajes de Bit**

- Si viaja el ensayo completo, Bit dice «Tu eco viajó contigo. Todavía puedes elegir en qué rama anclarlo».
- Si viaja solo la partitura, Bit dice «Trajiste el ritmo. La ruta se quedó en ayer».
- Si se bloquea el viaje, Bit dice «El viaje sobrescribiría tu ritmo en pulso.txt. Sigues en ayer y conservas tus cambios». Ofrecer **Ver cambios** y **Seguir aquí**. Este bloqueo ocurre antes del viaje y no inicia una fusión.

## Cuando las historias se encuentran

| Decisión del jugador | Consecuencia |
| --- | --- |
| Crea `futuro` desde `ayer` después de confirmar el ámbar. | El ámbar ya funciona en `futuro`. Se puede añadir el cian sin repetir Rebobina. |
| Crea `futuro` desde un `main` que aún está vacío. | Ve el fantasma de `ayer`, con la placa apagada. Puede grabar el cian de forma independiente. |
| Integra dos historias que cambiaron la misma línea de `pulso.txt` de forma incompatible. | Ambas rutas están disponibles para ensayar. El jugador elige tiempos, aplica, prepara la resolución y confirma. Cancelar una fusión iniciada en limpio devuelve el estado previo. |
| Reúne cambios compatibles o vuelve a integrar una historia ya incluida. | Se aplica la integración correspondiente o se indica que ya estaba incorporada. No se inventan conflictos ni se duplican ecos. |
| Integra en una tercera rama o completa ambos puzles en una sola. | Las dos rutas son válidas. Solo cambia la rama que recibe el resultado. No hay un número obligatorio de ramas. |
| Confirma ambos ecos en tiempos diferentes. | Git acepta la versión. La puerta sigue cerrada. Basta corregir el compás, prepararlo y confirmarlo. |

La dirección de [`git merge`](https://git-scm.com/docs/git-merge) importa. Desde `futuro`, integrar `ayer` actualiza `futuro`. Para volver a casa, la versión confirmada de `main` debe contener las dos rutas con el mismo tiempo válido, sin fusión abierta ni cambios pendientes. Esta última condición pertenece a la misión.

## Cómo comprobar la fidelidad

Las [pruebas con Git real](../tests/test_flujo_git.py) usan repositorios temporales. El [simulador actual](../docs/arte/umbral-git.js) admite crear una rama en el commit actual con trabajo pendiente, pero exige un estado limpio para viajar a una rama existente y para integrar. Esa restricción del prototipo es más estricta que Git.

Antes de incorporar las siluetas, reproducir los viajes anteriores en el motor, con cartas y con terminal. Comparar rama activa, referencias, selección, archivos y estado de la fusión con Git real. El mismo recorrido debe producir el mismo resultado tras recargar. En especial, revisar la prueba de [preparación parcial](../tests/umbral.test.cjs) que hoy espera un bloqueo general al volver a `main`.

Después, comprobar en la sala que una silueta de otra rama nunca enciende una placa, que un viaje rechazado no deja una silueta nueva y que la integración convierte una figura visible en una acción funcional. El jugador debe poder explicar la diferencia entre **ver a su otro yo** y **contar con su ayuda**.
