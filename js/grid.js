function numeroCasualePosizione(minimo, massimo) {
    return Math.random() * (massimo - minimo) + minimo;
}

function rettangoliSiSovrappongono(primo, secondo, spazio) {
    return !(
        primo.x + primo.larghezza + spazio <= secondo.x ||
        secondo.x + secondo.larghezza + spazio <= primo.x ||
        primo.y + primo.altezza + spazio <= secondo.y ||
        secondo.y + secondo.altezza + spazio <= primo.y
    );
}

function mescola(array) {
    for (let indice = array.length - 1; indice > 0; indice--) {
        const casuale = Math.floor(Math.random() * (indice + 1));
        [array[indice], array[casuale]] = [array[casuale], array[indice]];
    }

    return array;
}

function rendiGalleriaCasuale(galleria) {
    if (!galleria) return;

    const immagini = [...galleria.querySelectorAll('img')];
    const larghezzaArea = galleria.clientWidth;
    const altezzaArea = galleria.clientHeight;

    if (!immagini.length || !larghezzaArea || !altezzaArea) return;

    const spazio = 8;
    const mobile = larghezzaArea <= 600;
    const larghezzaMinima = larghezzaArea * (mobile ? 0.3 : 0.24);
    const larghezzaMassima = larghezzaArea * (mobile ? 0.46 : 0.38);
    const altezzaMinima = altezzaArea * (mobile ? 0.28 : 0.26);
    const altezzaMassima = altezzaArea * (mobile ? 0.48 : 0.42);
    const rettangoli = [];
    let posizionamentoCasualeRiuscito = true;

    for (const immagine of immagini) {
        let posizione = null;

        for (let tentativo = 0; tentativo < 300 && !posizione; tentativo++) {
            const larghezza = Math.min(
                numeroCasualePosizione(larghezzaMinima, larghezzaMassima),
                larghezzaArea
            );
            const altezza = Math.min(
                numeroCasualePosizione(altezzaMinima, altezzaMassima),
                altezzaArea
            );
            const candidato = {
                x: numeroCasualePosizione(0, larghezzaArea - larghezza),
                y: numeroCasualePosizione(0, altezzaArea - altezza),
                larghezza,
                altezza
            };

            if (rettangoli.every((rettangolo) =>
                !rettangoliSiSovrappongono(candidato, rettangolo, spazio)
            )) {
                posizione = candidato;
            }
        }

        if (!posizione) {
            posizionamentoCasualeRiuscito = false;
            break;
        }

        rettangoli.push(posizione);
    }

    if (!posizionamentoCasualeRiuscito) {
        rettangoli.length = 0;
        const colonne = Math.min(immagini.length, mobile ? 2 : 3);
        const righe = Math.ceil(immagini.length / colonne);
        const larghezzaCella = (larghezzaArea - spazio * (colonne - 1)) / colonne;
        const altezzaCella = (altezzaArea - spazio * (righe - 1)) / righe;
        const posizioni = mescola(
            Array.from({ length: colonne * righe }, (_, indice) => indice)
        );

        immagini.forEach((_, indice) => {
            const posizioneCella = posizioni[indice];
            const colonna = posizioneCella % colonne;
            const riga = Math.floor(posizioneCella / colonne);
            const larghezza = larghezzaCella * numeroCasualePosizione(0.82, 1);
            const altezza = altezzaCella * numeroCasualePosizione(0.82, 1);
            const spazioX = larghezzaCella - larghezza;
            const spazioY = altezzaCella - altezza;

            rettangoli.push({
                x: colonna * (larghezzaCella + spazio)
                    + numeroCasualePosizione(0, spazioX),
                y: riga * (altezzaCella + spazio)
                    + numeroCasualePosizione(0, spazioY),
                larghezza,
                altezza
            });
        });
    }

    immagini.forEach((immagine, indice) => {
        const posizione = rettangoli[indice];
        immagine.style.left = `${posizione.x}px`;
        immagine.style.top = `${posizione.y}px`;
        immagine.style.width = `${posizione.larghezza}px`;
        immagine.style.height = `${posizione.altezza}px`;
        immagine.style.zIndex = String(indice + 1);
    });
}

window.rendiGalleriaCasuale = rendiGalleriaCasuale;

document.querySelectorAll('.gallery').forEach(rendiGalleriaCasuale);

let ridimensionamentoGalleria;
window.addEventListener('resize', () => {
    clearTimeout(ridimensionamentoGalleria);
    ridimensionamentoGalleria = setTimeout(() => {
        document.querySelectorAll('.gallery').forEach(rendiGalleriaCasuale);
    }, 150);
});
