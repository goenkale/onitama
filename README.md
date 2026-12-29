# Onitama · Ninjas y samuráis

Un duelo de estrategia para navegador basado en el tablero casero de cartón. Los maestros se reconocen por el retrato y los discípulos por los nunchakus. El tablero conserva las dos pagodas y los once patrones de movimiento dibujados a mano. Los nombres e ilustraciones de las cartas identifican los saltos de esta versión.

## Jugar

Abre `index.html` junto a los demás archivos del proyecto en un navegador moderno. El juego funciona sin servidor, sin cuenta y sin conexión. También se puede servir directamente desde la raíz de un alojamiento estático.

La primera partida empieza con los samuráis contra la IA media. El botón **+** permite escoger la dificultad, jugar en cualquiera de los dos bandos o enfrentar a dos personas en la misma pantalla. En este último modo se puede girar el tablero al cambiar de turno.

Con **dos jugadores**, la reserva sigue a quien tiene el turno. Vista desde los samuráis, queda abajo a la derecha para ellos y arriba a la izquierda para los ninjas. Si el tablero gira, quien juega siempre tiene sus dos cartas abajo y la reserva a su derecha.

En **Cartas de la partida** se pueden elegir cinco cartas concretas o dejar que el juego saque cinco al azar. El reparto inicial de demostración es Tigre y Mono para los samuráis, Dragón y Grulla para los ninjas, y Zorro en la reserva.

## Reglas y controles

- Ganas si capturas al maestro rival con cualquier ficha o llevas tu maestro al templo del otro bando.
- Toca una ficha y uno de los destinos marcados. También puedes arrastrarla o empezar por escoger una carta. El centro hueco de la carta es el origen. Cada cuadro lleno es un destino, orientado igual que el tablero.
- Se puede saltar sobre otras piezas. Si caes sobre un rival, lo capturas. No puedes caer sobre una ficha de tu bando.
- A la derecha de tus dos cartas está la **reserva**. El candado indica que puedes consultarla, pero aún no jugarla. Al terminar el turno intercambias la carta usada por la de reserva. Podrás usar la que recibes en tu siguiente turno.
- Si dos cartas sirven para la misma jugada, eliges cuál entregar. Si ninguna permite mover, intercambias una y pasas.
- Las cartas del lado opuesto están giradas 180° como en una mesa. El diagrama coincide con las direcciones del tablero. Toca una ficha rival para consultar sus destinos o una carta rival para ampliarla. **Pista** propone una jugada sin ejecutarla.
- **Deshacer** vuelve al último turno humano. **Historial** permite explorar las posiciones. Las coordenadas se leen desde los samuráis, con A1 abajo a la izquierda.
- Con teclado, usa el tabulador, las flechas, Intro, las teclas 1 y 2 para las cartas y Esc para cancelar.

La partida se guarda en el almacenamiento local cuando el navegador lo permite. Se recupera al abrir la misma dirección en ese navegador. No se envían datos a ningún servidor.

## Desarrollo

El juego usa HTML, CSS y JavaScript sin dependencias externas. El motor y la IA están en `motor.js`. Los controles, el sonido y el historial están en `juego.js`. Los archivos visuales y las fuentes con sus licencias están en `assets/`.

Para ejecutar las pruebas o generar un único HTML portátil se puede usar Node.js 18 o posterior.

```sh
node --test
node compilar.mjs
```

El segundo comando genera `Onitama.html` en la carpeta actual. Admite una ruta de salida como argumento opcional. La versión portátil incluye el tablero, las fichas, las cartas, las fuentes y el código de la IA.

Adaptación personal de la versión casera. Las ilustraciones y efectos de sonido son propios de esta adaptación. No se utiliza la fotografía como recurso del juego.
