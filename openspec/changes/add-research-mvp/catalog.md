# Catálogo de preguntas y reglas condicionales

Versión vigente: **B v3 · C v3**. Las entrevistas guardan la versión con la que se completaron.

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
| id | Pregunta | Tipo / opciones |
|---|---|---|
| a1\* | Nombre del establecimiento | texto |
| a2 | Código | auto EST-001, editable |
| a3 | Ubicación | texto (dirección/referencia) + GPS opcional |
| a4 | Tipo | única: Hotel · Hostal · Hospedaje · +Otro |
| a5 | N.º aproximado de habitaciones | número |
| a6 | Tipos de habitaciones | múltiple: Simple · Doble · Triple · Matrimonial · Familiar · +Otra |
| a7 | N.º aproximado de trabajadores | número |
| a8 | ¿Recepción permanente? | única: Sí, 24 h · Solo de día · No · No se pudo saber |
| a8b | ¿Tiene cochera? | única: No · Sí, incluida en el precio · Sí, con cobro aparte · No se pudo saber *(agregada 2026-12-04)* |
| a8c | Espacios de cochera (aprox.) | número — `si: a8b ∈ {incluida, con cobro}` |
| a8d | ¿Por dónde aceptan reservas? | múltiple: Llamada · WhatsApp · Presencial · Booking/Airbnb · Facebook · No se pudo saber (exclusiva) *(agregada 2026-12-04)* |
| a8e | ¿Tiene sitio web propio? | única: Sí · No · No se pudo saber *(se puede revisar en internet antes de la visita; agregada 2026-12-07)* |
| a9 | Herramientas de administración | múltiple: Cuaderno · Excel · WhatsApp · Software especializado (cuál) · +Otro · No se pudo saber |
| a10 | Meses de mayor demanda | meses (Ene–Dic) + nota (fiestas, eventos) |
| a11\* | Estado de la investigación | única: Identificado · Visitado · No desea participar · Cerrado |
| a12 | Observaciones del investigador | largo |

## Instrumento B — Propietario / Administrador

### Inicio
| id | Pregunta | Tipo |
|---|---|---|
| b0.1\* | Perfil del entrevistado | única: Propietario · Administrador · +Otro |
| b0.2\* | Consentimiento | única: Acepta · Acepta de forma anónima · No acepta (no se guarda) |

### Bloque 1. Contexto
| id | Pregunta | Tipo |
|---|---|---|
| b1.0 | Habitaciones, trabajadores, meses de demanda | resumen de la ficha en solo lectura, con enlace para corregirla (no cuenta como pregunta) |
| b1.1\* | ¿Quién se encarga de las reservas? | múltiple: PERSONAS |
| b1.2 | ¿Quién recibe y despide a los huéspedes? | múltiple: PERSONAS |
| b1.4 | ¿Cómo se organizan cuando hay más movimiento? | múltiple: Personal temporal · Ayuda familiar · Turnos más largos · No cambia nada · +Otro · +nota |

### Bloque 2. Reservas y disponibilidad
| id | Pregunta | Tipo / regla |
|---|---|---|
| b2.1\* | ¿Dónde anotan las reservas? | múltiple: REGISTRO |
| b2.2\* | ¿Por dónde les llegan las reservas? | múltiple: Llamada · WhatsApp · Presencial · Booking/Airbnb · Facebook · +Otro |
| b2.3 | ¿Cómo saben qué habitaciones están libres? | única: DISPON |
| b2.4 | ¿Diferencian las reservas confirmadas de las que todavía no lo están? | única: Sí, con marca o estado · Solo anotan las que tienen adelanto · No distinguen · No sabe |
| b2.5 | ¿Les ha pasado que dieron la misma habitación a dos clientes? | frecuencia: FREC |
| b2.6 | ¿Cuándo fue la última vez? | única: Último mes · Últimos 6 meses · Hace más de 6 meses · No recuerda — `si: b2.5 ∉ {Nunca, No sabe}` |
| b2.7 | ¿Qué pasó después? | múltiple: Reubicaron en otra habitación · Enviaron a otro hospedaje · Devolvieron dinero · Descuento · Queja o mala reseña · Sin consecuencia · +Otro · +nota — `si: igual que b2.6` |
| b2.8 | Cuando alguien cancela, ¿qué hacen con lo anotado? | única: Tachan o borran · La marcan como cancelada · No la registran · +Otro |
| b2.9 | Si un cliente cambia de fecha, ¿cómo lo anotan? | única: Corrigen el registro · Anotan otra reserva · Solo queda en WhatsApp · +Otro |
| b2.10 | Las reservas que llegan por WhatsApp o llamada, ¿cuándo las anotan? | única: De inmediato · Al final del día · Cuando llega el huésped · Quedan solo en el chat · +Otro — `si: b2.2 ∋ Llamada o WhatsApp` |
| b2.11 | ¿Cada cuánto se equivocan al anotar una reserva? | frecuencia — `si: b2.1 ∋ Cuaderno, Excel, Chat, Calendario o No registran` |
| b2.12 | ¿Qué tipo de errores? | múltiple: Fecha mal anotada · Habitación equivocada · Reserva no anotada · Letra ilegible o datos incompletos · +Otro — `si: b2.11 ∉ {Nunca, No sabe}` |
| b2.13 | ¿Qué sistema usan? | texto — `si: b2.1 ∋ Software` |
| b2.14 | ¿Qué le gusta de ese sistema? | texto — `si: b2.1 ∋ Software` |
| b2.15 | ¿Qué no le gusta o qué le falta? | múltiple: Caro · Complicado · Necesita internet · No permite cambiar habitaciones o camas · Faltan reportes · Mal soporte · +Otro · +nota — `si: b2.1 ∋ Software` |

### Bloque 3. Habitaciones y flexibilidad
| id | Pregunta | Tipo / regla |
|---|---|---|
| b3.1 | ¿Cada cuánto les piden una cama extra o juntar o separar camas? | frecuencia |
| b3.2 | ¿Qué hacen cuando se lo piden? | múltiple: Agregan cama o colchón · Juntan o separan camas · Convierten doble en triple · Cambian de habitación · No se puede · +Otro — `si: b3.1 ≠ Nunca` |
| b3.3 | ¿Cómo cobran ese cambio? | única: Monto fijo por cama adicional · Se negocia en cada caso · Mismo precio · +Otro — `si: b3.1 ≠ Nunca` |
| b3.4 | ¿Cómo le avisan a limpieza? | única: En persona · WhatsApp · Nota escrita · No hay personal de limpieza aparte · +Otro — `si: b3.1 ≠ Nunca` |
| b3.5 | ¿Cada cuánto un huésped pide cambiarse de habitación? | frecuencia |
| b3.6 | ¿Cómo se aseguran de que la otra habitación esté libre? | única: DISPON — `si: b3.5 ≠ Nunca` |
| b3.7 | Si se cambia de habitación, ¿le cambian el precio? | única: Siempre · A veces · Nunca — `si: b3.5 ≠ Nunca` |
| b3.8 | ¿Anotan ese cambio en algún lado? | única: Se anota el movimiento · Se corrige sin dejar historial · No se registra — `si: b3.5 ≠ Nunca` |

### Bloque 4. Tarifas y negociación
| id | Pregunta | Tipo / regla |
|---|---|---|
| b4.1 | ¿Cómo deciden cuánto cobrar por habitación? | múltiple: Lista fija · Según la competencia · Según temporada · Según el cliente o la negociación · +Otro |
| b4.2 | ¿Tienen una lista de precios? | única: Sí, escrita o publicada · Sí, de memoria · No |
| b4.3 | ¿Cambian los precios según la fecha? | matriz: En temporada alta, Los fines de semana × (Sí · A veces · No) |
| b4.4 | Si el cliente pide rebaja, ¿quién puede dársela? | múltiple: Solo el propietario · Administrador · Recepcionista · Cualquiera · No se negocia (exclusivo) |
| b4.5 | Cuando hay rebaja, ¿dónde queda anotado el precio final? | única: Se anota con la reserva · Solo en el comprobante · No se anota · +Otro — `si: b4.4 ≠ No se negocia` |
| b4.6 | ¿A quiénes les hacen descuento? | múltiple: Estadía larga · Clientes frecuentes · Grupos · Temporada baja · No dan descuentos (exclusivo) · +Otro |
| b4.7 | ¿Cómo se asegura de que cobren el precio correcto? | única: El propietario revisa a diario · Revisión ocasional · Confía en el trabajador · No lo controla — `si: b4.4 ∋ Recepcionista o Cualquiera` |
| b4.8 | ¿Le ha pasado que una habitación se cobró a un precio distinto del que debía? | frecuencia + nota "cómo se enteró" |

### Bloque 5. Pagos y dinero
| id | Pregunta | Tipo / regla |
|---|---|---|
| b5.1\* | ¿Cómo les pagan los huéspedes? | múltiple: Yape · Plin · Efectivo · Tarjeta (POS) · Transferencia · +Otro |
| b5.2 | ¿Piden adelanto para separar la habitación? | única: Siempre · A veces · Nunca |
| b5.3 | ¿Dónde anotan los adelantos? | única: Cuaderno o Excel · Captura en WhatsApp · Software · No se registran · +Otro — `si: b5.2 ≠ Nunca` |
| b5.4 | Cuando llega un pago, ¿cómo saben de qué reserva es? | múltiple: Nombre del pagador · Captura enviada por el cliente · Por el monto · Le preguntan al cliente · No lo identifican · +Otro — `si: b5.2 ≠ Nunca` |
| b5.5 | Cuando alguien les queda debiendo, ¿cómo se acuerdan de cobrarle? | única: Anotados en el registro · Se calculan al check-out · De memoria · +Otro — `si: b5.2 ≠ Nunca` |
| b5.6 | Si un cliente cancela y ya dio adelanto, ¿qué hacen? | única: Devuelven todo · Devuelven una parte · No devuelven · Lo guardan para otra fecha · Depende · No ha pasado — `si: b5.2 ≠ Nunca` |
| b5.7 | ¿Cómo devuelven? | múltiple: Yape/Plin · Efectivo · Transferencia — `si: b5.6 ∈ {Devuelven todo, una parte, Depende}` |
| b5.8 | ¿Venden algo aparte, como bebidas o lavandería? | sí/no |
| b5.9 | ¿Cómo llevan la cuenta de lo que consume cada huésped? | única: Se anotan · Se cobran al momento · De memoria · Software · +Otro — `si: b5.8 = Sí` |
| b5.10 | Cuando el huésped se va, ¿cómo sacan cuánto debe pagar? | única: Suman a mano · Calculadora con el registro · Software · +Otro |
| b5.11 | ¿Se les ha pasado cobrar un saldo o un consumo? | frecuencia |
| b5.12 | ¿Qué comprobantes entregan? *(no pedir RUC ni régimen tributario)* | múltiple: Boleta · Factura · Ninguno (exclusiva) · No sabe (exclusiva) *(v2)* |
| b5.13 | ¿Cómo los emiten? | múltiple: Portal de SUNAT (SEE-SOL) · Sistema o proveedor de facturación · Los hace el contador · Talonario físico · +Otro — `si: b5.12 ∋ Boleta o Factura` *(v2)* |
| b5.14 | ¿Qué tan seguido les piden factura? | única: PIDEN FACTURA *(v2)* |

### Bloque 6. Recepción y turnos
| id | Pregunta | Tipo / regla |
|---|---|---|
| b6.1 | ¿En recepción se turnan varias personas durante el día? | sí/no |
| b6.2 | Al cambiar de turno, ¿se pasan la información? | única: Sí, por escrito · Sí, de palabra · No — `si: b6.1 = Sí` (aplica también a b6.3–b6.8) |
| b6.3 | ¿Cómo se avisan qué habitaciones están ocupadas y qué reservas están por llegar? | múltiple: Cuaderno · Pizarra · WhatsApp · De palabra · Software · +Otro |
| b6.4 | ¿Cómo se entrega el dinero del turno? | única: Contando con el siguiente turno · Se entrega sin contar · Va directo al propietario (Yape/Plin) · +Otro |
| b6.5 | ¿Cada cuánto cuadran la caja? | única: Cada turno · Diario · Ocasional · Nunca |
| b6.6 | ¿Quién revisa lo que se hizo en el turno anterior? | única: Propietario · Administrador · El siguiente recepcionista · Nadie |
| b6.7 | ¿Les ha faltado o sobrado dinero al cuadrar la caja? | frecuencia |
| b6.8 | Cuando pasa, ¿cómo averiguan qué ocurrió? | múltiple: Revisan el registro · Revisan Yape/Plin · Preguntan al trabajador · No se investiga · +Otro — `si: b6.7 ∉ {Nunca, No sabe}` |

### Bloque 7. Reportes y control
| id | Pregunta | Tipo |
|---|---|---|
| b7.1 | ¿Puede saber rápido estos datos? Cuánto entró en la semana · Cuántas habitaciones están ocupadas · Qué habitaciones están libres · Quién le debe · Cuánto cobró cada trabajador o turno | matriz × (Sí, al instante · Sí, pero toma tiempo · No puede · No le interesa) |
| b7.2 | ¿Qué necesita saber todos los días? | múltiple: Ocupación · Ingresos del día · Llegadas y salidas · Pagos pendientes · Limpieza · +Otro |
| b7.3 | A fin de mes, ¿qué revisa? | múltiple: Ingresos totales · Ocupación · Gastos · Ingresos por medio de pago · Por trabajador · No revisa (exclusivo) · +Otro |

### Bloque 8. Tecnología y adopción
| id | Pregunta | Tipo / regla |
|---|---|---|
| b8.1 | ¿Qué equipos usan para trabajar? | múltiple: Celular Android · iPhone · Tablet · PC/laptop · Ninguno (exclusivo) |
| b8.2 | ¿Qué tal funciona el internet aquí? | única: Estable · A veces falla · Muy inestable · No tienen |
| b8.3 | ¿Y qué hacen cuando se va el internet? | única: Usan datos móviles · Esperan · Anotan en papel · +Otro — `si: b8.2 ≠ Estable` |
| b8.4 | ¿Han usado algún sistema para hoteles? | única: Sí, actualmente · Sí, antes · Nunca — se completa como "actualmente" si b2.1 ∋ Software |
| b8.5 | ¿Por qué lo dejaron? ¿Qué le gustó o disgustó? | múltiple (limitaciones de b2.15) + nota — `si: b8.4 = Sí, antes` |
| b8.6 | ¿Qué le haría dudar de usar un sistema nuevo? | múltiple: Costo · Tiempo para aprender · El personal no sabría usarlo · Internet · No confía en dejar sus datos ahí · No lo necesita · +Otro |
| b8.7 | ¿Quién tendría la última palabra para usar un sistema? | única: Propietario · Administrador · Socios o familia · +Otro |
| b8.8 | ¿Cuánto tiempo le podría dedicar a aprenderlo? | única: Menos de 1 hora · 1–3 horas · Un día · Varios días · No tendría tiempo |

### Bloque 9. Validación comercial (siempre al final)

La pestaña se habilita después de recorrer los bloques 1–8 (o al retomar una entrevista con respuestas en ellos).
| id | Pregunta | Tipo / regla |
|---|---|---|
| b9.1\* | Problemas que el entrevistado mencionó *(el investigador marca; no leer la lista)* | múltiple: PROBLEMAS |
| b9.2 | Si pudiera eliminar uno, ¿cuál elegiría? | única: opciones marcadas en b9.1 — `si: b9.1 ≠ Ninguno` |
| b9.3 | ¿Qué ganaría si eso se resuelve? | múltiple: Ahorrar tiempo · Evitar pérdidas de dinero · Más control del personal · Mejor atención · Tranquilidad · +Otro · +nota — `si: b9.2 respondida` |
| b9.4 / b9.4b | ¿Hoy paga por algún programa o servicio para administrar? / ¿Cuál y cuánto al mes (S/)? | sí/no / texto — `si: b9.4 = Sí` |
| b9.5 | ¿Alguna vez ha pensado en contratar un sistema? | sí/no |
| b9.6 | ¿Qué tendría que hacer un sistema para que valga la pena pagarlo? | largo |
| b9.7\* | Si hubiera un sistema que resuelva eso, ¿cuánto le interesaría probarlo? | escala 1 (Nada) – 5 (Mucho) |
| b9.8 | ¿Cómo preferiría pagarlo? | única: Mes a mes · Una vez al año · Un solo pago · +Otra — `si: b9.7 ≥ 3` |
| b9.9 | ¿Cuánto le parecería justo pagar al mes? | única: No pagaría · Hasta S/ 30 · S/ 31–60 · S/ 61–100 · S/ 101–200 · Más de S/ 200 · No sabe — `si: b9.7 ≥ 3` |
| b9.10 | ¿Cuánto le interesaría que el sistema también emita boletas y facturas? | escala 1 (Nada) – 5 (Mucho) *(v2)* |
| b9.11\* | ¿Le gustaría probar el sistema gratis cuando esté listo? *(si acepta, el contacto se anota fuera de la app, con el código del local)* | única: Sí · Tal vez · No *(v2)* |

Duración estimada con las reglas aplicadas: 45–60 preguntas visibles, casi todas cerradas ≈ 25–35 min.

## Instrumento C — Recepcionista / Operario
| id | Pregunta | Tipo / regla |
|---|---|---|
| c0.1\* / c0.2\* | Perfil (Recepcionista · Operario · +Otro) / Consentimiento | igual que en B |
| c1a\* / c1b\* | ¿Por dónde le llegan las reservas? / ¿Dónde las anota? | múltiple canales (b2.2) / múltiple REGISTRO |
| c2 | ¿Cómo sabe qué habitaciones están libres? | única: DISPON |
| c3 | Cuando llega un huésped, ¿dónde lo registra? | única: Cuaderno o libro de registro · Excel · Software · Ficha impresa · +Otro |
| c4 | ¿Qué datos le pide al huésped? | múltiple: Nombre · Documento de identidad · Teléfono · Procedencia · Placa del vehículo · +Otro *(solo qué se pide; nunca el dato)* |
| c5 | ¿Dónde anota los adelantos y pagos? | única (b5.3) |
| c5b | ¿Los huéspedes piden factura? | única: PIDEN FACTURA *(v2)* |
| c6 | ¿Cómo lleva la cuenta de lo que consume cada huésped? | única (b5.9) + "No venden nada aparte" |
| c7 | Si un huésped se cambia de habitación, ¿cómo lo anota? | única (b3.8) + nota |
| c8 | ¿Cómo avisa qué habitaciones hay que limpiar? | única (b3.4) |
| c9 | Al cambiar de turno, ¿cómo se pasan la información? | única (b6.2) + "No hay cambio de turno" |
| c10\* | ¿Qué parte de su trabajo le cuesta más? | múltiple: Tomar reservas · Ver disponibilidad · Check-in · Cobros y saldos · Consumos · Cambios de habitación · Coordinar limpieza · Entrega de turno · Cuadre de caja · Ninguna · +Otro · +nota |
| c11 | ¿Qué errores pasan más seguido? | múltiple: Doble reserva · Reserva no anotada · Cobro olvidado · Error de vuelto o de caja · Habitación sucia asignada · Datos del huésped incompletos · Ninguno · +Otro · +nota |
| c12 | ¿Qué información le gustaría tener a la mano? | múltiple (b7.2) |
| c12b | ¿Algo más que le ayudaría en su trabajo diario? | largo |

Duración estimada ≈ 10 min.

## Instrumento D — Observación de campo
Establecimiento\* · Fecha y hora\* (por defecto, ahora) · Categoría\* (Reservas · Habitaciones ·
Tarifas · Pagos · Recepción · Limpieza · Reportes · Tecnología · +Otros) · Descripción\* (largo) ·
Evidencia o ejemplo (largo, solo texto) · Comentarios (largo). Aviso fijo: "No registres nombres,
documentos ni datos de huéspedes".

## Resultados (qué se calcula)
Métodos de registro (b2.1, c1) · Herramientas (a9) · Problemas presentes y prioritarios (b9.1, b9.2,
c10, c11) · Frecuencia de dobles reservas, errores, olvidos de cobro y diferencias de caja ·
Medios de pago (b5.1) · Comprobantes (b5.12, b5.13, b5.14, c5b) · Sitio web (a8e) · Cambios de configuración y de habitación (b3.1, b3.5) · Visibilidad de la
información (b7.1) · Interés (b9.7), presupuesto (b9.9) e interés en emitir comprobantes (b9.10) · Aceptación de la
prueba del sistema (b9.11). Porcentajes solo sobre quienes
respondieron, excluyendo "No sabe". Respuestas abiertas: listadas por pregunta, con código de
establecimiento.
