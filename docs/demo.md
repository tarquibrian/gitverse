# GitVerse · Guion de la demo

**Duración prevista de 4 min 30 s.** La pregunta que guía la partida es qué ocurre con un cambio cuando viajas a otra rama. El momento clave es ver desaparecer el primer eco, encontrarlo en el mapa y recuperarlo al fusionar las dos historias.

Abre [GitVerse](https://gitverse.amplify.app/) en una ventana privada para empezar sin tocar otras partidas. Comprueba el altavoz y prepara en otra pestaña el [diagrama de arquitectura](../GITVERSE.md#5-arquitectura-del-mvp). Los comandos de este recorrido van en la terminal del juego. En cada puzle, pulsa una tecla por paso.

## 0:00–0:25 · La puerta

**En pantalla** — Elige «Jugar desde Silencio». Cuando Bit te pida ayuda, elige «Jugar sin guía» para seguir este guion. Toca el centro de la placa cuadrada y vuelve al círculo. Deja que se vea cómo se apaga la luz al salir.

> ¿Cómo puedo pisar dos placas al mismo tiempo y además cruzar esa puerta? Soy Brian y creé GitVerse para que quienes empiezan con Git puedan ver qué pasa con sus cambios. Este es Bit. Para volver a casa necesita dos versiones de sí mismo.

## 0:25–1:10 · Una rama y un primer cambio

**En pantalla** — En «Abrir línea», escribe `ayer`. Marca «Viajar al crear», enseña la vista previa de `git switch -c ayer` y pulsa «Ejecutar». Entra en Rebobina. Pulsa **W S D W A** y deja sonar la cinta. Elige «Llevar eco a Umbral».

> Con esta carta creo una rama y entro en ella. Aquí arriba sigue diciendo «ayer» aunque viaje al pasado. El portal me lleva a un lugar donde puedo hacer algo nuevo. En este caso, grabar cinco notas para que el eco ámbar ocupe mi lugar.

**En pantalla** — Ejecuta «Preparar» y después «Anclar». Deja visible el mensaje del commit antes de confirmarlo.

> La grabación cambió dos archivos, la ruta y la partitura. Con `git add` elijo lo que voy a guardar. Con `git commit` dejo esa versión en la historia de «ayer».

## 1:10–2:00 · ¿Dónde quedó el eco?

**En pantalla** — Abre «Terminal» y escribe `git switch -c futuro main`. Haz una pausa antes de pulsar Enter. Señala el cambio de 1/2 a 0/2 ecos.

> ¿Qué creen que pasará con el eco si creo «futuro» desde «main»? Desaparece de la sala. El trabajo sigue guardado en «ayer». Elegí como punto de partida «main», que todavía está en el inicio. Si hubiese creado la rama desde «ayer», habría heredado la grabación.

**En pantalla** — Vuelve a «Cartas» y entra en Altacielo. Recorre el puente con **W · AA · WW · D · S · DD · S · D · WW · AA**. Deja oír los saltos. Lleva el eco a Umbral, prepara y ancla. Abre «Mapa».

> En el futuro construí un puente de quince pasos. Aquí se ven las dos historias. Nacieron en el mismo sitio y ahora cada una tiene un cambio que la otra necesita.

## 2:00–3:05 · El conflicto se escucha

**En pantalla** — Con `futuro` activa, abre «Terminal» y ejecuta `git merge ayer`. Pulsa «Ver las versiones». Señala las dos propuestas de `pulso.txt` y cierra el diálogo.

> Las dos rutas están en archivos distintos. Git puede reunirlas. El problema está en esta línea de la partitura. «Ayer» puso la nota ámbar en el primer tiempo y «futuro» puso la cian en el tercero. Las dos ramas editaron la misma línea y ahora me toca decidir cómo debe quedar.

**En pantalla** — Deja pasar los cuatro tiempos. Pulsa la casilla 3 de Ámbar y espera a que ambas placas se iluminen juntas. Haz una pausa para escuchar el acorde. Pulsa «Aplicar mezcla», prepara `pulso.txt` y ancla «Unir los ecos».

> Podría conservar las notas separadas y confirmar una mezcla válida para Git. La puerta seguiría cerrada. Para que Bit vuelva a casa necesito que las dos voces lleguen juntas. Las reúno en el tercer tiempo, marco el archivo como resuelto y confirmo la fusión.

## 3:05–3:40 · Volver a casa

**En pantalla** — Ejecuta las cartas sugeridas en orden. Enseña primero `git switch main` y el contador vacío. Después ejecuta `git merge futuro`. Pulsa «Cruzar el portal». En la historia de `main`, señala los dos caminos que salen de «Silencio». Selecciona «Ámbar» y vuelve a «Dueto» para mostrar en qué rama se creó la fusión.

> Ya resolví el conflicto en «futuro». Ahora vuelvo a «main» y traigo la historia completa. Como «main» se quedó en el inicio, puede avanzar directamente hasta el resultado. ¡Las dos placas siguen encendidas y Bit puede cruzar!

## 3:40–4:30 · Qué comprueba AWS

**En pantalla** — Muestra «Verificada · Conflicto resuelto». Pasa al diagrama y señala el recorrido desde el navegador hasta Lambda. Termina con la portada y los enlaces a la [demo](https://gitverse.amplify.app/) y al [repositorio](https://github.com/tarquibrian/gitverse).

> AWS Amplify sirve el juego. El navegador guarda mi partida. Al cruzar la puerta, el juego sustituye los nombres de mis ramas y los mensajes de commit, y envía la secuencia de acciones a través de API Gateway. Una función Lambda reproduce esas acciones con el mismo simulador y comprueba que llegué a «main» con los dos ecos sincronizados.
>
> También se puede ganar jugando en una sola rama. Si quieren practicar justo la parte difícil, pueden abrir directamente el conflicto desde la portada. La próxima vez que cambien de rama y algo desaparezca, ¿en qué historia lo buscarían?

## Comprobaciones antes de grabar

- El recorrido completo con `ayer` y `futuro` se verificó el 14 de diciembre de 2026 en la [versión publicada](https://github.com/tarquibrian/gitverse/commit/090e9bc). Cronometra una toma con tu narración. Si te acercas a los cinco minutos, acorta las pausas de escritura y conserva la comparación de las dos partituras.
- Si aparece «Validación pendiente», conserva la partida y pulsa «Reintentar validación» cuando vuelva la conexión. Muestra el estado que devuelva la API.
- Para repetir únicamente el final, abre [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html). Allí la rama inicial es `feat/cian` y la carta «Reunir ecos» propone `git merge main`. Los nombres difieren de los de la aventura.
