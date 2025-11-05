// pantallas
const pantallaInicio   = document.getElementById("pantalla-inicio");
const pantallaJuego    = document.getElementById("pantalla-juego");
const pantallaGanaste  = document.getElementById("pantalla-ganaste");
const pantallaPerdiste = document.getElementById("pantalla-perdiste");

// HUD
const hudPares    = document.getElementById("hud-pares");
const hudSegundos = document.getElementById("hud-segundos");
const hudIntentos = document.getElementById("hud-intentos");
const hudEstado   = document.getElementById("hud-estado-texto");

// otros
const tablero = document.getElementById("tablero");
const progress = document.getElementById("progress");
const alertaTiempo = document.getElementById("alerta-tiempo");
const bestScoreEl = document.getElementById("best-score");
const nuevoRecordEl = document.getElementById("nuevo-record");
const evaBubble = document.getElementById("evaBubble");
const evaVoice  = document.getElementById("eva-voice");

// botones
document.getElementById("btn-iniciar").addEventListener("click", iniciarJuego);
document.getElementById("win-inicio").addEventListener("click", () => mostrarPantalla(pantallaInicio));
document.getElementById("win-retry").addEventListener("click", iniciarJuego);
document.getElementById("lose-inicio").addEventListener("click", () => mostrarPantalla(pantallaInicio));
document.getElementById("lose-retry").addEventListener("click", iniciarJuego);

// sonido alerta (opcional)
const alertSound = document.getElementById("alert-sound");

// estado de juego
const PARES_TOTALES = 4;
let tiempo = 40;
let pares  = 0;
let intentos = 3;
let timer = null;
let primeraCarta = null;
let segundaCarta = null;
let bloqueo = false;

// ========= FUNCIONES =========
function mostrarPantalla(p){
  [pantallaInicio, pantallaJuego, pantallaGanaste, pantallaPerdiste].forEach(x=>x.classList.remove("activa"));
  p.classList.add("activa");
}

function iniciarJuego(){
  mostrarPantalla(pantallaJuego);
  tiempo = 40;
  pares = 0;
  intentos = 3;
  primeraCarta = null;
  segundaCarta = null;
  bloqueo = false;
  hudPares.textContent = pares;
  hudSegundos.textContent = tiempo;
  hudIntentos.textContent = intentos;
  hudEstado.textContent   = "Recuperando…";
  progress.style.width = "0%";
  alertaTiempo.style.display = "none";
  nuevoRecordEl.textContent = "";
  crearTablero();

  clearInterval(timer);
  timer = setInterval(() => {
    tiempo--;
    hudSegundos.textContent = tiempo;
    if (tiempo === 5) {
      alertaTiempo.style.display = "block";
    }
    if (tiempo <= 0) {
      clearInterval(timer);
      finJuego(false);
    }
  }, 1000);
}

function crearTablero(){
  tablero.innerHTML = "";
  const iconos = ["💾","🧠","⚙️","🔋","💾","🧠","⚙️","🔋"];
  const mezclados = iconos
    .map(v => ({v, ord: Math.random()}))
    .sort((a,b) => a.ord - b.ord)
    .map(o => o.v);

  mezclados.forEach(icon => {
    const card = document.createElement("div");
    card.classList.add("card");

    const inner = document.createElement("div");
    inner.classList.add("card-inner");

    const front = document.createElement("div");
    front.classList.add("card-face","card-front");
    front.textContent = "EVA";

    const back = document.createElement("div");
    back.classList.add("card-face","card-back");
    back.textContent = icon;

    inner.appendChild(front);
    inner.appendChild(back);
    card.appendChild(inner);
    card.dataset.valor = icon;

    card.addEventListener("click", () => {
      if (bloqueo) return;
      if (card.classList.contains("flipped")) return;
      card.classList.add("flipped");

      if (!primeraCarta) {
        primeraCarta = card;
      } else {
        segundaCarta = card;
        comprobarPar();
      }
    });

    tablero.appendChild(card);
  });
}

function comprobarPar(){
  bloqueo = true;
  const v1 = primeraCarta.dataset.valor;
  const v2 = segundaCarta.dataset.valor;

  if (v1 === v2) {
    pares++;
    hudPares.textContent = pares;
    hudEstado.textContent = "Chip restaurado";
    primeraCarta.classList.add("matched");
    segundaCarta.classList.add("matched");
    progress.style.width = (pares / PARES_TOTALES) * 100 + "%";
    resetSeleccion();
    if (pares === PARES_TOTALES) {
      clearInterval(timer);
      finJuego(true);
    }
  } else {
    intentos--;
    hudIntentos.textContent = intentos;
    hudEstado.textContent = "Error…";
    setTimeout(() => {
      primeraCarta.classList.remove("flipped");
      segundaCarta.classList.remove("flipped");
      resetSeleccion();
      if (intentos <= 0) {
        clearInterval(timer);
        finJuego(false);
      }
    }, 700);
  }
}

function resetSeleccion(){
  primeraCarta = null;
  segundaCarta = null;
  bloqueo = false;
}

function finJuego(gano){
  alertaTiempo.style.display = "none";
  if (gano) {
    guardarRecord(tiempo);
    lanzarConfeti();
    mostrarPantalla(pantallaGanaste);
  } else {
    // sonar alerta si existe archivo
    if (alertSound) {
      alertSound.currentTime = 0;
      alertSound.play().catch(()=>{});
    }
    mostrarPantalla(pantallaPerdiste);
  }
}

function guardarRecord(tRest){
  const key = "evaBest";
  const prev = localStorage.getItem(key);
  if (!prev || tRest > Number(prev)) {
    localStorage.setItem(key, tRest);
    nuevoRecordEl.textContent = "Nuevo récord: " + tRest + "s restantes";
  }
  mostrarRecord();
}

function mostrarRecord(){
  const prev = localStorage.getItem("evaBest");
  if (prev) {
    bestScoreEl.textContent = "Mejor marca: " + prev + "s restantes";
  }
}

// confeti dorado
function lanzarConfeti(){
  const cont = document.getElementById("confetti");
  cont.innerHTML = "";
  for (let i=0;i<40;i++){
    const p = document.createElement("div");
    p.style.position = "fixed";
    p.style.top = "-10px";
    p.style.left = Math.random()*100 + "%";
    p.style.width = "8px";
    p.style.height = "14px";
    p.style.background = "linear-gradient(#ffe8a0,#ffbd4a)";
    p.style.opacity = "0.9";
    p.style.transform = "rotate(" + (Math.random()*60) + "deg)";
    p.style.animation = "confeti 2.8s ease-out forwards";
    p.style.animationDelay = Math.random()*1.3 + "s";
    cont.appendChild(p);
  }
}

// animación confeti
const style = document.createElement("style");
style.innerHTML = `
@keyframes confeti {
  to {transform:translateY(110vh) rotate(180deg);opacity:0;}
}
`;
document.head.appendChild(style);

// intro texto y voz
window.addEventListener("load", ()=>{
  const text = "Bienvenido al Sistema de Memoria de EVA";
  const typeEl = document.getElementById("typeText");
  let i = 0;
  function type(){
    if (i < text.length){
      typeEl.innerHTML = text.slice(0,i) + "<span class='cursor'>|</span>";
      i++;
      setTimeout(type,40);
    }else{
      typeEl.innerHTML = text.replace("EVA","<span>EVA</span>");
    }
  }
  type();

  // burbujas de EVA
  setTimeout(()=>evaBubble.textContent = "Tu misión: ayudarme a recordar 🧠",2000);
  setTimeout(()=>evaBubble.textContent = "Cuando quieras, tocá Comencemos.",4200);

  // voz
  if (evaVoice){
    evaVoice.volume = 0.7;
    evaVoice.play().catch(()=>{});
  }

  mostrarRecord();
});
