# Plan: samenvoegen tot één geheel

Het idee is om Lees & Luister later als **leesmodus** in de verhaalpagina van de Wereldreis op te nemen:

> leesboek kiezen → bestemming → verhaal lezen (stil, of **hardop met geluid**) → woorden ontdekken → opdracht → stempel

## Wat daarvoor nodig is

1. Geluidsmomenten in de Wereldreis-verhalen markeren met een eigen syntax (bijvoorbeeld `[[olifanten|trumpet]]`), los van de woordenschat-markering `{woord}`.
2. Geluiden per bestemming (savanne, stad, Japan, …), het liefst met echte opnames.
3. De code opsplitsen in losse modules (wereldbol, verhaal, meelezen, geluiden, activiteiten), zodat namen niet botsen en meerdere mensen tegelijk kunnen werken. Eventueel overstappen naar React, zoals in de oorspronkelijke opdracht.
4. De woordpoorten (`lees-en-luister-opdracht/`) gebruiken als brug: de woorden en opdrachten uit de Wereldreis (`match`, `fill`, `spot`) kunnen ook als poort in een voorleesverhaal staan.
5. Kiezen tussen online en offline spraakherkenning, op basis van de metingen (⚡) en wat de school toestaat.
