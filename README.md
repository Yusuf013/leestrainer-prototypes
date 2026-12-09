# Leestrainer-prototypes

Klikbare prototypes, gemaakt als concept-uitbreiding op de **Estafette Leestrainer** van Uitgeverij Zwijsen (HBO-project).
Elk prototype is één los HTML-bestand met alle HTML, CSS en JavaScript erin. Je hoeft niets te installeren en er is geen build-stap.

**Live bekijken:** https://yusuf013.github.io/leestrainer-prototypes/

| Prototype | Doel | Live | Uitleg |
|---|---|---|---|
| **Testversie 1 – stilstaande ondertiteling** | Gebruikerstest: Jumbo met twee stilstaande zinnen die wisselen met een fade | [openen](https://yusuf013.github.io/leestrainer-prototypes/testversie-1-stilstaande-ondertiteling/) | [README](testversie-1-stilstaande-ondertiteling/README.md) |
| **Testversie 2 – dynamische ondertiteling** | Gebruikerstest: ‘Wordt de fabriek gesloopt?’ met meeschuivende ondertiteling (zoals de hybride) | [openen](https://yusuf013.github.io/leestrainer-prototypes/testversie-2-dynamische-ondertiteling/) | [README](testversie-2-dynamische-ondertiteling/README.md) |
| **Leestrainer Wereldreis** | Woordenschat | [openen](https://yusuf013.github.io/leestrainer-prototypes/wereldreis/) | [README](wereldreis/README.md) |
| **Lees & Luister** | Leesmotivatie | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister/) | [README](lees-en-luister/README.md) |
| **Lees & Luister – offline** | Leesmotivatie, spraak op het apparaat (test) | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-offline/) | [README](lees-en-luister-offline/README.md) |
| **Woordpoorten – in de animatie** | Leesmotivatie + woordenschat: bij een slotje eerst een woordopdracht | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-opdracht/) | [README](lees-en-luister-opdracht/README.md) |
| **Woordpoorten – in een pop-up** | Dezelfde opdrachten, in een pop-up | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-opdracht/?weergave=popup) | [README](lees-en-luister-opdracht/README.md) |
| **Woordpoorten – ondertitel-modus** | Dezelfde opdrachten, schermvullend met de tekst als meeschuivende ondertitel | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-ondertitel-poorten/) | [README](lees-en-luister-ondertitel-poorten/README.md) |
| **Begripspoorten – Jumbo (E5)** | Echte Estafette E5-tekst + 4 begripspoorten in de animatie | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-begrip-jumbo/) | [README](lees-en-luister-begrip-jumbo/README.md) |
| **Jumbo – Zinsfocus** | Variant van Jumbo met een leesliniaal op zinsniveau (zonder woord-cursor) | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-begrip-jumbo-highlight/) | [README](lees-en-luister-begrip-jumbo-highlight/README.md) |
| **Jumbo – Prentenboek-hybride** | Donkere scène-adaptieve ondertitels tijdens lezen + warm licht prentenboek-glas voor vragen, modals en teruglezen | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-begrip-jumbo-hybride/) | [README](lees-en-luister-begrip-jumbo-hybride/README.md) |
| **Lees & Luister – Novo** | Leesmotivatie, officiële spraakherkenning van de opdrachtgever | [openen](https://yusuf013.github.io/leestrainer-prototypes/lees-en-luister-novo/) | [README](lees-en-luister-novo/README.md) |

<!-- Tip: zet hier een screenshot of GIF per prototype, bijvoorbeeld in docs/img/. -->

## Mappenstructuur

```
leestrainer-prototypes/
├── index.html                   Portaal (startpagina op GitHub Pages): Boekenkast, Studio en alle losse prototypes
├── boekenkast/                  Groepen → Estafette-boekjes → verhalenlijst (E5 A → Jumbo-hybride)
├── studio/                      Gebouwde versie van leestrainer-studio (niet met de hand aanpassen)
├── wereldreis/                  Prototype: woordenschat
├── lees-en-luister/             Prototype: leesmotivatie, spraakherkenning van de browser
├── lees-en-luister-offline/     Prototype: leesmotivatie, spraakherkenning op het apparaat
│   └── model/                   Optioneel: zelf gehost spraakmodel
├── lees-en-luister-opdracht/    Prototype: hardop lezen met woordopdrachten (animatie of pop-up)
├── lees-en-luister-begrip-jumbo/ Prototype: echte E5-tekst (Jumbo) met 4 begripspoorten en levenslijn
├── lees-en-luister-begrip-jumbo-highlight/ Variant van Jumbo met zinsfocus (leesliniaal)
├── lees-en-luister-begrip-jumbo-hybride/    Hybride variant (donkere ondertitels + warm licht prentenboek-glas)
├── lees-en-luister-novo/        Prototype: leesmotivatie, spraakherkenning van Novo (opdrachtgever)
├── testversie-1-stilstaande-ondertiteling/  Gebruikerstest 1: Jumbo, stilstaande ondertiteling (twee zinnen + fade)
├── testversie-2-dynamische-ondertiteling/   Gebruikerstest 2: ‘Wordt de fabriek gesloopt?’, meeschuivende ondertiteling
├── token-server/                Cloudflare Worker die de Novo-API-sleutel geheim houdt
├── leestrainer-studio/          Visuele authoring-tool (Vite/React); `npm run build:pages` bouwt naar studio/
├── docs/
│   ├── plan-samenvoegen.md      Plan om de prototypes tot één geheel te maken
│   ├── testplan-jumbo-bieb.md   Testplan voor guerrilla-onderzoek met Jumbo in de bibliotheek
│   ├── observatieblad-jumbo-bieb.md Veld-spiekbriefje en observatieblad bij het testplan
│   └── observatiebladen-jumbo-bieb.docx Printbare versie van het observatieblad
└── CONTRIBUTING.md              Afspraken voor wie aan de code werkt
```

## Lokaal draaien

Dubbelklik op een `index.html` om het in Chrome of Edge te openen.
De microfoon werkt alleen via `https://` of `localhost`. Voor de Lees & Luister-prototypes start je daarom een lokale server:

```bash
python3 -m http.server 8000
# open http://localhost:8000/
```

## Testen met leerlingen

Gebruik de live-link (GitHub Pages, https) in **Chrome of Edge** op een Chromebook of laptop, bij voorkeur met een koptelefoon.

> **Privacy:** de gewone versie van Lees & Luister gebruikt de spraakherkenning van de browser. Chrome stuurt de spraak daarvoor naar de servers van Google.
> Overleg met de school en vraag ouders om toestemming voordat je met leerlingen test.
> Zet nooit namen, opnames of andere gegevens van leerlingen in deze repository.
> Zet ook nooit de API-sleutel van Novo in deze repository. Die hoort alleen in de [token-server](token-server/README.md).

## Goed om te weten

- De verhalen, titels en thema's zijn **fictief**. Alleen de opbouw (groepen, M/E-niveaus, pakket A/B) is afgeleid van Estafette editie 3.
- Logo's en mascottes van Zwijsen zijn bewust niet gebruikt.
- Voortgang en het gekozen boek worden opgeslagen in de browser (`localStorage`) van degene die het gebruikt.

## Meewerken

Lees eerst [CONTRIBUTING.md](CONTRIBUTING.md). Het plan om de prototypes samen te voegen staat in [docs/plan-samenvoegen.md](docs/plan-samenvoegen.md).
