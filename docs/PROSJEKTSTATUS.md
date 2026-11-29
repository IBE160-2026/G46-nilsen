# Samtalestøtte – prosjektstatus

**Statuskontroll 29.11.2026.** Denne siden viser kontrollgrunnlag og uavklarte punkter, ikke en løpende liste over tidligere commits. Se [README](../README.md) for oppstart og [dokumentasjonsguiden](OVERSIKT.md) for øvrige dokumenter.

## Kode og test

- **GitHub:** [IBE160-2026/G46-nilsen](https://github.com/IBE160-2026/G46-nilsen), innleveringsgren `main`.
- **Sist verifiserte PR før sluttkontrollen:** [PR #33](https://github.com/IBE160-2026/G46-nilsen/pull/33) hadde grønn [Quality Gate #45928595052](https://github.com/IBE160-2026/G46-nilsen/actions/runs/45928595052) og ble flettet til `main` i commit `fa1cb929cbe85e5d375709459d1d1fc075ae64a7`. **Grønn CI på PR-en er ikke i seg selv en kontroll på en senere sluttcommit.** [Alle kjøringer for `main`](https://github.com/IBE160-2026/G46-nilsen/actions/workflows/quality-gate.yml) må vurderes for faktisk innleverings-SHA.
- **Kjørbarhet for sensor:** `npm ci`, `npm run demo`, `npm test` og `npm run audit:submission` er dokumentert i [README](../README.md). Sensordemoen har fiktive svar og krever ikke tilgangsnøkler.
- **Omfang:** Studentprototype med KI-støtte til forberedelse, samtaleøvelse og oppfølging. Testresultater og avgrensninger er beskrevet i [testbevis](ai/TESTBEVIS-OG-DEKNING-2026-11-18.md). Bestått CI er ikke en uavhengig faglig validering av live KI-råd.

## Publisering og pilot

- **Siste særskilt dokumenterte Render-deploy i tidligere prosjektstatus:** `61d282dc`, bekreftet live 25.11.2026. **Verifisert via Render-tilkoblingen 29.11.2026: nyeste deploy er fortsatt `61d282dc`, med status `live`.** Render-tjenesten står med `autoDeploy: yes`, men deployhistorikken viser ingen nyere deploy etter GitHub-endringene. Dette må ikke beskrives som oppdatert produksjon. Se [tidligere detaljer](archive/PROSJEKTSTATUS-UTVIDET-2026-11-25.md).
- **LIVE/tale:** Eksperimentell funksjonalitet, separat fra innlevert produksjonsapp. Ikke presenter pilot som ferdig produksjonsfunksjon.
- GitHub-`main` og den faktisk publiserte Render-versjonen må kontrolleres separat før eventuelle produksjonspåstander.

## Gjenstående sluttkontroll

- [ ] Bekreft formell Canvas-frist, innleveringsfelt, rapportformat og eventuelle KI-erklæringer. Lastet opp sensorveiledning bekrefter 70 % prosjekt/applikasjon og 30 % refleksjon, men ikke disse Canvas-formalia.
- [ ] Studenten leser og godkjenner egen [refleksjonsrapport](REFLEKSJONSRAPPORT-MAL-TILPASSET-SOLO.md), som nå er strammet inn uten å endre den personlige konklusjonen. Studentopplysninger i offentlig repo forblir plassholdere.
- [ ] Velg endelig `main`-SHA; kjør `npm ci`, `npm test`, `npm run audit:submission` og bekreft grønn Quality Gate **på den valgte versjonen**.
- [ ] Prøv sensordemoen fra ren installasjon på den endelige SHA-en. Ved levering av Render-lenke må forskjellen mellom GitHub og siste verifiserte deploy avklares eksplisitt.

Se [aktiv innleveringssjekkliste](DOKUMENTASJON-SJEKKLISTE.md) for detaljer.

## Dokumentasjon og historikk

- [PRD](bmad/PRD.md) · [Arkitektur](bmad/ARCHITECTURE-BMAD.md) · [KI-logg](ai/AI-LOGG-SAMTALESTOTTE.md) · [Testplan](ai/AI-TESTPLAN.md).
- [Dokumentasjonsrevisjon](DOKUMENTASJONSREVISJON-2026-11-25.md) viser hvilke dokumenter som er gjeldende eller historiske.
- [Tidligere utvidet prosjektstatus](archive/PROSJEKTSTATUS-UTVIDET-2026-11-25.md) bevarer versjonsnotater, tidligere PR-er, deploy-identifikatorer, grenspesifikk historikk og detaljerte revisjonsfunn.

**Viktig:** Historiske kontrollpunkter gjelder den versjonen de ble tatt på. Oppdater status først etter faktisk kontroll; ikke endre eldre bevis i ettertid.
