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

## Testen met kinderen: beide varianten vergelijken
Onder ⚙️ en in het startscherm staat de knop **📌 Tekst staat stil / 🎞️ Tekst schuift mee**. Daarmee wissel je zonder te herladen tussen deze variant en de meeschuivende versie.

Een suggestie voor de test:
- Laat elk kind beide varianten lezen, en wissel de volgorde tussen kinderen.
- Vraag daarna welke prettiger leest.
- Noteer waar het kind hapert of de regel kwijtraakt.
