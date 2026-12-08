# Design: decisiones por sección

Criterio para cada pregunta: **¿cambia lo que entra en el MVP o cómo se vende?** Si no, se quita.
Para la ficha A además: **¿se puede saber sin entrevistar al dueño?** Si no, se quita o se mueve a B.

Estados: **Decidido** · **Propuesto** (falta confirmar) · **Pendiente** (aún no revisado).

## Ficha A — Establecimiento · Decidido (2026-12-08)

| id | Pregunta | Decisión | Motivo |
|---|---|---|---|
| a1 | Nombre | Mantener | |
| a2 | Código | Mantener | |
| a3 | Ubicación + GPS | Mantener | |
| a4 | Tipo | Mantener | Observable (letrero) |
| a5 | N.º de habitaciones | **Mover a B1** como número | No se ve desde fuera; el dueño lo sabe al instante y el tamaño sirve para segmentar el precio |
| a6 | Tipos de habitaciones | Quitar | No se ve desde fuera; B3 ya pregunta por la flexibilidad de camas |
| a7 | N.º de trabajadores | Quitar | No se ve desde fuera; b1.1 y b6.1 cubren quién atiende y si hay turnos |
| a8 | Recepción permanente | Quitar | Difícil de observar en una visita; b6.1 cubre los turnos |
| a8b | Cochera | **Simplificar**: Sí · No · No se pudo saber | Observable; el tipo de cobro no aporta |
| a8c | Espacios de cochera | Quitar | Sale con a8b |
| a8d | Canales de reserva | Quitar | Repite b2.2 |
| a8e | Sitio web propio | Mantener | Se revisa en internet antes de la visita |
| a9 | Herramientas de administración | Quitar | No se ve desde fuera; repite b2.1 |
| a10 | Meses de mayor demanda + nota | Quitar | La demanda es el verano; no cambia el MVP |
| a11 | Estado de la investigación | Mantener | |
| a12 | Observaciones | Mantener | |

Resultado: 16 → 8 campos. Datos de la piloto: ninguna ficha de las 10 tenía tipos, trabajadores ni
herramientas, salvo EST-003, que se llenó después de entrevistar.

Confirmado: a5 pasa a B1; se quitan a7, a8 y a9.

## B1 — Contexto · Decidido (2026-12-08)
- Mantener b1.1 (quién se encarga de las reservas): dice quién usaría el sistema.
- Quitar b1.2: en los hospedajes chicos quien reserva es quien recibe y despide; no cambia el MVP.
- Quitar b1.4 (organización en días de más movimiento).
- Nueva b1.0 ¿Cuántas habitaciones tienen? (número, 1–999), viene de a5 de la ficha.
- El resumen de solo lectura de la ficha ya no muestra habitaciones, trabajadores ni meses.

## B2 — Reservas · Decidido (2026-12-08)
Quedan 5 preguntas, más 2 solo para quien usa software:
- Mantener b2.1 (dónde anotan), b2.2 (canales), b2.3 (cómo saben qué está libre), b2.5 (frecuencia
  de doble reserva: mide el dolor central) y b2.10 (cuándo anotan lo de WhatsApp o llamada).
- Mantener b2.13 y b2.15 (qué software y qué le falta), visibles solo con software.
- Quitar b2.6: la frecuencia de b2.5 ya da la periodicidad.
- Quitar b2.7: la consecuencia es casi siempre reubicar y, si no hay sitio, cancelar; no cambia el
  MVP, que debe evitar la doble reserva en cualquier caso.
- Quitar b2.8: "cancela" se entiende como reserva ya pagada, no como reserva abortada; la cancelación
  con adelanto se revisa en B5 (b5.6).
- Quitar b2.4, b2.9, b2.11, b2.12, b2.14.
- Agregar b2.16 (dónde registran al huésped que llega) y b2.17 (qué datos le piden), iguales a c3 y
  c4 (b2.16 se reemplazó luego por b2.18, ver abajo): cuando el dueño atiende todo no hay recepcionista y la entrevista C no se hace, así que sin
  ellas el check-in quedaría sin datos (decidido al implementar, 2026-12-08).

## B3 — Habitaciones · Decidido (2026-12-08)
Lo único que el MVP necesita saber: si la habitación es fija o cambia de capacidad, y si eso genera
un cobro aparte (un cargo adicional en la cuenta del huésped).
- Reemplazar b3.1–b3.4 por **una** pregunta nueva, única:
  "Cuando les piden una cama extra o juntar camas, ¿cobran aparte?"
  · No se lo piden · Sí, cobran aparte · No, mismo precio · A veces.
- Mantener b3.5 (frecuencia de cambio de habitación): indica si mover al huésped a mitad de la
  estadía debe ser fácil en el MVP.
- Quitar b3.2 (qué hacen): la forma física de resolverlo no cambia el sistema.
- Quitar b3.4 (aviso a limpieza): limpieza no entra al MVP; si es un dolor, aparece en b9.1.
- Quitar b3.6, b3.7, b3.8 (seguimiento del cambio de habitación).
## B4 — Tarifas · Decidido (2026-12-08)
Lo que el MVP necesita saber: si el precio es fijo o editable por reserva, si hay tarifa de
temporada y si hace falta controlar quién rebaja.
Piloto: b4.1 = "Lista fija" y b4.2 = "No" tienen lista; las dos preguntas se pisan y confunden.
- Reemplazar b4.1 y b4.2 por **una** pregunta nueva, única. Todo local tiene un precio base (escrito
  o de memoria); lo que cambia el MVP es si se negocia a partir de él:
  "Partiendo de su precio normal, ¿lo negocian con el cliente?"
  · No, siempre se cobra el precio normal · A veces dan rebaja · Casi siempre se negocia.
  El MVP trae el precio base por habitación y, si se negocia, permite cambiarlo en cada reserva.
- b4.3 queda en una sola fila, Sí / No: "¿Suben los precios en verano?" (la demanda es el verano;
  se quita fines de semana).
- Mantener b4.4 (quién puede dar rebaja), solo si el precio se negocia (no es "siempre el precio normal"): define si el
  MVP necesita permisos o registrar quién rebajó.
- Mantener b4.8 (frecuencia de cobro a precio distinto): mide el dolor "tarifas no respetadas".
- Quitar b4.5 (dónde anotan el precio final): el MVP lo guarda en la reserva de todos modos.
- Quitar b4.6 (a quiénes descuentan): no cambia el sistema.
- Quitar b4.7 (cómo controla el precio): b4.4 y b4.8 ya dan la señal.
## B5 — Pagos · Decidido (2026-12-08) (14 → 8)
Lo que el MVP necesita saber: qué medios de pago registrar, si maneja adelantos y saldos, qué hacer
con un adelanto cuando cancelan, si hay cargos aparte y si necesita emitir comprobantes.
Piloto: Yape, efectivo y transferencia; nunca piden adelanto; suman a mano; el contador emite boleta
y factura; b5.11 = No sabe.
- Mantener b5.1\* (medios de pago).
- Mantener b5.2 (piden adelanto): decide si el MVP registra adelantos y saldos.
- Mantener b5.6 (cancela con adelanto, qué hacen), si b5.2 ≠ Nunca: "Lo guardan para otra fecha"
  pide un saldo a favor en el MVP.
- Mantener b5.8 (venden algo aparte): junto con B3, decide los cargos adicionales.
- Mantener b5.11 (se les pasó cobrar un saldo o consumo): mide el dolor "saldos sin cobrar".
- Mantener b5.12 (comprobantes) y b5.13 (cómo los emiten): deciden si el MVP emite o solo registra.
- Quitar b5.3 (dónde anotan adelantos): b2.1 ya dice dónde anotan.
- Quitar b5.4 (cómo saben de qué reserva es el pago): el MVP vincula pago y reserva igual.
- Quitar b5.5 (cómo recuerdan cobrar deudas): se pisa con b5.11.
- Quitar b5.7 (cómo devuelven): sale con b5.1.
- Quitar b5.9 (cómo llevan la cuenta de consumos) y b5.10 (cómo calculan el total al salir): el MVP
  lo calcula de todos modos.
- Mantener b5.14 (qué tan seguido piden factura): es un hecho del negocio (cuánta demanda real de
  factura hay), no una opinión; b9.10 mide el interés del dueño, que es otra cosa. Se revisa b9.10 en B9.
## B6 — Turnos · Decidido (2026-12-08) (8 → 3)
Lo que el MVP necesita saber: si varias personas usan el sistema por turnos y si hace falta un cierre
de caja por turno. Piloto: b6.1 = No, el bloque no apareció.
- Mantener b6.1 (se turnan varias personas): decide usuarios por turno; el resto depende de ella.
- Mantener b6.5 (cada cuánto cuadran la caja): decide si el MVP trae cierre de caja por turno.
- Mantener b6.7 (les ha faltado o sobrado dinero): mide el dolor "diferencias de caja".
- Quitar b6.2 (se pasan la información) y b6.3 (cómo se avisan ocupadas y por llegar): b2.3 ya dice
  cómo saben qué está libre; con un sistema compartido el traspaso deja de ser un problema aparte.
- Quitar b6.4 (cómo se entrega el dinero) y b6.6 (quién revisa el turno anterior): b6.5 da la señal.
- Quitar b6.8 (cómo averiguan una diferencia): el MVP registra quién cobró, sea cual sea el método.
## B7 — Reportes · Decidido (2026-12-08) (3 → 3, sin matriz)
Lo que el MVP necesita saber: qué muestra la pantalla del día y qué trae el reporte del mes.
Piloto: b7.1 dio "No le interesa" en 4 de 5 filas, pero en b7.2 eligió ocupación, llegadas y salidas e
ingresos del día, y en b7.3 ocupación e ingresos. La matriz es lenta y contradice las otras dos.
- Mantener b7.2 (qué necesita saber todos los días): define la pantalla de inicio del MVP.
- Mantener b7.3 (qué revisa a fin de mes): define el reporte mensual.
- Reemplazar la matriz b7.1 por una pregunta única que va **después** de b7.2 y parte de lo que el
  dueño acaba de decir:
  "De eso que necesita saber, ¿qué es lo que más le cuesta sacar hoy?"
  · solo las opciones marcadas en b7.2 · "Nada, todo lo sé al instante".
  Visible si b7.2 tiene respuesta. Cruza necesidad con dificultad: lo que necesita y le cuesta es lo
  que el MVP debe resolver primero. Evita la contradicción de la piloto, porque ya no pregunta por
  datos que no le interesan.
- Motor: `optionsFrom` hoy filtra todas las opciones; hace falta permitir una opción fija extra
  ("Nada, todo lo sé al instante") que no venga de b7.2.
- b7.2 y b7.3: ayuda "Deja que responda libre y marca lo que mencione", para no inducir respuestas.
## B8 — Tecnología · Decidido (2026-12-08) (8 → 6)
Lo que el MVP necesita saber: en qué equipo corre, si debe funcionar sin internet, qué frena la
adopción y qué tan simple debe ser el arranque.
Piloto: Android y PC, internet estable, nunca usó un sistema, en b8.6 se anotó "Si quiere control"
como Otro (es una motivación, no una duda), decide el propietario, menos de 1 h para aprender.
- Mantener b8.1 (equipos): decide celular primero o PC.
- Mantener b8.2 (internet): decide cuánto debe funcionar sin conexión.
- Mantener b8.4 (usó algún sistema) y b8.5 (por qué lo dejó, solo si "antes"): enseña qué falló en la
  competencia.
- Mantener b8.6 (qué le haría dudar) y agregar la opción exclusiva "Nada, lo usaría", para que una
  respuesta positiva no termine en Otro.
- Mantener b8.8 (tiempo para aprender): menos de 1 h obliga a un arranque guiado y mínimo.
- Quitar b8.3 (qué hacen cuando se va el internet): b8.2 ya decide el modo sin conexión.
- Quitar b8.7 (quién tiene la última palabra): se entrevista al propietario o administrador
  (`respondentRole`); si decide otro (socios, familia), se anota en una nota nueva en b8.6.
## B9 — Validación comercial · Decidido (2026-12-08) (12 → 9 + cierre del entrevistador)
Lo que el MVP necesita saber: qué dolor resolver primero, cuánto cobrar, cómo cobrarlo y quién acepta
probarlo.
Piloto: b9.1 = Ninguno con interés 5 (la lista se marcó al cierre y se perdió lo conversado), así que
b9.2 y b9.3 no aparecieron; b9.6 y b9.9 quedaron vacías; interés en emitir comprobantes 3; acepta la
prueba.
- b9.1\* (problemas que mencionó) **sale de B9** y pasa a un bloque nuevo **"Cierre del
  entrevistador"**, después de B9, que se llena cuando el dueño ya se fue. La app lo **precarga** a
  partir de las respuestas; el entrevistador solo revisa y corrige:
  · b2.5 ocurrió → Dobles reservas · b2.10 = "Quedan solo en el chat" (desde v6: b2.1 solo chat o memoria) → Reservas que se pierden
  · b4.8 ocurrió → Tarifas no respetadas · b5.11 ocurrió → Consumos o saldos sin cobrar
  · b6.7 ocurrió → Diferencias de caja · b7.1 = Ocupación o libres → No saber rápido qué está disponible
  · b7.1 = otra opción de b7.2 → Falta de reportes.
  ("Ocurrió" = respuesta distinta de Nunca y No sabe.)
- b9.2 deja de depender de b9.1 y se pregunta directo al dueño, sin leer la lista:
  "Si un sistema le resolviera una sola cosa, ¿cuál sería?" (única: PROBLEMAS, +Otro).
  Es el dolor principal en palabras del dueño; el entrevistador marca la opción más cercana.
- Mantener b9.3 (qué ganaría), si b9.2 tiene respuesta: da el mensaje de venta.
- Mantener b9.4 (paga hoy algún programa) y b9.4b (cuál y cuánto): es el precio de referencia real.
- Mantener b9.7\* (interés en probarlo, 1–5).
- Mantener b9.8 (cómo preferiría pagar), si b9.7 ≥ 3.
- b9.9 (precio justo al mes) pasa a **obligatoria** cuando aparece (b9.7 ≥ 3); se puede responder
  "No sabe".
- Reemplazar b9.10 (interés en emitir comprobantes, 1–5) por un hecho de compra:
  "¿Pagaría un poco más si el sistema también emite boletas y facturas?" · Sí · No · No sabe.
  Visible si b5.12 incluye boleta o factura y b9.7 ≥ 3. Junto con b5.13 y b5.14, decide si la
  facturación es un plan aparte.
- Mantener b9.11\* (acepta la prueba gratis).
- Quitar b9.5 (alguna vez pensó en contratar un sistema): opinión que no cambia el MVP; b9.4 y b9.7
  dan una señal más clara.
- Quitar b9.6 (qué tendría que hacer para que valga pagarlo, texto largo): quedó vacía en la piloto;
  b9.2 y b9.3 cubren lo mismo en formato cerrado.
## Instrumento C — Recepcionista · Decidido (2026-12-08) (13 → 9)
Mismo criterio que en B; se quita lo que en B ya se quitó. Aún sin entrevistas C.
- Mantener c1a\* (canales) y c1b\* (dónde anota), c2 (cómo sabe qué está libre).
- Mantener c3 (dónde registra al huésped que llega): decide el check-in del MVP.
- Mantener c4 (qué datos pide al huésped, nunca el dato): define la ficha del huésped del MVP.
- Mantener c5b (piden factura): el recepcionista lo vive en el mostrador.
- Mantener c10\* (qué parte del trabajo le cuesta más) y c11 (errores más seguidos): son los dolores
  del día a día, en palabras de quien opera.
- Mantener c12 (qué información le gustaría tener a la mano): complementa b7.2.
- Quitar c5 (dónde anota adelantos): se quitó b5.3.
- Quitar c6 (cuenta de consumos): se quitó b5.9.
- Quitar c7 (cómo anota el cambio de habitación): se quitó b3.8.
- Quitar c8 (aviso a limpieza): limpieza no entra al MVP; si duele, sale en c10.
- Quitar c9 (traspaso de turno): se quitó b6.2; si duele, sale en c10 ("Entrega de turno").
- Quitar c12b (texto largo "algo más"): tiende a quedar vacío, como b9.6; la nota de c10 basta.

## Implementación
- Las preguntas que cambian de tipo llevan id nuevo (b3.9, b4.9, b4.10, b7.4, b9.12): con el mismo id,
  restaurar un respaldo v3 fallaría por tipo de respuesta incorrecto.
- Las respuestas de preguntas quitadas se conservan en la base y en el respaldo JSON, pero ya no se
  muestran ni se exportan al CSV. Si se edita y vuelve a completar una entrevista v3, pasa a v4 y esas
  respuestas se eliminan.
- Los campos quitados de la ficha quedan opcionales en el modelo y se conservan al editar.

## Ajuste posterior (B v5, 2026-12-08)
- b2.18 reemplaza a b2.16: "Cuando llega el huésped, ¿lo anotan en el mismo lugar que las reservas o
  en otro?" · En el mismo lugar que las reservas · En un libro o cuaderno de registro aparte · Ficha
  impresa · Excel · Software · +Otro. Justo después de b2.1 sonaba a repetir la pregunta; lo que
  decide el MVP es si llevan uno o dos registros (si son dos, el sistema debe convertir la reserva en
  registro de llegada sin volver a escribir). Id nuevo porque cambian las opciones.

## Ajuste posterior (B v6, 2026-12-08)
- b2.10 se pisaba con b2.1: "Quedan solo en el chat" es lo mismo que b2.1 = Chat de WhatsApp, y
  preguntar cuándo anotan no tiene sentido si responden "de memoria". Lo que aporta b2.10 es el
  momento (de inmediato, al final del día, al llegar): las horas en que la reserva no está escrita
  son la ventana de la doble reserva.
- Cambios: sale la opción "Quedan solo en el chat"; b2.10 solo aparece si b2.1 incluye Cuaderno,
  Excel, Calendario, Software u Otro; texto "¿en qué momento las pasan a su registro?". La sugerencia
  "Reservas que se pierden" sale de b2.1 solo chat o memoria (se mantiene b2.10 = solo_chat para
  entrevistas viejas). Mismo id: el tipo no cambia y el valor viejo se sigue importando.

## Ajuste de texto (b4.9, 2026-12-08)
- "Partiendo de su precio normal, ¿lo negocian con el cliente?" costaba formularla en campo. Pasa a
  "Si un cliente le pide una rebaja, ¿se la hacen?" (No, el precio es fijo · A veces · Casi siempre)
  con ejemplos en la ayuda. Mismos valores de opción: no cambia la versión del catálogo.

## Ajuste de texto (b7.2 y b7.4, 2026-12-08)
- "¿Qué necesita saber todos los días?" era abstracta: no remitía a nada concreto. Pasa a "Cuando
  empieza el día, ¿qué es lo primero que revisa o pregunta del hospedaje?", con ejemplos en la ayuda
  (cuartos ocupados, quién llega o se va, cuánto se cobró ayer, quién debe). b7.4 pasa a "De eso,
  ¿qué es lo que más le cuesta averiguar?". Mismas opciones: no cambia la versión del catálogo.
