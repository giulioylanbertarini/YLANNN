const ingresso = document.getElementById('ingresso');
const musica = document.getElementById('musica');

function entra() {
    sessionStorage.setItem('ingressoCompletato', 'true');

    if (musica) {
        musica.play().catch((errore) => {
            const dettaglio = errore && errore.message
                ? errore.message
                : 'Nessun formato audio supportato';
            console.warn(`Impossibile avviare la musica: ${dettaglio}`);
        });
    }

    if (ingresso) {
        ingresso.style.display = 'none';
    }
}

if (ingresso) {
    ingresso.addEventListener('click', entra);

    if (sessionStorage.getItem('ingressoCompletato') === 'true') {
        ingresso.style.display = 'none';
    }
}

async function caricaPagina(url, elementoDestinazione) {
    const elemento = document.getElementById(elementoDestinazione);
    if (!elemento) return;

    try {
        const risposta = await fetch(url);
        if (!risposta.ok) {
            throw new Error(`Richiesta fallita: ${risposta.status}`);
        }

        const html = await risposta.text();
        const documento = new DOMParser().parseFromString(html, 'text/html');
        const galleria = documento.querySelector('.gallery');

        if (galleria) {
            const galleriaVisualizzata = galleria.cloneNode(true);
            elemento.replaceChildren(galleriaVisualizzata);
            if (window.rendiGalleriaCasuale) {
                window.rendiGalleriaCasuale(galleriaVisualizzata);
            }
        }
    } catch (errore) {
        console.error('Impossibile caricare la galleria:', errore);
    }
}

caricaPagina('../html/grid.html', 'grid');

const cvDialog = document.getElementById('cv-dialog');
const cvContenuto = document.getElementById('cv-contenuto');
const chiudiCv = document.getElementById('chiudi-cv');

if (cvDialog && cvContenuto && chiudiCv) {
    document.addEventListener('click', async (evento) => {
        const linkCv = evento.target instanceof Element
            ? evento.target.closest('#apri-cv, .gallery-cv-link')
            : null;

        if (!linkCv) return;

        evento.preventDefault();
        try {
            if (!cvContenuto.firstElementChild) {
                const risposta = await fetch(linkCv.href);
                if (!risposta.ok) {
                    throw new Error(`Richiesta fallita: ${risposta.status}`);
                }

                const html = await risposta.text();
                const documento = new DOMParser().parseFromString(html, 'text/html');
                const contenuto = documento.querySelector('.cv-container');

                if (!contenuto) {
                    throw new Error('Contenuto CV non trovato');
                }

                cvContenuto.replaceChildren(contenuto.cloneNode(true));
            }

            cvDialog.showModal();
        } catch (errore) {
            console.error('Impossibile aprire il CV:', errore);
            window.location.href = linkCv.href;
        }
    });

    chiudiCv.addEventListener('click', () => {
        cvDialog.close();
    });
}

const form = document.getElementById('formFoto');
const galleria = document.getElementById('galleria');

if (form && galleria) {
    function numeroCasuale(minimo, massimo) {
        return Math.floor(Math.random() * (massimo - minimo + 1)) + minimo;
    }

    form.addEventListener('submit', async (evento) => {
        evento.preventDefault();

        const file = document.getElementById('myFile').files[0];
        const nome = document.getElementById('nome').value.trim();
        const commento = document.getElementById('commento').value.trim();
        if (!file) return;

        let data = 'Data non trovata';
        try {
            if (typeof exifr !== 'undefined') {
                const exif = await exifr.parse(file);
                if (exif && exif.DateTimeOriginal) {
                    data = exif.DateTimeOriginal.toLocaleString('it-IT');
                }
            }
        } catch (errore) {
            console.warn('Nessun EXIF:', errore);
        }

        const urlFoto = URL.createObjectURL(file);
        const card = document.createElement('div');
        const immagine = document.createElement('img');
        const paragrafoNome = document.createElement('p');
        const paragrafoData = document.createElement('p');
        const nomeInGrassetto = document.createElement('strong');

        card.className = 'card';
        card.style.setProperty('--card-width', `${numeroCasuale(180, 340)}px`);
        card.style.setProperty('--card-height', `${numeroCasuale(160, 420)}px`);
        immagine.src = urlFoto;
        immagine.alt = nome || 'Foto caricata';
        immagine.dataset.comment = commento;
        nomeInGrassetto.textContent = nome;
        paragrafoNome.append(nomeInGrassetto);
        paragrafoData.textContent = `Scattata: ${data}`;

        card.append(immagine, paragrafoNome, paragrafoData);
        galleria.append(card);
    });
}