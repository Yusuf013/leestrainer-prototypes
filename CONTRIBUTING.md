# Meewerken

Fijn dat je meehelpt! Met deze afspraken blijft de repo overzichtelijk en kan iedereen zien wat er veranderd is.

## Werkwijze

1. **Werk niet direct op `main`.** `main` is wat live staat op GitHub Pages, en leerlingen gebruiken die links.
2. Maak een branch per wijziging, met het prototype in de naam:
   ```bash
   git checkout -b wereldreis/nieuw-verhaal-japan
   git checkout -b lees-en-luister/gevoeligheid-meelezen
   ```
3. Test lokaal (zie [README](README.md#lokaal-draaien)), commit en push je branch.
4. Open een **pull request** naar `main` en beschrijf kort wat je veranderd hebt en hoe je het getest hebt.

Upload liever geen bestanden via de knop "Add files via upload" op GitHub. Dan krijg je commits zonder uitleg en overschrijf je makkelijk per ongeluk het verkeerde bestand.

## Commitberichten

Schrijf kort wat je gedaan hebt en bij welk prototype, in de gebiedende wijs:

```
wereldreis: voeg verhaal over Japan toe
lees-en-luister: verlaag drempel in sim() naar 0.6
docs: werk testinstructies bij
```

Zet onder de titel altijd een **beschrijving** van wat er precies veranderd is en waarom.
Laat één lege regel tussen titel en beschrijving:

```
lees-en-luister: verlaag drempel in sim() naar 0.6

Wat er veranderd is:
- sim() accepteert nu woorden die voor 60% lijken (was 70%)
- getest met 4 leerlingen uit groep 4: minder vaak 'vastgelopen'

Waarom:
Kinderen die nog niet vloeiend lezen, werden te vaak niet herkend.
```

Zo'n beschrijving schrijf je het makkelijkst met `git commit` (zonder `-m`): dan opent er een editor.
In VS Code typ je de titel op de eerste regel van het commitvak, dan een lege regel, en daaronder de beschrijving.

## Mappen en URL's

- Elk prototype heeft een eigen map met een `index.html` en een `README.md`.
- **Hernoem of verplaats prototypemappen niet.** De mapnaam is de live-URL, en die links zijn al gedeeld.
- Een nieuw prototype? Maak een nieuwe map in kleine letters met streepjes (`mijn-prototype/`), voeg een `README.md` toe en zet een kaart op de overzichtspagina (`index.html` in de hoofdmap).

## Testresultaten en privacy

- Zet **nooit** namen, opnames, foto's of andere gegevens van leerlingen in deze repository. De repo is openbaar.
- Zet **nooit** API-sleutels of wachtwoorden in de repo, ook niet even tijdelijk. Git onthoudt alles, ook als je het bestand later verwijdert. De Novo-sleutel hoort alleen als geheim in de [token-server](token-server/README.md).
- Testbevindingen kun je wel anoniem vastleggen, bijvoorbeeld als issue op GitHub ("groep 4, 6 leerlingen: woord X werd vaak niet herkend").
