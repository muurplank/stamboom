# Stamboom Beers

Interactieve stamboom van de familie Beers: een getekende familielijn, verhalen en een uitklapbare boom met alle nakomelingen. Werkt op telefoon en laptop, in lichte en donkere modus.

**Bekijken:** https://muurplank.github.io/stamboom/ (alleen met het familiewachtwoord)

## Privacy

In de stamboom staan mensen die nog leven. Daarom staan de gegevens hier alleen versleuteld, in `data/stamboom.enc.json` (AES-256-GCM, sleutel via PBKDF2). De browser ontsleutelt ze pas na het invullen van het wachtwoord. De leesbare bestanden en het wachtwoord staan in `private/`, en die map gaat niet mee naar GitHub.

## Gegevens aanpassen

1. Wijzig `private/stamboom.json` (personen) of `private/verhalen.json` (verhalen en aantekeningen). Komt er een nieuwe plaats bij, zet dan de breedte- en lengtegraad in `private/plaatsen.json`, anders ontbreekt die op de kaart.
2. Voer `node scripts/versleutel.mjs` uit.
3. Commit en push. GitHub Pages werkt de site vanzelf bij.

Een nieuw wachtwoord instellen: pas `private/wachtwoord.txt` aan en herhaal stap 2 en 3. Oude versies in de git-geschiedenis blijven te openen met het oude wachtwoord.

Bewaar zelf een kopie van de map `private/`: zonder wachtwoord zijn de gegevens niet terug te halen.

## Lokaal bekijken

```
python3 -m http.server
```

Open daarna http://localhost:8000.
