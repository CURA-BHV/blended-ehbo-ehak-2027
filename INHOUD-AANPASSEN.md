# Zo pas je een opdracht aan in Hulproute

Voor Roos. Je hebt geen programma nodig, alleen de browser. Je kunt niets kapotmaken: elke wijziging komt eerst in een **voorstel** dat je op een tablet kunt bekijken. Pas als Liza het voorstel samenvoegt, staat het live op de tablets.

## Eenmalig: inloggen

1. Ga naar **github.com** en log in. Heb je nog geen account, maak er dan een aan met je CURA-mailadres.
2. Je krijgt een uitnodiging van **CURA-BHV** in je mail. Klik op **Join CURA-BHV**.
3. Open de repository **CURA-BHV/hulproute**. Zet hem bij je bladwijzers.

## Waar staan de opdrachten?

In de map **inhoud** staat één bestand per vertakking:

| Bestand | Vertakking |
|---|---|
| `ehak-kinderopvang.md` | EHAK · Kinderopvang |
| `ehak-school-bso.md` | EHAK · School en BSO |
| `ehbo-kantoor-publiek.md` | EHBO · Kantoor en publiek |
| `ehbo-zorg.md` | EHBO · Zorg |
| `ehbo-productie-techniek-lab.md` | EHBO · Productie, techniek en lab |
| `ehbo-kinderen.md` | EHBO · Kinderen |

Elke opdracht ziet er zo uit:

```
## Hete thee
- Soort: scenario
- Bonus: nee
- Les: 4
- Zoekopdracht: Zoek een plek waar warm drinken wordt gemaakt.
- Situatie: Een peuter trekt een beker thee van het aanrecht. De thee loopt over de onderarm.
- Opdracht: Laat zien wat je doet. Kennisvraag: wat doe je met blaren?
- Foto: Eén van jullie speelt het slachtoffer, de anderen laten zien wat jullie doen.
- Antwoord: Koelen: 10 tot 20 minuten met lauw, zacht stromend water. ...
```

- **Soort** is `lokaal`, `vind` of `scenario`.
- **Bonus** is `ja` of `nee`.
- **Les** is het nummer van de les in de e-learning (1 t/m 4).
- **Antwoord** zien de cursisten niet. Het staat in het eindoverzicht voor de instructeur.
- **Beeld** (mag ontbreken) is de bestandsnaam van een sfeerbeeld in de map `beelden/`. Hoe je die maakt staat in [BEELDEN.md](BEELDEN.md).

Pas alleen de tekst **na** de dubbele punt aan. Laat `##`, `-` en de woorden vóór de dubbele punt staan.

## Een opdracht aanpassen

1. Klik op de map **inhoud** en dan op het bestand van de vertakking.
2. Klik rechtsboven op het **potloodje** (Edit this file).
3. Pas de tekst aan.
4. Klik rechtsboven op de groene knop **Commit changes…**.
5. In het venster dat opent:
   - Schrijf bij *Commit message* kort wat je deed, bijvoorbeeld `Hete thee: antwoord aangepast`.
   - Kies **Create a new branch for this commit and start a pull request**.
   - Geef de branch een naam die met `roos/` begint, bijvoorbeeld `roos/hete-thee`.
   - Klik op **Propose changes**.
6. Klik op het volgende scherm op **Create pull request**.

Klaar. Je hebt nu een voorstel gedaan.

## Je wijziging nakijken

Er is geen testversie van je voorstel. Kijk je wijziging daarom goed na in je pull request: klik op het tabblad **Files changed**. Rood is weggehaald, groen is nieuw.

Klopt het niet? Klik bij het bestand op de drie puntjes en **Edit file**. Pas aan en klik op **Commit changes** (kies dan gewoon de bestaande branch).

## Live zetten

Laat Liza weten dat je voorstel klaar is. Zij kijkt mee en klikt op **Merge**. Binnen een paar minuten staat de wijziging live op https://cura-bhv.github.io/hulproute-app/. Open die link en kies de vertakking: staat er een fout in een opdracht, dan meldt de app dat meteen. De tablets halen de nieuwe versie op zodra ze verbinding hebben en de app opnieuw openen.

## Meerdere opdrachten tegelijk

Dat mag in één voorstel. Wil je na je eerste wijziging nog een opdracht aanpassen in hetzelfde voorstel, ga dan in je pull request naar **Files changed** (zie hierboven). Voor een nieuw onderwerp maak je gewoon een nieuw voorstel.

## Hulp nodig?

Vraag het Liza. Ging er iets mis? Geen probleem: zolang het voorstel niet is samengevoegd, verandert er niets op de tablets.
