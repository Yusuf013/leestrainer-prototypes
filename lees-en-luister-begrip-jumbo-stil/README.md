# Lees & Luister – Jumbo (stilstaande ondertitels)

Dit is een kopie van [Jumbo – Prentenboek-hybride](../lees-en-luister-begrip-jumbo-hybride/) met één verschil: **de tekst schuift niet meer mee.** De scène, de scrim (het donkere verloop onder de tekst), de begripspoorten, 📖 Tekst en alle instellingen zijn hetzelfde. De hybride en de link vanuit de boekenkast zijn niet aangepast.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-begrip-jumbo-stil/

## Waarom
Michael van Haaren (Zwijsen) zei op 7 december dat tekst die omhoog schuift lastig is voor kinderen die moeite hebben met lezen. Een vlotte lezer kijkt met zijn ogen alvast vooruit naar het eind van de zin en de volgende zin. Zo leest hij met intonatie en heeft hij bedenktijd bij moeilijke woorden. Als de tekst beweegt, valt dat weg. Zijn advies: laat de tekst stilstaan, maak een tweede variant en laat kinderen kiezen.

## Hoe het werkt
- **Steeds twee zinnen staan stil** op de scrim. Aan het eind van de eerste zin staat de tweede er al. Als het blok gelezen is, vervaagt het kort (0,24 s) en komt het volgende blok ervoor in de plaats. Er schuift niets.
- **Vaste plek, zo laag mogelijk.** De eerste regel staat in elk blok en in elke scène op precies dezelfde hoogte. Die lijn ligt zo laag dat het hoogste blok van het verhaal nog net boven de onderrand past, en nooit hoger dan net onder het laagste punt van alle scènes (`SCENE_FLOOR` = 340 in SVG-coördinaten).
  - Op elk scherm komt de lijn zo op ongeveer 66 tot 68% van de hoogte, als ondertiteling.
  - Het standbeeld aan het eind staat in deze versie iets hoger, zodat het boven die lijn blijft.
- **Ruimte voor icoontjes.** Boven de eerste regel is vaste ruimte vrijgehouden (`.95em`), zodat icoontjes boven woorden niet worden afgesneden.
- **Geen verspringende woorden.** Elk woord heeft in elke zin dezelfde maat. Bij de overgang van zin 1 naar zin 2 veranderen alleen kleur en markering, niet de plek van de woorden.
- **Blokken en lettergrootte worden één keer per schermgrootte berekend** (`layoutStill()`).
  - Twee zinnen staan samen in een blok als ze passen; anders krijgt elke zin een eigen blok. Een blok gaat nooit over een nieuwe alinea heen.
  - De lettergrootte (maximaal 52 px) is de grootste waarbij (bijna) alle zinsparen nog passen, want vooruitkijken gaat vóór grotere letters. Nooit kleiner dan 26 px (`MIN_PX`).
  - Het resultaat:

    | Scherm | Lettergrootte | Zinsparen |
    |---|---|---|
    | Laptop 1280×760 | 35 px | 14 van 20 |
    | Chromebook 1024×600 | 26 px | 14 van 20 |
    | 1920×1000 | 44 px | 13 van 21 |
    | 2560×1300 | 49 px | 14 van 20 |

- **Terug lezen:** scrollen kan niet meer, want er beweegt niets. Gebruik ← (vorig woord), tik op een woord voor *Lees vanaf hier*, of gebruik 📖 Tekst bij een vraag. Daar staat nog steeds de hele tekst.

## Begripsvragen: vraag en uitleg op de plek van de tekst
Bij een kompasje 🧭 komt de vraag op de plek van het verhaal, niet meer bovenin. Het kind houdt zo één vaste leesplek: verhaal, vraag, uitleg.
- **De scène en de donkere scrim-fade blijven precies zoals tijdens het lezen**, op dezelfde plek en in dezelfde grootte. Er verspringt dus niets. De antwoorden (tikken of slepen) blijven in het plaatje en staan altijd boven de vraag: op alle geteste schermen met minstens 18 px ruimte.
- **Daaronder, op dezelfde lijn als de verhaaltekst, staat de vraag** (`.qband`): een klein label 🧭 VRAAG, de vraag in de stijl van de ondertitels (donker, wit, 80% van de verhaaltekst), met 🔊 voorlezen en 📖 Tekst rechts ernaast. De vraag begint links precies waar de verhaaltekst begon.
- **Na een antwoord verschijnt de uitleg onder de vraag** met een fade. De vraag blijft altijd staan, iets gedimd.
  - Goed: groene accentstreep met ✅ en de knop **Verder ▶**.
  - Fout: amber accentstreep met 🤔 en een tip. Geen rood.
- **📖 Tekst in dezelfde stijl.** De vraag en de uitleg blijven onderin op hun plek staan. De hele tekst verschijnt met een fade erboven als donker paneel in dezelfde kolom als de ondertitels. Je kunt erin scrollen.
  - De bewijszinnen (na een fout antwoord) krijgen een amber markering, net als de tip in de uitleg. Het paneel scrolt er zelf naartoe.
  - De knop heet dan **✕ Sluit tekst**.
- **Kleuren:** vraag, uitleg en tekstpaneel zijn donker, zodat ze aanvoelen als de ondertitels. Dit wijkt af van het lichte "melkglas" van de hybride, dus overleg met Jonas. Met ⚙️ 🧭 Vraag: Bovenin krijg je de lichte stijl van de hybride terug.
- **Pas het op elk scherm?** Ja: op 1024×600, 1280×760 en 1920×1000 passen vraag en uitleg samen in het vlak, met minstens 24 px ruimte onderin.
- **Onder ⚙️ staat 🧭 Vraag: In tekstvlak / Bovenin** om te vergelijken met de oude manier (vraag bovenin, pop-up onderin).

## Testen met kinderen
Onder ⚙️ staat **📌 Tekst: Staat stil / Schuift mee**. Daarmee wissel je zonder te herladen tussen deze variant en het meeschuiven van de hybride.

Een suggestie voor de test:
- Laat elk kind beide varianten lezen, en wissel de volgorde tussen kinderen.
- Vraag daarna welke prettiger leest.
- Noteer waar het kind hapert of de regel kwijtraakt.
