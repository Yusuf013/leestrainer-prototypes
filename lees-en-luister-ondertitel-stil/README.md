# Lees & Luister – stilstaande ondertitels

**Waarom deze variant:** in de voortgangsbespreking van 7 december gaf Michael van Haaren (Zwijsen) feedback op de [ondertitel-modus](../lees-en-luister-ondertitel-poorten/):
- **Tekst die omhoog schuift, is lastig voor kinderen die moeite hebben met lezen.** Een vlotte lezer kijkt met zijn ogen alvast vooruit naar het eind van de zin en naar de volgende zin. Zo leest hij met intonatie en heeft hij bedenktijd bij moeilijke woorden. Als de tekst beweegt, valt dat weg. En de animatie beweegt al.
- **Achter de tekst hoort een egale, rustige achtergrond** met goed contrast. Er mag geen illustratie doorheen lopen.
- **Maak een tweede variant en laat kinderen kiezen welke prettiger leest.**

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-ondertitel-stil/

## Wat is er anders dan de ondertitel-modus
- **De tekst beweegt niet.** Er staan steeds twee zinnen (een blok) stil in beeld. Het kind ziet aan het eind van de eerste zin de tweede al staan.
- **Een nieuw blok verschijnt pas als het blok gelezen is.** Het oude blok vervaagt dan kort (0,24 s) en het nieuwe komt ervoor in de plaats. Er schuift niets.
- **Twee zinnen die samen langer zijn dan 200 tekens** worden gesplitst, zodat elke zin een eigen blok krijgt (`BLOCK_MAX` in de code).
- **Rustig leesvlak.** De band onder de tekst is een egaal donker vlak (`#0b1719`) met een duidelijke rand. Er is geen verloop over de illustratie, alle tekst is wit en het huidige woord heeft een paarse markering.
- **Woordpoorten, woordmenu ("Lees vanaf hier"), demo en microfoon werken zoals in de ondertitel-modus.**

## Achtergrond van het tekstvlak
Onder ⚙️ staat een knop die wisselt tussen drie achtergronden:
- **🎨 Kleur van de scène (standaard).** Het vlak krijgt een gedempte kleur uit de animatie: rivierblauw, bosgroen, grijsblauw bij onweer en blauwgroen aan het eind (`BAND` in de code). Elke kleur heeft een contrast van minstens 7:1 met witte tekst (WCAG AAA).
  - De kleur wisselt alleen bij een nieuw blok zinnen, met een trage fade van 1,5 s. Midden in een zin verandert er dus niets.
- **🌙 Donker.** Een vaste, egale donkere kleur (`#0b1719`).
- **☀️ Licht.** Crème (`#FAF7F0`) met bijna zwarte tekst (contrast 14,6:1), zoals in een leesboek.

Michael vroeg om een egale, rustige achtergrond, niet om een specifieke kleur. Met deze knop kun je testen wat kinderen het prettigst vinden.

## Testen met kinderen: beide varianten vergelijken
Onder ⚙️ en in het startscherm staat de knop **📌 Tekst staat stil / 🎞️ Tekst schuift mee**. Daarmee wissel je zonder te herladen tussen deze variant en de meeschuivende versie. De achtergrondknop werkt alleen bij stilstaande tekst.

Een suggestie voor de test:
- Laat elk kind beide varianten lezen, en wissel de volgorde tussen kinderen.
- Vraag daarna welke prettiger leest.
- Noteer waar het kind hapert of de regel kwijtraakt.
