# Lees & Luister – Woordpoorten in ondertitel-modus

**Idee:** dezelfde woordpoorten als in [Woordpoorten](../lees-en-luister-opdracht/), maar in een nieuwe weergave. Het kind zit meteen schermvullend in de animatie en leest de tekst als ondertitel. De zinnen schuiven omhoog zoals songteksten in Apple Music of Spotify: de huidige zin staat groot in beeld, de volgende zin is er al zacht onder te zien.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-ondertitel-poorten/

## Wat is er anders dan Woordpoorten
- Geen topbalk. De animatie vult het hele scherm en bij het starten gaat de pagina naar volledig scherm.
- De tekst staat onderin als ondertitel (`updateLyrics()`). Elke zin is een `div.line` met de klasse `past`, `active`, `next` of `later`. De hele tekst schuift met `translateY`.
- Microfoon en status zweven linksboven. ⛶ (volledig scherm) en ⚙️ (instellingen) staan rechtsboven.
- Bij een slotje faden de ondertitels uit en komt de opdracht over de schermvullende scène. Daarna lees je verder op dezelfde zin.
- Onder ⚙️ kun je de opdracht ook in een pop-up laten verschijnen. Bij "Alleen tekst" komt hij altijd in een pop-up.

## Testen
- Zonder microfoon: kies "Bekijk de demo" of druk op de spatiebalk.
- Met microfoon: gebruik Chrome of Edge (spraakherkenning van de browser).
