# Push On Through

App de gimnasio: sesión del día, ejercicios animados, descansos a pantalla completa, calendario, comida, agua, rachas y progreso. Funciona en el móvil y en el ordenador, también sin cobertura.

**App:** https://locust033.github.io/push_on_through/

En el iPhone: ábrela en Safari, Compartir, Añadir a pantalla de inicio.

## Puesta en marcha

1. **Web.** Settings → Pages → Deploy from a branch → `main` y `/ (root)`.
2. **Entrar con Google.** En Google Cloud → APIs y servicios → Credenciales → tu cliente web, añade `https://locust033.github.io/push_on_through/` a los URI de redireccionamiento autorizados. Luego, en la app: Ajustes → Google Sheets → Entrar y crear mis hojas.
3. **Avisos.** Los manda un Apps Script de la hoja privada, cada 10 minutos.
   - En el móvil, con la app instalada: Ajustes → Avisos → Activar avisos.
   - En el ordenador: Ajustes → Avisos → Copiar el código. En la hoja «Push On Through · Datos de la app (privado)»: Extensiones → Apps Script, pegar, guardar y Ejecutar.
4. **Pulso del reloj, solo.** El atajo «Pulso gym» del iPhone manda las medidas del día a la aplicación web del mismo Apps Script (`doPost`), que las guarda 7 días en la pestaña PULSO. La app se queda con el rato de cada entreno y calcula pico, subida y recuperación de cada serie. Pasos en Ajustes → Reloj y pulso. Esa dirección solo sirve para enviar, no para leer nada.

## Versiones

Van en `src/versiones.js`. En la app solo sale el número, al final de Ajustes. Cada cambio que se note sube el segundo número (v0.4, v0.5…). La v1.0 llegará cuando la app convenza.

Los textos de la app no usan género para hablar de quien la usa.

## Dónde está cada cosa

- `src/`: el código por partes. `python3 src/build.py` monta `index.html` y `sw.js`.
- `src/data.js`: ejercicios, sesiones, semanas del plan y comidas.
- `HOME`, `BANDS` y `WARM_H` en `src/data.js`: por qué ejercicio se cambia cada uno al entrenar en casa, y las gomas.
- `RMT` en `src/data.js` y `rmSheet` en `src/ui.js`: prueba de fuerza entre piernas, 5 repeticiones al límite.
- `STRETCH` y `STR_FOR` en `src/data.js`: estiramientos y cuáles tocan según la sesión.
- `direct`, `dcall` y `pair` en `src/core.js`, con `web` en `src/avisos.js`: la conexión fija. La app habla con la hoja publicada como aplicación web usando una clave que solo está en la hoja privada y en cada dispositivo.
- `src/lib.js`: la página «Ejercicios», con todo lo guardado esté o no en la rutina. Los vídeos de cada uno van en `v`. `node src/compendio.js` lo saca en texto.
- `CIRC` y `M37` en `src/data.js`: circuitos en casa y método 3-7.
- `src/lca.js`: el apartado LCA. `LX` son los ejercicios, `LR` los bloques y `lcaToday` decide cuál toca cada día.
- `src/avisos.js`, `src/mensajes.js` y `src/apps-script.js`: los avisos y la recepción del pulso. El build los junta en `avisos.js`, que es lo que descarga el Apps Script; si cambia algo, no hay que volver a pegar nada.

Este repositorio es público. Lo que apuntas en la app no está aquí: se guarda en tu dispositivo y en tu Google Sheet.
