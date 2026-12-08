# Validación final en celular (tareas 0.5 y 7.1)

Lista para comprobar, en un **celular Android real**, los 12 criterios de aceptación del brief.
Marca cada casilla al cumplirla. Si algo falla, anótalo en la tabla del final.

- **Necesitas:** el celular con Chrome y otro equipo, o papel, para seguir esta lista.
- **Duración:** unos 45 minutos.
- **Datos:** usa datos **ficticios** (por ejemplo, "Hostal Prueba 1"). Al final se borran.

URL de la app: <https://davico84.github.io/HospedajeYa-Research/>

---

## 0. Preparación (con internet)

- [ ] **0.1** Abre la URL en **Chrome**. Espera el aviso **"Lista para usarse sin conexión"**.
- [ ] **0.2** Menú ⋮ › **Instalar aplicación** (o "Agregar a la pantalla principal"). Aparece el ícono de HospedaYa.
- [ ] **0.3** Abre la app desde el ícono: se abre a pantalla completa, sin la barra de direcciones.
- [ ] **0.4** En **Respaldo**, revisa **"Persistente: Sí"**. Si dice "No concedido", pulsa
      **Solicitar almacenamiento persistente**. *(En algunos equipos Chrome lo concede recién después de usar la app un tiempo: anótalo, pero no bloquea la validación).*
- [ ] **0.5** Activa el **modo avión**. Desde aquí, todo se hace sin internet.
- [ ] **0.6** Cierra la app por completo (desde las apps recientes) y ábrela otra vez desde el ícono.
      Abre con el aviso **"Sin conexión"** en la parte superior y muestra las pantallas vacías.

## Criterio 1. Registrar establecimientos

- [ ] **1.1** Inicio › **Nuevo establecimiento**. Llena el nombre ("Hostal Prueba 1") y los campos de la ficha:
      tipo, cochera (Sí / No / No se pudo saber) y sitio web.
- [ ] **1.2** Pulsa **Capturar ubicación** (GPS). Con modo avión el GPS sigue funcionando, aunque puede tardar
      más en exteriores. Si no logra ubicación, anótalo: la dirección escrita basta.
- [ ] **1.3** **Guardar** › se abre el detalle con el código **EST-001** y el estado "Identificado".
- [ ] **1.4** Registra un segundo establecimiento ("Hotel Prueba 2").

## Criterio 2. Varias entrevistas en el mismo establecimiento

- [ ] **2.1** En el detalle de "Hostal Prueba 1" › **Nueva entrevista** › perfil **Propietario** ›
      la app sugiere el instrumento **B** › consentimiento **Acepta** › **Comenzar entrevista**.
- [ ] **2.2** Responde algo del bloque 1 y pulsa **Continuar después**. En el detalle del establecimiento aparecen la entrevista
      en el historial y el estado cambia a **"Visitado"**.
- [ ] **2.3** En el mismo establecimiento › **Nueva entrevista** › perfil **Recepcionista u operario** › instrumento **C**.
      El historial muestra las **dos** entrevistas.

## Criterio 3. Completar los cuatro instrumentos

- [ ] **3.1 Instrumento A (ficha):** hecho en el criterio 1.
- [ ] **3.2 Instrumento C:** abre la entrevista C y recorre los 2 bloques con **Siguiente**.
      Responde las obligatorias (marcadas con *) y pulsa **Completar**. Queda "Completa".
- [ ] **3.3 Instrumento B:** abre la entrevista B y comprueba lo siguiente:
  - [ ] El bloque 1 pregunta "¿Cuántas habitaciones tienen?" (número).
  - [ ] La pestaña **Comercial** (bloque 9) tiene candado. Al tocarla, la app dice qué bloques faltan.
  - [ ] En el bloque 7, "¿Qué es lo que más le cuesta sacar hoy?" solo ofrece lo marcado en "¿Qué necesita saber todos los días?",
        más "Nada, todo lo sé al instante".
  - [ ] En el bloque 9, con interés 3 o más, "¿Cuánto le parecería justo pagar al mes?" es obligatoria.
  - [ ] Al abrir **Cierre**, "Problemas que el entrevistado mencionó" ya viene marcado según las respuestas
        (p. ej. "Dobles reservas" si marcaste que alguna vez dieron la misma habitación a dos clientes).
  - [ ] En el bloque 5, "¿Cómo los emiten?" solo aparece si marcas Boleta o Factura en "¿Qué comprobantes entregan?".
  - [ ] En el bloque 9, "¿Le gustaría probar el sistema gratis cuando esté listo?" es obligatoria y recuerda
        anotar el contacto fuera de la app.
  - [ ] Pulsa **Completar**. Si falta una obligatoria, la app lleva al bloque y a la pregunta que falta.
- [ ] **3.4 Instrumento D (observación):** en el detalle del establecimiento › **Nueva observación**.
      Se ve el aviso "No registres nombres, documentos ni datos de huéspedes". Elige una categoría,
      escribe la descripción y pulsa **Guardar**. La observación aparece en el historial.

## Criterio 4. Guardado automático

- [ ] **4.1** En una entrevista nueva, responde una pregunta. Arriba aparece **"Guardado hh:mm:ss"** en menos de un segundo.
- [ ] **4.2** En **Nuevo establecimiento**, escribe un nombre y sal con **Volver** sin guardar. Al volver a
      Nuevo establecimiento, aparece "Se recuperó un borrador sin guardar" con el nombre escrito.

## Criterio 5. Funciona sin conexión

- [ ] **5.1** Todo lo anterior se hizo en modo avión, sin ningún error de red.
- [ ] **5.2** Navega por las 5 pestañas de abajo (Inicio, Locales, Entrevistas, Resultados, Respaldo). Todas cargan.

## Criterio 6. Editar entrevistas

- [ ] **6.1** Abre la entrevista C completa › **Editar respuestas**. Cambia una respuesta y sal **sin** guardar:
      el detalle sigue mostrando la respuesta original.
- [ ] **6.2** Vuelve a **Editar respuestas**: la app recupera el cambio pendiente. Pulsa **Guardar cambios** y el detalle muestra la respuesta nueva.
- [ ] **6.3** Edita la observación desde el historial (cambia la categoría) y guarda.
- [ ] **6.4** Edita la ficha del establecimiento (**Editar ficha**) y guarda.

## Criterio 7. Consultar registros anteriores

- [ ] **7.1** **Locales**: busca "Prueba 2" por nombre y luego "EST-001" por código. Prueba los filtros.
- [ ] **7.2** **Entrevistas**: los borradores aparecen primero. Filtra por instrumento, perfil y estado.
- [ ] **7.3** Abre una entrevista completa: las respuestas se leen por bloque, con texto legible.

## Criterio 8. Indicadores básicos

- [ ] **8.1** **Inicio** muestra establecimientos, visitados sin entrevista completa, completas, borradores,
      observaciones, establecimientos por estado y entrevistas por perfil, con cifras que coinciden con lo que registraste.
- [ ] **8.2** Si hay un borrador, aparece **Continuar borrador** y abre esa entrevista.
- [ ] **8.3** **Resultados** › **Resumen**: muestra las barras de las entrevistas completas (los borradores no cuentan).
      Revisa **Preguntas** (con un plegable por bloque) y **Abiertas** (textos con códigos EST/ENT, sin nombres).

## Criterio 9. Exportar CSV correctamente

- [ ] **9.1** **Respaldo** › **Descargar los 5 CSV (ZIP)**. Chrome guarda el ZIP en Descargas.
- [ ] **9.2** Con internet, envía el ZIP a tu computadora y ábrelo en **Excel**. Los 5 archivos se ven en columnas,
      con tildes y ñ correctas. Si todo sale en una sola columna, exporta de nuevo con separador **Coma**.
- [ ] **9.3** En `entrevistas-B`, hay una columna por pregunta (por ejemplo, `b2.1 · ¿Cómo registran las reservas?`) y una columna "Estado".
- [ ] **9.4** Exporta con **Solo códigos**: `establecimientos` ya no tiene nombre, dirección ni GPS.

## Criterio 10. Generar y restaurar respaldos JSON

- [ ] **10.1** **Respaldo** › **Descargar respaldo JSON**. El aviso de Inicio "Aún no has descargado un respaldo" desaparece.
- [ ] **10.2** Elimina "Hotel Prueba 2" (**Eliminar establecimiento**).
- [ ] **10.3** **Restaurar respaldo** › elige el JSON descargado. El análisis indica "1 nuevo" en establecimientos.
      Pulsa **Importar 1** y confirma: "Hotel Prueba 2" vuelve a aparecer.
- [ ] **10.4** Importa el mismo archivo otra vez: no se duplica nada.

## Criterio 11. No pierde información al cerrar o recargar

- [ ] **11.1** En una entrevista en curso, responde una pregunta y **cierra la app de inmediato**, desde las apps recientes.
      Al abrirla, la entrevista sigue en Entrevistas como borrador, con esa respuesta.
- [ ] **11.2** Haz lo mismo con una observación nueva a medio escribir: al volver, aparece el borrador recuperado.
- [ ] **11.3** Apaga y enciende el celular. Todos los datos siguen ahí.

## Criterio 12. Uso cómodo en el teléfono

- [ ] **12.1** Todo se pudo tocar con el dedo sin acercar la imagen. Nada queda cortado ni obliga a desplazarse de lado.
- [ ] **12.2** Las 9 pestañas del instrumento B se ven en dos filas y se distinguen por su ícono.
- [ ] **12.3** El teclado no tapa el campo que estás escribiendo, y los botones **Guardar** o **Completar** quedan a la vista.
- [ ] **12.4** Gira el celular a horizontal en una entrevista: se sigue viendo bien.
- [ ] **12.5** El texto se lee bien a pleno sol, o con el brillo bajo.

---

## Al terminar

- [ ] Desactiva el modo avión.
- [ ] **Borra los datos de prueba** antes de salir al campo: elimina "Hostal Prueba 1" y "Hotel Prueba 2"
      desde su detalle. Así se borran también sus entrevistas y observaciones.
- [ ] Confirma que **Inicio** muestra todo en 0.

## Problemas encontrados

| Paso | Qué pasó | Celular y versión de Android |
|------|----------|------------------------------|
|      |          |                              |
|      |          |                              |
