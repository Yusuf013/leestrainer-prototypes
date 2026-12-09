# Lees & Luister – Jumbo (stilstaande ondertitels)

Dit is een kopie van [Jumbo – Prentenboek-hybride](../lees-en-luister-begrip-jumbo-hybride/) met één verschil: **de tekst schuift niet meer mee.** De scène, de scrim (het donkere verloop onder de tekst), de begripspoorten, 📖 Tekst en alle instellingen zijn hetzelfde. De hybride en de link vanuit de boekenkast zijn niet aangepast.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-begrip-jumbo-stil/

## Waarom
Michael van Haaren (Zwijsen) zei op 7 december dat tekst die omhoog schuift lastig is voor kinderen die moeite hebben met lezen. Een vlotte lezer kijkt met zijn ogen alvast vooruit naar het eind van de zin en de volgende zin. Zo leest hij met intonatie en heeft hij bedenktijd bij moeilijke woorden. Als de tekst beweegt, valt dat weg. Zijn advies: laat de tekst stilstaan, maak een tweede variant en laat kinderen kiezen.

## Hoe het werkt
- **Steeds twee zinnen staan stil** op de scrim, in het midden van het tekstvlak. Aan het eind van de eerste zin staat de tweede er al.
- **Als het blok gelezen is**, vervaagt het kort (0,24 s) en komt het volgende blok ervoor in de plaats. Er schuift niets.
- **Een blok gaat nooit over een nieuwe alinea heen.** Twee zinnen die samen langer zijn dan 170 tekens (`BLOCK_MAX`) krijgen elk een eigen blok. Zo passen alle blokken ook op een Chromebook van 1024×600.
- **De tekst staat nooit over de scène.** Het tekstvlak begint net onder het laagste zichtbare figuur (Jumbo, de boot, het standbeeld of de ruiters). Dat wordt live gemeten per scène en per schermgrootte (`fitStill()`, `SAFE_SEL`, `SAFE_GAP` = 22 px), en opnieuw na elke decorwissel. De tekst staat onderaan in dat vlak.
  - Past een blok van twee zinnen er niet in, dan toont het blok één zin tegelijk.
  - Past ook dat niet, dan wordt de letter iets kleiner, tot minimaal 70%.
  - Het tekstvlak is altijd minstens 34% van de schermhoogte.
- **In de code:** `stillLyrics()` vervangt het meescrollen. `makeBlocks()` maakt de blokken. De lijnen in het huidige blok krijgen de klasse `blk`.
- **Terug lezen:** scrollen kan niet meer, want er beweegt niets. Gebruik ← (vorig woord), tik op een woord voor *Lees vanaf hier*, of gebruik 📖 Tekst bij een vraag. Daar staat nog steeds de hele tekst.

## Testen met kinderen
Onder ⚙️ staat **📌 Tekst: Staat stil / Schuift mee**. Daarmee wissel je zonder te herladen tussen deze variant en het meeschuiven van de hybride.

Een suggestie voor de test:
- Laat elk kind beide varianten lezen, en wissel de volgorde tussen kinderen.
- Vraag daarna welke prettiger leest.
- Noteer waar het kind hapert of de regel kwijtraakt.
