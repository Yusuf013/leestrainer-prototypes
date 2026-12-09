# Lees & Luister – Jumbo (stilstaande ondertitels)

Dit is een kopie van [Jumbo – Prentenboek-hybride](../lees-en-luister-begrip-jumbo-hybride/) met één verschil: **de tekst schuift niet meer mee.** De scène, de scrim (het donkere verloop onder de tekst), de begripspoorten, 📖 Tekst en alle instellingen zijn hetzelfde. De hybride en de link vanuit de boekenkast zijn niet aangepast.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-begrip-jumbo-stil/

## Waarom
Michael van Haaren (Zwijsen) zei op 7 december dat tekst die omhoog schuift lastig is voor kinderen die moeite hebben met lezen. Een vlotte lezer kijkt met zijn ogen alvast vooruit naar het eind van de zin en de volgende zin. Zo leest hij met intonatie en heeft hij bedenktijd bij moeilijke woorden. Als de tekst beweegt, valt dat weg. Zijn advies: laat de tekst stilstaan, maak een tweede variant en laat kinderen kiezen.

## Hoe het werkt
- **Steeds twee zinnen staan stil** op de scrim. Aan het eind van de eerste zin staat de tweede er al. Als het blok gelezen is, vervaagt het kort (0,24 s) en komt het volgende blok ervoor in de plaats. Er schuift niets.
- **Vaste plek.** De eerste regel staat in elk blok en in elke scène op precies dezelfde hoogte, net onder het laagste punt dat een scène ooit bereikt.
  - Dat laagste punt is `SCENE_FLOOR` = 340 in SVG-coördinaten. Het wordt per scherm omgerekend en `SAFE_GAP` = 24 px ruimte eronder gehouden.
  - Het standbeeld aan het eind staat in deze versie iets hoger, zodat het ook boven die lijn blijft.
- **Geen verspringende woorden.** Elk woord heeft in elke zin dezelfde maat. Bij de overgang van zin 1 naar zin 2 veranderen alleen kleur en markering, niet de plek van de woorden.
- **De blokken worden één keer per schermgrootte berekend** (`layoutStill()`).
  - Twee zinnen staan samen in een blok als ze in het tekstvlak passen; anders krijgt elke zin een eigen blok.
  - Een blok gaat nooit over een nieuwe alinea heen.
  - Het hele verhaal gebruikt één lettergrootte, `clamp(22px, 2,7vw, 42px)`, die alleen kleiner wordt (tot 70%) als één zin anders niet past.
  - Op een laptop staan zo 14 van de 20 blokken als paar in beeld. Meer kan niet door de alinea's.
- **Terug lezen:** scrollen kan niet meer, want er beweegt niets. Gebruik ← (vorig woord), tik op een woord voor *Lees vanaf hier*, of gebruik 📖 Tekst bij een vraag. Daar staat nog steeds de hele tekst.

## Testen met kinderen
Onder ⚙️ staat **📌 Tekst: Staat stil / Schuift mee**. Daarmee wissel je zonder te herladen tussen deze variant en het meeschuiven van de hybride.

Een suggestie voor de test:
- Laat elk kind beide varianten lezen, en wissel de volgorde tussen kinderen.
- Vraag daarna welke prettiger leest.
- Noteer waar het kind hapert of de regel kwijtraakt.
