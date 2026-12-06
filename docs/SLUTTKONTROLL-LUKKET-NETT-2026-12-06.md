# Samtalestøtte – sluttrapport for teknisk klargjøring

**Dato:** 06.12.2026  
**Kontrollgrunnlag:** `main` commit `b3673a6dd15bc6348b3004e7dfb078956432ace9`  
**Verifisert test:** [GitHub Quality Gate #46503227450](https://github.com/IBE160-2026/G46-nilsen/actions/runs/46503227450) – completed / success, alle fem jobber  
**Konklusjon:** Programvareutvikling og IT-overleveringsgrunnlag er teknisk klargjort; **produksjon på lukket nett er NO-GO**.

## Endelig dokumentasjonsbeslutning 06.12.2026

- **Egen inngang for IT:** [`docs/lukket-nett/README.md`](lukket-nett/README.md) inneholder den trinnvise installasjons-, kilde- og akseptanseprosedyren.
- **Sensorens `README.md` i rot** forblir helt uendret av sluttføringen av lukket-nett-dokumentasjonen.
- **BMAD:** Hva som er implementert og hva som gjenstår står direkte i eksisterende [PRD](bmad/PRD.md), [Architecture](bmad/ARCHITECTURE-BMAD.md), [Epics](bmad/EPICS-AND-STORIES-BMAD.md) og [Implementation Plan](bmad/IMPLEMENTATION-PLAN-BMAD.md). Ingen separat BMAD for lukket nett. Daterte eldre seksjoner er historisk kontekst.
- **Avslutningsgrense:** Teknisk klargjøring og overleveringsdokumentasjon ferdigstilles; produksjonsinstallasjon, godkjente kilder og faktisk air-gap-akseptanse er uttrykkelig utenfor den dokumenterte utviklingsleveransen.

## 1. Ferdig i denne leveransen

| Område | Leveranse | Kontroll |
|---|---|---|
| Brukerrettet prototype | Samtalestøtte og deterministisk sensordemo | Ordinær Quality Gate |
| Valgfri lukket-nett-modus | Interne endepunkter, intern KI-adapter, Supabase-kompatibelt API | Integrasjons-/regresjonstester |
| Kildehåndtering | 167 registrerte ID-er, speilingsinventar, rettighetsport, godkjent tekstpakke og hash-verifisering | Offline- og kildetester |
| Gjenfinning | Lokal leksikalsk passasjeindeks koblet til intern KI-ruting | Søkeindeks- og kildetester |
| Distribusjon | Linux x64/Node 26 offline-programarkiv med produksjonsavhengigheter, SHA-256-manifest og verifier | Egen GitHub offline-distribusjonsjobb |
| Databasetester | Midlertidig lokal PostgreSQL/RLS og Supabase-kompatibel Auth/PostgREST | Egne CI-jobber med syntetiske data |
| Overlevering | Installasjonsprosedyrer, IT-beslutningsgrunnlag, akseptansesjekkliste | Dokumentasjon i repo |

**Viktig:** «Ferdig» betyr gjennomført i kode eller dokumentasjon og testet slik kontrollgrunnlaget beskriver. Det er **ikke** en påstand om at en intern produksjonsinstallasjon finnes, at nettverket er isolert eller at fagkildene er gyldighetskontrollert.

## 2. Blokkeringer for faktisk lukket-nett-bruk

| ID | Mangler | Ekstern avhengighet/eier | Bevis som kreves |
|---|---|---|---|
| L-01 | Godkjent vertsplattform, Node-runtime og overføringsprosedyre | IT/drift | Godkjent bygg, attestert kontrollsum, dokumentert installasjon |
| L-02 | Faktisk intern modell og KI-API som støtter nødvendige skjemaer og norsk | KI-plattformeier/IT | Ende-til-ende-samtaletester med syntetisk innhold |
| L-03 | Faktisk intern Auth/PostgREST/PostgreSQL med RLS, brukerroller og drift | IT/DBA | Migrasjoner, to-bruker-test, rolle- og backup/restore-test |
| L-04 | Kildekopier, dokumenterte lagringsrettigheter, faglig vurderte tekster | Kilde-/fagansvarlig | Godkjent manifest og SHA-256 for alle obligatoriske kilde-ID-er |
| L-05 | Dokumentert nettisolasjon og sikker konfigurasjon | Nettverkssikkerhet | Egress-/DNS-/TLS-kontroll, loggbevis og feiltester |
| L-06 | Personvern, klassifisering, systemeier og formell risikoaksept | Virksomheten | Signert GO/NO-GO-protokoll |
| L-07 | Drift og forvaltning av oppdateringer, logging, backup og patching | Systemforvalter | Plan og gjennomførte tester for tilbakeføring/hendelser |
| L-08 | Eventuell oppdatering av Render-piloten | Render-/tjenesteeier | Egen kontroll av deployed commit; ikke relevant for faktisk air-gap |

**Dokumentasjon for en kilde-URL er ikke dokumentasjon for en lokal, faglig godkjent kilde.** De 167 registreringene teller ikke som speilet eller juridisk verifisert bare fordi kildeinventaret og søkeindeksen er testet. Det er ikke forsvarlig å automatisk merke alle som godkjent. Preflight skal nekte teknisk aksept dersom dokumentene mangler.

## 3. Kommandoer ved framtidig installasjon

På autorisert byggeplattform (samme OS, CPU-arkitektur og Node-hovedversjon som målmiljø):

```bash
npm ci --omit=dev
npm run offline:bundle -- --out ../samtalestotte-offline-release
```

På godkjent mottakermaskin etter overføring, før intern `.env` opprettes:

```bash
node scripts/verify-offline-bundle.mjs
```

Etter etablering av interne tjenester, rettighetsklarert lokal kildepakke og sikker konfigurasjon:

```bash
npm run offline:preflight
npm start
```

`offline:preflight` kontrollerer konfigurasjon og kildepakke, **ikke** live helse på KI/database eller faktisk nettisolasjon. Fagansvarlig og IT må fremlegge supplerende bevis etter [akseptansesjekklisten](LUKKET-NETT-AKSEPTANSE.md).

## 4. Rekkefølge og overlevering

1. Frys godkjent commit/arkiv, kontroller byggopphav, sårbarheter og lisens.
2. IT beslutter vertsplattform, intern KI/API, autentiseringsløsning, database, TLS, logging og tilgang.
3. Kildeansvarlig etablerer rettighetsklarert, korrekt og gjennomgått lokal kildepakke. Manglende/utdaterte kilder blir ikke maskinelt godkjent.
4. IT installerer i isolert **testmiljø**, kjører faktisk KI/DB-test og verifiserer nettisolasjon med syntetiske data.
5. Fag-, sikkerhets- og systemeier signerer akseptanse før ordinær bruk.

## 5. Referanser

- [Teknisk overlevering](IT-OVERLEVERING-LUKKET-NETT.md)
- [Offline-installasjon](OFFLINE-INSTALLASJONSPAKKE.md)
- [Lukket-nett-klargjøring](LUKKET-NETT-KLARGJORING.md)
- [Kildepakkeformat](OFFLINE-KILDEPAKKE-FORMAT.md)
- [Akseptanse / GO-NO-GO](LUKKET-NETT-AKSEPTANSE.md)
- [Quality Gate](https://github.com/IBE160-2026/G46-nilsen/actions/runs/46503227450)

**Frigivelsesbeslutning:** Godkjent som teknisk overleveringsgrunnlag for videre intern vurdering. **Ikke** godkjent for produksjon i lukket nett. Akseptanse kan først endres etter kontroll på den konkrete installasjonen og signatur fra ansvarlig virksomhet.
