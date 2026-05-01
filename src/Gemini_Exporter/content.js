// Escuchamos el mensaje desde el popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "export") {
    exportarChat(request.format);
  }
});

function extraerTextoDelChat() {
  // Gemini cambia sus clases CSS a menudo. Esta es una selección genérica que busca
  // párrafos y elementos que suelen contener el chat.
  // Seleccionamos los contenedores principales de mensajes
  const nodos = document.querySelectorAll('.message-content, [data-test-id], p, code'); 
  let chatData = [];
  
  if (nodos.length === 0) {
    alert("No se detectó contenido de chat. Asegúrate de estar en una conversación de Gemini.");
    return [];
  }

  // Simplificación: Extraemos todo el texto visible relevante
  let textoCompleto = document.querySelector('main') ? document.querySelector('main').innerText : document.body.innerText;
  
  // Dividimos de forma básica (esto se puede hacer más complejo según la estructura exacta de Gemini)
  return textoCompleto;
}

function exportarChat(formato) {
  const texto = extraerTextoDelChat();
  if (!texto) return;

  let contenidoFinal = "";
  let tipoMIME = "";
  let extension = formato;

  if (formato === 'txt') {
    contenidoFinal = "--- Chat de Gemini ---\n\n" + texto;
    tipoMIME = "text/plain";
  } 
  else if (formato === 'md') {
    contenidoFinal = "# Chat de Gemini\n\n" + texto.split('\n').join('\n\n');
    tipoMIME = "text/markdown";
  } 
  else if (formato === 'csv') {
    // Para CSV, simplemente escapamos las comillas y lo ponemos en una columna
    let lineas = texto.split('\n').filter(l => l.trim() !== '');
    contenidoFinal = "Contenido_Del_Chat\n" + lineas.map(l => `"${l.replace(/"/g, '""')}"`).join('\n');
    tipoMIME = "text/csv";
  }
  else if (formato === 'pdf') {
    // Truco para PDF sin librerías pesadas: Abrir ventana limpia e imprimir
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html><head><title>Chat Exportado</title>
      <style>body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; white-space: pre-wrap; }</style>
      </head><body><h2>Chat de Gemini</h2>${texto.replace(/\n/g, '<br>')}</body></html>
    `);
    printWindow.document.close();
    // Le damos 500ms para renderizar y luego abrimos el diálogo de impresión (Guardar como PDF)
    setTimeout(() => {
      printWindow.print();
    }, 500);
    return; // Terminamos aquí para PDF
  }

  // Lógica de descarga para TXT, MD y CSV
  const blob = new Blob([contenidoFinal], { type: tipoMIME });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `Gemini_Export_${new Date().getTime()}.${extension}`;
  document.body.appendChild(a);
  a.click();
  
  // Limpieza
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}
