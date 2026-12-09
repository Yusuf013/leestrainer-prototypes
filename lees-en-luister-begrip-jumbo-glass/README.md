# Lees & Luister – Jumbo (Liquid Glass-test)

**Puur een test.** Dit is een kopie van [Jumbo – stilstaande ondertitels](../lees-en-luister-begrip-jumbo-stil/). Alles werkt hetzelfde; alleen de vormgeving is in de stijl van Apple's *Liquid Glass*.

## Wat is er anders
- **Alle lichte "melkglas"-oppervlakken zijn doorschijnend glas geworden**: startscherm, eindscherm, instellingen, knoppen, woordmenu, meldingen, antwoordknoppen in de scène, de uitleg bij een vraag en het 📖 Tekst-paneel.
- **Hoe het glas is opgebouwd:**
  - sterke blur met extra verzadiging (`blur(24px) saturate(185%)`);
  - een lichte bovenrand, als lichtval;
  - een zachte glans van linksboven (`--lg-sheen`);
  - witte tekst.
- **Kleur alleen in accenten:** paarse knoppen zijn gekleurd glas, goed is groen glas, een hint is amber.
- **De ondertitels en de vraag blijven op de donkere scrim staan**, zonder glas erachter, voor de leesbaarheid.
- **Technisch:** de hybride gebruikt kleurvariabelen (`--paper-*`, `--hud-*`). Die zijn op `body.lg` overschreven, met een aanvullende laag CSS onderaan de `<style>`. Haal je de klasse `lg` van `<body>` weg, dan krijg je de gewone versie terug.
