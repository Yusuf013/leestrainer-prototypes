# Game Design Document (GDD) – Vernieuwing Estafette Leestrainer

| Onderdeel | Details |
|---|---|
| **Project** | Vernieuwing Estafette Leestrainer – Uitgeverij Zwijsen |
| **Versie** | v1.0 (Sprint 2 – gebaseerd op prototype *Jumbo – Prentenboek-hybride*) |
| **Doelgroep** | Primair: leerlingen groep 4 t/m 8 (7–12 jaar) · Secundair: leerkrachten basisonderwijs |
| **Platform** | Webapplicatie (Chrome / Edge op Chromebook, laptop en tablet) |
| **Referentie-prototype** | `lees-en-luister-begrip-jumbo-hybride/` (Estafette E5 A-tekst *Jumbo een superster*) |
| **Gerelateerde docs** | *Gamification – Zwijsen Leestrainer*, [plan-samenvoegen.md](plan-samenvoegen.md), [testplan-jumbo-bieb.md](testplan-jumbo-bieb.md) |

---

## 1. High Concept & Ontwerpvisie

### Pitch
Een interactieve, spraakgestuurde leestrainer waarin kinderen uit groep 4 t/m 8 een bestaand Estafette-verhaal **hardop voorlezen** en de geïllustreerde wereld met hun stem tot leven brengen. Op natuurlijke alinea-overgangen pauzeert het verhaal voor korte, verhaalgebonden **begrips- en woordenschatpoorten** direct in de scène — zonder muntjes, tijdsdruk of "Cito-toetsgevoel".

### Design Pillars (Ontwerppijlers)
1. **Intrinsieke integratie boven extrinsieke beloning:** Geen losse minigames, XP-balken, muntjes of ranglijsten. Het begrijpen van de tekst en doelwoorden is rechtstreeks nodig om het verhaal en de scène verder te helpen (*Habgood & Ainsworth, 2011; Cutting & Iacovides, 2022*).
2. **Rust tijdens lezen, rijkdom bij interactie:** Tijdens het hardop lezen blijft de tekst de visuele hoofdrol houden; pas op natuurlijke rustpunten verschuift de aandacht volledig naar de interactieve opdracht.
3. **Foutveiligheid zonder prestatiedruk:** Geen aftelklokken, rode kruisen of strafpunten. Elke leerling — inclusief zwakke lezers en leerlingen met dyslexie — kan altijd veilig teruglezen (*Close Reading*) en loopt nooit vast.
4. **Inzetbaar voor fictie én non-fictie:** Het systeem werkt zowel voor verhalende Estafette-teksten (met personages en keuzes) als voor informatieve teksten (met historische decors, hotspots en tijdlijnen, zoals *Jumbo een superster*).

---

## 2. Core Loop

Elke scène in een verhaal volgt een vaste, voorspelbare loop van **4 tot 6 zinnen lezen → 1 korte micro-interactie (10–20 sec)**:

```mermaid
flowchart LR
    A["1. Hardop lezen\n(Cinema-modus + live spraaktracking)"] --> B["2. Sfeer-cues\n(Animatie & geluid op sleutelwoorden)"]
    B --> C["3. Begrips- of woordpoort\n(Kompasje op alinea-overgang)"]
    C --> D{"Antwoord goed?"}
    D -- "Ja" --> E["4. Verhaalbeloning\n(Uitleg + stempel in Levensboek)"]
    D -- "Nee" --> F["Veilige hint + gele bewijszinnen\nin terugleesblad (📖 Tekst)"]
    F --> C
    E --> A
```

### Stap voor stap
1. **Hardop lezen (Cinema-modus):** De geïllustreerde scène vult het scherm; onderin schuift de tekst rustig mee over een donker, scène-adaptief verloop (`scrim`). De browser volgt via spraakherkenning (of spatiebalk-fallback) waar de leerling is.
2. **Live sfeer-cues:** Zodra de leerling gemarkeerde sleutelwoorden uitspreekt (bijv. `{olifant|intro}`, `{jumbojet|plane}`, `{locomotief|train}`), reageert de scène direct met een passende animatie en geluidseffect. Dit verlaagt de drempel en houdt de leesmotivatie hoog.
3. **Poortmoment (Prentenboek-glas):** Bij een kompasje (`🧭`) aan het eind van een alinea opent een verhaalgebonden opdracht in warm licht melkglas, direct gekoppeld aan de scène.
4. **Verhaal als beloning:** Bij een goed antwoord volgt korte positieve bevestiging, een visueel stempel in het *Levensboek* (voortgangslijn) en gaat het verhaal vloeiend verder.

---

## 3. Mechanics & Dynamics (Interactievormen)

### 3.1 Huidige poort-types (geïmplementeerd in *Jumbo – Prentenboek-hybride*)

In het referentie-prototype (*Jumbo een superster*, Estafette E5 A, 35 zinnen, 15 cues, 5 decors) zijn vier poorten uitgewerkt die verschillende leesvaardigheden toetsen:

| Poort | Leerdoel | Mechanic | Spelverloop & feedback |
|---|---|---|---|
| **1. `panoramisch`** | Woordbetekenis uit context | **Hotspot in de scène** (`viewpoint`) | Leerling tikt direct in het plaatje op de plek met een panoramisch uitzicht (*Op Jumbo's rug* vs. *Achter het hek* / *In het donkere hok*). Foute optie past zelfs het cameraperspectief aan (*donker hok*). |
| **2. `verkoop`** | Oorzaak-gevolg & perspectief | **Hotspot met audio-cues** (`dock`) | Leerling tikt op de persoon door wie Jumbo tóch op de boot ging (*Koningin & publiek*, *Circusdirecteur*, *Verzorger*). Elke figuur heeft een eigen geluid (*protest*, *fanfare*, *scheepshoorn*). |
| **3. `tekeningen`** | Expliciet tekstverband (*Daarom*) | **Keuze-chips bij scène-object** (`easel`) | Leerling kiest waarom er tekeningen in plaats van foto's zijn gemaakt. Toetst of de leerling het signaalwoord *Daarom* in de alinea heeft opgepikt. |
| **4. `tijdlijn`** | Verbanden over alinea's heen (4 + 17 + 3 = 24 jaar) | **Slepen / tikken op sokkel** (`plaque`) | Leerling plaatst het juiste fiche (*Londen*) op de gegraveerde sokkel van Jumbo's standbeeld. Werkt zowel via drag-and-drop als via tikken (tablet-vriendelijk). |

### 3.2 Geplande uitbreidingen (volgende iteratie – uit gamification-onderzoek)

Om rijke woordenschat (Tier 2-doelwoorden, 2 à 3 per verhaal) en fictieverhalen voor groep 5 t/m 8 nog krachtiger te maken, staan deze mechanics op de roadmap:

* **Woord-als-sleutel (*Lost Words*-principe):** Leerling kiest of sleept een doelwoordkaart (bijv. *sluipen* vs. *sjokken* vs. *stormen*) op een personage. Bij een fout woord speelt de scène **contrast-feedback** uit (het personage *sjokt* luidruchtig en maakt de hond wakker), zodat het kind het betekenisverschil *ziet*.
* **De Nuance-Schuif (*Florence*-principe):** Een simpele schuifregelaar voor gradaties in actie, tempo of emotie (*fluisteren ↔ roepen*, *opgelucht ↔ bezorgd*) waarbij houding en uitdrukking van het personage live meebewegen.
* **Fout in de scène spotten (*"Hé, dat klopt niet!"*):** De scène bevat één detail dat botst met de net gelezen alinea (bijv. tekst zegt *geruisloos*, scène maakt kabaal). De leerling tikt het foutieve element aan om het te corrigeren.
* **Personage helpen kiezen (groep 6–8 fictie):** Een personage vraagt advies op basis van informatie tussen de regels door; de keuze stuurt direct het vervolg van de scène.
* **3-staps woordherhaling (*Active Recall*):** Een doelwoord komt binnen één verhaal terug in drie stappen: (1) herkennen in context met luister-tip, (2) toepassen in een poort, (3) actief ophalen of hardop uitspreken in de ontknoping (zoals gedeeltelijk al getest in `lees-en-luister-opdracht/`).

---

## 4. Feedback, Audio & Foutveiligheid

### 4.1 Veiligheid en scaffolding (Geen vastlopers)
* **Terugleesblad (`📖 Tekst`):** Tijdens elke poort is de tekst met één tik bereikbaar in een licht, goed leesbaar terugleesblad. Zo wordt tekstbegrip getoetst en geen kortetermijngeheugen.
* **Close Reading met bewijszinnen:** Bij een fout antwoord verschijnen geen rode kruisen of strafpunten. In plaats daarvan krijgt de leerling een gerichte teksthint, licht de knop `📖 Tekst` op, en worden de relevante **bewijszinnen** met een doorlopende gele markeerstift gemarkeerd.
* **2-pogingen-vangnet:** Na twee foute pogingen licht het juiste antwoord subtiel op, zodat geen enkele leerling gefrustreerd blijft hangen.
* **4-seconden luister-tip tijdens lezen:** Blijft een leerling langer dan 4 seconden bij een moeilijk woord hangen, dan licht dat woord zacht geel op met een luister-tip (`🔊 Hoor dit woord`).

### 4.2 Audio & visuele feedback
* **15 sfeer-cues in Jumbo:** Elke cue combineert een subtiele SVG-animatie met een herkenbaar geluidseffect (o.a. olifant, savanne, Parijs, Londen, jumbojet, protesten, stoomboot, circus, locomotief, standbeeld).
* **Audio-ducking:** Zodra een leerling op `🔊 Hoor dit woord` klikt of een vraag laat voorlezen, wordt achtergrondgeluid automatisch gedempt zodat spraak altijd verstaanbaar blijft.
* **Zachte spraakbevestiging:** In zinsfocus-modus geeft het systeem subtiele bevestiging per herkend woord zonder onrustige cursor-sprongen.
* **Zonder tijdsdruk:** Tijdens het lezen loopt er geen aftelklok. Het eindscherm toont een positieve 4-tegelsamenvatting (*Knap gelezen!*) met de behaalde stempels en een optie om het verhaal rustig na te kijken. *(Aandachtspunt voor evaluatie: beoordelen of het tonen van leestijd op het eindscherm wenselijk is of beter weggelaten wordt voor leerlingen met leesangst.)*

---

## 5. UI, Visuele Stijl & Bediening

### Hybride kleursysteem: Cinema + Prentenboek
Uit eerdere iteraties bleek dat puur donkere schermen vermoeiend zijn bij vragen/teruglezen in een lichte klas, terwijl een drukke lichte balk de leesfocus verstoort. Daarom gebruikt de huidige versie een hybride systeem:
* **Tijdens het lezen (Cinema-modus):** Schermvullende scène met een donker, scène-adaptief verloop (`scrim`) onderin en een rustige zwevende lees-HUD. Maximaal contrast en rust rond de tekst.
* **Bij interactie & reflectie (Prentenboek-glas):** Startscherm, instellingen, woordmenu, begripspoorten, terugleesblad en eindscherm gebruiken warm licht melkglas (`rgba(255, 252, 246, 0.97)`) met donkere tekst — vertrouwd als een prentenboek in een lichte klasomgeving.

### Bediening & Responsiviteit
* **Invoer tijdens lezen:**
  1. `🎤 Ik ga zelf lezen` — live spraakherkenning via microfoon.
  2. `⌨️ Zelf doorklikken` — spatiebalk/tikken als privacy-vriendelijke of geluidsvrije fallback (ook ideaal bij achtergrondlawaai in de klas).
  3. Tikken op elk woord opent direct **Lees vanaf hier** of **Hoor dit woord**.
* **Tablet & smalle schermen (`narrow-stage`):** Op schermen smaller dan `720px` of in staand formaat schakelen in-scène hotspots automatisch naar een veilige onderbak, zodat geen enkele knop buiten beeld valt.

---

## 6. Koppeling aan Doelgroep & Toegankelijkheid (Sprint 1 → Sprint 2)

In Sprint 1 zijn de behoeften van leerlingen uit groep 4 t/m 8 (inclusief dyslexie, ADHD/ADD, ASS en TOS) en leerkrachten onderzocht. Onderstaande tabel laat zien hoe dit direct in het spelontwerp is verwerkt:

| Doelgroep / Behoefte (Sprint 1) | Concrete vertaling in het huidige ontwerp (Sprint 2) |
|---|---|
| **Dyslexie / zwakke lezers** | Automatische **luister-tip na 4 sec** haperen; keuze tussen **Woord- en Zinsfocus**; warm licht melkglas bij teruglezen; gele markeerstift op bewijszinnen; geen tijdsdruk of strafpunten. |
| **ADHD / ADD (snel afgeleid)** | Rustige, donkere **Cinema-modus** tijdens het lezen; korte tekstblokken (4–6 zinnen per poort); animaties en geluiden zijn via ⚙️ Instellingen per leerling aan/uit te zetten. |
| **ASS (behoefte aan voorspelbaarheid)** | Vaste, herkenbare **Core Loop**; zichtbare voortgangslijn met 4 duidelijke kompas-mijlpalen; geen onverwachte pop-ups of strafgeluiden. |
| **TOS (taalontwikkelingsstoornis)** | Visuele ondersteuning van abstracte begrippen direct in de scène (bijv. *panoramisch* op Jumbo's rug); vragen en moeilijke woorden zijn beluisterbaar met audio-ducking. |
| **Leerkracht (geen extra werkdruk)** | Leerlingen werken volledig zelfstandig; geen installatie nodig (draait in de browser); duidelijke samenvatting op het eindscherm; privacy-veilige fallback zonder microfoon. |

---

## 7. Pacing, Differentiatie & Schaalbaarheid voor Zwijsen

### Differentiatie groep 4–5 vs. groep 6–8
* **Groep 4–5 (M4/E4/M5):** Kortere alinea's (3–4 zinnen), concretere woordenschat en veel directe visuele hotspots (*Point-and-click*, geluid kiezen).
* **Groep 6–8 (E5 t/m E8):** Langere alinea's (5–6 zinnen), diepere verbanden over alinea's heen (zoals de 24-jaar tijdlijn in Jumbo), kritisch lezen (reclame/perspectief doorzien) en rijke Tier 2-woorden.

### Content-architectuur (Schaalbaar voor Estafette-teksten)
De tekst- en opdrachtlaag is data-gedreven opgezet, zodat nieuwe Estafette-verhalen zonder ingrijpende codewijzigingen kunnen worden toegevoegd:
* `{woord|cue}` — koppelt een sfeer-animatie en geluid aan een specifiek woord in de tekst.
* `[[poort:id]]` — plaatst een kompasje op een natuurlijke alinea-overgang.
* Elke poort definieert declaratief: `type`, `vraag`, `hint`, `uitleg`, `bewijs` (zinsnummers voor de gele markeerstift), `stempel` en `opties`.

---

## 8. Openstaande Validatievragen (Sprint 2 → Sprint 3)

De volgende ontwerpaannames worden getoetst tijdens de guerrilla-test in de bibliotheek ([testplan-jumbo-bieb.md](testplan-jumbo-bieb.md)) en vormen de input voor Sprint 3:
1. **Flow vs. afleiding:** Helpt de woord-cursor tijdens het lezen, of werkt **Zinsfocus** rustiger doordat kinderen minder op de cursor wachten?
2. **Spelvorm van poorten:** Voelen de in-scène hotspots (`panoramisch`, `verkoop`) merkbaar speelser dan de tekstuele chips (`tekeningen`), en moeten tekstuele vragen verder gevisualiseerd worden?
3. **Zelfstandigheid bij teruglezen:** Vinden kinderen de knop `📖 Tekst` en de gele bewijszinnen zelfstandig na een fout antwoord?
4. **Spraakherkenning in de praktijk:** Hoe betrouwbaar werkt spraakherkenning op kinderstemmen met achtergrondgeluid (vergelijking Browser vs. Offline vs. Novo API)?
