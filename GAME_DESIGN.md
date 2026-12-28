# Erasmus Valley: Salerno Edition — Game Design Document

## 1. La idea

**Erasmus Valley: Salerno Edition** es una aventura narrativa 2D de humor, exploración y decisiones creada como regalo de amigo invisible para Amanda («Amy»), una estudiante de Física de 22 años que está de Erasmus en Salerno, Italia.

Amanda tendrá que sobrevivir a trámites universitarios, maletas imposibles, clases, amistades, viajes y un regreso a Asturias por Navidad.

La aventura combina referencias personales, situaciones Erasmus, pequeñas pruebas y decisiones con consecuencias persistentes.

El juego se inspira en la estética pixel art y la exploración de juegos como Stardew Valley, pero desarrolla sus propias mecánicas, personajes e historia.

### 1.1. Objetivo del proyecto

Crear un videojuego completo, divertido, personalizado y fácil de jugar, priorizando las mecánicas que aporten valor a la historia.

El desarrollo es incremental: cada funcionalidad se implementa, prueba y ajusta antes de continuar con la siguiente.

### 1.2. Características principales

- Cuatro capítulos conectados por una historia principal.
- Una única protagonista jugable.
- Exploración de escenarios pixel art en vista cenital.
- Personajes secundarios con diálogos e interacciones.
- Decisiones con consecuencias inmediatas y persistentes.
- Minijuegos y retos contrarreloj.
- Sistema de salud mental.
- Sistema de objetivos.
- Inventario contextual.
- Guardado automático y puntos de control.
- Viajes ampliables mediante destinos independientes.
- Final navideño personalizado.

### 1.3. Alcance

La prioridad es terminar una historia completa de principio a fin.

La primera versión incluirá un viaje completamente jugable a la Costa Amalfitana. El resto de destinos podrán incorporarse posteriormente sin modificar la estructura principal del capítulo 3.

No se pretende implementar un mundo abierto, un sistema de combate, una simulación económica global ni un sistema complejo de relaciones.

---

## 2. Historia y estructura

| Capítulo | Título | Historia principal | Mecánicas |
| --- | --- | --- | --- |
| 1 | Rumbo a Salerno | Preparativos en Asturias y llegada a Italia | Learning Agreement, equipaje, facturación, seguridad y embarque |
| 2 | Supervivencia: Primeros días | Adaptación a Salerno y a la universidad | Exploración, orientación, preguntas de Física y amistades |
| 3 | Eurotrip | Viajes con los amigos y desarrollo de la relación con Miguel | Elección de destinos, presupuesto, decisiones y contrarreloj |
| 4 | Operación Navidad | Últimos asuntos pendientes y regreso a Asturias | Pendiente de diseño definitivo e implementación |

La historia mantiene una estructura lineal entre capítulos, aunque las decisiones pueden modificar el desarrollo de las misiones.

El capítulo 3 introduce un sistema flexible de viajes que permite elegir destinos y, cuando existan varios disponibles, realizar más de una escapada.

### 2.1. Tono

Los diálogos son breves, naturales y humorísticos.

Marcelo acompaña la aventura como narrador, introduciendo bromas sobre Física, la burocracia universitaria, los viajes y situaciones personales.

El final tendrá un tono más emotivo, sin perder el humor presente durante todo el juego.

### 2.2. Personajes

- **Amanda (Amy):** protagonista. Estudiante de Física, aficionada al cine y a viajar. Habla italiano desde pequeña.
- **Marcelo:** narrador de la aventura y responsable de los comentarios irónicos.
- **Lara:** compañera de piso de Amanda en Salerno.
- **Deva:** compañera de piso y amiga a la que Amanda ya conocía antes del Erasmus.
- **Pablo:** amigo que Amanda conoce durante su primer día de universidad.
- **Miguel:** estudiante Erasmus sevillano perteneciente al grupo de amigos españoles. Mantiene una amistad especial con Amanda, con complicidad y atracción entre ambos.
- **Vecino:** personaje que proporciona indicaciones para llegar a la universidad.
- **Profesor:** responsable de la primera clase de Física.
- **Personal del aeropuerto:** personajes asociados a las pruebas de facturación, seguridad y embarque.

La relación entre Amanda y Miguel se desarrolla mediante diálogos y decisiones, sin imponer que sean pareja ni utilizar un sistema numérico de romance.

---

## 3. Mecánicas generales

### 3.1. Exploración

El juego utiliza escenarios de tamaño reducido y vista cenital.

- Movimiento en cuatro direcciones mediante WASD, flechas o joystick táctil.
- Colisiones con paredes, mobiliario, obstáculos y personajes.
- Interacciones mediante proximidad.
- Indicadores que muestran las acciones disponibles.
- Transiciones entre escenarios.
- Cámara adaptada al tamaño de la pantalla.

Los escenarios utilizan mapas pixel art con dimensiones de referencia de 960 × 576 píxeles.

### 3.2. Diálogos

El sistema de diálogos permite:

- Conversaciones entre varios personajes.
- Intervenciones del narrador.
- Respuestas seleccionables.
- Guardado de decisiones.
- Reacciones diferentes según la respuesta elegida.
- Diálogos condicionales basados en decisiones anteriores.
- Ejecución de acciones al finalizar una conversación.

Mientras un diálogo está abierto, se bloquea el movimiento del jugador.

Los diálogos se definen principalmente mediante estructuras de datos independientes de los controladores.

### 3.3. Decisiones persistentes

Las elecciones pueden tener consecuencias en tres niveles:

1. **Inmediato:** respuesta diferente, recompensa o penalización.
2. **Dentro del capítulo:** modificación de opciones, objetivos o situaciones posteriores.
3. **Entre capítulos:** recuerdos, ventajas o cambios derivados de decisiones anteriores.

No se pretende crear un árbol narrativo completamente independiente para cada elección. Las variaciones se gestionan mediante datos persistentes y condiciones concretas.

### 3.4. Objetivos y progreso

Cada capítulo contiene una secuencia de objetivos gestionada por ObjectiveManager.

Solo puede completarse el objetivo activo.

El HUD muestra el objetivo correspondiente al progreso de la partida.

Determinadas misiones disponen de fases internas que modifican dinámicamente el texto del objetivo sin alterar la secuencia general del capítulo.

### 3.5. Inventario

El inventario almacena identificadores de objetos relevantes para la historia.

Los objetos seleccionados al preparar la maleta permanecen disponibles para consultar sus consecuencias en capítulos posteriores.

No existe un sistema complejo de equipamiento, fabricación o comercio.

### 3.6. Salud mental Erasmus

Amanda comienza con 100 puntos de salud mental.

- La salud mental permanece entre 0 y 100.
- Los errores y contratiempos pueden reducirla.
- Superar pruebas y disfrutar de experiencias puede aumentarla.
- Si llega a cero, aparece Erasmus Over.
- El jugador puede reintentar desde el último checkpoint.
- Al recuperar un checkpoint se restaura su estado y la salud mental vuelve a 100.

La salud mental representa una mecánica humorística del videojuego, no una simulación clínica.

### 3.7. Guardado de partida

El progreso se almacena mediante LocalStorage.

Se guardan:

- Versión de los datos.
- Capítulo actual.
- Objetivo activo.
- Escenario.
- Posición de Amanda.
- Salud mental.
- Inventario.
- Decisiones.
- Capítulos completados.
- Información específica de las misiones y viajes.

La partida activa y los checkpoints se almacenan de forma independiente.

### 3.8. Movimiento de NPC

Los personajes pueden permanecer estáticos o recorrer trayectos definidos.

NPCMovementManager permite:

- Registrar recorridos cíclicos.
- Configurar velocidades y tiempos de espera.
- Detener los personajes al acercarse Amanda.
- Pausar el movimiento durante diálogos y minijuegos.
- Actualizar las zonas de interacción según su posición.
- Enviar personajes a destinos concretos.
- Comprobar si han alcanzado su destino.

Esta funcionalidad se utiliza especialmente durante el viaje a la Costa Amalfitana.

---

## 4. Capítulo 1 — Rumbo a Salerno

**Estado: completado.**

**Escenarios principales:** habitación de Amanda en Asturias y aeropuerto.

**Objetivo:** completar los preparativos para el Erasmus y llegar a Salerno.

### Misión 1. Learning Agreement

Amanda debe encontrar las correspondencias académicas adecuadas entre las asignaturas de su universidad y las de Salerno.

Asignaturas principales:

- Mecánica Cuántica.
- Electrónica.
- Métodos Numéricos y sus Aplicaciones a la Física.

También puede aceptar o rechazar dos asignaturas Erasmus ficticias:

- Termodinámica del Aperol Spritz.
- Mecánica de llegar a clase después de salir.

Las decisiones quedan almacenadas para su utilización posterior.

### Misión 2. Preparar la maleta

Amanda debe seleccionar los objetos que llevará a Italia respetando un límite de 20 kg.

| Objeto | Peso | Obligatorio |
| --- | --- | --- |
| Documentación | 0,2 kg | Sí |
| Ropa | 8 kg | Sí |
| Portátil | 2 kg | Sí |
| Zapatos adicionales | 3 kg | No |
| Libros de Física | 7 kg | No |
| Peluches | 4 kg | No |
| Secador | 2 kg | No |
| Comida asturiana | 5 kg | No |

Los objetos seleccionados se incorporan al inventario.

### Misión 3. Facturación

Amanda debe presentar la documentación adecuada y realizar los trámites necesarios para facturar su equipaje.

### Misión 4. Control de seguridad

Minijuego de clasificación de pertenencias.

Amanda debe decidir qué objetos colocar en la bandeja, conservar consigo o desechar.

Los errores permiten volver a intentar la prueba, con las consecuencias correspondientes sobre la salud mental.

### Misión 5. Embarque

Amanda consulta el panel de vuelos, localiza su vuelo y busca la puerta de embarque correcta.

### Final

Se muestra la transición narrativa del viaje a Italia, la llegada a Salerno y la pantalla de capítulo completado.

Se desbloquea el capítulo 2, conservando el inventario, las decisiones y la salud mental.

---

## 5. Capítulo 2 — Supervivencia: Primeros días

**Estado: completado.**

**Escenarios principales:** piso de Amanda, calles de Salerno y universidad.

**Objetivo:** sobrevivir al primer día de universidad y consolidar el grupo de amigos.

### Misión 1. Prepararse para la universidad

Amanda debe consultar su horario en el portátil y hablar con Lara.

Ambas interacciones son necesarias para completar la preparación.

### Misión 2. Encontrar la universidad

Amanda sale del piso y pregunta a un vecino cómo llegar a la universidad.

El vecino le indica que debe coger un autobús.

Las respuestas pueden modificar la conversación, pero Amanda ya sabe hablar italiano.

### Misión 3. Seleccionar el autobús

Amanda consulta los destinos disponibles en la parada y debe identificar el autobús hacia la universidad.

Puede volver a intentarlo si selecciona un destino incorrecto.

### Misión 4. Encontrar el aula de Física

Amanda explora la universidad y obtiene información para localizar su aula.

### Misión 5. Primera clase de Física

El profesor plantea tres preguntas.

El resultado modifica la salud mental:

| Aciertos | Cambio de salud mental |
| --- | --- |
| 3 | +5 |
| 2 | −5 |
| 1 | −10 |
| 0 | −15 |

La puntuación obtenida queda registrada en la partida.

### Misión 6. Reunirse con Deva y conocer a Pablo

Tras finalizar la clase, Amanda se reúne con Deva y conoce a Pablo.

Los personajes organizan un plan para cuando regresen a Salerno.

### Misión 7. Primer plan con los amigos

Amanda regresa a Salerno y se reúne con Lara, Deva y Pablo.

Los personajes aparecen en diferentes escenarios según el progreso de las misiones, evitando que estén simultáneamente en distintos lugares.

### Final

Una conversación narrativa cierra el primer día de universidad.

Se muestra el resultado del capítulo y se desbloquea Eurotrip.

---

## 6. Capítulo 3 — Eurotrip

**Estado: completado.**

**Escenarios principales:** piso de Amanda, calles de Salerno y Costa Amalfitana.

**Objetivo:** disfrutar del Erasmus, viajar con los amigos y desarrollar la relación con Miguel.

### 6.1. Reunión del grupo

El capítulo comienza después de los primeros días de Erasmus.

Amanda se reúne con Lara, Deva y Pablo y conoce a Miguel, un estudiante sevillano perteneciente al mismo grupo de españoles.

Se introduce la complicidad entre Amanda y Miguel mediante conversaciones.

### 6.2. Elección del destino

El grupo propone organizar un viaje.

El jugador puede seleccionar entre los destinos que estén disponibles y que todavía no haya completado.

| Destino | Identificador | Estado |
| --- | --- | --- |
| Costa Amalfitana | amalfi | Implementado |
| Dolomitas | dolomites | Pendiente |
| Albania | albania | Pendiente |
| Budapest | budapest | Pendiente |
| Bratislava | bratislava | Pendiente |

TripManager centraliza la selección, inicio, registro y finalización de los viajes.

Cada destino puede disponer de su propio escenario, controlador, datos narrativos y minijuegos.

### 6.3. Viaje a la Costa Amalfitana

El mapa contiene:

- Parada de autobús.
- Paseo marítimo.
- Playa.
- Pizzería.
- Mirador.
- Lara, Deva, Pablo y Miguel.

Al llegar se crea un checkpoint específico del viaje.

Los amigos se desplazan por el mapa mediante recorridos cortos.

### 6.4. Misión: organizar el día

Amanda habla con sus amigos para decidir cómo aprovechar el viaje.

Al finalizar la conversación se abre automáticamente el minijuego de planificación.

Si el jugador lo cierra sin confirmarlo, puede recuperarlo mediante una nueva interacción con sus amigos o con la pizzería.

### 6.5. Minijuego: presupuesto

Amanda dispone de 30 euros y debe reservar 8 euros para el autobús de vuelta.

Debe seleccionar una actividad, una comida y un gasto adicional.

| Categoría | Opción | Coste | Salud mental |
| --- | --- | --- | --- |
| Actividad | Playa libre | 0 € | +2 |
| Actividad | Paseo y helado | 5 € | +4 |
| Actividad | Alquilar una sombrilla | 10 € | +6 |
| Comida | Pizza para llevar | 7 € | +3 |
| Comida | Restaurante | 13 € | +5 |
| Comida | Picnic con comida asturiana | 3 € | +3 |
| Extra | Foto de grupo | 0 € | +1 |
| Extra | Granita | 4 € | +2 |
| Extra | Comprar un recuerdo | 6 € | +3 |

El picnic solo está disponible si Amanda seleccionó comida asturiana al preparar la maleta en el capítulo 1.

El presupuesto no puede quedar en negativo.

Se registran las opciones elegidas, el gasto realizado, la cantidad restante y la recompensa obtenida.

El dinero restante podrá ser necesario durante la misión de regreso.

### 6.6. Encuentro con Miguel

Amanda se reúne con Miguel en el mirador.

La conversación permite elegir diferentes tonos:

- Coqueteo.
- Bromas.
- Amistad.

También permite decidir un posible plan futuro:

- Una cena juntos.
- Otro viaje.
- Una película.

Existen líneas condicionales basadas en:

- El resultado de la clase de Física.
- La aceptación de Termodinámica del Aperol Spritz.
- Las actividades y gastos del viaje.

Completar el encuentro proporciona 5 puntos de salud mental y desbloquea la misión del último autobús.

### 6.7. Minijuego: el último autobús

Amanda consulta el horario del autobús y descubre que queda poco tiempo para regresar.

Debe avisar a Lara, Deva, Pablo y Miguel.

#### Configuración

- Duración base: 25 segundos.
- Tiempo adicional: 5 segundos si aceptó Mecánica de llegar a clase después de salir.
- Velocidad de desplazamiento de los NPC hacia la parada: 150 píxeles por segundo.
- El temporizador se pausa durante los diálogos.
- Cada amigo solo puede contabilizarse una vez.

Al avisar a un personaje, este abandona su recorrido habitual y se desplaza hacia la parada.

#### Finalización automática

La prueba se supera cuando:

1. Todos los amigos han sido avisados.
2. Todos los NPC han llegado a la parada.
3. Amanda está dentro de la zona de encuentro.
4. Todavía queda tiempo disponible.

No es necesario interactuar de nuevo con la parada para detener el temporizador.

#### Resultados

| Resultado | Consecuencia |
| --- | --- |
| Autobús cogido a tiempo | +5 de salud mental |
| Transporte alternativo con dinero suficiente | 10 € adicionales y −5 de salud mental |
| Transporte alternativo sin dinero suficiente | Préstamo de los amigos y −15 de salud mental |

Perder el autobús no impide continuar la historia, salvo que la salud mental llegue a cero.

El resultado y sus consecuencias quedan guardados.

Al finalizar la conversación correspondiente, Amanda y sus amigos regresan automáticamente a Salerno.

### 6.8. Regreso a Salerno

El viaje se registra como completado.

Los amigos recuerdan lo sucedido durante la escapada, incluyendo los posibles problemas económicos del regreso.

Si quedan destinos disponibles, Amanda puede decidir entre:

- Organizar otro viaje.
- Quedarse tranquilamente en Salerno.

Actualmente, al existir únicamente un destino implementado, la historia continúa con la segunda opción.

### 6.9. Último encuentro con Miguel

Amanda vuelve a reunirse con Miguel en Salerno.

La conversación recupera las decisiones tomadas en el mirador y el plan futuro que eligieron.

### 6.10. Final del capítulo

Se registra la finalización de Eurotrip y se muestra la salud mental restante.

El capítulo 4 queda anunciado como siguiente capítulo, pero permanece deshabilitado hasta que se implemente.

---

## 7. Capítulo 4 — Operación Navidad

**Estado: pendiente de planificación definitiva.**

**Objetivo:** resolver los últimos asuntos pendientes de Amanda y regresar a Asturias por Navidad.

Será el último capítulo de la historia principal.

### 7.1. Propuesta de contenido

- Últimos asuntos universitarios.
- Preparativos para el regreso.
- Maleta de vuelta.
- Despedidas del grupo de amigos.
- Último encuentro con Miguel.
- Regreso a Asturias.
- Felicitación personalizada de amigo invisible.

Estas misiones son orientativas y podrán simplificarse o modificarse antes de comenzar su implementación.

### 7.2. Consecuencias anteriores

El último capítulo deberá recuperar algunas decisiones almacenadas durante el resto del juego.

Posibles referencias:

- Objetos seleccionados en la maleta inicial.
- Asignaturas Erasmus aceptadas.
- Resultado de la primera clase de Física.
- Viajes realizados.
- Recuerdos adquiridos.
- Resultado del regreso de la Costa Amalfitana.
- Conversaciones y planes pendientes con Miguel.

Se priorizarán consecuencias relevantes y fáciles de implementar.

### 7.3. Final

La aventura terminará con la vuelta de Amanda a Asturias y una felicitación personalizada de Marcelo.

El mensaje definitivo y la presentación visual se prepararán al desarrollar este capítulo.

La finalización de la historia podrá dejar abierta la posibilidad de futuras aventuras Erasmus.

---

## 8. Sistema de viajes y ampliaciones

El capítulo 3 está preparado para incorporar nuevos destinos sin modificar los capítulos anteriores.

Cada destino podrá incluir:

- Un mapa propio.
- Personajes e interacciones.
- Introducción narrativa.
- Misiones o minijuegos independientes.
- Decisiones específicas.
- Consecuencias persistentes.
- Regreso a Salerno.

TripManager mantiene un registro de destinos seleccionados y completados.

Los destinos ya completados no vuelven a ofrecerse durante la misma partida.

Cuando existan varios destinos disponibles, será posible realizar nuevas escapadas antes de finalizar Eurotrip.

La ampliación prioritaria, una vez terminada la historia principal, será Dolomitas.

---

## 9. Modelo de datos y consecuencias

### 9.1. Estado de partida

SaveManager centraliza el almacenamiento de los datos.

La estructura inicial utiliza el siguiente formato:

```javascript
{
    version: 2,

    chapter: 1,

    objective: "learningAgreement",

    scene: "RoomScene",

    player: {
        x: 480,
        y: 390
    },

    mentalHealth: 100,

    inventory: [],

    decisions: {},

    completedChapters: []
}
```

Clave de LocalStorage:

```text
erasmus-valley-save
```

### 9.2. Checkpoints

CheckpointManager almacena una copia independiente del estado de partida.

Clave de LocalStorage:

```text
erasmus-valley-checkpoint
```

Permite recuperar una misión tras Erasmus Over sin reiniciar toda la aventura.

### 9.3. Decisiones relevantes

| Identificador | Información almacenada |
| --- | --- |
| erasmus_spritz | Aceptación de la asignatura ficticia |
| erasmus_awakening | Aceptación de la asignatura ficticia |
| chapter2_class_attitude | Actitud ante el primer día de clase |
| chapter2_physics_score | Número de respuestas correctas de Física |
| chapter3_miguel_met | Encuentro inicial con Miguel |
| chapter3_selected_trip | Destino seleccionado |
| chapter3_completed_trips | Viajes completados |
| chapter3_last_completed_trip | Último viaje completado |
| chapter3_amalfi_budget | Resultado de la planificación del viaje |
| chapter3_miguel_mirador_response | Tono de la conversación con Miguel |
| chapter3_miguel_future_plan | Plan futuro elegido |
| chapter3_amalfi_return_progress | Progreso de la contrarreloj |
| chapter3_amalfi_return_result | Resultado del regreso |
| chapter3_next_plan | Decisión de viajar o quedarse en Salerno |

### 9.4. Consecuencias entre capítulos

| Decisión inicial | Consecuencia posterior |
| --- | --- |
| Llevar comida asturiana | Desbloquea un picnic más económico |
| Aceptar Termodinámica del Aperol Spritz | Conversación adicional con Miguel |
| Aceptar Mecánica de llegar a clase después de salir | Cinco segundos adicionales en la contrarreloj |
| Resultado de la clase de Física | Modifica la conversación en el mirador |
| Presupuesto restante | Determina si puede pagar el transporte alternativo |
| Comprar un recuerdo o hacer una foto | Modifica la conversación con Miguel |
| Elegir un plan con Miguel | Se recupera en el encuentro posterior |
| Perder el autobús y pedir dinero | Los amigos recuerdan la deuda al regresar |

Los capítulos posteriores podrán consultar estas decisiones sin modificar los sistemas que las generaron.

### 9.5. Consistencia de los guardados

Las recompensas, penalizaciones y cambios de progreso relacionados se deben guardar conjuntamente siempre que sea posible.

El estado de cada misión debe permitir:

- Continuar una partida tras recargar la página.
- Evitar recompensas duplicadas.
- Recuperar pruebas pendientes.
- Mantener las decisiones anteriores.
- Restaurar correctamente los checkpoints.

---

## 10. Estética y experiencia

### 10.1. Dirección visual

- Pixel art 2D.
- Vista cenital.
- Personajes con animaciones de movimiento en cuatro direcciones.
- Escenarios compactos.
- Interfaces coherentes con la estética general.
- HUD discreto con objetivo y salud mental.

### 10.2. Escenarios

| Escena | Localización |
| --- | --- |
| RoomScene | Habitación de Amanda en Asturias |
| AirportScene | Aeropuerto de salida |
| ApartmentScene | Piso en Salerno |
| StreetScene | Calles de Salerno |
| UniversityScene | Universidad |
| AmalfiScene | Costa Amalfitana |

Los escenarios pueden reutilizarse en distintos capítulos, modificando los personajes y las interacciones disponibles.

### 10.3. Controles

El juego admite teclado y controles táctiles.

Los diálogos, menús y minijuegos utilizan interfaces HTML y CSS, integradas con el escenario gestionado por Phaser.

La compatibilidad definitiva con dispositivos móviles se comprobará durante las pruebas finales.

### 10.4. Audio

La incorporación de música y efectos de sonido se considera una mejora opcional.

No es un requisito para completar la historia principal.

---

## 11. Tecnología y arquitectura

### 11.1. Tecnologías

- HTML5.
- CSS3.
- JavaScript.
- Phaser 3.90.0.
- LocalStorage.
- Git y GitHub.
- GitHub Pages.

El proyecto no requiere backend, base de datos ni proceso de compilación.

### 11.2. Organización del proyecto

```text
erasmus-valley/
├── assets/
│   ├── maps/
│   │   ├── chapter1/
│   │   ├── chapter2/
│   │   └── chapter3/
│   └── sprites/
├── js/
│   ├── chapters/
│   │   ├── chapter1/
│   │   │   ├── controllers/
│   │   │   ├── data/
│   │   │   └── minigames/
│   │   ├── chapter2/
│   │   │   ├── controllers/
│   │   │   └── data/
│   │   └── chapter3/
│   │       ├── controllers/
│   │       ├── data/
│   │       ├── managers/
│   │       └── minigames/
│   ├── entities/
│   ├── scenes/
│   ├── systems/
│   └── main.js
├── index.html
├── style.css
├── README.md
└── GAME_DESIGN.md
```

### 11.3. Responsabilidades

#### Escenarios

Gestionan los mapas, la cámara, las colisiones, el jugador, los NPC y el ciclo de vida de Phaser.

#### Entidades

Representan al jugador y los personajes no jugables.

#### Controladores

Gestionan la lógica narrativa y las misiones específicas de cada capítulo.

#### Datos

Contienen diálogos, interacciones, configuraciones, destinos, preguntas y recorridos de NPC.

#### Minijuegos

Gestionan las interfaces específicas de las distintas pruebas.

#### Sistemas

Contienen funcionalidades reutilizables e independientes de los capítulos.

### 11.4. Sistemas principales

| Componente | Responsabilidad |
| --- | --- |
| SaveManager | Guardado y recuperación de partidas |
| CheckpointManager | Captura y restauración de puntos de control |
| ObjectiveManager | Secuencia y texto de objetivos |
| ChapterProgressManager | Progreso entre capítulos |
| MentalHealthManager | Salud mental y consecuencias |
| HUDManager | Actualización de la interfaz de juego |
| DialogManager | Diálogos y decisiones |
| InteractionManager | Interacciones por proximidad |
| NPCMovementManager | Desplazamiento de personajes |
| SceneRegistry | Registro y consulta de escenarios |
| GameNavigation | Navegación entre escenarios |
| MenuManager | Menú principal |
| GameOverManager | Pantalla Erasmus Over y reintentos |
| ChapterJourneyManager | Presentación narrativa de viajes |
| ChapterCompleteManager | Pantallas de capítulo completado |
| TouchControls | Controles táctiles |
| SceneUtils | Utilidades comunes para escenarios |

### 11.5. Componentes de Eurotrip

| Componente | Responsabilidad |
| --- | --- |
| TripManager | Selección, inicio y finalización de viajes |
| Chapter3StreetController | Misiones de Eurotrip en Salerno |
| AmalfiController | Desarrollo del viaje a la Costa Amalfitana |
| AmalfiBudgetManager | Minijuego de planificación económica |
| AmalfiReturnManager | Contrarreloj y resultado del regreso |
| Chapter3EndingController | Finalización del capítulo 3 |

### 11.6. Principios de implementación

1. Separar los datos narrativos de la lógica.
2. Reutilizar sistemas existentes.
3. Evitar duplicar controladores e interfaces.
4. Mantener un estado de partida centralizado.
5. Gestionar las consecuencias mediante decisiones persistentes.
6. Comprobar cada funcionalidad antes de continuar.
7. Mantener una versión jugable del proyecto.
8. Priorizar una historia terminada frente a ampliaciones opcionales.

---

## 12. Plan de trabajo

### Etapa 1. Prototipo

- [x] Movimiento y animaciones.
- [x] Escenarios y colisiones.
- [x] Interacciones.
- [x] Diálogos y decisiones.

### Etapa 2. Capítulo 1

- [x] Learning Agreement.
- [x] Preparación de la maleta.
- [x] Facturación.
- [x] Control de seguridad.
- [x] Embarque.
- [x] Llegada a Salerno.
- [x] Final de capítulo.

### Etapa 3. Capítulo 2

- [x] Piso de Amanda.
- [x] Preparación para las clases.
- [x] Calles de Salerno.
- [x] Orientación y desplazamiento a la universidad.
- [x] Primera clase de Física.
- [x] Introducción de los amigos.
- [x] Primer plan grupal.
- [x] Final de capítulo.

### Etapa 4. Capítulo 3

- [x] Bloque 12.1: transición e introducción.
- [x] Bloque 12.2: reunión del grupo e introducción de Miguel.
- [x] Bloque 12.3: sistema de destinos.
- [x] Bloque 12.4: escenario de la Costa Amalfitana.
- [x] Bloque 12.5: planificación y presupuesto.
- [x] Bloque 12.6: conversación con Miguel.
- [x] Bloque 12.7: contrarreloj del último autobús.
- [x] Bloque 12.8: regreso a Salerno y final de capítulo.
- [x] Movimiento dinámico de NPC.
- [x] Automatización del inicio del presupuesto.
- [x] Automatización de la finalización de la contrarreloj.

### Etapa 5. Capítulo 4

- [ ] Planificación definitiva de las misiones.
- [ ] Transición desde el capítulo 3.
- [ ] Implementación de las misiones finales.
- [ ] Consecuencias y recuerdos de capítulos anteriores.
- [ ] Despedidas.
- [ ] Regreso a Asturias.
- [ ] Felicitación personalizada.
- [ ] Final del videojuego.

### Etapa 6. Pruebas y publicación

- [ ] Partida completa desde el capítulo 1.
- [ ] Comprobación de decisiones alternativas.
- [ ] Pruebas de guardado y recuperación.
- [ ] Pruebas de Erasmus Over.
- [ ] Ajustes de dificultad.
- [ ] Pruebas en dispositivos móviles.
- [ ] Revisión de recursos y licencias.
- [ ] Publicación de la versión final en GitHub Pages.

### Ampliaciones opcionales

- [ ] Viaje a Dolomitas.
- [ ] Viaje a Albania.
- [ ] Viaje a Budapest.
- [ ] Viaje a Bratislava.
- [ ] Música y efectos de sonido.
- [ ] Mejoras visuales y narrativas adicionales.

---

## 13. Plan de pruebas

### Funcionalidad general

- [x] Movimiento e interacciones.
- [x] Sistema de objetivos.
- [x] Diálogos y decisiones.
- [x] Salud mental.
- [x] Guardado y checkpoints.
- [x] Transiciones entre los capítulos 1, 2 y 3.
- [ ] Transición al capítulo 4.
- [ ] Finalización completa del videojuego.

### Consecuencias persistentes

- [x] Recuperación del inventario de capítulos anteriores.
- [x] Opciones de presupuesto condicionadas por la maleta.
- [x] Conversaciones condicionadas por las asignaturas.
- [x] Tiempo adicional condicionado por el Learning Agreement.
- [x] Conversaciones condicionadas por la puntuación de Física.
- [x] Consecuencias económicas del viaje.
- [x] Recuerdos de las decisiones sobre Miguel.
- [ ] Recuperación de recuerdos durante el capítulo final.

### Costa Amalfitana

- [x] Selección e inicio del viaje.
- [x] Planificación automática tras la conversación.
- [x] Validación del presupuesto.
- [x] Movimiento de NPC.
- [x] Aviso individual a los amigos.
- [x] Desplazamiento de los NPC hacia la parada.
- [x] Finalización automática de la contrarreloj.
- [x] Resultados alternativos al perder el autobús.
- [x] Regreso a Salerno.
- [x] Registro del viaje completado.
- [x] Finalización del capítulo.

### Pruebas finales pendientes

- [ ] Completar una partida de principio a fin.
- [ ] Verificar que todas las misiones se pueden finalizar.
- [ ] Revisar partidas con decisiones diferentes.
- [ ] Comprobar que no existen recompensas duplicadas.
- [ ] Revisar el comportamiento tras recargar la página.
- [ ] Comprobar la recuperación de checkpoints.
- [ ] Revisar controles táctiles y adaptación de pantalla.
- [ ] Probar la versión desplegada en GitHub Pages.

Las comprobaciones marcadas como completadas corresponden a las funcionalidades implementadas y probadas durante su desarrollo. No sustituyen las pruebas de regresión de la versión final.

---

## 14. Control de versiones y recursos

### 14.1. Organización de ramas

- main: versión estable del proyecto.
- feature/chapter-2: desarrollo del capítulo 2.
- feature/chapter-3: desarrollo del capítulo 3.
- feature/chapter-4: rama prevista para el último capítulo.

Cada rama de desarrollo se integra en main una vez completadas y comprobadas sus funcionalidades.

### 14.2. Commits

Los mensajes de commit se escriben en español siguiendo una estructura basada en Conventional Commits.

Ejemplos:

```text
feat: implementar sistema de selección de viajes
fix: automatizar el regreso a Salerno
refactor: reorganizar controladores de misiones
docs: actualizar documentación del proyecto
```

### 14.3. Recursos gráficos

Los recursos visuales deben mantener una estética pixel art coherente.

En caso de incorporar recursos externos, se comprobarán sus licencias y se documentará su atribución cuando corresponda.

---

## 15. Estado actual del proyecto

| Elemento | Estado |
| --- | --- |
| Sistemas generales | Implementados |
| Capítulo 1 — Rumbo a Salerno | Completado |
| Capítulo 2 — Supervivencia: Primeros días | Completado |
| Capítulo 3 — Eurotrip | Completado |
| Costa Amalfitana | Completada |
| Destinos adicionales | Pendientes |
| Capítulo 4 — Operación Navidad | Pendiente |
| Pruebas finales | Pendientes |
| Publicación definitiva | Pendiente |

La prioridad actual es terminar el capítulo 4 y garantizar que Erasmus Valley pueda jugarse desde el inicio hasta su final.

Los viajes adicionales y otras ampliaciones se desarrollarán posteriormente, siempre que quede tiempo disponible.