# Lees & Luister – Woordpoorten

**Idee:** het kind leest het verhaal hardop, zoals in [Lees & Luister](../lees-en-luister/). Op een paar plekken staat een 🔒 **slotje** in de tekst.
Daar heeft Okki hulp nodig: het kind doet eerst een woordopdracht en leest daarna verder.
Zo komen leesmotivatie (hardop lezen met geluid) en woordenschat (het doel van de projectgroep) samen.

**Live:**
- Opdracht groot in de animatie: https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-opdracht/
- Opdracht in een pop-up: https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-opdracht/?weergave=popup

De weergave kun je ook kiezen met de knop in het startscherm.

## De drie poorten

| Plek in het verhaal | Woord | Opdracht | Beloning |
|---|---|---|---|
| Vóór "Hoog boven haar hoofd slingerden apen…" | slingeren | Tik op de aap die slingert (niet op die die zit of rent) | 🌿 liaan |
| Vóór "Boem! Daar rommelde de donder." | rommelen | Luister naar drie geluiden en kies het geluid dat rommelt | ⚡ bliksemsteen |
| Vóór "Toen hoorde ze iets terug: het gekwaak…" | gekwaak | Sleep het dier dat kwaakt naar het geluid in het donker | 🐸 kikkersticker |

De poort staat **vóór** de zin met het woord. Zo leert het kind eerst wat het woord betekent, en ziet het daarna de animatie tot leven komen als het het woord zelf leest.

## Zo werkt een poort

1. Het kind komt bij het slotje. Het lezen stopt en het streepje blijft op dat woord staan.
2. **Weergave "animatie":** de scène groeit naar volledig scherm en de opdracht speelt zich af in de scène.
   **Weergave "pop-up":** de opdracht komt in een kaart over de tekst, en de animatie blijft klein.
3. Het kind **tikt** op het antwoord. Dat werkt altijd, ook zonder microfoon.
   - Fout antwoord? Okki legt uit waarom het niet klopt. Na twee pogingen licht het goede antwoord op, zodat een kind nooit vastloopt.
   - Goed antwoord? Okki legt het woord uit en het kind krijgt iets voor Okki's rugzak.
4. **Alleen met microfoon:** daarna mag het kind het woord hardop zeggen voor een extra ⭐. Lukt dat niet binnen 7 seconden, dan gaat het verhaal gewoon verder. Zonder microfoon zie je deze stap niet.
5. Het slotje gaat open 🔓, de scène wordt weer normaal en het kind leest verder.

Op het eindscherm staat hoeveel woorden het kind geleerd heeft, wat er in Okki's rugzak zit en (met microfoon) hoeveel woorden het gezegd heeft.

## Een poort toevoegen of aanpassen

1. Zet in `const STORY=` een markering vóór de zin met het woord, bijvoorbeeld `'[[poort:fluiten]] Overal hoorde Okki vogels fluiten.'`
2. Voeg in `const POORTEN=` een opdracht toe met dezelfde naam. Kies een `type`:
   - `tik`: tik op het goede plaatje. Bij elke optie stel je `ico`, `x`, `y` en een animatie `cls` in (`g-swing`, `g-sit`, `g-run`).
   - `geluid`: kies het goede geluid. `snd` is `rumble`, `whistle` of `crack`; nieuwe geluiden voeg je toe bij `Snd`.
   - `sleep`: sleep het goede plaatje naar `doel`.
3. Geef één optie `goed:true`. Geef de andere opties een `fout:` met uitleg waarom het niet klopt.

## Spraakherkenning

Deze versie gebruikt dezelfde spraakherkenning als het eerste Lees & Luister-prototype: die van de browser (Chrome of Edge). Binnen Claude wordt de dictation van Claude gebruikt.
Tijdens een opdracht telt wat het kind voorleest niet mee voor het verhaal. Leest het kind alvast door, dan springt het streepje dus niet verder.
