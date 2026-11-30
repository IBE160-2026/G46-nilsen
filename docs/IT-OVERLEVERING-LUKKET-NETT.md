# Samtalestøtte – teknisk overlevering til intern IT

**Dokumenttype:** teknisk underlag for vurdering og pilot på lukket nett  
**Dato:** 30.11.2026  
**Eier/virksomhet:** avklares internt  
**Godkjenningsstatus:** IKKE GODKJENT FOR PRODUKSJON

## 1. Formål

Samtalestøtte er en nettapplikasjon for forberedelse, øvelse og oppfølging av krevende arbeidssamtaler. KI er rådgivende, ikke et system som kan fatte vedtak. Målet er å kjøre løsningen på virksomhetens godkjente interne infrastruktur uten offentlig internettilgang. Denne pakken gir systemforvalter konkret underlag for teknisk evaluering, men er ikke en akkreditering.

### Inkludert i kildekoden

- Express/Node.js-applikasjon med `INTERNAL_NETWORK_MODE=1`
- OpenAI Responses- eller Chat Completions-kompatibel intern KI-adapter
- Tilkobling mot Supabase-kompatibel intern Auth, PostgREST og PostgreSQL/RLS
- Kilderegister på 167 registreringer, kontrollert lokal kildepakke og leksikalsk passasjesøk i godkjente kildefiler
- Linux x64-distribusjonsarkiv fra GitHub Actions med Node-avhengigheter og SHA-256-manifest (Node 26 på CI)
- Automatiske tester inkludert realistisk lokal Supabase/PostgreSQL med syntetiske konti

### Ikke inkludert

- KI-modellfiler, modellserver, GPU-drift eller virksomhetsgodkjent KI
- Egen database-/identitetstjeneste klar for produksjon eller virksomhetens brukerimport
- 167 reelle faglig godkjente og lovlig lagrede kildefiler
- Sertifikater, hemmeligheter, brannmurregler, driftsovervåking, backup eller autentisert distribusjonssignatur
- Godkjenning for behandling av virksomhets- eller personopplysninger

## 2. Beslutninger IT må ta

| Tema | Avklaring | Konsekvens |
|---|---|---|
| Plattform | Linux x64/Node 26, annen Linux, eller Windows? | Arkivet fra CI er kun for Linux x64 og Node 26; annen plattform krever nytt likt bygg |
| Internt KI-API | Adresse, modell-ID, `responses` eller `chat_completions`, JSON-schema-støtte, kapasitet | En internt tilgjengelig modell må bestå kontraktstester med syntetiske forespørsler |
| Identitet og database | Supabase-kompatibel Auth + PostgREST + PostgreSQL/RLS eller omskriving? | PostgreSQL alene er ikke tilstrekkelig |
| Tilgang | Internt TLS-domene, brukere, roller, admin, sesjonspolicy | Må kontrollere minst to isolerte testbrukere og administrator |
| Kilder | Rettighetshaver, kontrollør, ansvar for oppdateringer og versjoner | 167 registreringer må ikke forveksles med 167 godkjente tekster |
| Nett | DNS, brannmur, egress-blokkering, proxy, sertifikater | Eksterne forbindelser må være nettverksmessig umulige eller eksplisitt godkjent |
| Risiko | Dataklassifisering, personvern, sikkerhetskrav, slette-/lagringstid | Avgjør hva systemet lovlig kan behandle |
| Drift | Backup/restore, observabilitet, patching, rollback, hendelseshåndtering | Må testes før normal drift |

## 3. Teknisk arkitektur

```text
Bruker (godkjent intern nettleser)
    |
    | HTTPS / virksomhetens reverse proxy / tilgangsstyring
    v
Samtalestøtte (Node.js/Express, INTERNAL_NETWORK_MODE=1)
    |                     |                       |
    | internt API         | intern Supabase API   | godkjent lokal filtilgang
    v                     v                       v
Intern KI-modell      Auth + PostgREST       Godkjent kildetekstpakke
                          |
                          v
                   PostgreSQL + RLS
```

Nettadresser i `.env` er eksempler og skal ikke kopieres inn som reell konfigurasjon. Hemmeligheter må injiseres fra godkjent intern forvaltning. Eksterne modell-/database-nøkler skal aldri brukes i lukket nett.

## 4. Overleveringspakke

Aktuell kildekode: https://github.com/IBE160-2026/G46-nilsen (godkjent commit skal fryses ved overlevering).

På GitHub Actions-kjøringen for godkjent `main` finnes et Linux x64-arkiv med navn `samtalestotte-offline-linux-x64` (tidsbegrenset 14 dager). Arkivet er en **byggartefakt**, ikke et autorisert/virksomhetssignert installasjonsmedium.

På byggeplattform med rettigheter til å hente avhengigheter:

```bash
npm ci --omit=dev
npm run offline:bundle -- --out ../samtalestotte-offline-release
```

På godkjent mottakermaskin med matching OS, arkitektur og Node-hovedversjon, **før** `.env` opprettes:

```bash
node scripts/verify-offline-bundle.mjs
```

Kontrollen verifiserer eksakt antall filer, SHA-256 og plattform. Det kreves i tillegg separat kontroll av opphav, programvareinventar, lisens, sårbarheter og virksomhetsgodkjent overføringsmetode. Se [offline-installasjon](OFFLINE-INSTALLASJONSPAKKE.md).

## 5. Akseptansetest med syntetiske data

1. Registrer godkjent hash/signatur og arkivrevisjon før overføring. Verifiser etter overføring før oppsett.
2. Etabler kun intern KI, intern database og nettverk på et isolert **test**-miljø. Installer eventuelle database-migrasjoner etter gjennomgang.
3. Sett `INTERNAL_NETWORK_MODE=1` og tilpass innstillinger fra `.env.example`. Ingen offentlige endepunkter eller ekte medarbeiderdata.
4. Fagansvarlig etablerer godkjent lokal kildepakke etter [kildeformatet](OFFLINE-KILDEPAKKE-FORMAT.md). Systemet skal **feile preflight** hvis den mangler.
5. Kjør `npm run offline:preflight`; dokumenter eventuelle blokkeringer.
6. Test oppstart, autentisering, to atskilte brukere, admin-rolle, veiledning, oppfølging, simulering og feilfall. KI-svar vurderes mot faktiske kontrakter, ikke bare teknisk HTTP-status.
7. Kontroller via nettverkslogging/brannmur at ingen forbindelse går til offentlig internett. Forsøk et offentlig API-endepunkt og bekreft at serveren nekter oppstart.
8. Test backup, tilbakeføring, loggsanering, sletting, feil på intern KI og feil på database.
9. Dokumenter sikkerhets-, personvern- og faglig risikoaksept før ordinær drift.

### GO/NO-GO

**NO-GO** inntil alle obligatoriske krav i [akseptansesjekklisten](LUKKET-NETT-AKSEPTANSE.md) er signert av relevante interne roller. Grønt GitHub Actions-resultat er ikke en sikkerhetsgodkjenning og kan ikke erstatte faktisk nettisolert test.

## 6. Hvem gjør hva?

| Ansvar | Leveranse |
|---|---|
| Utvikler | Kildekode, eksempelkonfigurasjon, dokumentasjon, automatiske tester, reproduksjon av bygg |
| Virksomhetens IT | Valg og installasjon av infrastruktur, nett, TLS, identitet, KI, database, backup, drift |
| Informasjonssikkerhet/personvern | Klassifisering, risiko, logging, behandlingsgrunnlag, akseptanse |
| Fag-/kildeansvarlig | Innhentingstillatelser, riktige tekster og versjoner, faglig godkjenning, periodisk vedlikehold |
| Systemeier | Endelig beslutning om pilot/produksjon og forvaltning |

## 7. Vedlikehold

Avtal tydelig intervall for patching og oppdatering av dokumenter, med eier, test og tilbakeføringsplan. Nytt innhold skal alltid kontrolleres før det fremstår som godkjent kilde. Ikke la en gammel kilde automatisk regnes som gjeldende på grunn av en grønn sjekksum.

### Relaterte dokumenter

- [Klargjøring](LUKKET-NETT-KLARGJORING.md)
- [Installering og pakkebygging](OFFLINE-INSTALLASJONSPAKKE.md)
- [Godkjent kildeformat](OFFLINE-KILDEPAKKE-FORMAT.md)
- [Akseptansesjekkliste](LUKKET-NETT-AKSEPTANSE.md)
