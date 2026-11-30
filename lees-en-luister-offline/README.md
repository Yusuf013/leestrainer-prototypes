# Lees & Luister – offline spraakherkenning (testversie)

Hetzelfde prototype als [Lees & Luister](../lees-en-luister/), maar de spraak wordt **op het apparaat zelf** herkend met [vosk-browser](https://github.com/ccoreilly/vosk-browser) (WebAssembly) en het Nederlandse model `vosk-model-small-nl-0.22`.

**Live:** https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-offline/

## Waarom deze versie?

- Minder vertraging.
- De spraak van het kind gaat niet naar een server. Dat is beter voor de AVG.

## Hoe het werkt

- **Woordenlijst:** de herkenner luistert standaard alleen naar woorden uit het verhaal. Dat maakt hem sneller en nauwkeuriger. Je kunt dit uitzetten in het startscherm.
- **Streepje loopt voor:** het streepje staat alvast op het woord dat het kind hierna leest en schuift mee zodra het kind praat. Je kunt dit uitzetten in het startscherm.
- **Eerste keer:** het model (±40 MB) wordt gedownload en omgezet. Daarna staat het in de opslag van de browser (Cache API) en start het direct, ook zonder internet.
- **Meten:** naast de herkende tekst staat ⚡ de gemiddelde tijd van beginnen met praten tot het eerste herkende woord. Hiermee vergelijk je deze versie met de gewone versie.

## Model zelf hosten

Zet `vosk-model-small-nl-0.22.zip` in [`model/`](model/LEESMIJ.md). De pagina probeert eerst die map en daarna de mirror op Hugging Face.
Lukt beide niet, dan kan de gebruiker het zip-bestand zelf kiezen in het startscherm.

## Beperkingen

Werkt alleen via https (GitHub Pages) of `localhost`, in een recente versie van Chrome of Edge. Werkt niet in een Claude-artifact, omdat die de microfoon blokkeert.

Voor wat je in de code kunt aanpassen (verhaal, cues, geluiden), zie de [README van Lees & Luister](../lees-en-luister/README.md#waar-pas-je-wat-aan). De opbouw van de code is grotendeels hetzelfde.
