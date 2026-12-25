# Sito di ChoreFox

Online su https://chorefox.github.io (repository pubblico `chorefox/chorefox.github.io`, pubblicato da GitHub Pages dal branch `main`).

## Pagine

- `index.html`: home in inglese. È «Una giornata a casa»: scorrendo passa la giornata, dalle 7:30 alla domenica sera; il cielo e la luce cambiano, la casa in sezione e l'iPhone mostrano l'app al lavoro, e Tea si muove come nell'app.
- `it/index.html`: home in italiano. Chi ha il browser in italiano e apre la home inglese arriva qui, a meno che non abbia scelto «English».
- `support.html`, `privacy.html`, `terms.html`: inglese e italiano nella stessa pagina; `lang.js` ne mostra una (con `#it` o `#en` nell'indirizzo si sceglie). App Store Connect usa `privacy.html` e `support.html`: questi nomi non vanno cambiati.
- `404.html`: la pagina per gli indirizzi sbagliati.

## File

- `casa.css` e `casa.js`: grafica e movimenti della home (casa, cielo, iPhone, Tea disegnata con gli stessi pezzi e gli stessi movimenti dell'app).
- `style.css`: grafica e colori delle altre pagine, gli stessi dell'app, in chiaro e in scuro.
- `lang.js`: la lingua. `site.js`: il lettore del video demo, oggi non usato da nessuna pagina.
- `img/`: icona, badge, immagini di anteprima per i social (`og-en.jpg`, `og-it.jpg`); in `img/casa/` i disegni dell'app usati nella home (la casa con le sue luci, le stanze, gli oggetti, i reparti e i pezzi di Tea). Le schermate e i disegni della vecchia home (`screen-*.webp`, `demo-poster.webp`, `tea-gift.webp`, `tea-relax.webp`, `tea-shopping.webp`, `tea-trophy.webp`) sono ancora qui, ma nessuna pagina li usa più.
- `video/chorefox-demo.mp4`: il video demo da 45 secondi; dalla nuova home non è più collegato.
- `sitemap.xml` e `robots.txt`: per i motori di ricerca.

Il badge «Download on the App Store» è quello ufficiale di Apple (in inglese e in italiano), preso dagli strumenti di marketing di Apple e salvato in `img/`: il sito non carica niente da altri server.

## Come si cambia

Le pagine si generano con `strumenti/sito/genera_sito.py` (nella cartella del progetto): stessi testi in inglese e italiano, stessa testata e stesso piè di pagina ovunque. I testi della home sono in `sorgenti/casa/en.html` e `sorgenti/casa/it.html` (quelli dentro l'iPhone in `sorgenti/casa.js`), quelli delle altre pagine dentro `genera_sito.py` (per la privacy in `sorgenti/privacy_en.html` e `privacy_it.html`). Si lancia `python3 genera_sito.py` e la cartella `out` è il sito nuovo.

## Un dominio tuo, quando vorrai

1. Compra il dominio (per esempio `chorefox.app`).
2. Su GitHub verifica il dominio (impostazioni del tuo account › Pages › Add a domain, con il record TXT che ti indica): così nessun altro può collegarlo a un suo sito.
3. Su GitHub, nel repository: Settings › Pages › Custom domain, scrivi il dominio e premi Save. Poi spunta «Enforce HTTPS».
4. Dove hai comprato il dominio aggiungi i record DNS di GitHub Pages: quattro record A (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) e un CNAME `www` → `chorefox.github.io`.
5. In `genera_sito.py` cambia `SITE` con il dominio nuovo e rigenera; in App Store Connect aggiorna gli indirizzi di privacy, supporto e marketing.

I vecchi indirizzi su chorefox.github.io continuano a funzionare: GitHub li porta al dominio nuovo.

## Sicurezza

- Ogni pagina ha la sua Content-Security-Policy (carica solo file del sito) e la Referrer-Policy.
- Niente cookie, statistiche, moduli o login; nessuno script scritto dentro le pagine.
- Se un altro sito prova a mostrare una pagina dentro la sua, la pagina si nasconde (contro il clickjacking).
- GitHub Pages non permette di aggiungere intestazioni di sicurezza (HSTS, X-Frame-Options, X-Content-Type-Options): con un dominio tuo si possono avere mettendo davanti Cloudflare.
- Nella cartella del sito vanno solo i file del sito: niente backup, appunti o file `.env`.
