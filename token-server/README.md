# Token-server (Cloudflare Worker)

Een kleine server die de **API-sleutel van Novo geheim houdt** en alleen kortlevende tokens aan de browser geeft.
Zo staat de sleutel nooit in de openbare repo of in de browser, en kan niemand anders je limiet opmaken.

```
Browser (GitHub Pages)  ──POST /token──▶  Token-server  ──publisherToken──▶  Novo Auth API
        │                                  (sleutel geheim)                       │
        │◀──────────── access token (20 min) + refresh token (1 dag) ─────────────┘
        │
        └──websocket met access token──▶  Novo Speech API
```

## Wat de server doet om de API te beschermen

| Maatregel | Waarom |
|---|---|
| Sleutel als geheime variabele in Cloudflare | Staat niet in de code en niet op GitHub |
| Alleen verzoeken van `ALLOWED_ORIGINS` | Andere websites kunnen geen tokens ophalen |
| Max. 30 verzoeken per minuut per IP-adres | Eén apparaat of persoon kan niet blijven aanvragen |
| Max. 120 verzoeken per minuut in totaal | Grens voor alle gebruikers samen |
| Optionele klascode (`ACCESS_CODE`) | Alleen wie de code kent, kan de microfoon gebruiken |
| Geen extra permissions | Leerlingen kunnen geen opnames of resultaten terughalen of verwijderen |
| Willekeurige apparaat-ID als `userId`, geen persoonlijke metadata | De documentatie van Novo zegt: nooit persoonlijke informatie meesturen |

## Installeren (eenmalig, ongeveer 15 minuten)

1. Maak een gratis account op https://dash.cloudflare.com/sign-up.
2. Open Terminal in deze map:
   ```bash
   cd ~/Git/leestrainer-prototypes/token-server
   npx wrangler login
   ```
   Er opent een browservenster. Klik op **Allow**.
3. Zet de geheimen. Je krijgt per regel de vraag om de waarde te plakken. De waarde zie je niet terug, en dat is de bedoeling.
   ```bash
   npx wrangler secret put NOVO_PUBLISHER_ID
   npx wrangler secret put NOVO_PUBLISHER_TOKEN
   npx wrangler secret put ACCESS_CODE      # optioneel, bijvoorbeeld een klascode
   ```
4. Zet de server online:
   ```bash
   npx wrangler deploy
   ```
   Je krijgt een adres terug, zoals `https://leestrainer-token.jouwnaam.workers.dev`.
5. Zet dat adres in `lees-en-luister-novo/index.html` bij `NOVO.TOKEN_SERVER`.

## Lokaal testen

```bash
cp .dev.vars.example .dev.vars   # vul hier de echte waarden in; .dev.vars staat in .gitignore
npx wrangler dev                 # draait op http://localhost:8787
```

Open daarna `http://localhost:8000/lees-en-luister-novo/?tokenServer=http://localhost:8787&debug`.
Met `&debug` zie je in de console (`Cmd + Option + J`) elk bericht naar en van Novo.

## Nooit doen

- De sleutel in `wrangler.toml`, in `index.html` of in een commit zetten.
- De sleutel in een chat, issue of e-mail plakken.
- Heb je de sleutel toch per ongeluk gedeeld? Vraag de opdrachtgever dan meteen om een nieuwe sleutel.
