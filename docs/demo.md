# GitVerse · El último compás

**Guion de 4 min 30 s** · Una partida con dos ramas, una decisión musical y una verificación en AWS. Los párrafos en cita son la narración. Las indicaciones en negrita son para quien graba.

## Antes de grabar

- Abre [GitVerse en Amplify](https://gitverse.amplify.app/) en una ventana privada para empezar sin partidas previas. Para ensayar sin conexión puedes abrir [index.html](../index.html) en tu copia local. La insignia de verificación requiere la demo pública.

- Deja listo el [diagrama de arquitectura](arquitectura.svg) a pantalla completa. Reserva la terminal del equipo para la [prueba local](../README.md#una-misión-tres-desenlaces). Desde la raíz del repositorio, ejecuta el siguiente comando y encuadra los tres resultados con letra grande. Oculta rutas personales, notificaciones y credenciales.

```sh
node --test --test-reporter=spec tests/demo.test.cjs
```

## 0:00–0:22 · La puerta

**En pantalla** — Elige «Nueva partida» y «Aprender con Bit». Toca «Resolver cerradura» en el patio. Pulsa **2 · 2 · 1 · 3 · 3** para conectar las dos salidas. Pulsa «Crear llave» y, en la plataforma dorada, confirma `nucleo.txt` con «Preparar» y «Anclar». Elige «Entrar al castillo». Si Bit está hablando, toca «Ver texto». Avanza con «Siguiente» para mostrar su poder. Usa «Saltar» en las viñetas posteriores para mantener el ritmo de la demo.

> ¿Alguna vez cambiaron de rama y pensaron que habían perdido su trabajo? Soy Brian. Creé GitVerse para que quienes empiezan con Git puedan ver dónde quedó. Bit tiene el poder de crear líneas paralelas. El primer commit abre el castillo y será el punto de partida de las dos ramas.

## 0:22–1:03 · Guardar el primer eco

**En pantalla** — En «Abrir línea», reemplaza el nombre por `onda`, comprueba que «Viajar al crear» esté marcado y muestra `git switch -c onda`. Pulsa «Ejecutar». Mueve a Bit para revelar la silueta de `main`. Entra en Rebobina, toca **W S D W A** y elige «Llevar eco a Umbral». Toca «Dejar mi eco» sobre el cuadrado.

> Cada carta me enseña el comando que voy a ejecutar. Con esta creo la rama «onda» y entro en ella. Mi silueta se queda en el círculo. Este portal lleva a Rebobina y sigo en la rama «onda». Al resolver el puzle aparece una plataforma. Cuando la piso se activan las cartas.

**En pantalla** — Pulsa «Ver cambios». Señala `ambar.ruta` y `pulso.txt` en `git status`. Elige «Ver carta · Preparar», deja «Todos» y ejecuta. Confirma «Anclar» con el mensaje sugerido.

> Cambiaron la ruta y la partitura. Con git add elijo qué incluir. Con git commit guardo esa versión en «onda».

## 1:03–1:50 · ¿Dónde quedó mi eco?

**En pantalla** — Deja dos segundos para leer la pregunta de Bit. Selecciona «Solo en onda» y «Continuar». En «Abrir línea», escribe `luz`, comprueba «Desde → main» y «Viajar al crear». Pulsa «Llevar a terminal», muestra `git switch -c luz main` y presiona Enter. Sal del campo de la terminal y camina fuera del cuadrado. Toca el nombre del fantasma de `onda`. Señala el pulso ámbar de su último commit y el espacio vacío en `luz`. Cierra la ficha.

> Bit me pide una predicción. Si abro otra rama desde main, ¿veré el eco? Voy a comprobarlo en la terminal. La carta y la terminal usan el mismo simulador. Al moverme veo a main en el círculo y a «onda» en el cuadrado. La grabación sigue en «onda» y main aún apunta a la entrada. Si hubiera partido de «onda», lo habría heredado.

**En pantalla** — Entra en Altacielo y pulsa **W · AA · WW · D · S · DD · S · D · WW · AA**. Cada letra es una pulsación. Lleva el eco a Umbral, colócalo sobre el rombo y ejecuta «Preparar» con «Todos» y «Anclar». Abre «Mapa».

> En «luz» grabo la segunda voz. Miren el mapa. Aquí está el primer eco, a salvo en «onda». Ahora tengo dos historias con un origen común.

## 1:50–2:45 · El conflicto se escucha

**En pantalla** — Con `luz` activa, abre «Terminal» y ejecuta `git merge onda`. En «Compás», pulsa «Ver las versiones». Señala el commit de entrada como base común y las filas de `luz` y `onda` en `pulso.txt`. Vuelve al Compás.

> Las rutas se guardaron en archivos distintos y Git puede reunirlas. Pero ambas ramas cambiaron la misma línea de la partitura. «Onda» puso la nota ámbar en el primer tiempo. «Luz» puso la cian en el tercero. ¿Cómo deben sonar juntas?

**En pantalla** — Pulsa «Reto de Bit». Deja sonar un compás completo. Lleva las dos notas a la columna del silencio (○). Guarda silencio un instante para que se oiga el acorde. Pulsa «Aplicar mezcla», ejecuta «Preparar» y confirma «Anclar» con «Unir los ecos».

> Podría confirmar una mezcla con las notas separadas. Git aceptaría el commit y la puerta seguiría cerrada. Para que Bit vuelva a casa, ambas voces tienen que llegar al mismo tiempo. Elijo el silencio de la señal de Bit. Aplico mi versión, marco el conflicto como resuelto con git add y confirmo la fusión.

## 2:45–3:15 · Qué llegó a main

**En pantalla** — Ejecuta «Viajar» con `git switch main`. Señala los fantasmas y las notas marcadas como «Otra rama». Ejecuta «Reunir ecos» con `git merge luz` y pulsa «Cruzar el portal». En «Bit vuelve a casa», selecciona «Ámbar» y luego «Dueto».

> La mezcla quedó en «luz». Al volver a main, todavía faltan las grabaciones. Traigo la historia completa y las placas se encienden. Aquí se ve dónde nació cada cambio. La fusión ocurrió en «luz» y main pudo avanzar hasta ese mismo commit. Eso es un avance rápido.

## 3:15–3:52 · Qué comprueba AWS

**En pantalla** — Espera a que termine «Comprobando el recorrido…» y señala «Verificada · Conflicto resuelto» en el desenlace. Pasa al [diagrama](arquitectura.svg). Sigue con el cursor las flechas de ida y la respuesta.

> ¿Cómo comprueba GitVerse que resolví el conflicto? AWS Amplify sirve el juego. El navegador guarda mi progreso y ejecuta los comandos en memoria. Al cruzar, sustituye los nombres de mis ramas y los mensajes de commit. Envía las acciones en una sola petición a API Gateway.
>
> AWS Lambda reproduce mis acciones y comprueba cómo quedó main. Comparte el simulador con el navegador. Así mantengo las reglas en un solo lugar. CloudFormation define la API, la función y sus permisos.

## 3:52–4:17 · Dos mezclas del mismo tamaño

**En pantalla** — Rotula el cambio de vista como **Prueba local del código de Lambda**. Señala las tres respuestas del comando que preparaste. Detente en las dos últimas filas, ambas de 499 bytes.

> Aquí pruebo el verificador en local con tres partidas de modo libre. Si omito la última fusión, rechaza la partida. Estas otras dos tienen catorce acciones y 499 bytes cada una. Solo cambia el ritmo. ¿Ven el código 200? Solo ahí las dos voces están sincronizadas y confirmadas en main.

## 4:17–4:30 · Volver a jugar

**En pantalla** — Vuelve al mapa del desenlace. Termina en la portada y superpón los enlaces a [gitverse.amplify.app](https://gitverse.amplify.app/) y [github.com/tarquibrian/gitverse](https://github.com/tarquibrian/gitverse).

> También pueden probar otras ramas o practicar directamente el conflicto. La próxima vez que cambien de rama y algo desaparezca, ¿en qué historia lo buscarían?

## Control de la toma

- Cronometra el video exportado, incluidos los títulos. El máximo es **5 minutos**. Si necesitas recortar, acelera los saltos de Altacielo y conserva la predicción, el acorde y la prueba de AWS.
- Si aparece «Validación pendiente», conserva la partida y pulsa «Reintentar validación» cuando vuelva la conexión. Graba el estado que devuelva la API. Los dos rechazos de la prueba local se provocan fuera de la interfaz, que solo permite cruzar con una solución válida.
- Para ensayar solo la mezcla, abre [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html). Empiezas en `feat/cian` y la carta propone `git merge main`. Usa la aventura completa para grabar el recorrido de `onda` y `luz`.
