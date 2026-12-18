# AGENTS.md

Instruktioner för AI-agenter (Claude Code, Codex, Copilot med flera) och för utvecklare som jobbar i det här repot. `CLAUDE.md` pekar hit, så det här är den enda filen att hålla aktuell.

Skriv på svenska: i UI-texter, kommentarer, commitmeddelanden och svar till användaren. Kod (variabel- och funktionsnamn) är på engelska.

## Vad det här är

Magellos bildverktyg, https://linkedin-profile-image.magello.se. En React-app där medarbetare skapar bilder i Magellos formspråk: profilbilder, LinkedIn-banners, LinkedIn-inlägg, PowerPoint-bilder och logotyp-ikoner till CV:t.

**Allt sker i webbläsaren.** Ingen bild laddas upp till någon server, och det finns ingen backend. Det är ett löfte som står i appen. Lägg aldrig till något som skickar bilddata någonstans.

## Kommandon

| Kommando | Vad det gör |
|---|---|
| `npm ci` | Installera exakt det som står i `package-lock.json` |
| `npm run dev` | Utvecklingsserver på http://localhost:5173 |
| `npm run build` | `tsc -b` och `vite build` till `dist/`. Det här kör CI (i Docker) |
| `npm run type-check` | Typkontroll utan bygge |
| `npm run lint` | ESLint |
| `npm audit --audit-level=high` | Samma kontroll som CI-jobbet "Beroenden (npm audit)" |

Det finns inga automatiska tester. Verifiera ändringar genom att köra appen och prova verktyget i webbläsaren: ladda upp en bild, dra, skala och ladda ner. `.claude/launch.json` startar dev-servern för Claude Code.

Kända lintfel: `npm run lint` ger 6 fel och 2 varningar från `react-hooks/set-state-in-effect`, `react-hooks/exhaustive-deps` och `react-refresh/only-export-components`. De fanns före december 2026 och CI kör inte lint. Lägg inte till nya, och rätta gärna de gamla i en egen ändring.

## Struktur

```
src/
  main.tsx          Routes (react-router). Nytt verktyg = ny Route här + kort i IndexPage
  IndexPage.tsx     Startsidan, listan "services" med alla verktyg
  ToolLayout.tsx    Gemensam layout och kontroller: UploadZone, TextField,
                    RangeField, DownloadButton, readAsDataUrl
  asset.ts          asset('/fil') ger rätt sökväg till filer i public/
  index.css         Projektets egen CSS (bara verktygslayouten)
  App.tsx           /badge           Text på profilbild, 800×800 PNG
  ProfileImage.tsx  /profile         Svartvit profilbild med rosa ton, 1080×1080 PNG
  LinkedinHeader.tsx /linkedin-banner LinkedIn-toppbanner, 1584×396 PNG
  NewEmployee.tsx   /new-employee    Inlägg för nyanställd, 1080×1080 PNG
  Powerpoint.tsx    /powerpoint      Svartvit miljöbild med overlay, 1920×1080 PNG
  SvgCrop.tsx       /svg-crop        Logotyp beskuren till 200×200 SVG
public/
  magello/          Magellos designbibliotek (magello.css, magello.js). Ändra inte här
  *.svg, *.png      Overlays, bakgrunder och förhandsbilder som verktygen ritar
  KattuxAbc-Regular.otf  Handskriftstypsnittet på badge och banner
  d4735…txt         Domänverifiering. Ta inte bort
infrastructure/main.bicep  Azure Container App (prod)
Dockerfile, nginx.conf     Produktionsbygget: Node bygger, nginx serverar
design-guidelines-web.md   Kopia av Magellos webbriktlinjer
```

Varje verktyg är en egen komponent som ritar på en `<canvas>` i en `useEffect` och laddar ner med `canvas.toDataURL('image/png')`. SvgCrop är undantaget: den bygger en ny SVG-sträng med originalet inbäddat som data-URL.

Den svartvita, rosa behandlingen (ProfileImage och Powerpoint) görs i två steg: gråskala via pixeldata (`0.299 R + 0.587 G + 0.114 B`) och sedan en fyllning med `#ffe8e8` i blandläget `color`. Ändra den på båda ställena om den ska ändras.

## Regler

- **Sökvägar till `public/`:** använd alltid `asset('/fil.svg')` i TSX, aldrig `'/fil.svg'` direkt. Appen serveras både från domänroten (Azure) och från en undersökväg (GitHub Pages, `VITE_BASE`). En hårdkodad `/`-sökväg fungerar lokalt men går sönder på Pages.
- **Länkar mellan sidor:** använd `<Link to="/…">` från react-router, inte `<a href>`, av samma skäl.
- **Nytt verktyg:** skapa komponenten med `ToolLayout`, lägg till en `Route` i `main.tsx` och ett kort i `services` i `IndexPage.tsx` med en förhandsbild i `public/`. Uppdatera tabellen ovan och listan i `README.md`.
- **Design:** följ Magellos formspråk. Läs `design-guidelines-web.md`, främst avsnitt 5 (beslutslogg) och 34 (tool/app-layout), innan du ändrar utseende. Använd klasserna och tokens (`mg-…`, `var(--mg-…)`) från `public/magello/css/magello.css`. Lägg projektspecifik CSS i `src/index.css` med prefixet `mg-app-`. Topbaren avviker medvetet från avsnitt 34 (rosagrå i stället för mörk), se kommentaren i `index.css`.
- **Designbiblioteket** i `public/magello/` och `design-guidelines-web.md` är kopior från GitHub-repot `magello-group/design-guidelines`. Ändra dem inte här. Behövs en ändring, gör den i design-guidelines och kopiera sedan in de nya filerna oförändrade.
- **Säkerhetshuvuden:** `nginx.conf` sätter en strikt Content-Security-Policy. Laddar du något från en ny extern domän (typsnitt, skript, bilder) måste CSP:n uppdateras, annars blockeras det i produktion men fungerar lokalt. Inline-skript är inte tillåtna.
- **Beroenden:** håll `npm audit --audit-level=high` grönt. Prova `npm audit fix` först. Kör inte `npm audit fix --force` utan att fråga, eftersom den kan byta major-version. Committa alltid `package-lock.json` tillsammans med `package.json`.
- **TypeScript stannar på 6.0** tills `typescript-eslint` stöder TypeScript 7 (det kräver i dag `<6.1`). Dependabots PR för TypeScript 7 fallerar därför i `npm ci` och blir liggande. Det är väntat.
- **Typsnittet KattuxAbc** laddas med `FontFace` i komponenterna och ritas på canvas först när det har laddats (`fontLoaded`). Glöm inte den kontrollen om du ritar text med det.

## CI/CD (`.github/workflows/`)

| Workflow | När | Vad |
|---|---|---|
| `pull-request.yml` | PR mot `main` | Bygger Docker-steget `builder` (alltså `npm ci` och `npm run build`). Lintar och bygger Bicep, utom i Dependabot-PR:er som saknar Azure-hemligheterna |
| `security.yml` | PR, push till `main`, måndagar 06:00 UTC | `npm audit --audit-level=high` och CodeQL |
| `build-and-deploy.yml` | Push till `main`, manuellt | Bygger Docker-avbildningen, pushar till Azure Container Registry och driftsätter `infrastructure/main.bicep` till prod |
| `github-pages.yml` | Push till `main`, manuellt | Bygger med `VITE_BASE` och publicerar samma app på GitHub Pages |
| `dependabot-auto-merge.yml` | Vardagar 07:00 UTC, manuellt | Mergar alla Dependabot-PR:er med gröna kontroller och startar sedan de två driftsättningarna |

Push till `main` går direkt till produktion. Bygget kräver hemligheterna `AZURE_AUTH_CLIENT_ID`, `AZURE_AUTH_SUBSCRIPTION_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` och `AZURE_CONTAINER_REGISTRY` i GitHub-miljön `Production`. Bicep-modulen hämtas från `crmagello.azurecr.io`.

Dependabot (`.github/dependabot.yml`) öppnar PR:er varje vecka för npm, GitHub Actions och Docker. **De mergas och driftsätts automatiskt** av `dependabot-auto-merge.yml` när bygget, npm audit och CodeQL är gröna. Det finns inga tester, så en uppdatering som bygger men ändrar beteendet i ett verktyg går ut i produktion. Kontrollera sajten efter större uppdateringar.

Detaljer om auto-merge:
- En merge med `GITHUB_TOKEN` startar inga push-workflows, så auto-merge startar `build-and-deploy.yml` och `github-pages.yml` med `workflow_dispatch`.
- `GITHUB_TOKEN` får inte merga ändringar i `.github/workflows/`. PR:en med GitHub Actions-uppdateringar mergas bara om repo-hemligheten `AUTO_MERGE_TOKEN` finns (en token med behörigheten `workflow`). Annars får den mergas för hand.
- PR:er med konflikter hoppas över. Dependabot gör rebase och nästa körning tar dem.
- Stäng av automatiken genom att inaktivera workflowet under Actions i GitHub.

`staticwebapp.config.json` hör till en tidigare driftsättning på Azure Static Web Apps och används inte av något workflow.

## Kända avvikelser

- Kortet för PowerPoint på startsidan säger 1080×1080 px, men verktyget laddar ner 1920×1080.
- `Powerpoint.tsx` ritar den uppladdade bilden två gånger innan gråskalan.
- Musdragning finns, men touch (mobil) stöds inte i verktygen.
