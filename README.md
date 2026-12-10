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

## Kjør lokalt uten konto eller API-nøkler

Du trenger Git, Node.js 22–26 og npm. Demoen bruker fiktive KI-svar og krever verken API-nøkler, Supabase eller en eksisterende brukerkonto.

```bash
git clone https://github.com/IBE160-2026/G46-nilsen.git
cd G46-nilsen
npm ci
npm run demo
```

Åpne **http://localhost:3000**. Avslutt med `Ctrl+C`.

For å kjøre løsningen med egne eksterne tjenester kopierer du `.env.example` til `.env`, legger inn nødvendige verdier og kjører `npm start`. Avhengig av funksjonene som skal brukes, trengs en gyldig `OPENAI_API_KEY` eller `OPENROUTER_API_KEY`, og Supabase-konfigurasjon via `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` og `SUPABASE_SECRET_KEY`. Ikke legg hemmelige nøkler i Git.

## Dokumentasjon

[Dokumentasjonsguide for sensor](docs/OVERSIKT.md) viser vei til produktkrav (PRD), arkitektur, KI-logg, testbeskrivelser, testresultater og øvrig prosjektdokumentasjon. [Prosjektstatus](docs/PROSJEKTSTATUS.md) samler status og avgrensninger.

**Merk:** Dette er en studentprototype. KI-genererte råd skal vurderes kritisk og erstatter ikke lederens egne faglige vurderinger.
