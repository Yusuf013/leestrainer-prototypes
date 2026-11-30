# Lees & Luister – Novo-spraakherkenning

Hetzelfde prototype als [Lees & Luister](../lees-en-luister/), maar met de **officiële spraakherkenning van de opdrachtgever** (Novo, via Zwijsen).
De andere versies blijven ongewijzigd, zodat je ze kunt vergelijken.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-novo/ (gebruikt de [token-server](../token-server/README.md) op `https://leestrainer-token.yusuf013.workers.dev`)

## Hoe het werkt

1. De browser vraagt een token op bij de [token-server](../token-server/README.md). De API-sleutel blijft daar geheim.
2. De browser opent een websocket naar de Speech Analysis API (`speech-api-nl`).
3. Met `set_prompt` stuurt de browser het verhaal vanaf de huidige plek, per zin (multi-prompt).
4. De opname wordt in stukjes van 250 ms gestreamd.
5. Met `intermediate_result` laat Novo weten welke woorden al gelezen zijn. Het streepje schuift mee en de geluiden starten.
6. Aan het einde vraagt de browser met `get_result` de analyse op. Het eindscherm toont daarna hoe vloeiend het kind las en hoeveel zinnen goed waren.

## Zo blijft het binnen de limiet

Alle grenzen staan bovenaan de code in `LIMITS`. Pas ze aan zodra de opdrachtgever de echte limieten doorgeeft.

| Grens | Standaard | Waarom |
|---|---|---|
| Eén verbinding tegelijk | altijd | Dubbel klikken opent geen tweede verbinding |
| Microfoon pas aan bij drukken | altijd | Geen verbinding als niemand leest |
| Stoppen bij stilte | 20 seconden | Gebruikt de timeout van Novo zelf |
| Stoppen bij ander tabblad of venster | altijd | Geen opname die doorloopt op de achtergrond |
| Maximale sessie | 10 minuten | Daarna moet het kind opnieuw op de microfoon drukken |
| Per apparaat | 20 keer per uur, 60 minuten per dag | Voorkomt dat één apparaat alles opmaakt |
| Tokens hergebruiken | 20 min / 1 dag | Nieuw token alleen als het oude bijna verloopt, en eerst via de refresh token |
| Opnieuw verbinden | max. 2 keer, met oplopende wachttijd | Geen eindeloze lus als de server plat ligt |
| Verbinding openhouden | ping elke 25 seconden | Niet vaker dan nodig |

Op het startscherm zie je hoeveel de microfoon op dit apparaat al gebruikt is.

## Privacy

- Er gaat geen naam, leeftijd, school of andere persoonlijke informatie naar Novo. De `userId` is een willekeurige ID per apparaat.
- Leerlingen krijgen geen extra rechten. Ze kunnen dus geen opnames of resultaten van zichzelf of anderen terughalen.
- **Nog navragen bij de opdrachtgever:** worden opnames en analyses standaard bewaard in de Data API, en hoe lang? Dat staat niet in de documentatie.

## Lokaal testen

Zie [token-server/README.md](../token-server/README.md#lokaal-testen). Op `localhost` kun je de adressen overschrijven met `?tokenServer=…` en `?speechWs=…`, en met `?debug` zie je alle berichten in de console.
