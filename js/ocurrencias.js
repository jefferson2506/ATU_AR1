const STORAGE_KEY = "atuCovNombre";
let tipoReporteActual = "trafico";
let tipoPersonalActual = "recaudo";
let presenciaPersonal = null;

function cargarCovNombre(){
  const nombre = localStorage.getItem(STORAGE_KEY);
  const input = document.getElementById("cov");
  const inputPersonal = document.getElementById("cov-personal");
  const inputRepOcurrencia = document.getElementById("cov-rep-ocurrencia");
  const label = document.getElementById("covNameLabel");
  if(input){ input.value = nombre || ""; }
  if(inputPersonal){ inputPersonal.value = nombre || ""; }
  if(inputRepOcurrencia){ inputRepOcurrencia.value = nombre || ""; }
  if(label){ label.innerText = nombre ? nombre : "Sin registrar"; }
}

function guardarCovNombre(nombre){
  const valor = nombre.trim();
  if(!valor){ return; }
  localStorage.setItem(STORAGE_KEY, valor);
  cargarCovNombre();
}

function mostrarModalCov(){
  const modal = document.getElementById("covModal");
  const input = document.getElementById("covInput");
  if(modal){ modal.classList.add("show"); }
  if(input){ input.value = localStorage.getItem(STORAGE_KEY) || ""; setTimeout(()=>input.focus(), 100); }
}

function guardarCovDesdeModal(){
  const input = document.getElementById("covInput");
  if(input){ guardarCovNombre(input.value); }
  const modal = document.getElementById("covModal");
  if(modal){ modal.classList.remove("show"); }
}

window.addEventListener("click", function(e){
  const modal = document.getElementById("covModal");
  if(modal && e.target === modal){ modal.classList.remove("show"); }
});

function pad(n){ return n.toString().padStart(2, "0"); }

function getFechaHoy(){
  const hoy = new Date();
  return `${pad(hoy.getDate())}/${pad(hoy.getMonth()+1)}/${hoy.getFullYear()}`;
}

function getHoraAhora(){
  const hoy = new Date();
  return `${pad(hoy.getHours())}:${pad(hoy.getMinutes())}hrs.`;
}

function getHoraConMeridiano(){
  const hoy = new Date();
  const hora = hoy.getHours();
  return `${pad(hora % 12 || 12)}:${pad(hoy.getMinutes())}${hora >= 12 ? "PM" : "AM"}`;
}

function cambiarTipo(tipo){
  tipoReporteActual = tipo;
  presenciaPersonal = null;
  
  const btnTrafico = document.getElementById("btn-tipo-trafico");
  const btnPersonal = document.getElementById("btn-tipo-personal");
  const btnRepOcurrencia = document.getElementById("btn-tipo-rep-ocurrencia");
  const seccionTrafico = document.getElementById("seccion-trafico");
  const seccionPersonal = document.getElementById("seccion-personal");
  const seccionRepOcurrencia = document.getElementById("seccion-rep-ocurrencia");
  
  btnTrafico.classList.toggle("activo", tipo === "trafico");
  btnPersonal.classList.toggle("activo", tipo === "personal");
  btnRepOcurrencia.classList.toggle("activo", tipo === "rep-ocurrencia");
  seccionTrafico.classList.toggle("seccion-oculta", tipo !== "trafico");
  seccionPersonal.classList.toggle("seccion-oculta", tipo !== "personal");
  seccionRepOcurrencia.classList.toggle("seccion-oculta", tipo !== "rep-ocurrencia");
  document.getElementById("telegramBtn").disabled = true;
  document.getElementById("btn-si").style.background = "#4caf50";
  document.getElementById("btn-no").style.background = "#2b2b2b";
  document.getElementById("presencia-estado").innerText = "Selecciona una opción";
  
  if(tipo === "trafico"){
    generarReporte();
  } else if(tipo === "personal"){
    document.getElementById("resultado").innerText = "Selecciona si hay presencia o no";
    document.getElementById("presencia-estado").innerText = "Selecciona una opción";
  } else if(tipo === "rep-ocurrencia"){
    document.getElementById("resultado").innerText = "Completa los datos y genera el reporte";
    document.getElementById("estadoTexto").innerText = "Listo para generar";
  }
}

function cambiarTipoUbicacionRep(tipo){
  const esParadero = tipo === "paradero";
  document.getElementById("paradero-rep-grupo").classList.toggle("seccion-oculta", !esParadero);
  document.getElementById("punto-rep-grupo").classList.toggle("seccion-oculta", esParadero);
  document.getElementById("telegramBtn").disabled = true;
  document.getElementById("resultado").innerText = "Completa los datos y genera el reporte";
}

function cambiarTipoPersonal(tipo){
  tipoPersonalActual = tipo;
  presenciaPersonal = null;

  const nombrePersonal = tipo === "recaudo" ? "Recaudo" : "Despacho";
  document.getElementById("personal-pregunta").innerText =
    `¿Presencia de Personal de ${nombrePersonal}?`;
  document.getElementById("presencia-estado").innerText = "Selecciona una opción";
  document.getElementById("btn-si").style.background = "#4caf50";
  document.getElementById("btn-no").style.background = "#2b2b2b";
  document.getElementById("resultado").innerText = "Selecciona si hay presencia o no";
  document.getElementById("telegramBtn").disabled = true;
}

function cambiarPresencia(hay){
  presenciaPersonal = hay;
  const btnSi = document.getElementById("btn-si");
  const btnNo = document.getElementById("btn-no");
  const estado = document.getElementById("presencia-estado");
  
  if(hay){
    btnSi.style.background = "#4caf50";
    btnNo.style.background = "#2b2b2b";
    estado.innerText = "✅ Presencia SÍ registrada";
  } else {
    btnSi.style.background = "#2b2b2b";
    btnNo.style.background = "#f44336";
    estado.innerText = "❌ Sin presencia de personal";
  }
  
  generarReporte();
}

function actualizar(){
  document.getElementById("valor").innerText = document.getElementById("semaforos").value;
  generarReporte();
}

function generarReporte(){
  if(tipoReporteActual === "trafico"){
    generarReporteTrafico();
  } else if(tipoReporteActual === "personal"){
    generarReportePersonal();
  } else if(tipoReporteActual === "rep-ocurrencia"){
    generarReporteRepOcurrencia();
  }
}

function generarReporteTrafico(){
  const cov = document.getElementById("cov").value.trim() || localStorage.getItem(STORAGE_KEY) || "—";
  const paradero = document.getElementById("paradero").value.trim() || "Canaval y Moreyra";
  const sentido = document.getElementById("sentido").value;
  const cambios = document.getElementById("semaforos").value;
  const fecha = getFechaHoy();
  const hora = getHoraAhora();
  const suceso = document.getElementById("suceso").value.trim() || "Se informa para conocimiento.";

  const reporte = `🚥 OCURRENCIA CCSJL - Z4 TM
👮🏻‍♂️ COV: ${cov}
🚏 PARADERO: ${paradero}
🔁 SENTIDO: ${sentido}
📆 FECHA: ${fecha}
⏰ HORA: ${hora}

📝 SUCESO:
Para informar que se visualiza que PNP de tránsito inicia dando pase a la Av. Paseo de la República a ${cambios} cambios de semáforo en verde a la hora, dando pase preferencial de Av. Juan de Arona causando congestión en esta intersección.

${suceso}

Se informa para conocimiento.

SE ADJUNTAN EVIDENCIAS:`;

  document.getElementById("resultado").innerText = reporte;
  document.getElementById("telegramBtn").disabled = false;
  document.getElementById("estadoTexto").innerText = "Reporte listo para copiar";
}

function generarReportePersonal(){
  if(presenciaPersonal === null){
    document.getElementById("resultado").innerText = "Selecciona si hay presencia o no";
    document.getElementById("telegramBtn").disabled = true;
    return;
  }

  const cov = document.getElementById("cov-personal").value.trim() || localStorage.getItem(STORAGE_KEY) || "—";
  const paradero = document.getElementById("paradero-personal").value;
  const sentido = document.getElementById("sentido-personal").value;
  const fecha = getFechaHoy();
  const hora = getHoraAhora();

  let mensaje;
  let cierre;

  if(tipoPersonalActual === "despacho"){
    mensaje = presenciaPersonal
      ? `Para informar a la hora, que SI CONTAMOS CON PRESENCIA DE PERSONAL DE DESPACHO DE CONSORCIO en Paradero ${paradero} ${sentido}.`
      : `Para informar a la hora, que NO CONTAMOS CON PRESENCIA DE PERSONAL DE DESPACHO DE CONSORCIO en Paradero ${paradero} ${sentido}.`;
    cierre = "Se hace de conocimiento.";
  } else {
    mensaje = presenciaPersonal
      ? "Para informar que se visualiza la presencia de personal de recaudo en el paradero en mención, para atención a los usuarios con el servicio de recargas y venta de tarjetas Lima Pass."
      : "Para informar que NO se visualiza la presencia de personal de recaudo en el paradero en mención, afectando la atención a los usuarios con el servicio de recargas y venta de tarjetas Lima Pass.";
    cierre = "Se informa para conocimiento.";
  }

  const reporte = `🚥 OCURRENCIA CCSJL - Z4 TM
👮🏻‍♂️ COV: ${cov}
🚏 PARADERO: ${paradero}
🔁 SENTIDO: ${sentido}
📆 FECHA: ${fecha}
⏰ HORA: ${hora}

📝 SUCESO:
${mensaje}

${cierre}

SE ADJUNTAN EVIDENCIAS:`;

  document.getElementById("resultado").innerText = reporte;
  document.getElementById("telegramBtn").disabled = false;
  document.getElementById("estadoTexto").innerText = "Reporte listo para copiar";
}

function generarReporteRepOcurrencia(){
  const cov = document.getElementById("cov-rep-ocurrencia").value.trim() || localStorage.getItem(STORAGE_KEY) || "—";
  const tipoUbicacion = document.getElementById("tipo-ubicacion-rep").value;
  const paradero = document.getElementById("paradero-rep").value;
  const punto = document.getElementById("punto-rep").value.trim();
  const sentido = document.getElementById("sentido-rep").value;
  const suceso = document.getElementById("suceso-rep").value.trim();

  if(!suceso){
    document.getElementById("resultado").innerText = "Escribe la descripción del suceso.";
    document.getElementById("estadoTexto").innerText = "Falta la descripción del suceso";
    document.getElementById("telegramBtn").disabled = true;
    return;
  }

  if(tipoUbicacion === "punto" && !punto){
    document.getElementById("resultado").innerText = "Escribe el punto del reporte.";
    document.getElementById("estadoTexto").innerText = "Falta indicar el punto";
    document.getElementById("telegramBtn").disabled = true;
    return;
  }

  const ubicacion = tipoUbicacion === "punto"
    ? `📍 PUNTO: ${punto}`
    : `🚏 PARADERO: ${paradero}`;
  const reporte = `🚥 OCURRENCIA CCSJL - Z4 TM
👮🏻‍♂️ COV: ${cov}
${ubicacion}
🔁 SENTIDO: ${sentido}
📆 FECHA: ${getFechaHoy()}
⏰ HORA: ${getHoraConMeridiano()}

📝 SUCESO:
${suceso}

SE ADJUNTAN EVIDENCIAS:`;

  document.getElementById("resultado").innerText = reporte;
  document.getElementById("telegramBtn").disabled = false;
  document.getElementById("estadoTexto").innerText = "Reporte listo para copiar";
}

function copiarReporte(){
  const texto = document.getElementById("resultado").innerText;
  if(
    texto.includes("Selecciona") ||
    texto.includes("Aquí aparecerá") ||
    texto.startsWith("Completa los datos") ||
    texto.startsWith("Escribe la descripción") ||
    texto.startsWith("Escribe el punto")
  ){
    alert("Por favor genera un reporte primero");
    return;
  }
  navigator.clipboard.writeText(texto);
  document.getElementById("estadoTexto").innerText = "Reporte copiado ✅";
}

cargarCovNombre();
if(!localStorage.getItem(STORAGE_KEY)){
  mostrarModalCov();
}
generarReporte();
