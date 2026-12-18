function numeroCasualePosizione(minimo, massimo) {
    return Math.floor(Math.random() * (massimo - minimo + 1)) + minimo;
}

function rettangoliSiSovrappongono(primo, secondo, spazio) {
    return !(
        primo.x + primo.larghezza + spazio <= secondo.x ||
        secondo.x + secondo.larghezza + spazio <= primo.x ||
        primo.y + primo.altezza + spazio <= secondo.y ||
        secondo.y + secondo.altezza + spazio <= primo.y
    );
}

function rendiGalleriaCasuale(galleria) {
    if (!galleria) return;

    const immagini = galleria.querySelectorAll('img');
    const larghezzaArea = galleria.clientWidth;
    const altezzaArea = galleria.clientHeight;
    const rettangoli = [];
    const spazio = 1.5;
    const massimoColonne = window.innerWidth <= 600 ? 2 : 3;
    const numeroRighe = Math.ceil(immagini.length / massimoColonne);

    immagini.forEach((immagine, indice) => {
        const larghezzaMinima = window.innerWidth <= 600 ? 30 : 24;
        const larghezzaMassima = window.innerWidth <= 600 ? 46 : 38;
        const altezzaMinima = window.innerWidth <= 600 ? 28 : 26;
        const altezzaMassima = window.innerWidth <= 600 ? 48 : 42;
        let rettangoloPosizionato = null;

        for (let tentativo = 0; tentativo < 500 && !rettangoloPosizionato; tentativo++) {
            const larghezza = numeroCasualePosizione(larghezzaMinima, larghezzaMassima);
            const altezza = numeroCasualePosizione(altezzaMinima, altezzaMassima);
            const candidato = {
                x: numeroCasualePosizione(0, 100 - larghezza),
                y: numeroCasualePosizione(0, 100 - altezza),
                larghezza,
                altezza
            };

            const libero = rettangoli.every((rettangolo) =>
                !rettangoliSiSovrappongono(candidato, rettangolo, spazio)
            );

            if (libero) {
                rettangoloPosizionato = candidato;
            }
        }

        if (!rettangoloPosizionato) {
            const colonne = Math.min(massimoColonne, immagini.length);
            const riga = Math.floor(indice / colonne);
            const colonna = indice % colonne;
            const larghezza = 100 / colonne - spazio;
            const altezza = 100 / numeroRighe - spazio;

            for (let y = 0; y <= 100 - altezza && !rettangoloPosizionato; y += 5) {
                for (let x = 0; x <= 100 - larghezza && !rettangoloPosizionato; x += 5) {
                    const candidato = { x, y, larghezza, altezza };
                    const libero = rettangoli.every((rettangolo) =>
                        !rettangoliSiSovrappongono(candidato, rettangolo, spazio)
                    );

                    if (libero) {
                        rettangoloPosizionato = candidato;
                    }
                }
            }

            if (!rettangoloPosizionato) {
                const larghezzaMinima = 100 / immagini.length;
                const larghezzaSicura = Math.max(larghezzaMinima - spazio, 10);
                rettangoloPosizionato = {
                    x: indice * larghezzaSicura,
                    y: 0,
                    larghezza: larghezzaSicura,
                    altezza: 100 - spazio
                };
            }
        }

        rettangoli.push(rettangoloPosizionato);
        immagine.style.left = `${rettangoloPosizionato.x}%`;
        immagine.style.top = `${rettangoloPosizionato.y}%`;
        immagine.style.width = `${rettangoloPosizionato.larghezza}%`;
        immagine.style.height = `${rettangoloPosizionato.altezza}%`;
        immagine.style.zIndex = String(indice + 1);
    });

    galleria.dataset.areaLarghezza = String(larghezzaArea);
    galleria.dataset.areaAltezza = String(altezzaArea);
}

window.rendiGalleriaCasuale = rendiGalleriaCasuale;

const gallerie = document.querySelectorAll('.gallery');
gallerie.forEach(rendiGalleriaCasuale);

let ridimensionamentoGalleria;
window.addEventListener('resize', () => {
    clearTimeout(ridimensionamentoGalleria);
    ridimensionamentoGalleria = setTimeout(() => {
        document.querySelectorAll('.gallery').forEach(rendiGalleriaCasuale);
    }, 150);
});
