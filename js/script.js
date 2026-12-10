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