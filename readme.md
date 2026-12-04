# HospedaYa Research

Aplicación web instalable (PWA) para el estudio de mercado de hoteles y hospedajes independientes de
La Florida–Ático (Caravelí, Arequipa). Registra establecimientos, entrevistas (propietarios,
administradores, recepcionistas) y observaciones de campo. Funciona sin internet y guarda los datos
solo en el dispositivo (IndexedDB). Herramienta interna de investigación; no es el producto HospedaYa.

Estado: incremento 6 (establecimientos, respaldo JSON, entrevistas B y C, observaciones de campo D, inicio y resultados, exportación CSV). Pendiente:
validación final en celular (7.1) y prueba piloto (3.2). El plan completo está en
`openspec/changes/add-research-mvp/` (propuesta, diseño, catálogo de preguntas e incrementos).

## Requisitos

- Node.js 20.19+ (probado con Node 24) y npm.

## Desarrollo

```bash
npm install
npm run dev        # http://localhost:5173 (sin Service Worker)
npm run build      # verifica tipos y genera dist/
npm run preview    # sirve dist/ en http://localhost:4173, con modo offline
```

Otros comandos: `npm run typecheck`, `npm run icons` (regenera los íconos PNG de `public/`).

## Publicar en GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` publica `dist/` en cada push a `main`
(o a mano: Actions › Deploy GitHub Pages › Run workflow).

1. Una sola vez: **Settings › Pages › Build and deployment › Source = GitHub Actions**.
2. La app queda en `https://<usuario>.github.io/HospedajeYa-Research/`. Usa siempre esa URL: otra URL
   crea una base de datos distinta y vacía.

## Instalar en el celular (Android)

La instalación, el modo offline y el GPS **requieren HTTPS** (la URL de Pages).

1. Abre la URL en **Chrome** con internet y espera el aviso "Lista para usarse sin conexión".
2. Menú ⋮ → **Instalar aplicación**.
3. En **Respaldo** verifica "Persistente: Sí"; si no, pulsa "Solicitar almacenamiento persistente".

Para la validación final en el celular (criterios de aceptación 1–12, en modo avión) sigue
[docs/validacion-celular.md](docs/validacion-celular.md).

## Limitaciones del almacenamiento local

- Los datos existen **solo en ese dispositivo y ese navegador**. No hay nube ni sincronización.
- Se pierden si se borran los datos de Chrome, se desinstala la app o se restablece el equipo. El
  respaldo JSON es la única protección: descárgalo al final de cada jornada.
- La fecha de registro es la del reloj del dispositivo.

## Respaldar y recuperar

- **Respaldar**: Respaldo → **Descargar respaldo JSON** (establecimientos, entrevistas y observaciones).
  Cópialo fuera del celular (correo, Drive, USB). Inicio avisa cuando hay cambios sin respaldar.
- **Recuperar o juntar equipos**: Respaldo → **Elegir archivo de respaldo** → revisa el resumen →
  **Importar** → confirma. Los registros se identifican por UUID: reimportar no duplica. Se omiten los
  registros inválidos y las entrevistas u observaciones sin establecimiento. Si otro equipo usó el mismo
  código (EST-001), se reasigna uno libre.

## Entrevistas

Desde el detalle de un establecimiento (o en Entrevistas › Nueva): perfil del entrevistado,
instrumento sugerido (B para propietario/administrador, C para recepción) y consentimiento leído en
voz alta. Sin consentimiento no se registra nada.

- La entrevista se guarda sola desde la primera respuesta (borrador) y se retoma desde la lista.
- Las preguntas que no aplican no se muestran; al **completar** se exigen las obligatorias (\*) y se
  borran las respuestas de preguntas que quedaron ocultas.
- En B, el bloque 1 muestra los datos de la ficha en vez de repetirlos, y la validación comercial
  (bloque 9) se habilita después de recorrer los bloques 1–8.
- Una entrevista completa se puede editar: los cambios quedan aparte hasta «Guardar cambios», que
  conserva la fecha de finalización y actualiza la de modificación.
- Las preguntas están en `src/catalog/` (una definición por instrumento); cambiar una pregunta es
  editar ese archivo y subir su `version`.

## Privacidad

No se guardan nombres de entrevistados (solo rol y código), documentos, datos bancarios ni datos de
huéspedes. Las observaciones son solo texto, sin fotos.

## Estructura

```
src/
  components/   UI reutilizable (botones, campos, diálogo, toast, layout, GPS, pestañas)
  pages/        Inicio, Establecimientos, Entrevistas, Resultados, Respaldo
  catalog/      catálogo de preguntas por instrumento, reglas condicionales y opciones
  db/           database.ts (Dexie) y repositorios
  hooks/        enrutado por hash, autoguardado de borradores, estado de red
  services/     backupService (respaldo JSON), storageService
  types/        models.ts (modelo de datos)
  utils/        formato, GPS, UUID, descarga
openspec/       especificación y entregables en formato OpenSpec
scripts/        generate-icons.mjs
```
