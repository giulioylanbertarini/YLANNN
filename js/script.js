/* ============================================
   FUNZIONE ENTRA()
   Chiamata al click sullo schermo d'ingresso.
   1. Avvia la musica (i browser bloccano
      l'autoplay senza interazione utente)
   2. Nasconde l'overlay con display: none
      così il contenuto sotto diventa visibile
   ============================================ */
function entra() {
    document.getElementById('musica').play();
    document.getElementById('ingresso').style.display = 'none';
}




function validateForm() {
   var x = document.forms["myForm"]["fname"].value;
   if (x == "") {
      alert("Name must be filled out");
      return false;
   }
}







// js/main.js
// Funzione che carica un file HTML e lo inserisce in un elemento
async function caricaPagina(url, elementoDestinazione) {
   const risposta = await fetch(url);
   const html = await risposta.text();
   document.getElementById(elementoDestinazione).innerHTML = html;
}
// Carichiamo header, contenuto e footer
caricaPagina('../html/grid.html', 'grid');










const form = document.getElementById('formFoto');
const galleria = document.getElementById('galleria');

form.addEventListener('submit', async (e) => {
   e.preventDefault();
   
   const file = document.getElementById('myFile').files[0];
   const nome = document.getElementById('nome').value;
   if (!file) return;
   
   let data = 'Data non trovata';
   try {
      const exif = await exifr.parse(file);
      if (exif && exif.DateTimeOriginal) {
         data = exif.DateTimeOriginal.toLocaleString('it-IT');
      }
   } catch (err) {
      console.warn('Nessun EXIF', err);
   }
   
   const urlFoto = URL.createObjectURL(file);
   
   const card = document.createElement('div');
   card.className = 'card';
   card.innerHTML = `
    <img src="${urlFoto}">
    <p><strong>${nome}</strong></p>
    <p>Scattata: ${data}</p>
  `;
   galleria.appendChild(card);
});