# Handleiding: website, Supabase, Vercel en media

In gewone woorden: **GitHub bewaart de code, Vercel zet de website online, Supabase bewaart forumgegevens en controleert adminacties, en Vercel Blob bewaart grote openbare mediabestanden.**

## Waar staat wat?

- `views/` — de HTML-pagina’s.
- `styles/` — gedeelde en pagina-specifieke CSS.
- `controllers/` — JavaScript voor menu’s, taalkeuze, forum en andere interacties.
- `recourse/` — afbeeldingen, muziek en de originele videobestanden.
- `supabase/functions/forum-admin/` — serverfunctie die de forum-admincode controleert.
- `supabase/.env` — lokale admincode. Dit bestand staat in `.gitignore` en hoort niet op GitHub.
- `vercel.json` — instellingen waarmee Vercel de website serveert.
- `.vercelignore` — voorkomt dat de twee grote MP4’s meegaan in een site-deploy.

## Wat gebeurt er bij publiceren?

1. Je past bestanden aan en maakt een Git-commit.
2. Je pusht de commit naar de branch `main` op GitHub.
3. Vercel maakt automatisch een nieuwe website-deploy, zolang de GitHub-koppeling actief is.
4. Supabase-functies worden niet automatisch gedeployed. Die stap voer je apart uit met de Supabase CLI.

In Vercel hoort **Root Directory** op `cod` te staan en **Framework Preset** op `Other`. Dit is een statische website; er is geen build command nodig.

## Supabase en de forum-admin

De forumcontroller gebruikt de URL en publieke publishable key van het bestaande Supabase-project. Die publieke key hoort bij frontendcode. Zet een Supabase **service-role key** nooit in HTML, CSS, JavaScript of Vercel-frontendvariabelen.

De admincode staat lokaal in `supabase/.env`. Om de Edge Function te publiceren of bij te werken:

```sh
cd ~/Documents/GitHub/Grimnastics/cod/supabase
./node_modules/.bin/supabase login
./node_modules/.bin/supabase link --project-ref tdkscvugebioxpeqoeut
./node_modules/.bin/supabase secrets set --env-file .env
./node_modules/.bin/supabase functions deploy forum-admin
```

Je hoeft alleen opnieuw in te loggen als de CLI daarom vraagt. Als je de admincode wijzigt, pas je `.env` aan en voer je de laatste twee opdrachten opnieuw uit. De code komt dan als servergeheim in Supabase terecht; hij wordt niet meegestuurd met de website.

## Media toevoegen

### Grote video’s en andere grote bestanden

Grote MP4-bestanden horen in de **Public Blob Store** van Vercel. De twee huidige video’s zijn daar al opgeslagen. Hun openbare URL’s worden gebruikt in:

- `views/ogs.html`
- `views/video.html`

Een Vercel Hobby-deploy heeft een uploadlimiet van 100 MB voor statische bestanden. De MP4’s zijn groter en daarom staan ze in `.vercelignore`. Laat ze daar staan; de website haalt ze op via hun Blob-URL.

Voor een nieuwe grote video:

1. Open je Vercel-project → **Storage** → de Public Blob Store.
2. Upload het bestand.
3. Kopieer de openbare URL.
4. Vervang in de relevante HTML-pagina de `src` van het `<video>`-element door die URL.
5. Commit en push naar `main`; Vercel publiceert de wijziging automatisch.

Blob-links zijn openbaar: iedereen met de link kan het bestand bekijken. Gebruik Public Blob dus alleen voor media die op de website openbaar mag zijn.

### Kleine afbeeldingen en audio

Kleinere, vaste bestanden kunnen onder `recourse/` staan en met de site worden gepubliceerd. Gebruik in een HTML-pagina onder `views/` bijvoorbeeld:

```html
<img src="../recourse/voorbeeld.jpg" alt="Korte beschrijving">
```

Bestanden groter dan Vercels uploadlimiet moeten naar Blob; voeg ze niet aan de Vercel-deploy toe.

### Media die bezoekers op het forum uploaden

Forumuploads gebruiken de bestaande Supabase Storage-bucket `forum-media`. Dat is apart van Vercel Blob en bedoeld voor bestanden die bezoekers via het forum toevoegen.

## Nieuwe pagina toevoegen

1. Maak de HTML-pagina in `views/`.
2. Zet de styling in `styles/pages/naam.css` en link die vanuit de HTML.
3. Zet nieuw interactiegedrag in `controllers/naam.js`.
4. Link de pagina in de menu’s waar die bereikbaar moet zijn.
5. Commit en push naar `main`.

Houd geheime waarden in `.env` of als Supabase Secret. Zet ze nooit in `views/`, `controllers/` of andere bestanden die naar GitHub gaan.
