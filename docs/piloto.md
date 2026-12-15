# Piloto autónomo de GitVerse

Una invitación permite jugar una aventura y responder dos rondas de tres preguntas. La participación es voluntaria. El juego público sigue disponible sin encuesta. El recorrido dura unos 15 minutos y se recomienda una computadora.

## Organizar la prueba

1. Crea el lote en el equipo del organizador. Se requiere el perfil temporal `gitverse` en `us-east-2`, con permiso para crear y leer las invitaciones de la tabla. Conserva esta carpeta privada y fuera de Git.
2. Abre `dist/piloto/castillo/invitaciones.html`. Copia un enlace por persona y compártelo en privado. No compartas el archivo, la lista completa ni el informe. No uses enlaces reales para ensayar.
3. En macOS, abre [Actualizar informe](../scripts/actualizar-informe.command) desde el directorio local del proyecto. También puedes ejecutar la segunda orden de abajo y abrir `dist/piloto/castillo/resultados.html`. Cada actualización requiere una sesión vigente de AWS con lectura de la tabla. Comprueba la fecha del informe.
4. Para la entrega, comparte únicamente resultados agrupados. Al concluir el piloto, elimina las copias privadas cuando dejen de ser necesarias.

Con Python y `uv` desde la raíz del repositorio, estas órdenes generan y consultan el lote por defecto.

```sh
uv run --with 'boto3[crt]==1.44.18' python scripts/piloto.py crear
uv run --with 'boto3[crt]==1.44.18' python scripts/piloto.py informe
```

La primera orden crea cinco códigos. Repetirla en la misma carpeta conserva el archivo `privado.json`, los enlaces y las respuestas. Si necesitas otro grupo, agrega por ejemplo `--lote segunda --cantidad 3` a ambas órdenes. Usa `--tabla` para indicar otra tabla de la misma estructura. El acceso de macOS usa el lote y la tabla predeterminados. Los archivos se generan en `dist/piloto/<lote>/`. El informe no incluye los enlaces ni consulta AWS al abrirlo.

## Participar

- Abre el enlace completo y acepta participar. Responde la primera ronda. Puedes marcar «Aún no lo sé».
- Entra al patio, juega con Bit y usa las pistas que necesites. Tu aventura del piloto se guarda por separado. Para reanudar, usa el enlace original en el mismo navegador y perfil. Evita el modo privado y borrar los datos del sitio.
- Al cruzar la puerta se verifica la partida. También puedes pulsar **Terminar y responder** en cualquier momento. Puedes regresar al juego hasta el envío definitivo.
- Contesta tres casos nuevos e indica si recibiste ayuda y qué te costó más. Espera la confirmación del envío. Puedes reintentar si se corta la conexión.

La primera ronda enviada vincula la invitación al navegador. Perder los datos de ese navegador después de empezar requiere una nueva invitación. El código equivale al acceso inicial. El organizador no necesita nombres, correo, voz ni grabaciones de pantalla.

## Interpretar el informe

**Iniciaron** cuenta primeras rondas recibidas. **Misión verificada** cuenta recorridos aceptados por Lambda, incluidos los de personas con cierre pendiente. **Ambas rondas** cuenta los pares de respuestas, aunque Bit no haya cruzado. Una misión sin verificar puede deberse a que no terminó o a un problema técnico.

Cada concepto muestra aciertos antes y después sobre el mismo grupo. «Mejoran» cuenta cambios de respuesta incorrecta a correcta y «Bajan» el caso inverso. «Aún no lo sé» cuenta como incorrecta. Los cierres pendientes se excluyen del cálculo. Abre una fila para ver las respuestas, el tipo de integración, la ayuda y la dificultad declarada. Una muestra pequeña con preguntas de opción múltiple solo aporta indicios de comprensión inmediata.

## Cómo funciona

- El fragmento de la dirección contiene 32 bytes aleatorios. La aplicación envía el código en el cuerpo de un POST tras aceptar. La tabla usa su huella SHA-256 como clave y guarda la huella de la sesión, una revisión, el vencimiento y las elecciones. El servidor rechaza enlaces inexistentes o vencidos, cambios de sesión, datos libres y escrituras incompatibles. Las actualizaciones condicionales evitan duplicados cuando se reintenta.
- El piloto usa una API separada. La Lambda puede leer y actualizar un elemento por clave. La ruta pública `POST /v1/piloto` solo responde con fase y tipo de integración. No hay un endpoint público de administración. El informe usa la sesión de AWS del organizador y las claves de su lote, sin recorrer toda la tabla.
- Al cruzar, el cliente sustituye nombres de ramas y mensajes. La función empaqueta el mismo verificador de aventuras que el modo normal. Reproduce la solución y guarda solo el tipo de integración. No se conservan los comandos ni las rutas en la tabla. Los aciertos se calculan con el [banco de preguntas](piloto/preguntas.json). Conserva las preguntas y su orden durante el lote.
- Los códigos caducan 30 días después de generarse. La API y el informe comprueban el vencimiento. DynamoDB elimina los registros de forma asíncrona mediante TTL. Las copias locales del organizador no se borran automáticamente. El juego limpia su espacio de partida al confirmar el cierre y conserva la referencia de sesión para reconocer el envío.

## Despliegue y mantenimiento

La región es `us-east-2`. [Generar la plantilla](../api/infra-piloto.cjs) con `node api/infra-piloto.cjs` produce `dist/gitverse-piloto.json`. La [validación](../api/piloto.guard) comprueba el origen web, los permisos, el límite de solicitudes y la caducidad. Al cambiar el motor hay que actualizar los dos verificadores antes de la web.

**Producción del 15 de diciembre de 2026.** La pila `gitverse-piloto` revirtió la creación por un error de credencial temporal. Los recursos activos se crearon directamente con las mismas reglas. Son la API HTTP `gitverse-piloto` con su etapa, integración y permiso, la Lambda `gitverse-piloto`, el rol `gitverse-piloto-responder` y la tabla `gitverse-piloto-invitaciones`. La pila fallida no administra estos recursos. Revisa el inventario antes de migrarlos a CloudFormation para evitar duplicados.

La [publicación de la web](../README.md#publicar-con-validación-en-aws) requiere `--piloto` para conservar los enlaces. Antes de retirarlo, cierra la recepción de respuestas, revisa la retención de resultados y prepara una versión sin esa opción. La caducidad de las invitaciones no elimina los recursos de AWS.
