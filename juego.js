// =====================================================================
//  DEFENSA MATEMÁTICA - Versión con 3 niveles seleccionables
//  Programación estructurada: funciones, arreglos de objetos literales,
//  condicionales if/else y bucles for. Sin clases.
// =====================================================================


// ---------------------------------------------------------------------
// 1. CONSTANTES (valores que nunca cambian durante el juego)
// ---------------------------------------------------------------------
const ANCHO = 800;                 // ancho del lienzo en píxeles
const ALTO = 600;                  // alto del lienzo en píxeles
const FUENTE = "'Courier New', monospace";

const CANTIDAD_ESTRELLAS = 80;     // cuántas estrellas hay en el fondo
const PIXEL_METEORITO = 7;         // tamaño de cada "pixel" del meteorito
const TAM_METEORITO = 126;         // 18 filas x 7 píxeles = 126 de ancho y alto
const MAX_DIGITOS = 3;             // máximo de dígitos que se pueden escribir
const PUNTOS_POR_ACIERTO = 10;     // puntos que se ganan al destruir un meteorito
const VIDAS_INICIALES = 3;

// Posición de la nave (esquina superior izquierda de su dibujo)
const PIXEL_NAVE = 5;              // cada "pixel" de la nave mide 5x5
const NAVE_X = 368;                // 13 columnas x 5 = 65 de ancho -> centrada en 400
const NAVE_Y = 530;                // 12 filas x 5 = 60 de alto -> llega casi al borde

// Posición del visor (consola) donde se escribe la respuesta
const VISOR_X = 470;
const VISOR_Y = 532;
const VISOR_ANCHO = 240;
const VISOR_ALTO = 58;

// Arreglo de objetos literales: un objeto por cada nivel del juego.
// "intervalo" = segundos entre meteoritos, "velocidad" = píxeles que cae por segundo.
// A mayor dificultad de las operaciones, damos un poco más de tiempo para resolverlas.
const niveles = [
  {
    nombre: "BÁSICO",
    descripcion: "SUMAS Y RESTAS DEL 1 AL 20",
    intervalo: 2.5,
    velocidad: 50
  },
  {
    nombre: "INTERMEDIO",
    descripcion: "SUMAS, RESTAS (10-60) Y MULTIPLICACIONES",
    intervalo: 3.0,
    velocidad: 50
  },
  {
    nombre: "AVANZADO",
    descripcion: "TABLAS HASTA 12, DIVISIONES Y COMBINADAS",
    intervalo: 3.5,
    velocidad: 45
  }
];


// ---------------------------------------------------------------------
// 2. DIBUJOS PIXEL ART (cada letra representa un color de la paleta)
//    El punto "." significa casillero vacío (no se dibuja nada).
// ---------------------------------------------------------------------

// Nave espacial: 13 columnas x 12 filas
const matrizNave = [
  "......W......",
  ".....GWG.....",
  ".....GWG.....",
  "....GGCGG....",
  "....GACAG....",
  "...GGACAGG...",
  "..GGAAAAAGG..",
  ".GGGAAAAAGGG.",
  "GGGAAAAAAAGGG",
  "GRGAAGGGAAGRG",
  "RR.GGNNNGG.RR",
  "R...NN.NN...R"
];
const paletaNave = {
  W: "#ffffff",   // blanco (punta)
  G: "#9aa0b4",   // gris metal
  A: "#2f6fe0",   // azul del casco
  C: "#00f0ff",   // cian de la cabina
  R: "#e03a3a",   // rojo de las alas
  N: "#ffa020"    // naranja del fuego del motor
};

// Meteorito: 18 columnas x 18 filas
const matrizMeteorito = [
  "......BBBBBB......",
  "....BBMMMMMMBB....",
  "..BBMMCCMMMMMMBB..",
  ".BBMMCCMMMMOOMMBB.",
  ".BMMMCMMMMOOOMMMB.",
  "BBMMMMMMMMMMMMMMBB",
  "BMMMOOMMMMMMMMMMMB",
  "BMMOOOMMMMMMMCCMMB",
  "BMMMOOMMMMMMMCMMMB",
  "BMMMMMMMMMMMMMMMMB",
  "BMMMMMMOOMMMMMMMMB",
  "BBMMMMOOOMMMMMMMBB",
  "BBMMMMMOOMMMMMMMBB",
  ".BMMMMMMMMMMMMMMB.",
  ".BBMMMMMMMMMMMMBB.",
  "..BBMMMMMMMMMMBB..",
  "....BBMMMMMMBB....",
  "......BBBBBB......"
];
const paletaMeteorito = {
  B: "#3b1a0e",   // borde oscuro marcado
  M: "#8b4a2b",   // marrón medio
  C: "#d9724a",   // rojizo claro (luz)
  O: "#5e2f1b"    // marrón oscuro (cráteres)
};

// Corazón de vida: 7 columnas x 6 filas
const matrizCorazon = [
  ".RR.RR.",
  "RWRRRRR",
  "RRRRRRR",
  ".RRRRR.",
  "..RRR..",
  "...R..."
];
const paletaCorazonLleno = { R: "#ff2850", W: "#ffb0c0" };
const paletaCorazonVacio = { R: "#3a3a4a", W: "#3a3a4a" };


// ---------------------------------------------------------------------
// 3. VARIABLES GLOBALES (cambian mientras se juega)
// ---------------------------------------------------------------------
let lienzo;                        // el elemento <canvas>
let ctx;                           // el "pincel" para dibujar en el lienzo

let estado = "inicio";             // "inicio", "menu", "jugando" o "gameover"
let nivelSeleccionado = 0;         // opción resaltada en el menú (0, 1 o 2)
let nivelActual = 0;               // nivel que se está jugando (índice en "niveles")

let puntaje = 0;
let vidas = VIDAS_INICIALES;
let respuestaEscrita = "";         // dígitos que el jugador ha escrito
let textoError = "";               // número fallado que se muestra en rojo
let tiempoError = 0;               // segundos que le quedan al parpadeo rojo
let temporizadorMeteorito = 0;     // cuenta el tiempo para crear el siguiente
let tiempoGlobal = 0;              // segundos totales (sirve para el parpadeo)
let tiempoAnterior = 0;            // marca de tiempo del fotograma anterior

let estrellas = [];                // arreglo de objetos {x, y, tamano, velocidad}
let meteoritos = [];               // arreglo de objetos {x, y, ancho, alto, texto, resultado}
let rayos = [];                    // arreglo de objetos {x0, y0, x1, y1, tiempo}


// ---------------------------------------------------------------------
// 4. FUNCIONES AUXILIARES
// ---------------------------------------------------------------------

// Devuelve un número entero aleatorio entre "minimo" y "maximo" (ambos incluidos).
// Parámetros: minimo (número), maximo (número).
function numeroAleatorio(minimo, maximo) {
  return Math.floor(Math.random() * (maximo - minimo + 1)) + minimo;
}

// Indica si el texto recibido es un solo dígito del 0 al 9.
// Parámetros: tecla (texto que viene de event.key). Devuelve true o false.
function esDigito(tecla) {
  return tecla.length === 1 && "0123456789".includes(tecla);
}

// Devuelve true en la mitad de cada segundo y false en la otra mitad.
// Sirve para que los textos parpadeen. No recibe parámetros.
function parpadeo() {
  return Math.floor(tiempoGlobal * 2) % 2 === 0;
}

// Igual que parpadeo(), pero alterna mucho más rápido (5 veces por segundo).
// Se usa para el parpadeo rojo del error. No recibe parámetros.
function parpadeoRapido() {
  return Math.floor(tiempoGlobal * 10) % 2 === 0;
}

// Dibuja un texto en el lienzo con una posición y estilo dados.
// Parámetros: texto, x, y (posición), tamano (px), color, alineacion
// ("left", "center" o "right").
function escribirTexto(texto, x, y, tamano, color, alineacion) {
  ctx.font = "bold " + tamano + "px " + FUENTE;
  ctx.fillStyle = color;
  ctx.textAlign = alineacion;
  ctx.textBaseline = "middle";
  ctx.fillText(texto, x, y);
}


// ---------------------------------------------------------------------
// 5. FONDO DE ESTRELLAS
// ---------------------------------------------------------------------

// Crea las estrellas iniciales con posición, tamaño y velocidad aleatorios
// y las guarda en el arreglo "estrellas". No recibe parámetros.
function crearEstrellas() {
  estrellas = [];
  for (let i = 0; i < CANTIDAD_ESTRELLAS; i++) {
    estrellas.push({
      x: numeroAleatorio(0, ANCHO),
      y: numeroAleatorio(0, ALTO),
      tamano: numeroAleatorio(2, 4),       // las más grandes se ven más cerca
      velocidad: numeroAleatorio(10, 40)   // píxeles por segundo
    });
  }
}

// Mueve cada estrella hacia abajo. Si sale por abajo, reaparece arriba.
// Parámetros: dt (segundos transcurridos desde el fotograma anterior).
function actualizarEstrellas(dt) {
  for (let i = 0; i < estrellas.length; i++) {
    estrellas[i].y += estrellas[i].velocidad * dt;
    if (estrellas[i].y > ALTO) {
      estrellas[i].y = 0;
      estrellas[i].x = numeroAleatorio(0, ANCHO);
    }
  }
}

// Pinta el espacio oscuro y todas las estrellas cuadradas.
// No recibe parámetros.
function dibujarFondo() {
  ctx.fillStyle = "#05050f";
  ctx.fillRect(0, 0, ANCHO, ALTO);

  for (let i = 0; i < estrellas.length; i++) {
    let estrella = estrellas[i];
    // El color depende del tamaño: más grande = más brillante
    if (estrella.tamano === 2) {
      ctx.fillStyle = "#4a4a6a";
    } else if (estrella.tamano === 3) {
      ctx.fillStyle = "#8888aa";
    } else {
      ctx.fillStyle = "#ffffff";
    }
    ctx.fillRect(Math.floor(estrella.x), Math.floor(estrella.y), estrella.tamano, estrella.tamano);
  }
}


// ---------------------------------------------------------------------
// 6. DIBUJO PIXEL ART
// ---------------------------------------------------------------------

// Dibuja una imagen pixel art a partir de una matriz de textos.
// Recorre cada fila y cada columna; por cada letra que no sea "." pinta un
// cuadradito del color que le corresponde en la paleta.
// Parámetros: matriz (arreglo de textos), paleta (letra -> color),
// x, y (esquina superior izquierda) y tamanoPixel (lado de cada cuadradito).
function dibujarMatriz(matriz, paleta, x, y, tamanoPixel) {
  for (let fila = 0; fila < matriz.length; fila++) {
    for (let columna = 0; columna < matriz[fila].length; columna++) {
      let letra = matriz[fila][columna];
      if (letra !== ".") {
        ctx.fillStyle = paleta[letra];
        ctx.fillRect(x + columna * tamanoPixel, y + fila * tamanoPixel, tamanoPixel, tamanoPixel);
      }
    }
  }
}

// Dibuja la nave defensora en la parte inferior central. No recibe parámetros.
function dibujarNave() {
  dibujarMatriz(matrizNave, paletaNave, NAVE_X, NAVE_Y, PIXEL_NAVE);
}

// Dibuja un meteorito con un recuadro oscuro al centro que contiene su operación.
// Si la operación es larga (más de 7 caracteres), usa una letra un poco más
// pequeña para que siempre quepa dentro del recuadro.
// Parámetros: meteorito (objeto con x, y, ancho, alto y texto).
function dibujarMeteorito(meteorito) {
  let x = Math.floor(meteorito.x);
  let y = Math.floor(meteorito.y);
  dibujarMatriz(matrizMeteorito, paletaMeteorito, x, y, PIXEL_METEORITO);

  // Recuadro oscuro centrado dentro del meteorito
  let cajaAncho = 108;
  let cajaAlto = 36;
  let cajaX = x + (meteorito.ancho - cajaAncho) / 2;
  let cajaY = y + (meteorito.alto - cajaAlto) / 2;
  ctx.fillStyle = "#ffcc66";                                  // borde del recuadro
  ctx.fillRect(cajaX - 2, cajaY - 2, cajaAncho + 4, cajaAlto + 4);
  ctx.fillStyle = "#0a0a14";                                  // fondo oscuro
  ctx.fillRect(cajaX, cajaY, cajaAncho, cajaAlto);

  // Tamaño de letra según el largo de la operación
  let tamanoLetra = 20;
  if (meteorito.texto.length > 7) {
    tamanoLetra = 16;
  }

  // Operación matemática bien visible
  escribirTexto(meteorito.texto, x + meteorito.ancho / 2, y + meteorito.alto / 2 + 1, tamanoLetra, "#ffffff", "center");
}

// Dibuja un corazón pixel art (lleno o vacío).
// Parámetros: x, y (posición) y lleno (true = vida disponible, false = vida perdida).
function dibujarCorazon(x, y, lleno) {
  if (lleno) {
    dibujarMatriz(matrizCorazon, paletaCorazonLleno, x, y, 4);
  } else {
    dibujarMatriz(matrizCorazon, paletaCorazonVacio, x, y, 4);
  }
}

// Dibuja un rayo láser pixelado formado por cuadraditos entre dos puntos.
// Parámetros: rayo (objeto con x0, y0 = origen y x1, y1 = destino).
function dibujarRayo(rayo) {
  let pasos = 24;
  for (let i = 0; i <= pasos; i++) {
    // Punto intermedio entre el origen y el destino, ajustado a una cuadrícula de 4 px
    let px = Math.round((rayo.x0 + (rayo.x1 - rayo.x0) * i / pasos) / 4) * 4;
    let py = Math.round((rayo.y0 + (rayo.y1 - rayo.y0) * i / pasos) / 4) * 4;
    ctx.fillStyle = "#00e5ff";            // resplandor cian
    ctx.fillRect(px - 4, py - 4, 8, 8);
    ctx.fillStyle = "#ffffff";            // centro blanco
    ctx.fillRect(px - 2, py - 2, 4, 4);
  }
}


// ---------------------------------------------------------------------
// 7. INTERFAZ (HUD y visor)
// ---------------------------------------------------------------------

// Dibuja la barra superior: nivel, puntaje y 3 corazones de vida.
// No recibe parámetros (usa las variables globales nivelActual, puntaje y vidas).
function dibujarHUD() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
  ctx.fillRect(0, 0, ANCHO, 44);
  ctx.fillStyle = "#3a3a6a";
  ctx.fillRect(0, 44, ANCHO, 2);

  let textoNivel = "NIVEL " + (nivelActual + 1) + ": " + niveles[nivelActual].nombre;
  escribirTexto(textoNivel, 14, 23, 16, "#00e5ff", "left");
  escribirTexto("PUNTAJE: " + puntaje, 410, 23, 18, "#ffe14d", "center");
  escribirTexto("VIDAS:", 560, 23, 18, "#ffffff", "left");

  // Un corazón por cada una de las 3 vidas posibles
  for (let i = 0; i < VIDAS_INICIALES; i++) {
    dibujarCorazon(660 + i * 36, 10, i < vidas);
  }
}

// Dibuja el visor tipo consola retro con los dígitos que escribe el jugador.
// Si hay error, el visor se pinta en rojo y parpadea. No recibe parámetros.
function dibujarVisor() {
  let enError = tiempoError > 0 && parpadeoRapido();

  // Marco exterior
  ctx.fillStyle = enError ? "#ff3333" : "#6a6a8a";
  ctx.fillRect(VISOR_X - 6, VISOR_Y - 6, VISOR_ANCHO + 12, VISOR_ALTO + 12);

  // Pantalla interior
  if (tiempoError > 0) {
    ctx.fillStyle = enError ? "#5a0000" : "#1a0000";
  } else {
    ctx.fillStyle = "#001a0a";
  }
  ctx.fillRect(VISOR_X, VISOR_Y, VISOR_ANCHO, VISOR_ALTO);

  // Etiqueta pequeña
  escribirTexto("RESPUESTA", VISOR_X + 8, VISOR_Y + 11, 12, tiempoError > 0 ? "#ff6666" : "#2a9a4a", "left");

  // Dígitos escritos (o el número fallado, en rojo, durante el error)
  if (tiempoError > 0) {
    escribirTexto(textoError, VISOR_X + 12, VISOR_Y + 38, 28, "#ff3333", "left");
  } else {
    let cursor = parpadeo() ? "_" : " ";
    escribirTexto(respuestaEscrita + cursor, VISOR_X + 12, VISOR_Y + 38, 28, "#33ff66", "left");
  }
}


// ---------------------------------------------------------------------
// 8. GENERADORES DE OPERACIONES
//    Cada función devuelve un objeto literal {texto, resultado}.
// ---------------------------------------------------------------------

// Suma de dos números aleatorios entre minimo y maximo.
// Parámetros: minimo, maximo (límites de cada número).
function generarSuma(minimo, maximo) {
  let a = numeroAleatorio(minimo, maximo);
  let b = numeroAleatorio(minimo, maximo);
  return { texto: a + " + " + b, resultado: a + b };
}

// Resta de dos números aleatorios. Si el primero es menor que el segundo,
// los intercambia para que el resultado nunca sea negativo.
// Parámetros: minimo, maximo (límites de cada número).
function generarResta(minimo, maximo) {
  let a = numeroAleatorio(minimo, maximo);
  let b = numeroAleatorio(minimo, maximo);
  if (a < b) {
    let auxiliar = a;
    a = b;
    b = auxiliar;
  }
  return { texto: a + " - " + b, resultado: a - b };
}

// Multiplicación de dos números aleatorios entre minimo y maximo.
// Parámetros: minimo, maximo (límites de cada factor).
function generarMultiplicacion(minimo, maximo) {
  let a = numeroAleatorio(minimo, maximo);
  let b = numeroAleatorio(minimo, maximo);
  return { texto: a + " × " + b, resultado: a * b };
}

// División EXACTA (sin decimales): primero elegimos divisor y cociente y
// después calculamos el dividendo multiplicándolos.
// Parámetros: minimo, maximo (límites del divisor y del cociente).
function generarDivision(minimo, maximo) {
  let divisor = numeroAleatorio(minimo, maximo);
  let cociente = numeroAleatorio(minimo, maximo);
  let dividendo = divisor * cociente;
  return { texto: dividendo + " ÷ " + divisor, resultado: cociente };
}

// Operación combinada con suma: a + b × c  (la multiplicación se resuelve primero).
// No recibe parámetros.
function generarCombinadaSuma() {
  let a = numeroAleatorio(1, 30);
  let b = numeroAleatorio(2, 9);
  let c = numeroAleatorio(2, 9);
  return { texto: a + " + " + b + " × " + c, resultado: a + b * c };
}

// Operación combinada con resta: a - b × c.
// Elegimos "a" mayor o igual que b × c para que el resultado nunca sea negativo.
// No recibe parámetros.
function generarCombinadaResta() {
  let b = numeroAleatorio(2, 9);
  let c = numeroAleatorio(2, 9);
  let producto = b * c;
  let a = numeroAleatorio(producto, Math.min(99, producto + 30));
  return { texto: a + " - " + b + " × " + c, resultado: a - producto };
}

// Nivel 1 (BÁSICO): suma o resta con números del 1 al 20. No recibe parámetros.
function generarOperacionNivel1() {
  if (numeroAleatorio(0, 1) === 0) {
    return generarSuma(1, 20);
  } else {
    return generarResta(1, 20);
  }
}

// Nivel 2 (INTERMEDIO): suma (10-50), resta (10-60) o multiplicación (2-9).
// No recibe parámetros.
function generarOperacionNivel2() {
  let tipo = numeroAleatorio(1, 3);
  if (tipo === 1) {
    return generarSuma(10, 50);
  } else if (tipo === 2) {
    return generarResta(10, 60);
  } else {
    return generarMultiplicacion(2, 9);
  }
}

// Nivel 3 (AVANZADO): multiplicación (2-12), división exacta (2-12)
// y operaciones combinadas con suma o resta. No recibe parámetros.
function generarOperacionNivel3() {
  let tipo = numeroAleatorio(1, 4);
  if (tipo === 1) {
    return generarMultiplicacion(2, 12);
  } else if (tipo === 2) {
    return generarDivision(2, 12);
  } else if (tipo === 3) {
    return generarCombinadaSuma();
  } else {
    return generarCombinadaResta();
  }
}

// Elige qué generador usar según el nivel que se está jugando.
// No recibe parámetros (usa la variable global nivelActual).
function generarOperacion() {
  if (nivelActual === 0) {
    return generarOperacionNivel1();
  } else if (nivelActual === 1) {
    return generarOperacionNivel2();
  } else {
    return generarOperacionNivel3();
  }
}


// ---------------------------------------------------------------------
// 9. LÓGICA DEL JUEGO
// ---------------------------------------------------------------------

// Crea un meteorito nuevo arriba de la pantalla en una posición X aleatoria
// y lo agrega al arreglo "meteoritos". Intenta no encimarse con otro meteorito
// que acaba de aparecer. No recibe parámetros.
function crearMeteorito() {
  let operacion = generarOperacion();
  let x = 0;
  let libre = false;
  let intentos = 0;

  while (!libre && intentos < 10) {
    x = numeroAleatorio(0, ANCHO - TAM_METEORITO);
    libre = true;
    for (let i = 0; i < meteoritos.length; i++) {
      // Solo importan los meteoritos que siguen cerca de la parte superior
      if (meteoritos[i].y < 150 && Math.abs(meteoritos[i].x - x) < TAM_METEORITO + 10) {
        libre = false;
      }
    }
    intentos++;
  }

  meteoritos.push({
    x: x,
    y: -TAM_METEORITO,
    ancho: TAM_METEORITO,
    alto: TAM_METEORITO,
    texto: operacion.texto,
    resultado: operacion.resultado
  });
}

// Se ejecuta al presionar Enter durante el juego. Busca un meteorito cuya
// respuesta coincida con lo escrito. Si lo encuentra: dispara el láser, lo
// elimina y suma puntos. Si no, activa el parpadeo rojo. No recibe parámetros.
function dispararRespuesta() {
  if (respuestaEscrita === "") {
    return;   // no hay nada escrito, no hacemos nada
  }

  let numero = parseInt(respuestaEscrita);
  let indice = -1;

  // Buscamos coincidencias; si hay varias, elegimos el meteorito más abajo (el más urgente)
  for (let i = 0; i < meteoritos.length; i++) {
    if (meteoritos[i].resultado === numero) {
      if (indice === -1 || meteoritos[i].y > meteoritos[indice].y) {
        indice = i;
      }
    }
  }

  if (indice !== -1) {
    // ACIERTO: el láser sale de la punta de la nave hacia el centro del meteorito
    let objetivo = meteoritos[indice];
    rayos.push({
      x0: NAVE_X + 6 * PIXEL_NAVE + PIXEL_NAVE / 2,
      y0: NAVE_Y,
      x1: objetivo.x + objetivo.ancho / 2,
      y1: objetivo.y + objetivo.alto / 2,
      tiempo: 0.15
    });
    meteoritos.splice(indice, 1);       // quitamos el meteorito del arreglo
    puntaje += PUNTOS_POR_ACIERTO;
  } else {
    // ERROR: guardamos lo escrito para mostrarlo en rojo un instante
    textoError = respuestaEscrita;
    tiempoError = 0.5;
  }

  respuestaEscrita = "";                // en ambos casos el visor se limpia
}

// Reinicia TODAS las variables y empieza una partida en el nivel indicado
// (sin recargar la página).
// Parámetros: indiceNivel (0 = básico, 1 = intermedio, 2 = avanzado).
function iniciarJuego(indiceNivel) {
  nivelActual = indiceNivel;
  puntaje = 0;
  vidas = VIDAS_INICIALES;
  respuestaEscrita = "";
  textoError = "";
  tiempoError = 0;
  meteoritos = [];
  rayos = [];
  temporizadorMeteorito = niveles[nivelActual].intervalo;   // el primer meteorito sale de inmediato
  estado = "jugando";
}

// Actualiza todo lo que se mueve durante la partida: crea meteoritos,
// los hace caer, quita vidas, avanza los rayos y el parpadeo de error.
// Usa el intervalo y la velocidad del nivel actual.
// Parámetros: dt (segundos transcurridos desde el fotograma anterior).
function actualizarJuego(dt) {
  let intervalo = niveles[nivelActual].intervalo;
  let velocidad = niveles[nivelActual].velocidad;

  // 1) Crear un meteorito nuevo cada cierto tiempo
  temporizadorMeteorito += dt;
  if (temporizadorMeteorito >= intervalo) {
    crearMeteorito();
    temporizadorMeteorito = 0;
  }

  // 2) Mover los meteoritos hacia abajo (recorremos al revés para poder borrar)
  for (let i = meteoritos.length - 1; i >= 0; i--) {
    meteoritos[i].y += velocidad * dt;

    // ¿Llegó al borde inferior? Desaparece y se pierde una vida
    if (meteoritos[i].y + meteoritos[i].alto >= ALTO) {
      meteoritos.splice(i, 1);
      vidas--;
    }
  }

  // 3) Reducir el tiempo de vida de los rayos y borrar los que terminaron
  for (let i = rayos.length - 1; i >= 0; i--) {
    rayos[i].tiempo -= dt;
    if (rayos[i].tiempo <= 0) {
      rayos.splice(i, 1);
    }
  }

  // 4) Avanzar el parpadeo rojo del visor
  if (tiempoError > 0) {
    tiempoError -= dt;
  }

  // 5) ¿Se acabaron las vidas? Fin del juego
  if (vidas <= 0) {
    vidas = 0;
    estado = "gameover";
  }
}


// ---------------------------------------------------------------------
// 10. PANTALLAS
// ---------------------------------------------------------------------

// Dibuja la pantalla de inicio: título retro, instrucciones y texto parpadeante.
// No recibe parámetros.
function dibujarPantallaInicio() {
  // Título con sombra (se escribe dos veces con un pequeño desplazamiento)
  escribirTexto("DEFENSA", 404, 124, 64, "#7a1f1f", "center");
  escribirTexto("DEFENSA", 400, 120, 64, "#ff4d4d", "center");
  escribirTexto("MATEMÁTICA", 404, 204, 64, "#1f4a7a", "center");
  escribirTexto("MATEMÁTICA", 400, 200, 64, "#4dc3ff", "center");

  escribirTexto("3 NIVELES DISPONIBLES", 400, 262, 18, "#ffe14d", "center");

  dibujarNave();

  escribirTexto("ESCRIBE EL RESULTADO Y PRESIONA ENTER PARA DISPARAR", 400, 380, 16, "#aaaacc", "center");
  escribirTexto("BORRA CON BACKSPACE", 400, 404, 16, "#aaaacc", "center");

  if (parpadeo()) {
    escribirTexto("PRESIONA ENTER PARA INICIAR", 400, 470, 28, "#ffffff", "center");
  }
}

// Dibuja el menú de selección de nivel. El nivel resaltado (nivelSeleccionado)
// se muestra con borde amarillo y una flecha parpadeante. No recibe parámetros.
function dibujarPantallaMenu() {
  escribirTexto("SELECCIONA UN NIVEL", 404, 74, 40, "#1f4a7a", "center");
  escribirTexto("SELECCIONA UN NIVEL", 400, 70, 40, "#4dc3ff", "center");

  for (let i = 0; i < niveles.length; i++) {
    let y = 130 + i * 110;
    let seleccionado = (i === nivelSeleccionado);

    // Marco y fondo de la tarjeta del nivel
    ctx.fillStyle = seleccionado ? "#ffe14d" : "#3a3a6a";
    ctx.fillRect(100, y, 600, 90);
    ctx.fillStyle = "#0a0a1e";
    ctx.fillRect(104, y + 4, 592, 82);

    // Nombre y descripción
    let colorTitulo = seleccionado ? "#ffe14d" : "#aaaacc";
    let colorDescripcion = seleccionado ? "#ffffff" : "#7777aa";
    escribirTexto((i + 1) + ". " + niveles[i].nombre, 130, y + 30, 26, colorTitulo, "left");
    escribirTexto(niveles[i].descripcion, 130, y + 64, 16, colorDescripcion, "left");

    // Flecha parpadeante junto al nivel seleccionado
    if (seleccionado && parpadeo()) {
      escribirTexto(">", 90, y + 45, 34, "#ffe14d", "right");
    }
  }

  escribirTexto("FLECHAS ARRIBA/ABAJO + ENTER  O PRESIONA 1, 2 ó 3", 400, 500, 16, "#aaaacc", "center");
  escribirTexto("ESC DURANTE EL JUEGO: VOLVER A ESTE MENÚ", 400, 526, 16, "#7777aa", "center");
}

// Dibuja la pantalla de juego: meteoritos, rayos, nave, visor y HUD.
// No recibe parámetros.
function dibujarPantallaJuego() {
  for (let i = 0; i < meteoritos.length; i++) {
    dibujarMeteorito(meteoritos[i]);
  }
  for (let i = 0; i < rayos.length; i++) {
    dibujarRayo(rayos[i]);
  }
  dibujarNave();
  dibujarVisor();
  dibujarHUD();
}

// Dibuja la pantalla de GAME OVER con el nivel jugado y el puntaje final.
// No recibe parámetros.
function dibujarPantallaGameOver() {
  ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
  ctx.fillRect(0, 0, ANCHO, ALTO);

  escribirTexto("GAME OVER", 404, 154, 72, "#5a0f0f", "center");
  escribirTexto("GAME OVER", 400, 150, 72, "#ff3b3b", "center");
  escribirTexto("NIVEL " + (nivelActual + 1) + ": " + niveles[nivelActual].nombre, 400, 230, 22, "#4dc3ff", "center");
  escribirTexto("PUNTAJE FINAL: " + puntaje, 400, 290, 30, "#ffe14d", "center");

  if (parpadeo()) {
    escribirTexto("PRESIONA ENTER PARA VOLVER A JUGAR", 400, 380, 24, "#ffffff", "center");
  }
  escribirTexto("ESC PARA ELEGIR OTRO NIVEL", 400, 430, 18, "#aaaacc", "center");
}


// ---------------------------------------------------------------------
// 11. TECLADO
// ---------------------------------------------------------------------

// Se ejecuta cada vez que el jugador presiona una tecla.
// Según el estado del juego decide qué hacer con Enter, Escape, flechas,
// Backspace y los dígitos.
// Parámetros: evento (información de la tecla presionada).
function alPresionarTecla(evento) {
  let tecla = evento.key;

  if (estado === "inicio") {
    // Pantalla de título: Enter lleva al menú de niveles
    if (tecla === "Enter" && !evento.repeat) {
      estado = "menu";
    }

  } else if (estado === "menu") {
    if (tecla === "ArrowUp") {
      // Subir una opción (si ya está en la primera, salta a la última)
      if (nivelSeleccionado > 0) {
        nivelSeleccionado--;
      } else {
        nivelSeleccionado = niveles.length - 1;
      }
      evento.preventDefault();
    } else if (tecla === "ArrowDown") {
      // Bajar una opción (si ya está en la última, salta a la primera)
      if (nivelSeleccionado < niveles.length - 1) {
        nivelSeleccionado++;
      } else {
        nivelSeleccionado = 0;
      }
      evento.preventDefault();
    } else if (tecla === "Enter" && !evento.repeat) {
      iniciarJuego(nivelSeleccionado);
    } else if (esDigito(tecla) && parseInt(tecla) >= 1 && parseInt(tecla) <= niveles.length) {
      // Atajo: presionar 1, 2 o 3 elige e inicia ese nivel
      nivelSeleccionado = parseInt(tecla) - 1;
      iniciarJuego(nivelSeleccionado);
    }

  } else if (estado === "jugando") {
    if (esDigito(tecla)) {
      // Solo agregamos el dígito si no llegamos al máximo
      if (respuestaEscrita.length < MAX_DIGITOS) {
        respuestaEscrita += tecla;
      }
    } else if (tecla === "Backspace") {
      // Quitamos el último carácter escrito
      respuestaEscrita = respuestaEscrita.slice(0, -1);
      evento.preventDefault();
    } else if (tecla === "Enter" && !evento.repeat) {
      dispararRespuesta();
    } else if (tecla === "Escape") {
      // Abandonar la partida y volver al menú
      nivelSeleccionado = nivelActual;
      estado = "menu";
    }

  } else if (estado === "gameover") {
    if (tecla === "Enter" && !evento.repeat) {
      iniciarJuego(nivelActual);          // volver a jugar el mismo nivel
    } else if (tecla === "Escape") {
      nivelSeleccionado = nivelActual;    // elegir otro nivel
      estado = "menu";
    }
  }
}


// ---------------------------------------------------------------------
// 12. BUCLE PRINCIPAL
// ---------------------------------------------------------------------

// Se ejecuta ~60 veces por segundo: actualiza y dibuja el juego completo.
// Parámetros: tiempoActual (milisegundos, lo entrega requestAnimationFrame).
function bucleJuego(tiempoActual) {
  // dt = segundos desde el fotograma anterior (máximo 0.05 para evitar saltos)
  let dt = (tiempoActual - tiempoAnterior) / 1000;
  tiempoAnterior = tiempoActual;
  if (dt > 0.05) {
    dt = 0.05;
  }
  tiempoGlobal += dt;

  // Actualizar (las estrellas siempre se mueven)
  actualizarEstrellas(dt);
  if (estado === "jugando") {
    actualizarJuego(dt);
  }

  // Dibujar (primero el fondo, luego lo que corresponda al estado)
  dibujarFondo();
  if (estado === "inicio") {
    dibujarPantallaInicio();
  } else if (estado === "menu") {
    dibujarPantallaMenu();
  } else if (estado === "jugando") {
    dibujarPantallaJuego();
  } else if (estado === "gameover") {
    dibujarPantallaJuego();      // se ve la última escena de fondo
    dibujarPantallaGameOver();   // y encima el mensaje
  }

  requestAnimationFrame(bucleJuego);   // pide el siguiente fotograma
}


// ---------------------------------------------------------------------
// 13. INICIO DEL PROGRAMA
// ---------------------------------------------------------------------

// Prepara el lienzo, crea las estrellas, activa el teclado y arranca el bucle.
// No recibe parámetros.
function iniciarPrograma() {
  lienzo = document.getElementById("lienzo");
  ctx = lienzo.getContext("2d");
  ctx.imageSmoothingEnabled = false;      // sin suavizado: píxeles nítidos

  crearEstrellas();
  document.addEventListener("keydown", alPresionarTecla);
  requestAnimationFrame(bucleJuego);
}

iniciarPrograma();