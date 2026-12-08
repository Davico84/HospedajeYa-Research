# Tasks

Rama: `feat/recorte-piloto`. Revisión cerrada e implementada el 2026-12-08.

## 1. Revisión por sección (en `design.md`)
- [x] 1.1 Ficha A
- [x] 1.2 B1 Contexto y B2 Reservas
- [x] 1.3 B3 Habitaciones y B4 Tarifas
- [x] 1.4 B5 Pagos y B6 Turnos
- [x] 1.5 B7 Reportes y B8 Tecnología
- [x] 1.6 B9 Validación comercial
- [x] 1.7 Instrumento C

## 2. Ficha A
- [x] 2.1 Formulario: quitar los campos descartados; cochera Sí / No / No se pudo saber
- [x] 2.2 Modelo: campos quitados opcionales; `parking` antiguo `incluida`/`cobro` se lee como `si`
- [x] 2.3 Detalle, lista, resumen en la entrevista, Resultados y CSV sin los campos quitados
- [x] 2.4 Restauración JSON acepta respaldos v3 (probar con `hospedaya-respaldo-2026-12-08_1157.json`)

## 3. Instrumentos B y C (catálogo v4)
- [x] 3.1 Aplicar el recorte de B y C; subir `version` a 4
- [x] 3.1b Motor: `optionsFrom` con opciones fijas extra (b7.4 "Nada, todo lo sé al instante")
- [x] 3.1d B2: registro del huésped y datos que se le piden (b2.16, b2.17), para locales sin recepcionista
- [x] 3.1c Bloque "Cierre del entrevistador" después de B9 con b9.1 precargada desde las respuestas
- [x] 3.2 b9.9 obligatoria cuando aparece; b9.2 directa al dueño, sin depender de b9.1
- [x] 3.3 Resultados y CSV con las preguntas v4; las entrevistas v3 se siguen leyendo
- [x] 3.4 Actualizar `catalog.md` a v4
- [x] 3.5 b2.18 reemplaza b2.16: ¿mismo lugar que las reservas o aparte? (B v5)
- [x] 3.6 b2.10 sin "Quedan solo en el chat" y solo si b2.1 tiene registro real (B v6)
- [x] 3.7 b4.9 en lenguaje de campo: "Si un cliente le pide una rebaja, ¿se la hacen?"
- [x] 3.8 b7.2 y b7.4 en lenguaje de campo: "Cuando empieza el día, ¿qué es lo primero que revisa?"

## 4. Verificación
- [x] 4.1 Entrevista de prueba completa en el celular, medir duración (meta: ≤ 15 min): ENT-002, ≈12 min
