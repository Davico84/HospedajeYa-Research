# Tasks (incrementos; cada uno en su rama y PR, probado en celular antes del siguiente)

## 0. Base copiada de CebicheOS Research
- [x] 0.1 Copiar el proyecto sin historial git ni datos (sin `dist/`, `node_modules/`, `openspec/` archivado)
- [x] 0.2 Renombrar: app, manifest, íconos, base de datos `hospedaya_research`, color de marca
- [x] 0.3 Quitar el modelo y las páginas de cebichería; dejar layout, UI, PWA, offline, toast, diálogo, GPS
- [x] 0.4 Barra inferior de 5 ítems, aviso de almacenamiento local, workflow de GitHub Pages
- [ ] 0.5 Criterio: instalable y offline en celular desde Pages, con pantallas vacías

## 1. Establecimientos (Instrumento A) + respaldo mínimo
- [x] 1.1 Ficha A con autoguardado de borrador, código EST-nnn, estado, GPS opcional
- [x] 1.2 Lista con búsqueda y filtros; detalle con historial; eliminar con conteo de dependientes
- [x] 1.3 Respaldo y restauración JSON (protege los datos desde el primer día)

## 2. Motor de entrevistas + Instrumento C
- [x] 2.1 Tipos de catálogo, `QuestionRenderer` por tipo, reglas `showIf`, progreso por bloque
- [x] 2.2 Flujo establecimiento → perfil → instrumento → consentimiento; borrador directo en IndexedDB
- [x] 2.3 Completar (valida obligatorias visibles, limpia respuestas ocultas), editar, continuar borrador
- [x] 2.4 Instrumento C completo (corto: valida el motor antes de B)

## 3. Instrumento B
- [x] 3.1 Bloques 1–9 con reglas; B9 siempre al final; datos de la ficha en solo lectura
- [x] 3.3 Ficha: cochera (con espacios) y canales de reserva
- [x] 3.4 Catálogo v2: sitio web en la ficha; comprobantes (b5.12–b5.14, c5b); interés en emitirlos (b9.10) y aceptación de la prueba del sistema (b9.11, el contacto se anota fuera de la app)
- [x] 3.5 Catálogo v3: redacción natural de B y C (mismas preguntas, opciones y reglas); se quita b1.3, que repetía los meses de mayor demanda de la ficha
- [x] 3.2 Prueba piloto con un hospedaje real (ENT-001, 2026-12-08); el ajuste del catálogo (v4) va en el change `trim-after-pilot`

## 4. Observaciones (Instrumento D)
- [x] 4.1 Formulario de una pantalla desde el detalle del establecimiento; lista en el historial

## 5. Inicio y Resultados
- [x] 5.1 Indicadores de avance (establecimientos, visitados, completas, borradores, por perfil, estado)
- [x] 5.2 Resultados descriptivos (ver catálogo) y respuestas abiertas por pregunta

## 6. Exportación
- [x] 6.1 CSV de establecimientos, entrevistas B, entrevistas C, observaciones y respuestas abiertas
- [x] 6.2 Opción de códigos en lugar de nombres; importación validada contra el catálogo

## 7. Validación final
- [ ] 7.1 Criterios de aceptación 1–12 del brief en celular Android real, en modo avión
