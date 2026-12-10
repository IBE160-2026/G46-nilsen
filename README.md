# Samtalestøtte

Samtalestøtte er en KI-basert webapplikasjon som hjelper ledere å forberede, øve på og følge opp krevende medarbeidersamtaler. Utviklet i emnet IBE160 Programmering med KI ved Høgskolen i Molde.

## Prøv applikasjonen

[Åpne Samtalestøtte](https://g46-nilsen-samtalestotte.onrender.com/).

Applikasjonen er en nettbasert løsning og kan brukes uten å installeres. For å opprette en konto i den publiserte betaversjonen kreves invitasjon. Følgende registreringslenker er satt av til sensorene:

- [Invitasjonslenke 1](https://g46-nilsen-samtalestotte.onrender.com/?invite=Y9U0t2YNK1iqLTEFw8oVMEPT)
- [Invitasjonslenke 2](https://g46-nilsen-samtalestotte.onrender.com/?invite=cFHerwlPxSTsqGGP3QgK4cnL)

Invitasjonene er beregnet på registrering av hver sin konto og kan bli ugyldige etter bruk eller utløp. Fordi dette er et offentlig GitHub-repo, er lenkene også offentlig synlige. Den publiserte tjenesten er avhengig av at eksterne tjenester er tilgjengelige. En lokal demo uten slike avhengigheter er beskrevet nedenfor.

### Installer som mobilapp (valgfritt)

Åpne nettsiden på mobilen og velg **Innstillinger → Installer Samtalestøtte**. På mobil finner du **Innstillinger** nederst i menyen. Følg installasjonsveiledningen som vises i appen. På iPhone brukes **Del → Legg til på Hjem-skjerm** i Safari. På Android kan du velge **Installer app** i nettleseren, eller installasjonsvalget i Samsung Internet. Appen åpnes da som et eget appvindu. Den kan fortsatt brukes direkte i nettleseren.

## Installer og kjør lokalt

Du trenger Git, Node.js 22–26 og npm. Klon prosjektet og installer avhengighetene:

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

1. Opprett et Supabase-prosjekt og klargjør databasen med [grunnoppsettet](database/SUPABASE-SETUP.sql) og de relevante SQL-filene i [database/migrations](database/migrations). Kjør migreringer i riktig rekkefølge i en separat testdatabase.
2. Kopier `.env.example` til `.env`. Fyll inn `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` og `SUPABASE_SECRET_KEY` fra sensorens eget prosjekt. Legg også inn `OPENAI_API_KEY` eller `OPENROUTER_API_KEY` for ekte KI-svar. Kontroller at `APP_BASE_URL=http://localhost:3000` og `PORT=3000`.
3. Start den ordinære serveren:

```bash
npm start
```

Åpne **http://localhost:3000**. Registrering i betaversjonen krever invitasjon. Opprett en invitasjonslenke mot din egen testdatabase i en ny terminal fra prosjektmappen med `npm run invite`. Åpne den genererte lenken for å registrere en testbruker.

Ikke legg API-nøkler eller innholdet i `.env` i Git. Ekte KI-kall kan medføre kostnader. De publiserte invitasjonslenkene ovenfor gjelder den publiserte betaversjonen, ikke sensorens egen lokale database.

## Dokumentasjon

[Dokumentasjonsguide for sensor](docs/OVERSIKT.md) viser vei til produktkrav (PRD), arkitektur, KI-logg, testbeskrivelser, testresultater og øvrig prosjektdokumentasjon. [Prosjektstatus](docs/PROSJEKTSTATUS.md) samler status og avgrensninger.

**Merk:** Dette er en studentprototype. KI-genererte råd skal vurderes kritisk og erstatter ikke lederens egne faglige vurderinger.
