# Catálogo de preguntas y reglas condicionales

Versión vigente: **Ficha v4 · B v6 · C v4**. Las entrevistas guardan la versión con la que se completaron.

- **B v6 (2026-12-08):** b2.10 deja de repetir a b2.1. Sale "Quedan solo en el chat" (ya es
  "Chat de WhatsApp" en b2.1) y la pregunta solo aparece si en b2.1 hay un registro real al que
  pasar la reserva. Si b2.1 es solo chat o memoria, el cierre sugiere "Reservas que se pierden".
- **B v5 (2026-12-08):** b2.18 reemplaza a b2.16. Preguntar dónde registran la llegada justo
  después de dónde anotan las reservas sonaba repetido; ahora pregunta si es el mismo lugar o uno
  aparte, que es lo que decide si el MVP convierte la reserva en registro de llegada.
- **v4 (2026-12-08):** recorte tras la primera entrevista real (change `trim-after-pilot`, con el
  motivo de cada decisión en su `design.md`). La ficha solo pide lo observable desde fuera; B pasa
  de ≈25–35 a ≈15 min y C de ≈10 a ≈7 min. Las preguntas que cambian de tipo llevan id nuevo
  (b3.9, b4.9, b4.10, b7.4, b9.12), así los respaldos v3 se siguen restaurando; las respuestas de
  preguntas quitadas se conservan en la base y en el respaldo, pero ya no se muestran ni se exportan.
- **v3 (2026-12-07):** redacción más natural, como se pregunta en persona ("ustedes" para lo que
  hace el negocio, "usted" para lo que opina la persona); mismas preguntas, opciones y reglas. Se
  quita b1.3 (cómo cambia la ocupación), que repetía los meses de mayor demanda de la ficha.
- **v2 (2026-12-07):** sitio web en la ficha; comprobantes en B y C; interés en emitir comprobantes
  y aceptación de la prueba del sistema en B.
- **v1:** la aprobada para construir.

Convenciones: **\*** = obligatoria para completar · `única` / `múltiple` / `texto` / `largo` /
`número` / `frecuencia` / `escala` / `matriz` · "+Otro" = opción Otro con texto · "+nota" = nota
opcional · `si:` = regla de visibilidad.

Listas reutilizables:
- **FREC** (frecuencia): Nunca · Alguna vez (1–2 al año) · Varias veces al año · Cada mes o más · No sabe.
- **PERSONAS**: Propietario · Administrador · Recepcionista · Familiar · Otro.
- **REGISTRO**: Cuaderno · Excel · Chat de WhatsApp · Calendario del celular · Software (cuál) · No registran (de memoria) · +Otro.
- **DISPON** (cómo ver disponibilidad): Revisan cuaderno/Excel · Preguntan a otra persona · Revisan las habitaciones · En el software · De memoria · +Otro.
- **PIDEN FACTURA**: Nunca · A veces · Seguido · Casi siempre · No sabe.
- **PROBLEMAS**: Dobles reservas · No saber rápido qué está disponible · Reservas de WhatsApp/llamadas que se pierden · Control de adelantos y saldos · Consumos o saldos sin cobrar · Diferencias de caja · Tarifas no respetadas · Cambios de habitación desordenados · Coordinación con limpieza · Falta de reportes · Ninguno (exclusivo) · +Otro.

## Instrumento A — Ficha del establecimiento (= registro del establecimiento)
Solo lo que se puede saber sin entrevistar al dueño (v4).
| id | Pregunta | Tipo / opciones |
|---|---|---|
| a1\* | Nombre del establecimiento | texto |
| a2 | Código | auto EST-001, editable |
| a3 | Ubicación | texto (dirección/referencia) + GPS opcional |
| a4 | Tipo | única: Hotel · Hostal · Hospedaje · +Otro |
| a8b | ¿Tiene cochera? | única: Sí · No · No se pudo saber *(v4; antes "incluida" o "con cobro", que se leen como Sí)* |
| a8e | ¿Tiene sitio web propio? | única: Sí · No · No se pudo saber *(se puede revisar en internet antes de la visita)* |
| a11\* | Estado de la investigación | única: Identificado · Visitado · No desea participar · Cerrado |
| a12 | Observaciones del investigador | largo |

Quitadas en v4: a5 habitaciones (pasa a b1.0; el dato de fichas anteriores se ofrece como respuesta),
a6 tipos de habitaciones, a7 trabajadores, a8 recepción permanente, a8c espacios de cochera, a8d
canales de reserva (repite b2.2), a9 herramientas (repite b2.1), a10 meses de mayor demanda.

## Instrumento B — Propietario / Administrador

### Inicio
| id | Pregunta | Tipo |
|---|---|---|
| b0.1\* | Perfil del entrevistado | única: Propietario · Administrador · +Otro |
| b0.2\* | Consentimiento | única: Acepta · Acepta de forma anónima · No acepta (no se guarda) |

### Bloque 1. Contexto
| id | Pregunta | Tipo |
|---|---|---|
| b1.0 | ¿Cuántas habitaciones tienen? | número 1–999 *(v4; se precarga con a5 de fichas anteriores)* |
| b1.1\* | ¿Quién se encarga de las reservas? | múltiple: PERSONAS |

### Bloque 2. Reservas y llegada del huésped
| id | Pregunta | Tipo / regla |
|---|---|---|
| b2.1\* | ¿Dónde anotan las reservas? | múltiple: REGISTRO |
| b2.2\* | ¿Por dónde les llegan las reservas? | múltiple: Llamada · WhatsApp · Presencial · Booking/Airbnb · Facebook · +Otro |
| b2.3 | ¿Cómo saben qué habitaciones están libres? | única: DISPON |
| b2.5 | ¿Les ha pasado que dieron la misma habitación a dos clientes? | frecuencia: FREC |
| b2.10 | Las reservas que llegan por WhatsApp o llamada, ¿en qué momento las pasan a su registro? | única: De inmediato · Al final del día · Cuando llega el huésped · +Otro — `si: b2.2 ∋ Llamada o WhatsApp y b2.1 ∋ Cuaderno, Excel, Calendario, Software u Otro` *(v6: sale "Quedan solo en el chat")* |
| b2.18 | Cuando llega el huésped, ¿lo anotan en el mismo lugar que las reservas o en otro? | única: En el mismo lugar que las reservas · En un libro o cuaderno de registro aparte · Ficha impresa · Excel · Software · +Otro *(v5, reemplaza b2.16 de v4: cuando no hay recepcionista, C no se hace)* |
| b2.17 | ¿Qué datos le piden al huésped? | múltiple: Nombre · Documento de identidad · Teléfono · Procedencia · Placa del vehículo · +Otro *(v4, = c4; solo qué se pide, nunca el dato)* |
| b2.13 | ¿Qué sistema usan? | texto — `si: b2.1 ∋ Software` |
| b2.15 | ¿Qué no le gusta o qué le falta? | múltiple: Caro · Complicado · Necesita internet · No permite cambiar habitaciones o camas · Faltan reportes · Mal soporte · +Otro · +nota — `si: b2.1 ∋ Software` |

### Bloque 3. Habitaciones
| id | Pregunta | Tipo / regla |
|---|---|---|
| b3.9 | Cuando les piden una cama extra o juntar camas, ¿cobran aparte? | única: No se lo piden · Sí, cobran aparte · No, mismo precio · A veces *(v4, reemplaza b3.1–b3.4)* |
| b3.5 | ¿Cada cuánto un huésped pide cambiarse de habitación? | frecuencia |

### Bloque 4. Tarifas
| id | Pregunta | Tipo / regla |
|---|---|---|
| b4.9 | Si un cliente le pide una rebaja, ¿se la hacen? | única: No, el precio es fijo · A veces · Casi siempre. Ayuda: «Me quedo 3 noches, ¿me lo deja a 50?» *(v4, reemplaza b4.1 y b4.2; texto simplificado sin cambiar opciones)* |
| b4.10 | ¿Suben los precios en verano? | sí/no *(v4, reemplaza la matriz b4.3)* |
| b4.4 | Si el cliente pide rebaja, ¿quién puede dársela? | múltiple: Solo el propietario · Administrador · Recepcionista · Cualquiera — `si: b4.9 ≠ No` |
| b4.8 | ¿Le ha pasado que una habitación se cobró a un precio distinto del que debía? | frecuencia + nota "cómo se enteró" |

### Bloque 5. Pagos y comprobantes
| id | Pregunta | Tipo / regla |
|---|---|---|
| b5.1\* | ¿Cómo les pagan los huéspedes? | múltiple: Yape · Plin · Efectivo · Tarjeta (POS) · Transferencia · +Otro |
| b5.2 | ¿Piden adelanto para separar la habitación? | única: Siempre · A veces · Nunca |
| b5.6 | Si un cliente cancela y ya dio adelanto, ¿qué hacen? | única: Devuelven todo · Devuelven una parte · No devuelven · Lo guardan para otra fecha · Depende · No ha pasado — `si: b5.2 ≠ Nunca` |
| b5.8 | ¿Venden algo aparte, como bebidas o lavandería? | sí/no |
| b5.11 | ¿Se les ha pasado cobrar un saldo o un consumo? | frecuencia |
| b5.12 | ¿Qué comprobantes entregan? *(no pedir RUC ni régimen tributario)* | múltiple: Boleta · Factura · Ninguno (exclusiva) · No sabe (exclusiva) |
| b5.13 | ¿Cómo los emiten? | múltiple: Portal de SUNAT (SEE-SOL) · Sistema o proveedor de facturación · Los hace el contador · Talonario físico · +Otro — `si: b5.12 ∋ Boleta o Factura` |
| b5.14 | ¿Qué tan seguido les piden factura? | única: PIDEN FACTURA |

### Bloque 6. Recepción y turnos
| id | Pregunta | Tipo / regla |
|---|---|---|
| b6.1 | ¿En recepción se turnan varias personas durante el día? | sí/no |
| b6.5 | ¿Cada cuánto cuadran la caja? | única: Cada turno · Diario · Ocasional · Nunca — `si: b6.1 = Sí` |
| b6.7 | ¿Les ha faltado o sobrado dinero al cuadrar la caja? | frecuencia — `si: b6.1 = Sí` |

### Bloque 7. Reportes
| id | Pregunta | Tipo / regla |
|---|---|---|
| b7.2 | Cuando empieza el día, ¿qué es lo primero que revisa o pregunta del hospedaje? *(dejar que responda libre; ayuda con ejemplos)* | múltiple: Ocupación · Ingresos del día · Llegadas y salidas · Pagos pendientes · Limpieza · +Otro |
| b7.4 | De eso, ¿qué es lo que más le cuesta averiguar? | única: opciones marcadas en b7.2 + "Nada, todo lo sé al instante" — `si: b7.2 respondida` *(v4, reemplaza la matriz b7.1)* |
| b7.3 | A fin de mes, ¿qué revisa? *(dejar que responda libre)* | múltiple: Ingresos totales · Ocupación · Gastos · Ingresos por medio de pago · Por trabajador · No revisa (exclusivo) · +Otro |

### Bloque 8. Tecnología y adopción
| id | Pregunta | Tipo / regla |
|---|---|---|
| b8.1 | ¿Qué equipos usan para trabajar? | múltiple: Celular Android · iPhone · Tablet · PC/laptop · Ninguno (exclusivo) |
| b8.2 | ¿Qué tal funciona el internet aquí? | única: Estable · A veces falla · Muy inestable · No tienen |
| b8.4 | ¿Han usado algún sistema para hoteles? | única: Sí, actualmente · Sí, antes · Nunca — `si: b2.1 ∌ Software` |
| b8.5 | ¿Por qué lo dejaron? ¿Qué le gustó o disgustó? | múltiple (limitaciones de b2.15) + nota — `si: b8.4 = Sí, antes` |
| b8.6 | ¿Qué le haría dudar de usar un sistema nuevo? | múltiple: Nada, lo usaría (exclusiva, v4) · Costo · Tiempo para aprender · El personal no sabría usarlo · Internet · No confía en dejar sus datos ahí · No lo necesita · +Otro · +nota (p. ej. si decide otra persona) |
| b8.8 | ¿Cuánto tiempo le podría dedicar a aprenderlo? | única: Menos de 1 hora · 1–3 horas · Un día · Varios días · No tendría tiempo |

### Bloque 9. Validación comercial

La pestaña se habilita después de recorrer los bloques 1–8 (o al retomar una entrevista con respuestas en ellos).
| id | Pregunta | Tipo / regla |
|---|---|---|
| b9.2 | Si un sistema le resolviera una sola cosa, ¿cuál sería? *(no leer la lista)* | única: PROBLEMAS sin "Ninguno" · +Otro *(v4: ya no depende de b9.1)* |
| b9.3 | ¿Qué ganaría si eso se resuelve? | múltiple: Ahorrar tiempo · Evitar pérdidas de dinero · Más control del personal · Mejor atención · Tranquilidad · +Otro · +nota — `si: b9.2 respondida` |
| b9.4 / b9.4b | ¿Hoy paga por algún programa o servicio para administrar? / ¿Cuál y cuánto al mes (S/)? | sí/no / texto — `si: b9.4 = Sí` |
| b9.7\* | Si hubiera un sistema que resuelva eso, ¿cuánto le interesaría probarlo? | escala 1 (Nada) – 5 (Mucho) |
| b9.8 | ¿Cómo preferiría pagarlo? | única: Mes a mes · Una vez al año · Un solo pago · +Otra — `si: b9.7 ≥ 3` |
| b9.9\* | ¿Cuánto le parecería justo pagar al mes? | única: No pagaría · Hasta S/ 30 · S/ 31–60 · S/ 61–100 · S/ 101–200 · Más de S/ 200 · No sabe — `si: b9.7 ≥ 3` *(obligatoria desde v4)* |
| b9.12 | ¿Pagaría un poco más si el sistema también emite boletas y facturas? | única: Sí · No · No sabe — `si: b5.12 ∋ Boleta o Factura y b9.7 ≥ 3` *(v4, reemplaza la escala b9.10)* |
| b9.11\* | ¿Le gustaría probar el sistema gratis cuando esté listo? *(si acepta, el contacto se anota fuera de la app, con el código del local)* | única: Sí · Tal vez · No |

### Cierre del entrevistador (sin el entrevistado)
| id | Pregunta | Tipo / regla |
|---|---|---|
| b9.1\* | Problemas que el entrevistado mencionó | múltiple: PROBLEMAS. Se precarga al abrir el bloque: b2.5 ocurrió → Dobles reservas · b2.1 solo Chat de WhatsApp o De memoria (o b2.10 = Quedan solo en el chat, v5 o anterior) → Reservas que se pierden · b4.8 ocurrió → Tarifas no respetadas · b5.11 ocurrió → Consumos o saldos sin cobrar · b6.7 ocurrió → Diferencias de caja · b7.4 = Ocupación → No saber qué está disponible · b7.4 = Limpieza → Coordinación con limpieza · b7.4 = otra → Falta de reportes ("ocurrió" = ni Nunca ni No sabe) |

Quitadas en v4: b1.2, b1.4, b2.4, b2.6–b2.9, b2.11, b2.12, b2.14, b3.1–b3.4, b3.6–b3.8, b4.1–b4.3,
b4.5–b4.7, b5.3–b5.5, b5.7, b5.9, b5.10, b6.2–b6.4, b6.6, b6.8, b7.1, b8.3, b8.7, b9.5, b9.6, b9.10.

Duración estimada con las reglas aplicadas: 30–40 preguntas visibles, casi todas cerradas ≈ 15 min.

## Instrumento C — Recepcionista / Operario
| id | Pregunta | Tipo / regla |
|---|---|---|
| c0.1\* / c0.2\* | Perfil (Recepcionista · Operario · +Otro) / Consentimiento | igual que en B |
| c1a\* / c1b\* | ¿Por dónde le llegan las reservas? / ¿Dónde las anota? | múltiple canales (b2.2) / múltiple REGISTRO |
| c2 | ¿Cómo sabe qué habitaciones están libres? | única: DISPON |
| c3 | Cuando llega un huésped, ¿dónde lo registra? | única: Cuaderno o libro de registro · Excel · Software · Ficha impresa · +Otro |
| c4 | ¿Qué datos le pide al huésped? | múltiple (b2.17) *(solo qué se pide; nunca el dato)* |
| c5b | ¿Los huéspedes piden factura? | única: PIDEN FACTURA |
| c10\* | ¿Qué parte de su trabajo le cuesta más? | múltiple: Tomar reservas · Ver disponibilidad · Check-in · Cobros y saldos · Consumos · Cambios de habitación · Coordinar limpieza · Entrega de turno · Cuadre de caja · Ninguna · +Otro · +nota |
| c11 | ¿Qué errores pasan más seguido? | múltiple: Doble reserva · Reserva no anotada · Cobro olvidado · Error de vuelto o de caja · Habitación sucia asignada · Datos del huésped incompletos · Ninguno · +Otro · +nota |
| c12 | ¿Qué información le gustaría tener a la mano? | múltiple (b7.2) |

Quitadas en v4: c5, c6, c7, c8, c9, c12b. Duración estimada ≈ 7 min.

## Instrumento D — Observación de campo
Establecimiento\* · Fecha y hora\* (por defecto, ahora) · Categoría\* (Reservas · Habitaciones ·
Tarifas · Pagos · Recepción · Limpieza · Reportes · Tecnología · +Otros) · Descripción\* (largo) ·
Evidencia o ejemplo (largo, solo texto) · Comentarios (largo). Aviso fijo: "No registres nombres,
documentos ni datos de huéspedes".

## Resultados (qué se calcula)
Tamaño (b1.0) · Métodos de registro (b2.1, c1b, b2.10, b2.18) · Problemas presentes y prioritarios (b9.1,
b9.2, c10, c11) · Frecuencia de dobles reservas, tarifas mal cobradas, olvidos de cobro y diferencias
de caja (b2.5, b4.8, b5.11, b6.7) · Tarifas (b4.9, b4.10, b4.4) · Pagos (b5.1, b5.2, b5.6) ·
Comprobantes (b5.12, b5.13, b5.14, c5b, b9.12) · Cargos extra y cambios de habitación (b3.9, b5.8,
b3.5) · Información del día (b7.2, b7.4) · Interés (b9.7), presupuesto (b9.9) y forma de pago (b9.8)
· Aceptación de la prueba del sistema (b9.11) · Ficha: tipo, cochera y sitio web. Porcentajes solo
sobre quienes respondieron, excluyendo "No sabe". Respuestas abiertas: listadas por pregunta, con
código de establecimiento.
