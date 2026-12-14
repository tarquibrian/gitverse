# GitVerse · El último compás

**Guion de 4 min 30 s** · Una partida con dos ramas, una decisión musical y una verificación en AWS. Los párrafos en cita son la narración. Las indicaciones en negrita son para quien graba.

## Antes de grabar

- Abre [GitVerse](https://gitverse.amplify.app/) en una ventana privada nueva. Prueba el sonido y comprueba que se vea el panel inferior. Los comandos de Git se escriben en **la terminal del juego**.
- Deja listo el [diagrama de arquitectura](arquitectura.svg) a pantalla completa. Reserva la terminal del equipo para la [prueba local](../README.md#una-misión-tres-desenlaces). Desde la raíz del repositorio, ejecuta el siguiente comando y encuadra los tres resultados con letra grande. Oculta rutas personales, notificaciones y credenciales.

```sh
node --test --test-reporter=spec tests/demo.test.cjs
```

## 0:00–0:22 · La puerta

**En pantalla** — Elige «Empezar aventura» y «Aprender con Bit». Señala los dos ecos en el resumen de misión. Pulsa «Pisa aquí» y luego «Vuelve aquí». Deja que se vea cómo se apaga la luz.

> ¿Alguna vez cambiaron de rama y pensaron que habían perdido su trabajo? Soy Brian. Creé GitVerse para que quienes empiezan con Git puedan ver dónde quedó. Este es Bit. Necesita pisar dos placas a la vez y cruzar esa puerta.

## 0:22–1:03 · Guardar el primer eco

**En pantalla** — En «Abrir línea», reemplaza el nombre por `ayer`, comprueba que «Viajar al crear» esté marcado y muestra `git switch -c ayer`. Pulsa «Ejecutar». Entra en Rebobina, toca **W S D W A** y elige «Llevar eco a Umbral».

> Cada carta me enseña el comando que voy a ejecutar. Con esta creo la rama «ayer» y entro en ella. Ahora cruzo al pasado. Cambié de época y sigo en la rama «ayer». Aquí grabo los pasos de un eco que podrá pisar la placa por mí.

**En pantalla** — Pulsa «Ver cambios». Señala `ambar.ruta` y `pulso.txt` en `git status`. Elige «Ver carta · Preparar», deja «Todos» y ejecuta. Confirma «Anclar» con el mensaje sugerido.

> Cambiaron la ruta y la partitura. Con git add elijo qué incluir. Con git commit guardo esa versión en «ayer».

## 1:03–1:50 · ¿Dónde quedó mi eco?

**En pantalla** — Deja dos segundos para leer la pregunta de Bit. Selecciona «Solo en ayer» y «Continuar». En «Abrir línea», escribe `futuro`, comprueba «Desde → main» y «Viajar al crear». Pulsa «Llevar a terminal», muestra `git switch -c futuro main` y presiona Enter. Señala cómo el contador pasa de un eco a cero.

> Bit me pide una predicción. Si abro otra rama desde main, ¿veré el eco? Voy a comprobarlo en la terminal. La carta y la terminal usan el mismo simulador. El eco desaparece porque main sigue en el inicio. Si hubiera partido de «ayer», lo habría heredado.

**En pantalla** — Vuelve a «Cartas». Entra en Altacielo y pulsa **W · AA · WW · D · S · DD · S · D · WW · AA**. Cada letra es una pulsación. Lleva el eco a Umbral, ejecuta «Preparar» con «Todos» y «Anclar». Abre «Mapa».

> En «futuro» grabo la segunda voz. Miren el mapa. Aquí está el primer eco, a salvo en «ayer». Ahora tengo dos historias con un origen común.

## 1:50–2:45 · El conflicto se escucha

**En pantalla** — Con `futuro` activa, abre «Terminal» y ejecuta `git merge ayer`. En «Compás», pulsa «Ver las versiones». Señala las filas de `futuro` y `ayer` en `pulso.txt` y cierra el diálogo.

> Las rutas se guardaron en archivos distintos y Git puede reunirlas. Pero ambas ramas cambiaron la misma línea de la partitura. «Ayer» puso la nota ámbar en el primer tiempo. «Futuro» puso la cian en el tercero. ¿Cómo deben sonar juntas?

**En pantalla** — Deja sonar un compás completo. Mueve Ámbar al tiempo 3. Guarda silencio un instante para que se oiga el acorde. Pulsa «Aplicar mezcla», ejecuta «Preparar» y confirma «Anclar» con «Unir los ecos».

> Podría confirmar una mezcla con las notas separadas. Git aceptaría el commit y la puerta seguiría cerrada. Para que Bit vuelva a casa, ambas voces tienen que llegar al mismo tiempo. Las junto en el tercero, marco el conflicto como resuelto con git add y confirmo la fusión.

## 2:45–3:15 · Qué llegó a main

**En pantalla** — Ejecuta «Viajar» con `git switch main`. Pausa en la sala vacía. Ejecuta «Reunir ecos» con `git merge futuro` y pulsa «Cruzar el portal». En «Bit vuelve a casa», selecciona «Ámbar» y luego «Dueto».

> La mezcla quedó en «futuro». Al volver a main, la sala sigue vacía. Traigo la historia completa y las placas se encienden. Aquí se ve dónde nació cada cambio. La fusión ocurrió en «futuro» y main pudo avanzar hasta ese mismo commit. Eso es un avance rápido.

## 3:15–3:52 · Qué comprueba AWS

**En pantalla** — Muestra «✓ Verificada · Conflicto resuelto» en la demo pública. Pasa al [diagrama](arquitectura.svg). Sigue con el cursor las flechas de ida y la respuesta.

> ¿Cómo comprueba GitVerse que resolví el conflicto? AWS Amplify sirve el juego. El navegador guarda mi progreso y ejecuta los comandos en memoria. Al cruzar, sustituye los nombres de mis ramas y los mensajes de commit. Envía las acciones en una sola petición a API Gateway.
>
> AWS Lambda reproduce mis acciones y comprueba cómo quedó main. Comparte el simulador con el navegador. Así mantengo las reglas en un solo lugar. CloudFormation define la API, la función y sus permisos.

## 3:52–4:17 · Dos mezclas del mismo tamaño

**En pantalla** — Rotula el cambio de vista como **Prueba local del código de Lambda**. Señala las tres respuestas del comando que preparaste. Detente en las dos últimas filas, ambas de 499 bytes.

> Aquí pruebo el mismo verificador en local. Si omito la última fusión, rechaza la partida. Estas otras dos tienen catorce acciones y 499 bytes cada una. Solo cambia el ritmo. ¿Ven el código 200? Solo ahí las dos voces están sincronizadas y confirmadas en main.

## 4:17–4:30 · Volver a jugar

**En pantalla** — Vuelve al mapa del desenlace. Termina en la portada y superpón los enlaces a [gitverse.amplify.app](https://gitverse.amplify.app/) y [github.com/tarquibrian/gitverse](https://github.com/tarquibrian/gitverse).

> También pueden probar otras ramas o practicar directamente el conflicto. La próxima vez que cambien de rama y algo desaparezca, ¿en qué historia lo buscarían?

## Control de la toma

- Cronometra el video exportado, incluidos los títulos. El máximo es **5 minutos**. Si necesitas recortar, acelera los saltos de Altacielo y conserva la predicción, el acorde y la prueba de AWS.
- Si aparece «Validación pendiente», conserva la partida y pulsa «Reintentar validación» cuando vuelva la conexión. Graba el estado que devuelva la API. Los dos rechazos de la prueba local se provocan fuera de la interfaz, que solo permite cruzar con una solución válida.
- Para ensayar solo la mezcla, abre [Practicar un conflicto](https://gitverse.amplify.app/docs/arte/interfaz.html). Empiezas en `feat/cian` y la carta propone `git merge main`. Usa la aventura completa para grabar el recorrido de `ayer` y `futuro`.
