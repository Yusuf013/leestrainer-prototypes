# Testversie 2 – dynamische ondertiteling

Versie voor de gebruikerstest. Dit is een kopie van [Jumbo – Prentenboek-hybride](../lees-en-luister-begrip-jumbo-hybride/), de versie achter de boekenkast. Er is één verschil: **een ander verhaal**.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/testversie-2-dynamische-ondertiteling/

## Het verhaal: Wordt de fabriek gesloopt?
Echte tekst uit een Estafette-leesboek (les 3–4).
- **Waar het over gaat:** de vader van Samet leest dat de oude fabriek misschien wordt afgebroken. Daar moeten kantoren en een rijschool komen. Samet wil de tuin bij de fabriek redden.
- **Hoe dat kan:** er bestaat een wet dat er niet gebouwd mag worden als er zeldzame dieren of planten leven. Samet hoorde in de tuin padden. Misschien is dat de zeldzame **rugstreeppad**.
- **Hoe het afloopt:** vader belt een bioloog, en Samet gaat op school een handtekeningenactie organiseren.

## Wat hetzelfde is als de hybride
- **De ondertiteling schuift mee:** de tekst schuift zin voor zin omhoog, zoals songteksten in Apple Music.
- **Ook gelijk:** woordfocus, scène-adaptieve kleuren, de donkere scrim, de lichte "melkglas"-vragen, 📖 Tekst, instellingen, microfoon en de vier soorten vragen.

## Wat er nieuw is
- **Vijf scènes** (SVG, net als bij Jumbo):
  - thuis op de bank, met de telefoon;
  - de oude fabriek, met het bouwplan, het kantoor als "spookgebouw" en een slippende auto;
  - de tuin bij de fabriek, met boomhut, braam, brandnetels, vingerhoedskruid en vogels;
  - de tuin in de schemer, met de rugstreeppad op een steen;
  - de school, met het bord voor de handtekeningen.
- **Eigen geluiden** (Web Audio):
  - telefoon, sloop en slippende banden;
  - merel, ekster en de ratelende roep van de rugstreeppad;
  - rennen, schrijven en de telefoon die overgaat.
- **Vier begripsvragen** in de scène, van dezelfde vier soorten als bij Jumbo:

  | Vraag | Soort | Bewijszinnen |
  |---|---|---|
  | Wat betekent *afbreken*? | kiezen | 1 en 3 |
  | Wanneer mag er volgens de wet niet gebouwd worden? | tikken in het plaatje | 21 en 22 |
  | Welk dier heeft Samet alleen *gehoord*? | tikken en luisteren | 37 en 40 |
  | Wat gaat Samet op school *organiseren*? | slepen naar het schoolbord | 50 |

## Code
- `STORY` is het verhaal. `{woord|cue}` koppelt een geluid of animatie aan een woord.
- `REDUCE` en `SCENE` bepalen wat er in beeld gebeurt.
- `POORTEN` bevat de vragen. Het nieuwe vraagtype `board` (slepen naar het schoolbord) staat in `buildBoard()`.

> De tekst is van Zwijsen. Overleg met de opdrachtgever of hij openbaar online mag staan.
