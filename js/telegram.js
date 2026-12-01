function compartirReporteTelegram(elementId){
  const elemento = document.getElementById(elementId);

  if(!elemento){
    throw new Error(`No se encontró el reporte "${elementId}".`);
  }

  const reporte = ("value" in elemento ? elemento.value : elemento.textContent).trim();
  const esPlaceholder =
    !reporte ||
    reporte.startsWith('Presiona "Generar Reporte"') ||
    reporte.startsWith("Aquí aparecerá") ||
    reporte.startsWith("Selecciona si hay presencia") ||
    reporte.startsWith("Completa los datos") ||
    reporte.startsWith("Escribe la descripción") ||
    reporte.startsWith("Escribe el punto");

  if(esPlaceholder){
    alert("Primero genera un reporte válido.");
    return;
  }

  const url = new URL("https://t.me/share/url");
  url.searchParams.set("url", "");
  url.searchParams.set("text", reporte);
  window.open(url.toString(), "_blank", "noopener,noreferrer");
}
