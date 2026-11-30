# Leestrainer Wereldreis

**Doel:** woordenschat. Het kind kiest een leesboek (AVI-niveau, pakket A/B), reist over een wereldbol naar een bestemming, leest een verhaal met klikbare woorden en doet daarna een leeractiviteit.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/wereldreis/

Alle code staat in [`index.html`](index.html).

## Waar pas je wat aan?

| Wat | Waar zoeken in `index.html` | Uitleg |
|---|---|---|
| Verhalen, woorden en activiteiten | `const STORIES = [` | Markeer een woordenschatwoord met `{woord}` of `{weergave\|sleutel}`. De uitleg staat bij `words:`, de activiteit (`match`, `fill` of `spot`) bij `activity:`. |
| Leesboeken (AVI-niveaus, pakketten) | `const BOOKS=[` | Een boek met `stories:[...]` is speelbaar. Een boek met `preview:[...]` staat op "binnenkort". |
| Huisstijl | CSS-blok onder `HUISSTIJL` | Kleuren zoals `--purple` en `--zblue`. |
| 3D-wereldbol | Three.js en kaartdata | Worden van een CDN geladen. Zonder internet valt de pagina terug op een eenvoudige wereldbol. |
