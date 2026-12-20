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
    const linkCv = galleria.querySelector('.gallery-cv-link');
    const areaRiservata = linkCv
        ? (() => {
            const areaGalleria = galleria.getBoundingClientRect();
            const areaLink = linkCv.getBoundingClientRect();
            return {
                x: areaLink.left - areaGalleria.left,
                y: areaLink.top - areaGalleria.top,
                larghezza: areaLink.width,
                altezza: areaLink.height
            };
        })()
        : null;
    const larghezzaMinima = larghezzaArea * (mobile ? 0.3 : 0.24);
    const larghezzaMassima = larghezzaArea * (mobile ? 0.46 : 0.38);
    const altezzaMinima = altezzaArea * (mobile ? 0.28 : 0.26);
    const altezzaMassima = altezzaArea * (mobile ? 0.48 : 0.42);
    const areaDisponibile = larghezzaArea * altezzaArea -
        (areaRiservata ? areaRiservata.larghezza * areaRiservata.altezza : 0);
    const areaMedia = ((larghezzaMinima + larghezzaMassima) / 2) *
        ((altezzaMinima + altezzaMassima) / 2);
    const scalaIniziale = Math.min(
        1,
        Math.sqrt((areaDisponibile * 0.62) / (immagini.length * areaMedia))
    );
    let disposizione = null;

    for (let tentativoScala = 0; tentativoScala < 16 && !disposizione; tentativoScala++) {
        const scala = scalaIniziale * Math.pow(0.92, tentativoScala);
        const elementi = mescola(immagini.map((immagine) => ({
            immagine,
            larghezza: numeroCasualePosizione(larghezzaMinima, larghezzaMassima) * scala,
            altezza: numeroCasualePosizione(altezzaMinima, altezzaMassima) * scala
        }))).sort((primo, secondo) =>
            secondo.larghezza * secondo.altezza - primo.larghezza * primo.altezza
        );
        const posizioni = new Map();
        const areeOccupate = areaRiservata ? [areaRiservata] : [];

        for (const elemento of elementi) {
            let posizione = null;

            for (let tentativoPosizione = 0; tentativoPosizione < 500 && !posizione; tentativoPosizione++) {
                const larghezza = Math.min(elemento.larghezza, larghezzaArea);
                const altezza = Math.min(elemento.altezza, altezzaArea);
                const candidato = {
                    x: numeroCasualePosizione(0, larghezzaArea - larghezza),
                    y: numeroCasualePosizione(0, altezzaArea - altezza),
                    larghezza,
                    altezza
                };

                if (areeOccupate.every((rettangolo) =>
                    !rettangoliSiSovrappongono(candidato, rettangolo, spazio)
                )) {
                    posizione = candidato;
                }
            }

            if (!posizione) break;

            posizioni.set(elemento.immagine, posizione);
            areeOccupate.push(posizione);
        }

        if (posizioni.size === immagini.length) {
            disposizione = posizioni;
        }
    }

    if (!disposizione) return;

    immagini.forEach((immagine, indice) => {
        const posizione = disposizione.get(immagine);
        immagine.style.left = `${posizione.x}px`;
        immagine.style.top = `${posizione.y}px`;
        immagine.style.width = `${posizione.larghezza}px`;
        immagine.style.height = `${posizione.altezza}px`;
        immagine.style.zIndex = String(indice + 1);
    });
}

window.rendiGalleriaCasuale = rendiGalleriaCasuale;

document.querySelectorAll('.gallery').forEach(rendiGalleriaCasuale);

let timerCommento;
document.addEventListener('click', (evento) => {
    const immagine = evento.target instanceof Element
        ? evento.target.closest('img')
        : null;
    const commento = immagine?.dataset.comment?.trim();

    if (!commento) return;

    let overlay = document.querySelector('.image-comment-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'image-comment-overlay';
        overlay.setAttribute('role', 'status');
        overlay.setAttribute('aria-live', 'polite');
        overlay.innerHTML = '<p></p>';
        document.body.append(overlay);
    }

    overlay.querySelector('p').textContent = commento;
    overlay.classList.add('is-visible');
    clearTimeout(timerCommento);
    timerCommento = setTimeout(() => {
        overlay.classList.remove('is-visible');
    }, 1000);    git add -A && git commit && git push origin main
});

let ridimensionamentoGalleria;
window.addEventListener('resize', () => {
    clearTimeout(ridimensionamentoGalleria);
    ridimensionamentoGalleria = setTimeout(() => {
        document.querySelectorAll('.gallery').forEach(rendiGalleriaCasuale);
    }, 150);
});
