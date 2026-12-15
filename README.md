# Samtalestøtte

Samtalestøtte er en KI-basert webapplikasjon som hjelper ledere å forberede, øve på og følge opp krevende medarbeidersamtaler. Utviklet i emnet IBE160 Programmering med KI ved Høgskolen i Molde.

## Alternativ 1: Prøv den publiserte applikasjonen direkte

**Ingen lokal installasjon, egen database eller egne API-nøkler er nødvendig.** Sensor kan åpne den ferdig publiserte applikasjonen i nettleseren og registrere en brukerkonto med en av invitasjonslenkene nedenfor. Appen benytter allerede konfigurerte tjenester. Begge lenkene går til samme applikasjon, men er tiltenkt hver sin sensor:

[Åpne Samtalestøtte uten invitasjon](https://g46-nilsen-samtalestotte.onrender.com/) (registrering krever invitasjon).

- [Invitasjonslenke 1](https://g46-nilsen-samtalestotte.onrender.com/?invite=Y9U0t2YNK1iqLTEFw8oVMEPT)
- [Invitasjonslenke 2](https://g46-nilsen-samtalestotte.onrender.com/?invite=cFHerwlPxSTsqGGP3QgK4cnL)

Invitasjonene er beregnet på registrering av hver sin konto og kan bli ugyldige etter bruk eller utløp. Fordi dette er et offentlig GitHub-repo, er lenkene også offentlig synlige. Den publiserte tjenesten er avhengig av at eksterne tjenester er tilgjengelige. Lokal installasjon er beskrevet i alternativ 2 nedenfor.

### Installer som mobilapp (valgfritt)

Åpne nettsiden på mobilen og velg **Innstillinger → Installer Samtalestøtte**. På mobil finner du **Innstillinger** nederst i menyen. Følg installasjonsveiledningen som vises i appen. På iPhone brukes **Del → Legg til på Hjem-skjerm** i Safari. På Android kan du velge **Installer app** i nettleseren, eller installasjonsvalget i Samsung Internet. Appen åpnes da som et eget appvindu. Den kan fortsatt brukes direkte i nettleseren.

## Alternativ 2: Installer og kjør applikasjonen lokalt

Dette er et **valgfritt alternativ** for sensor som vil kontrollere kodebasen og kjøre løsningen på egen maskin, eventuelt med egne KI-nøkler og egen database. Det er ikke nødvendig dersom sensor bruker invitasjonslenkene i alternativ 1.

Du trenger Git, npm og Node.js **22–26** (`package.json`: `>=22 <27`). Node.js 26 anbefales og brukes i GitHub Actions; faglærer fikk også bestått `npm ci` og `npm test` på Node.js 23.11. Andre Node-versjoner i intervallet er tillatt av prosjektkonfigurasjonen, men er ikke særskilt bekreftet her. Klon prosjektet og installer avhengighetene:

```bash
git clone https://github.com/IBE160-2026/G46-nilsen.git
cd G46-nilsen
npm ci
```

### Kjør sensordemo uten nøkler

```bash
npm run demo
```

Åpne **http://localhost:3000**. Dette er en lokal versjon med fiktive KI-svar, uten behov for API-nøkler, database eller brukerkonto. Den er egnet til å prøve brukergrensesnittet, men gir ikke ekte KI-svar. Stopp serveren med `Ctrl+C`.

### Kjør full applikasjon lokalt med egne tjenester

For å teste ekte KI-svar, registrering, innlogging og lagring av samtaler trenger sensor egne tjenestenøkler og en konfigurert Supabase-database.

1. Opprett et nytt Supabase-prosjekt. Kjør [grunnoppsettet](database/SUPABASE-SETUP.sql) i SQL Editor, deretter migreringene i [database/migrations](database/migrations) i denne rekkefølgen: `V20`, `V20-1`, `V20-2`, `V20-3`, `V20-4`, `V20-5`, `V20-6`, `V20-7` og `V20-8`. Bruk sensorens egen database, ikke den publiserte databasen.
2. Kopier `.env.example` til `.env`. Fyll inn `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` og `SUPABASE_SECRET_KEY` fra sensorens eget prosjekt. Legg også inn `OPENAI_API_KEY` eller `OPENROUTER_API_KEY` for ekte KI-svar. Kontroller at `APP_BASE_URL=http://localhost:3000` og `PORT=3000`.
3. Start den ordinære serveren:

```bash
npm start
```

Åpne **http://localhost:3000**. Registrering i betaversjonen krever invitasjon. Opprett en invitasjonslenke mot din egen testdatabase i en ny terminal fra prosjektmappen med `npm run invite`. Åpne den genererte lenken for å registrere en testbruker.

Ikke legg API-nøkler eller innholdet i `.env` i Git. Ekte KI-kall kan medføre kostnader. De publiserte invitasjonslenkene ovenfor gjelder den publiserte betaversjonen, ikke sensorens egen lokale database.

## Prosjektstruktur

```text
G46-nilsen/
├── index.html, app.js, styles*.css  # Brukergrensesnitt
├── server.js, src/                   # API, logikk og personvern
├── data/                             # Temaer og faglig kildegrunnlag
├── database/                         # SQL-oppsett og migreringer
├── tests/                            # Automatiske tester
├── scripts/                          # Demo og støtteverktøy
├── .github/workflows/                # GitHub Actions
└── docs/                             # Krav, arkitektur, KI-logg og testbevis
```

Se [dokumentkartet](docs/DOKUMENTKART.md) for hvilke dokumenter som er gjeldende, hvilke som er historiske, og hvor sensor finner sentrale leveranser.

## Dokumentasjon og kontroll

Sensor kan kontrollere kode og tester med `npm test` og `npm run audit:submission`. Testene er dokumentert i [lokal Supabase-integrasjon](docs/ai/SUPABASE-LOCAL-AUTH-E2E-2026-11-20.md) og [mobil- og utskriftskontroll](docs/ai/MOBIL-PRINT-REFLEKSJON-2026-11-20.md). Se [dokumentasjonsguiden](docs/OVERSIKT.md) for PRD, arkitektur og KI-logg, [prosjektstatus](docs/PROSJEKTSTATUS.md) for status, [dokumentasjonssjekklisten](docs/DOKUMENTASJON-SJEKKLISTE.md) for innleveringskontroll og [refleksjonsrapporten](docs/REFLEKSJONSRAPPORT-ENDLIG.md) for studentens valgte innleveringsversjon.

**Merk:** Dette er en studentprototype. KI-genererte råd skal vurderes kritisk og erstatter ikke lederens egne faglige vurderinger.
