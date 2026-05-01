document.addEventListener('DOMContentLoaded', () => {
  const formats = ['txt', 'md', 'csv', 'pdf'];
  
  formats.forEach(format => {
    document.getElementById(`btn-${format}`).addEventListener('click', () => {
      // Obtenemos la pestaña activa
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        // Inyectamos el script de contenido y luego enviamos el mensaje
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          files: ['content.js']
        }, () => {
          chrome.tabs.sendMessage(tabs[0].id, { action: "export", format: format });
        });
      });
    });
  });
});
