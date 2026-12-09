# Leestrainer Studio

Visuele authoring-tool voor de **Zwijsen Estafette Leestrainer**: upload of plak een leestekst, laat AI (of jezelf) sterke keymoments kiezen, genereer stijlconsistente `1000×420` SVG's en animaties, bewerk elk detail handmatig in de canvas- & tijdlijn-editor en exporteer direct als werkend HTML-prototype of gestructureerd asset-pakket.

## Installeren & starten

Gebruik op Windows PowerShell `npm.cmd` (of in bash `npm`):

```powershell
cd leestrainer-studio
npm.cmd install
npm.cmd run dev
```

Open daarna [http://localhost:5173](http://localhost:5173).

## AI-providers

Kies een AI-provider (Gemini, OpenAI of Claude) via één van deze twee opties:

1. **In de browser via Instellingen (rechtsboven):** kies provider, model en plak je eigen sleutel (blijft alleen lokaal in `localStorage`).
2. **Via `.env.local`:** kopieer `.env.example` naar `.env.local` en vul één of meer sleutels in:
   - `GEMINI_API_KEY=...`
   - `OPENAI_API_KEY=...`
   - `ANTHROPIC_API_KEY=...`

> Zet `.env.local` of echte sleutels **nooit** in Git.

## Exports

- **Standalone HTML-prototype (`<verhaal>-leestrainer.html`)**: één zelfstandig HTML-bestand in Zwijsen Estafette-stijl met auto-voorlezen, spatiebalk-bediening, woordmenu (*Lees vanaf hier*) en browser-spraakherkenning (`nl-NL`).
- **Zwijsen Asset-pakket (`.zip`)**: bevat `story.json`, `story-marked.txt` (`{woord|cue}`), `animations.css` en losse geanimeerde `.svg`-bestanden in `svgs/`.

## Tests & Build

```powershell
npm.cmd test -- --run
npm.cmd run build
```
