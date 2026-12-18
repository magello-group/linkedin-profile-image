# Magello bildhantering

Webbverktyg där Magellos medarbetare skapar bilder i Magellos formspråk: profilbilder, LinkedIn-banners och LinkedIn-inlägg, PowerPoint-bilder och logotyp-ikoner till CV:t.

**Produktion:** https://linkedin-profile-image.magello.se

All bildbehandling sker lokalt i webbläsaren. Ingen bild laddas upp till någon server.

## Verktyg

| Sökväg | Verktyg | Resultat |
|---|---|---|
| `/profile` | Ny profilbild, svartvit med rosa ton | PNG 1080×1080 |
| `/linkedin-banner` | Personlig toppbanner för LinkedIn | PNG 1584×396 |
| `/badge` | Text på profilbilden, t.ex. "Anställer!" | PNG 800×800 |
| `/new-employee` | Bild till LinkedIn-inlägg för nyanställd | PNG 1080×1080 |
| `/powerpoint` | Svartvit miljöbild med Magello-overlay | PNG 1920×1080 |
| `/svg-crop` | Logotyp beskuren till ikon för uppdrag i CV:t | SVG 200×200 |

## Kom igång

Kräver Node.js 26 (samma som Dockerfile och CI) och npm.

```bash
git clone https://github.com/magello-group/linkedin-profile-image.git
cd linkedin-profile-image
npm ci
npm run dev
```

Appen startar på http://localhost:5173.

Det finns också en devcontainer i `.devcontainer/` för VS Code.

### Skript

| Kommando | Vad det gör |
|---|---|
| `npm run dev` | Utvecklingsserver |
| `npm run build` | Typkontroll och produktionsbygge till `dist/` |
| `npm run preview` | Servera `dist/` lokalt |
| `npm run type-check` | Bara typkontroll |
| `npm run lint` | ESLint |

Det finns inga automatiska tester. Prova verktyget i webbläsaren efter en ändring.

## Jobba vidare med Claude eller en annan AI-agent

[`AGENTS.md`](AGENTS.md) beskriver struktur, regler, CI/CD och kända avvikelser. Claude Code läser den via [`CLAUDE.md`](CLAUDE.md), och andra agenter läser `AGENTS.md` direkt. Uppdatera `AGENTS.md` när du lägger till ett verktyg eller ändrar hur något fungerar.

Bra sätt att börja en session:

- "Läs AGENTS.md och lägg till ett nytt verktyg som …"
- "Kör npm audit och åtgärda det som CI klagar på."
- "Styla om /badge enligt design-guidelines-web.md."

## Teknik

React 19, TypeScript, Vite och React Router. Bilderna ritas med HTML5 Canvas. Utseendet kommer från Magellos designbibliotek (`public/magello/`), som är kopierat från GitHub-repot `magello-group/design-guidelines`. Riktlinjerna finns i [`design-guidelines-web.md`](design-guidelines-web.md).

## Driftsättning

Varje push till `main` går ut i produktion automatiskt:

- **Azure (produktion):** `build-and-deploy.yml` bygger en Docker-avbildning (Node bygger, nginx serverar), pushar den till Azure Container Registry och driftsätter en Azure Container App med `infrastructure/main.bicep`.
- **GitHub Pages:** `github-pages.yml` publicerar samma app som statisk webbplats.

Pull requests kontrolleras av `pull-request.yml` (bygge och Bicep-lint) och `security.yml` (npm audit och CodeQL, även varje måndag). Dependabot föreslår uppdateringar varje vecka, och `dependabot-auto-merge.yml` mergar och driftsätter dem automatiskt på vardagsmorgnar när kontrollerna är gröna. Se AGENTS.md.

Bygga och köra produktionsavbildningen lokalt:

```bash
docker build -t linkedin-profile-image .
docker run --rm -p 8080:80 linkedin-profile-image
```

## Ägarskap

Taggen `owner` i `infrastructure/main.bicep` anger vem som äger Azure-resurserna. Byt den när någon annan tar över förvaltningen.
