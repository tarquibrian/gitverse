# ¿Dónde queda Bit cuando cambias de rama?

**Aventura local · Líneas paralelas.** Los portales llevan a dos salas de puzles. Bit tiene el poder de crear dos versiones de la historia a partir del mismo núcleo. El jugador las controla por turnos y puede resolver primero cualquiera de los dos puzles.

**El viaje deja una silueta. El puzle permite grabar una acción. El commit conserva la acción que preparaste.** Una rama señala un commit. Puede contener dos grabaciones, una o ninguna.

## La primera vez que viajas

1. En `main`, enciende el núcleo. Prepara `nucleo.txt` y crea el primer commit. Se encienden los dos portales.
2. Usa «Abrir línea» con «Viajar al crear» y llámala `onda`. Bit sigue en el mismo sitio. Camina para descubrir la silueta de `main`. Las dos líneas comparten el núcleo.
3. Completa Rebobina y vuelve con la grabación. Pulsa **Dejar mi eco** en el cuadrado. Bit se acerca y ensaya el primer tiempo.
4. Prepara la ruta y el ritmo. Ancla ambos en `onda`. Ejecuta `git switch -c luz main` desde `onda`. Sal del cuadrado. Verás a `main` en el núcleo y a `onda` en la placa apagada.
5. Completa Altacielo. Coloca el eco sobre el rombo y confirma los cambios en `luz`. Integra `onda`, resuelve el ritmo y confirma la mezcla. Vuelve a `main` y reúne `luz`. Las dos notas cobran color y pulsan a la vez.

En una prueba de comprensión, pregunta «Ya me veías antes de reunir las historias. ¿Qué puedo hacer ahora que antes no podía?». La grabación ya forma parte de la historia de `main` y puede activar su placa.

## Qué queda en el escenario

| Presencia | Cómo reconocerla | Qué puede hacer |
| --- | --- | --- |
| Bit actual | Bufanda naranja y movimiento bajo tu control | Caminar, resolver puzles y encender momentáneamente una placa al pisarla. |
| Silueta de la rama que dejaste | Contorno quieto en la posición de salida, con el nombre de la rama | Recordar dónde estabas. Por sí sola nunca activa una placa. |
| Grabación de otra rama | Nota tenue con «Otra rama». Ver misión indica cuál | Mostrar dónde existe la acción. La carta «Reunir ecos» permite previsualizar la integración. |
| Eco local | Nota con «Sin preparar», «Parcial» o «Preparado» | Probar la luz de la placa. Los cambios siguen en el área de trabajo o en el índice. |
| Eco confirmado en la historia actual | Nota ámbar o cian y número de pulso | Repetir el recorrido según la partitura. Si falta su tiempo, se queda quieta y muestra «Falta ritmo». |

- **Cuándo aparece la silueta.** Solo al cambiar efectivamente de rama. Crear una rama sin viajar, visitar un mundo, repetir el destino actual o fallar un comando mantiene la escena. Al entrar por primera vez en una rama, el primer paso descubre la silueta. Si vuelves a pisarla, ambas figuras se distinguen y el rótulo permanece visible. Solo al volver a controlar esa línea desaparece su silueta.
- **Dónde se queda.** Cada rama visitada recuerda localmente la última posición de salida. Al volver, la silueta de esa rama desaparece y recuperas el control allí. En la primera visita Bit conserva la posición exacta desde la que viajó. En partidas antiguas sin coordenadas, el círculo representa la salida de `main`. Si consta que una rama de trabajo confirmó una sola ruta, su placa sirve de referencia para esa rama. Las coordenadas quedan fuera de los commits.
- **Cuántas se ven.** Cada rama visitada e inactiva deja una silueta. Las salidas muy próximas comparten figura y rótulo. Cada grabación se representa con una nota en la placa. Colocar, preparar, anclar o integrar ecos mantiene el número de personajes.
- **Qué sigue funcionando.** Si anclas el ámbar y después caminas al centro, tu próxima silueta queda en el centro y tu acción grabada permanece en el cuadrado. Moverte jamás reescribe un commit.

### Consultar un fantasma

Pulsa **F** junto a la silueta o toca su nombre. Si hay varias líneas en un mismo punto, elige una en la lista. La ficha compara el último commit de esa rama con el de la rama activa. Incluye el mensaje, el origen registrado al crear la rama y el pulso de cada grabación confirmada. Consultar conserva la posición, la rama, las ediciones y el índice.

Al dejar el ámbar en `onda`, la nota dice «Sin preparar». Si solo preparas `ambar.ruta`, indica «Parcial» porque aún falta `pulso.txt`. Al preparar los dos archivos verás «Preparado». Hasta que confirmes, la ficha de `main` puede mostrar dos commits idénticos sin grabaciones. Eso explica la diferencia entre la nota del suelo y el contenido de la ficha.

### Prueba de las dos grabaciones

1. En `onda`, coloca el ámbar y aléjate del cuadrado antes de confirmar. Verás dos personajes, Bit y el fantasma de `main`. La nota sigue en el cuadrado.
2. Crea `luz` desde `main` y camina. Aparece también el fantasma de `onda` donde terminaste de caminar. La nota del cuadrado se atenúa.
3. Coloca el cian, prepara los archivos y aléjate del rombo. Siguen los tres personajes. El rombo muestra la nota cian y «Preparado». Regresa a `main` después de confirmar. Ahora controlas a Bit en el antiguo lugar de `main` y ves los fantasmas de `onda` y `luz`.

### ¿Desde cuál de las dos ramas nació mi línea?

Pulsa **M** y busca la línea. El juego recuerda la referencia y el commit usados al crearla. Si ejecutas `git switch -c luz main` mientras controlas a Bit en `onda`, dejas la silueta de `onda` y empiezas con la historia de `main`. En cambio, `git switch -c luz` desde `onda` parte del commit actual de `onda` e incluye su ámbar si ya lo confirmaste.

El mapa reconstruye esa información a partir de tus comandos. En Git, dos nombres pueden apuntar al mismo commit. El grafo de commits por sí solo no identifica qué nombre escribiste al crear la rama.

## Del puzle al commit

| Acción | Resultado en el juego | Efecto sobre Git |
| --- | --- | --- |
| Salir a mitad del puzle | Se pierde el intento incompleto. | Ninguno. |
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
| Ejecutas `git switch -c onda` en el punto actual porque empezaste a trabajar en la rama equivocada. | Conservas el ensayo y la selección. Ninguna rama recibe un commit por el viaje. |
| El destino solo añade `cian.ruta` y tú editaste `pulso.txt`. | Viajas con tu ritmo local y aparece la ruta de destino. El commit de destino sigue intacto. |
| Tu ritmo local y el del destino cambiaron de forma incompatible. | Te quedas en la rama actual. Se conservan la posición, la toma, el índice y los archivos. Si era `switch -c` desde otro origen, la rama solicitada tampoco se crea. |
| Tienes una ruta nueva sin seguimiento y el destino ya contiene ese archivo. | Git protege la ruta local. No se reemplaza a escondidas, aunque las dos copias coincidan. |
| El ritmo local coincide con el del destino, pero difiere de tu base. | En el caso probado, Git detiene el viaje con el ritmo sin preparar. Con esa misma versión ya en el índice, permite viajar y el ritmo queda limpio respecto del destino. Preparar no garantiza que cualquier viaje sea seguro. |

**Mensajes de Bit**

- Si viaja el ensayo completo, Bit dice «Tu eco viajó contigo. Todavía puedes elegir en qué rama anclarlo».
- Si viaja solo la partitura, Bit dice «Trajiste el ritmo. La ruta se quedó en onda».
- Si se bloquea el viaje, Bit dice «El viaje sobrescribiría tu ritmo en pulso.txt. Sigues en onda y conservas tus cambios». Ofrecer **Ver cambios** y **Seguir aquí**. Este bloqueo ocurre antes del viaje y no inicia una fusión.

## Cuando las historias se encuentran

| Decisión del jugador | Consecuencia |
| --- | --- |
| Crea `luz` desde `onda` después de confirmar el ámbar. | El ámbar ya funciona en `luz`. En aventura hay que abrir otra rama desde el núcleo para colocar el cian. En modo libre se pueden añadir ambos en la misma línea. |
| Crea `luz` desde `main` cuando solo contiene el núcleo y la partitura en silencio. | Ve el fantasma de `onda`, con la placa apagada. Puede grabar el cian de forma independiente. |
| Integra dos historias que cambiaron la misma línea de `pulso.txt` de forma incompatible. | Ambas rutas están disponibles para ensayar. El jugador elige tiempos, aplica, prepara la resolución y confirma. Cancelar una fusión iniciada en limpio devuelve el estado previo. |
| Reúne cambios compatibles o vuelve a integrar una historia ya incluida. | Se aplica la integración correspondiente o se indica que ya estaba incorporada. No se inventan conflictos ni se duplican ecos. |
| Integra en una tercera rama o completa ambos puzles en una sola. | Una tercera rama de integración es válida. El camino lineal funciona en modo libre. La aventura requiere dos líneas independientes. |
| Confirma ambos ecos en tiempos diferentes. | Git acepta la versión. La puerta sigue cerrada. Basta corregir el compás, prepararlo y confirmarlo. |

La dirección de [`git merge`](https://git-scm.com/docs/git-merge) importa. Desde `luz`, integrar `onda` actualiza `luz`. Para volver a casa, la versión confirmada de `main` debe contener las dos rutas con el mismo tiempo válido, sin fusión abierta ni cambios pendientes. Esta última condición pertenece a la misión.

## Cómo comprobar la fidelidad

Las [pruebas con Git real](../tests/test_flujo_git.py) usan repositorios temporales. Las [pruebas del simulador](../tests/umbral.test.cjs) comprueban el cambio de rama, la protección de archivos y el índice parcial. La misión mantiene la regla de iniciar las fusiones en limpio.

La [prueba de aventura](../tests/aventura.test.cjs) comprueba ambos órdenes, el inicio desde el anclaje del núcleo aunque `main` haya avanzado, la integración en distintas ramas, el guardado y la reconstrucción del desenlace. Una segunda etiqueta sobre la misma historia no basta. La puerta de aventura pide que los commits que introdujeron las dos rutas por separado procedan de dos ramas de trabajo distintas y sean alcanzables desde `main`.

Si un jugador resuelve el puzle en `main`, conserva la toma. La acción «Dejar mi eco» requiere una rama de trabajo en el núcleo. Si el jugador lleva después una edición compatible a `main`, Git permite confirmarla. La guía ofrece volver al núcleo y colocar la grabación en su propia línea sin repetir el puzle ni revertir el commit.
