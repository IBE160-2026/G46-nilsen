# Samtalestøtte – README for installasjon på lukket nett

> **Denne README-en er kun for IT/drift og er IKKE prosjektets hoved-`README.md` for sensor.** Hoved-README ligger i repoets rot og skal ikke erstattes av dette dokumentet.
>
> **Status per 06.12.2026:** Teknisk tilrettelagt og testet med syntetiske tjenester. Ikke ferdig installert eller godkjent for produksjon i lukket nett.

## 1. Hva du får – og ikke får

Samtalestøtte er en Node.js/Express-applikasjon med valgfri `INTERNAL_NETWORK_MODE=1`, intern KI-adapter, Supabase-kompatibelt database- og innloggingsgrensesnitt, og lokalt tekstsøk i kildefiler som allerede er godkjent. Det finnes en testet Linux x64-pakke med produksjonsavhengigheter og SHA-256-manifest.

**Distribusjonen omfatter ikke** KI-modell, modellserver, GPU, intern Auth/PostgREST/PostgreSQL-installasjon, TLS-sertifikater, virksomhetens hemmeligheter, godkjente lokale kilder eller nettverkssikkerhet. Dette er kritiske avhengigheter som IT/virksomheten må etablere.

## 2. Avklaringer før installasjon

| Komponent | Krav til driftsmiljøet |
| --- | --- |
| Server | Linux x64 + Node.js 26 for eksisterende CI-pakke. For Windows/annen arkitektur må tilsvarende pakke bygges lokalt |
| KI | En intern modellserver med OpenAI Responses- eller Chat Completions-kompatibelt JSON-schema-grensesnitt |
| Database | Intern Supabase-kompatibel Auth, PostgREST/admin-API og PostgreSQL med migrasjoner og RLS; **ikke** bare PostgreSQL |
| Nett | Kun godkjente interne DNS-navn/IP-er, TLS, tilgangsstyring og blokkert ukontrollert egress |
| Dokumenter | Lokale, autoriserte, menneskelig gjennomgåtte UTF-8-kilder med ID, versjon og SHA-256 |
| Drift | Systemkonto uten unødige rettigheter, sentral logging, backup/restore, rotasjon av hemmeligheter og sikkerhetsaksept |

Registrerte kilder: **167**. Dette er en katalog, **ikke 167 ferdig nedlastede eller godkjente dokumenter**. Ikke før inn fiktive godkjenninger for å oppnå grønn preflight.

## 3. Bygg eller hent installasjonspakken

### Alternativ A – eksisterende CI-pakke (Linux x64)

1. Åpne [GitHub Actions for prosjektet](https://github.com/IBE160-2026/G46-nilsen/actions/workflows/quality-gate.yml).
2. Velg en **fullstendig grønn** kjøring på `main` for godkjent commit.
3. Under **Artifacts**, last ned `samtalestotte-offline-linux-x64` mens den finnes (oppbevaring normalt 14 dager).
4. Pakk ut GitHub-artefakten. Den inneholder `.tar.gz` samt `.sha256`; kontroller SHA-256 og godkjent opphav etter virksomhetens egne regler.
5. Overfør etter autorisert prosedyre, og pakk ut tar-arkivet på en kompatibel Linux-maskin med symbolske lenker bevart.

Arkivet **er ikke digitalt signert** av prosjektet. SHA-256-filen i samme nedlasting er kontroll av filintegritet, ikke et uavhengig autentisitetsbevis.

### Alternativ B – bygg på godkjent byggemaskin

På samme OS/arkitektur og Node-hovedversjon som målserveren:

```bash
git clone https://github.com/IBE160-2026/G46-nilsen.git
cd G46-nilsen
git checkout <godkjent-commit-SHA>
npm ci --omit=dev
npm run offline:bundle -- --out ../samtalestotte-offline-release
```

**Viktig:** Kjør byggingen før overføring, på en maskin autorisert til å hente programavhengigheter. `offline:bundle` avviser uren, versjonssporbar arbeidskopi, og kopierer ikke `.env` eller `offline-data/`. Utmappen må ikke finnes fra før og må ligge utenfor repoet. Registrer hash, avhengigheter, lisens og sårbarheter før virksomheten godkjenner pakken.

## 4. Verifiser pakken i lukket nett

Kjør fra den utpakkede applikasjonskatalogen **før** du legger inn `.env` eller andre driftsfiler:

```bash
node scripts/verify-offline-bundle.mjs
```

Sammenligningene omfatter filene i pakken, SHA-256, uventede filer, symbolske lenker, OS, arkitektur og Node-hovedversjon. Feil = stopp utrulling og undersøk. Kjør ikke `npm install` eller `npm ci` på serveren når pakken allerede har `node_modules`. Legg senere konfigurasjon og kilder i godkjente eksterne kataloger/secret store slik at selve programkatalogen forblir verifiserbar.

## 5. Etabler interne tjenester

1. **KI**: Installer en virksomhetsgodkjent modellserver; test at den støtter valgt API-stil og strukturert JSON-schema, samt norske samtaler, timeout og feilrespons. Applikasjonen leverer ikke modellvekter.
2. **Database**: Etabler intern Supabase-kompatibel Auth, PostgREST, admin-API og PostgreSQL. Gjennomgå og anvend nødvendige migrasjoner fra `database/`. Test to kontoer, rollebegrensning, RLS og sikkerhetskopi/tilbakeføring.
3. **Nett**: Etabler privat DNS, intern HTTPS, reverse proxy, sikker nøkkelforvaltning og utgående brannmurregler. Valider applikasjons-URL-er, men bruk også faktiske nettverkskontroller – applikasjonsvalideringen alene er ikke en air-gap.
4. **Kilder**: Innhent kopier på godkjent maskin med rettighetsgrunnlag, hent ut lesbar tekst og kontroller manuelt. Godkjente tekster leveres i `manifest.json` + `documents/*.txt` etter [kildeformatet](../OFFLINE-KILDEPAKKE-FORMAT.md). Kildepakken bør ligge separat, for eksempel `/srv/approved-source-package`.

## 6. Konfigurer intern modus

Opprett en beskyttet `.env` på serveren **etter** distribusjonskontrollen. Verdiene nedenfor er **plassholdere**, ikke fungerende tjenester:

```dotenv
NODE_ENV=production
APP_BASE_URL=https://samtalestotte.internal
INTERNAL_NETWORK_MODE=1
INTERNAL_AI_BASE_URL=https://ai.internal/v1
INTERNAL_AI_MODEL=godkjent-intern-modell
INTERNAL_AI_API_STYLE=chat_completions
INTERNAL_AI_API_KEY=HENTES_FRA_GODKJENT_SECRET_STORE
SUPABASE_URL=https://supabase.internal
SUPABASE_PUBLISHABLE_KEY=SETTES_LOKALT
SUPABASE_SECRET_KEY=HENTES_FRA_GODKJENT_SECRET_STORE
INTERNAL_SOURCE_PACKAGE_DIR=/srv/approved-source-package
INTERNAL_ALLOWED_HOSTS=
INTERNAL_ALLOW_HTTP=0
```

Velg `INTERNAL_AI_API_STYLE=responses` bare dersom intern modellserver støtter Responses-kontrakten. `INTERNAL_ALLOWED_HOSTS` er for eksplisitt godkjente interne DNS-navn som ikke allerede gjenkjennes som private. Hemmeligheter skal aldri committes, kopieres til logger eller legges i installasjonsarkivet.

## 7. Kilder og preflight

På en **godkjent innhentingsmaskin** kan kildearbeidsflyten benyttes:

```bash
npm run sources:inventory
node scripts/export-source-review.mjs
# Etter dokumentert rettighetsvurdering:
# SOURCE_MIRROR_APPROVAL_FILE=/sikker/sti/godkjenning.json npm run sources:mirror
# npm run sources:prepare-review
```

Utkast er **ikke** KI-godkjente kilder. Fagansvarlig må kontrollere versjon, lovlighet, innhold og godkjenningsdata. Se [kildepakkeformatet](../OFFLINE-KILDEPAKKE-FORMAT.md). Kjør deretter på intern testserver:

```bash
npm run offline:preflight
```

Denne testen skal **feile** når kildepakken mangler, er ufullstendig eller har feil SHA-256. Preflight kontrollerer ikke om KI-modellen eller databasen faktisk svarer, og erstatter ikke faglig vurdering.

## 8. Start, test og aksepter

Etter godkjent konfigurasjon:

```bash
npm start
```

Kjør i første omgang bare med **syntetiske data**. IT må bekrefte: innlogging/utlogging, isolasjon mellom to brukere, admin-rettigheter, korrekt KI-respons for alle samtaleflyter, kildehenvisninger, forsvarlig feilhåndtering, sletting, backup/restore og **ingen** uautoriserte utgående forbindelser. Gjør nettverkstesten med egress-logging og brannmur på det faktiske isolerte testmiljøet.

Hvis verifisering, preflight eller en obligatorisk funksjons-/sikkerhetstest feiler: **NO-GO**. Ordinær drift krever signert virksomhetsgodkjenning etter [akseptansesjekklisten](../LUKKET-NETT-AKSEPTANSE.md).

## 9. Vedlikehold og oppdatering

Bygg en **ny** versjon med ny commit og nytt manifest. Gjør sårbarhets-/lisensvurdering, sikkerhetskopier, installer via godkjent overføring, verifiser nytt arkiv, test rollback og dokumenter ny akseptanse. Kildenes innhold og gyldighet må forvaltes uavhengig av programversjon.

## 10. Feilsøking

| Symptom | Første kontroll |
| --- | --- |
| `BUNDLE_RUNTIME_MISMATCH` | Riktig OS, arkitektur og Node-hovedversjon? Bygg på matchende plattform |
| `BUNDLE_INTEGRITY_MISMATCH` | Skadet/manipulert fil; avbryt og overfør nytt autorisert arkiv |
| `INTERNAL_ENDPOINT_PUBLIC_HOST_FORBIDDEN` | `.env` peker på offentlig DNS/URL; velg godkjent intern adresse |
| `INTERNAL_ENDPOINT_TLS_REQUIRED` | HTTPS/TLS er ikke korrekt konfigurert |
| `OFFLINE_EVIDENCE_...` eller manglende kilder | Godkjent `manifest.json`, tekstfiler, ID-er, faglig godkjenning og SHA-256 |
| Intern KI gir feil eller ustrukturert JSON | API-stil, modell-ID, JSON-schema-støtte, API-nøkkel og responser testet? |
| Innlogging/database feiler | Er intern Supabase-kompatibel Auth/PostgREST og migrasjonene faktisk satt opp? |

## 11. Dokumentasjon og BMAD-sporbarhet

- BMAD-sporbarhet: [PRD](../bmad/PRD.md), [arkitektur](../bmad/ARCHITECTURE-BMAD.md), [epics/stories](../bmad/EPICS-AND-STORIES-BMAD.md) og [implementeringsplan](../bmad/IMPLEMENTATION-PLAN-BMAD.md).
- [Teknisk IT-overlevering](../IT-OVERLEVERING-LUKKET-NETT.md)
- [Detaljert distribusjonsprosedyre](../OFFLINE-INSTALLASJONSPAKKE.md)
- [Kildeformat](../OFFLINE-KILDEPAKKE-FORMAT.md)
- [GO/NO-GO](../LUKKET-NETT-AKSEPTANSE.md)
- [Sluttkontroll](../SLUTTKONTROLL-LUKKET-NETT-2026-12-06.md)

**Leveransegrense:** Dokumentet gjør det mulig for IT å planlegge en faktisk installasjon. Det gir ikke påstand om at installasjon, faglig kildegodkjenning eller sikkerhetsakkreditering allerede er gjennomført.
