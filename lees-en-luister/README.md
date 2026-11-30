# Lees & Luister

**Doel:** leesmotivatie. Het kind leest hardop. De software leest via de microfoon mee en speelt geluiden en animaties af zodra het kind een sleutelwoord uitspreekt.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister/

Alle code staat in [`index.html`](index.html). Werkt alleen via `https://` of `localhost`, in Chrome of Edge.

> **Privacy:** deze versie gebruikt de spraakherkenning van de browser (`webkitSpeechRecognition`, taal `nl-NL`). Chrome stuurt de spraak naar Google.
> Wil je dat niet, gebruik dan de [offline versie](../lees-en-luister-offline/).

## Waar pas je wat aan?

| Wat | Waar zoeken in `index.html` | Uitleg |
|---|---|---|
| Het verhaal | `const STORY=` | Elke regel is een zin. Koppel een geluid aan een woord met `{woord\|cue}`, bijvoorbeeld `{apen\|monkeys}`. |
| Beschikbare cues | `const CUES=` en `const SCENE=` | `CUES` bevat icoon en naam, `SCENE` wat er in beeld en geluid gebeurt. |
| Geluiden | object `Snd` | Gegenereerd met de Web Audio API, er zijn geen audiobestanden. Een echte opname voeg je toe met `new Audio('apen.mp3').play()` in de juiste functie in `SCENE`. |
| Meeleesgevoeligheid | functies `sim()` en `align()` | `sim()`: hoe sterk een woord op het verwachte woord moet lijken. `align()`: hoeveel woorden de software vooruit mag kijken (nu 4). |
| Spraakherkenning | object `Rec` | Binnen Claude gebruikt het de dictation van Claude, daarbuiten de spraakherkenning van de browser. |
