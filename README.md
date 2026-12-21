# Hulproute

Praktijkopdracht voor de HH EHBO en HH EHAK 2027 (blended) van CURA BHV. Werktitel.

Cursisten lopen in groepjes van 3 (max. 4) met één tablet per groepje door de locatie van de klant. De app geeft zoekopdrachten en scenario's op pad, en vaardigheden in het lokaal die de instructeur aftekent. Aan het eind bekijkt de instructeur per tablet het eindoverzicht en volgt een klassikale nabespreking.

## Zo werkt de app

- **Tablet klaarzetten:** de instructeur kiest de vertakking en de kleur van het groepje.
- **Verplicht en bonus:** 4 vaardigheden in het lokaal + 3 opdrachten op pad zijn verplicht, 8 opdrachten op pad zijn bonus.
- **Op pad:** bij elke opdracht een foto (van de handeling of van de gekozen plek) en een veld voor antwoorden en bevindingen.
- **In het lokaal:** de instructeur tekent af met de pincode. Is het lokaal bezet, dan doet het groepje eerst een opdracht op pad.
- **Vraag voor de nabespreking:** groepjes noteren onderweg vragen over de stof.
- **Eindoverzicht (pincode):** wat is gedaan, de foto's, de antwoorden van het groepje, het goede antwoord voor de nabespreking en de vragen.
- **Nieuwe sessie:** wist alles van het vorige groepje, ook de foto's.

Alles blijft op de tablet (localStorage en IndexedDB). Er gaan geen gegevens of foto's naar een server. Na één keer openen met internet werkt de app ook offline, en hij is te installeren op het beginscherm (Android: Chrome-menu ⋮ → *App installeren*).

De pincode voor de instructeur staat bovenaan in `js/app.js` (`PINCODE`). Die is alleen bedoeld om te voorkomen dat cursisten per ongeluk iets afvinken.

## Projectstructuur

| Bestand | Wat zit erin |
|---|---|
| `INSTRUCTEUR.md` | instructie voor de instructeur (klaarzetten, aftekenen, eindoverzicht, wissen) |
| `inhoud/*.md` | de opdrachten, één bestand per vertakking. Aan te passen zonder code, zie [INHOUD-AANPASSEN.md](INHOUD-AANPASSEN.md) |
| `js/inhoud.js` | leest de inhoudsbestanden en controleert ze op fouten; lijst met vertakkingen |
| `js/opslag.js` | sessie en foto's op de tablet |
| `js/app.js` | de schermen |
| `css/app.css` | CURA-huisstijl |
| `fonts/` | lettertypen Rokkitt en Open Sans (Google Fonts, SIL Open Font License), in de app zelf zodat ze offline werken |
| `sw.js`, `manifest.webmanifest`, `icons/` | offline en installeerbaar |
| `.nojekyll` | zorgt dat GitHub Pages de bestanden ongewijzigd doorgeeft (niet weghalen) |
| `vercel.json` | instellingen voor Vercel (nu niet in gebruik) |

Geen build-stap en geen afhankelijkheden: het zijn gewone bestanden.

**Let op: de tablets van CURA hebben Chrome 81 en kunnen niet bijgewerkt worden.** Gebruik geen JavaScript of CSS van na Chrome 81, zoals `||=`, `??=`, `replaceAll`, `.at()` of `gap` in flexbox (Chrome 84).

## Werken met branches

- `main` is de live versie, via GitHub Pages: https://cura-bhv.github.io/blended-ehbo-ehak-2027/
- Werk altijd op een eigen branch (`roos/...`, `liza/...`) en open een pull request naar `main`.
- Er is geen testlink per pull request. Lees de wijziging na in *Files changed* en controleer hem na samenvoegen live, op een tablet als het kan.
- Na samenvoegen staat de wijziging binnen een paar minuten live (zie het tabblad *Actions* van de repo).
- De repo is openbaar: zet er geen persoonsgegevens, wachtwoorden of sleutels in.

Een fout in een inhoudsbestand (bijvoorbeeld `Soort: lokal`) laat de app zien zodra je de vertakking kiest, met de opdracht waar het om gaat.

## Lokaal bekijken

Elke eenvoudige webserver werkt, bijvoorbeeld:

```bash
npx serve .
```

Open de app via `http://localhost`, niet als bestand: de offline-functie en het laden van de opdrachten werken alleen via een server.

## Nieuwe vertakking toevoegen

1. Maak `inhoud/<naam>.md` in hetzelfde formaat.
2. Voeg hem toe aan `VERTAKKINGEN` in `js/inhoud.js` en aan `BESTANDEN` in `sw.js`.
3. Verhoog het versienummer van `CACHE` in `sw.js`, zodat de tablets de nieuwe versie ophalen.
