# Samtalestøtte – klargjøring for lukket nett

**Status 30.11.2026:** Implementert forberedende integrasjonslag og arkivverktøy. **Ikke** en produksjonsgodkjent, komplett air-gapped installasjon. Dette er et eget utviklingsmål i Product Brief og PRD, og krever faktisk intern infrastruktur og kvalifisert systemgodkjenning.

## 1. Hva er klargjort i kode

- En egen, **valgfri** `INTERNAL_NETWORK_MODE=1` i ordinær Express-server.
- Internt KI-endepunkt og intern Supabase-API-URL valideres før serverstart. Offentlige API-verter avvises. `http` er bare tillatt over loopback, eller eksplisitt godkjent for andre private adresser.
- Begge vanlige lokale API-varianter støttes: OpenAI Responses eller Chat Completions via egen lokal adapter. Chat-adapteren sender JSON-schema-kontrakt og normaliserer \`output_text\`.
- KI-ruting settes til `internal/local` uavhengig av eksterne nøkler og av eventuelle gamle modellvalg i databasen. Modellen sendt til internt API styres av `INTERNAL_AI_MODEL`.
- Ingen `web_search`-verktøy eller provider-`include`-felt sendes til interne KI-kall.
- `npm run test-internal-network` tester adressekontroll, faktisk lokal serverstatus og at offentlig KI-endepunkt avvises.
- `npm run sources:inventory` lager en kildeoversikt med **167** registrerte kilder (61 generelle, 99 yrke-/rettskilder og 7 avtalekilder). Nye endringer i registrene krever at inventory-/regresjonstestene oppdateres.
- `npm run sources:mirror` kan hente kildefiler på en **nettilkoblet, godkjent innhentingsmaskin** etter uttrykkelig rettighetskontroll per kilde. Innhold lagres i lokal `offline-data/`, aldri i offentlig repo.

**Ikke gjort:** Ingen lokal LLM er installert eller testet i målmiljøet. Det er bygget en minnebasert leksikalsk passasjeindeks for godkjent lokal kildepakke (ikke semantisk RAG), men ingen av de 167 reelle kildene er attestert fulltekst-speilet eller faglig godkjent. Ingen fullstendig nettisolert systemtest på målmiljøet er utført.

## 2. Konfigurasjon for en intern testinstallasjon

Kopier `.env.example` til `.env` på en godkjent intern testserver. Eksempel med plassholdere:

```dotenv
INTERNAL_NETWORK_MODE=1
INTERNAL_AI_BASE_URL=https://ai.internal/v1
INTERNAL_AI_MODEL=local-validated-model-id
INTERNAL_AI_API_STYLE=chat_completions
INTERNAL_AI_API_KEY=SETT_HEMMELIGHET_LOKALT
INTERNAL_ALLOWED_HOSTS=
INTERNAL_ALLOW_HTTP=0
SUPABASE_URL=https://supabase.internal
SUPABASE_PUBLISHABLE_KEY=SETT_LOKAL_OFFENTLIG_NOEKKEL
SUPABASE_SECRET_KEY=SETT_LOKAL_HEMMELIG_NOEKKEL
APP_BASE_URL=https://samtalestotte.internal
NODE_ENV=production
```

Dette er **et integrasjonspunkt**, ikke et løfte om at en tilfeldig lokal modell vil fungere. Internt KI-API må implementere OpenAI **Responses API** (`POST /v1/responses`), instruksjonsfelt, `input`, `text.format` med strengt JSON-schema og kompatibel `output_text`-/usage-kontrakt. Mange lokale LLM-servere tilbyr bare Chat Completions; da kreves en separat, testet adapter. `INTERNAL_AI_API_KEY` bør autentiseres av den interne tjenesten; den bibliotekpåkrevede placeholderen uten nøkkel er **ikke** en sikkerhetsmekanisme.

`SUPABASE_URL` er **ikke** en PostgreSQL-tilkoblingsstreng. Applikasjonen bruker Supabase Auth, PostgREST, admin-API, RLS og SQL-migrasjoner. Enten må en intern Supabase-kompatibel stack drives og testes, eller applikasjonens database-/innloggingslag må erstattes. Kun PostgreSQL på egen maskin er ikke nok.

`INTERNAL_ALLOWED_HOSTS` er en eksplisitt, komma-separert liste over godkjente interne DNS-navn uten standard `.internal`/`.local`-suffiks. Legg **aldri** offentlige domenenavn her. HTTP til privat LAN krever `INTERNAL_ALLOW_HTTP=1`, noe som **ikke** anbefales uten særskilt beskyttet transport.

Serveren har fortsatt behov for riktig TLS, tilgangsstyring, autentiseringspolicy, sikker loggføring, backup/restore og nettverkskontroll. Konfigurasjonsvalidering alene stopper ikke all mulig nettverkstrafikk: det lukkede driftsmiljøet må håndheve egress-nekt på nettverksnivå.

## 3. Kildearkiv – komplett register, men ikke komplett innhold

Hovedregistrene:
- `data/SOURCEBANK.json` (61)
- `data/OCCUPATION-LEGAL-SOURCES.json` (99)
- `data/AGREEMENT-SOURCE-MAP.json` (7)

```bash
npm run sources:inventory
```

Før rettighetsgjennomgang kan man lage en CSV-sjekkliste med én rad per registrerte kilde:

```bash
node scripts/export-source-review.mjs
```

Filen opprettes som `offline-data/source-review-checklist.csv` med alle 167 ID-er, titler, URL-er og kontrollfelter. **Alle** starter med `NOT_REVIEWED`, `document_acquired=NO` og `content_reviewed=NO`. Dette er en arbeidsliste for mennesker, ikke en maskinell godkjenning. CSV-filen må håndteres i godkjent dokumentarbeidsflyt; å skrive JA i regnearket aktiverer ikke kilder automatisk. Rettighetsbeslutninger må fortsatt dokumenteres særskilt før `sources:mirror` og senere faglig godkjenning.

Resultat: `offline-data/source-mirror-manifest.json`. Alle kildene får eksplisitt status `not_mirrored` inntil det finnes en virkelig innhentet og dokumentert kopi. Dette er **ikke** dokumentasjon på nedlastede dokumenter.

Innhenting må gjøres på en autorisert, nettilkoblet arbeidsstasjon **før** import til lukket nett. Dokumenter som ikke kan lagres eller distribueres lovlig, må få egen lisensavklaring/alternativ; ikke omgå tilgangskontroll eller robots-/tjenestevilkår.

Eksempel på lokal, privat godkjenningsliste (ikke legg den i Git):

```json
{
  "approvedSources": [
    {
      "id": "EKSEMPEL_KILDE_ID",
      "rightsReviewed": true,
      "rightsBasis": "Tillatelse eller dokumentert gjenbrukshjemmel med dato"
    }
  ]
}
```

Erstatt eksempel-ID med en faktisk kilde-ID og dokumenter bruksretten. Kjør deretter:

```bash
SOURCE_MIRROR_APPROVAL_FILE=/sikker/sti/kildegodkjenninger.json npm run sources:mirror
```

På Windows PowerShell brukes `$env:SOURCE_MIRROR_APPROVAL_FILE = 'C:\\sikker\\sti\\kildegodkjenninger.json'` før kommandoen.

Hver tillatt fil hentes fra den eksakte registrerte HTTPS-URL-en (bare same-host redirects), maks 12 MiB per dokument. Verktøyet lagrer rå HTML, PDF eller tekst og registrerer **SHA-256**, byteantall, hentetidspunkt, faktisk URL, rettighetsgrunnlag og `contentReviewed:false`/`legallyValidated:false`. Feil og kilder uten rettighetsklarering blir stående som **manglende**, aldri som ferdig speilet. Den genererte mappen `offline-data/` er ignorert av Git.

**Viktig:** HTML-snapshots er ikke renset juridisk tekst og skal ikke automatisk brukes som RAG-bevis. Det neste, særskilte arbeidet er tekstuttrekk, kapittel/paragraf-ID, kildehenvisninger, gyldighet, faglig kontroll, indeksering og søk. En kilde-URL er ikke en kilde med lokal etterprøvbar fulltekst.

### Forbered tekstutkast fra nedlastede kilder

Etter særskilt rettighetsvurdering og `npm run sources:mirror` kan en godkjent innhentings-/kontrollmaskin kjøre:

```bash
npm run sources:prepare-review
```

Verktøyet leser **kun lokale**, registrerte kildekopier i `offline-data/source-snapshots/`, verifiserer SHA-256 fra nedlastingsmanifestet og lager lesbare utkast i `offline-data/review-drafts/`. For PDF kreves at et lokalt `pdftotext`-program (Poppler) er installert og tilgjengelig i PATH. Ingen nettjeneste benyttes. HTML blir grovt tekstuttrukket; tabeller, figurer, fotnoter, formatering og lovhenvisninger må kontrolleres mot originalen. Skannede PDF-er uten tekstlag gir ikke pålitelig resultat og krever særskilt godkjent OCR-/manuell behandling.

Utkastmanifestet har alltid `approved:0`, og hvert utkast har `contentReviewed:false`, `legallyValidated:false` og `approvedForAI:false`. Utkastene kan **ikke** brukes direkte av KI. Etter manuell kontroll må godkjent tekst og en separat korrekt `approved-source-package/manifest.json` opprettes som beskrevet i [importformatet](OFFLINE-KILDEPAKKE-FORMAT.md). Overfør ikke ikke-godkjent utkast som om det var rettskilde.

### Godkjente kildeutdrag til intern KI

For å hindre at en ren URL omtales som verifisert innhold, leser lukket modus bare lokale tekstutdrag med dokumentert faglig/bruksmessig godkjenning og korrekt SHA-256. Se [importformatet](OFFLINE-KILDEPAKKE-FORMAT.md). Konfigurer `INTERNAL_SOURCE_PACKAGE_DIR`. Uten denne pakken vises ingen registerkilde som lokalt dokumentert kildegrunnlag. Lokal gjenfinning er leksikalsk – ikke full RAG.

### Gjør en lokal preflight-kontroll

Etter at den interne `.env`-filen er konfigurert, kjøres følgende på testserveren:

```bash
npm run offline:preflight
```

Kontrollen leser nå `.env` ved oppstart (eksplisitte miljøvariabler overstyrer filen), tester at interne endepunkter og nødvendige konfigurasjonsverdier er oppgitt, og kontrollerer at **alle registrerte kilder** finnes i den godkjente tekstpakken med riktig SHA-256. Den forventes å feile inntil alle kilder er kontrollert. Den skriver ikke ut hemmelige nøkler, og en bestått test dokumenterer verken kontakt med KI/database, nettisolasjon eller juridisk gyldighet. Bruk aldri ekte hemmeligheter i feilsøkingslogger.

### Lokal tekstindeks med etterprøvbare utdrag

Modulen `src/server/approved-local-search-index.js` kan nå bygge en **minnebasert leksikalsk indeks** utelukkende av `Map`-dokumentene som er returnert av `loadApprovedSourcePackage`. Den verifiserer igjen dokumentets SHA-256, deler godkjent tekst i avgrensede tekstpassasjer og beholder nøyaktige tekstposisjoner, passasje-ID, passasjesjekksum, dokumentkontrollsum, versjon og godkjenningsdato. Søk begrenses til de kilde-ID-ene som samtalekonteksten faktisk har valgt, og resultatene kan kontrolleres direkte mot den godkjente teksten.

Eksempel for en intern utvikler (ikke en ny offentlig API-rute):

```js
import {loadApprovedSourcePackage} from "./src/server/approved-source-package.js";
import {buildApprovedLocalIndex,searchApprovedLocalIndex} from "./src/server/approved-local-search-index.js";
const approved=loadApprovedSourcePackage(process.env.INTERNAL_SOURCE_PACKAGE_DIR,knownSourceIds);
const index=buildApprovedLocalIndex(approved);
const hits=searchApprovedLocalIndex(index,selectedSourceIds,"arbeidstid");
```

**Status:** Passasjesøket er koblet til kildevalget for innledende veiledning og oppfølgingsspørsmål i `INTERNAL_NETWORK_MODE=1`. Det erstatter tidligere dokumentomfattende nøkkelordsøk med passasjetreff og sender kun lokale, godkjente utdrag inn i KI-konteksten. Passasje-ID og tekstposisjoner gir teknisk etterprøvbarhet, **ikke** juridiske paragrafreferanser eller en semantisk RAG-løsning. Uten ferdig godkjent kildepakke er resultatet fortsatt tomt. Tekstuttrekk og faglig vurdering gjenstår for de reelle kildene.

### Reproduserbar programoverføring uten npm-nettverkskall

Det finnes nå et staging- og kontrollverktøy for programkode og forhåndsinstallerte Node-avhengigheter:

```bash
npm ci --omit=dev
npm run offline:bundle -- --out ../samtalestotte-offline-release
```

På målserveren kjøres `node scripts/verify-offline-bundle.mjs` før intern konfigurasjon opprettes. Programmet sammenligner alle filers kontrollsummer og avviser feil plattform, arkitektur og Node-hovedversjon. Bruk separat signert distribusjonskontrollsum for å sikre **autentisitet**, og følg virksomhetens godkjente medieoverføringsprosess. Dette er **ikke** en komplett installasjon av KI/database, og pakken inneholder ikke godkjente kilder. Se [full prosedyre](OFFLINE-INSTALLASJONSPAKKE.md).

## 4. Gjenstående arbeid før reell bruk på lukket nett

1. **Samle og kvalitetssikre fagpakken**: 167/167 vurdert for opphavsrett, tilgjengelighet, rett versjon, gyldighet og teknisk import; nødvendige dokumenter kontrollert av fagansvarlig. Prioriter lov/forskrift, sentrale veiledninger og avtaler; bruk alternativer for materiale som ikke kan speiles.
2. **Lokal dokumentmotor**: HTML/PDF-tekstekstraksjon, normalisering, paragrafbasert oppdeling, kilde-/versjons-ID, lokal søkeindeks og RAG med referanser til godkjente utdrag. Ingen påstandsverifikasjon før dette er testet.
3. **Lokal KI**: Kjør intern modell/Responses-adapter, test schemastruktur, refusals, personvern, kasus, norsk språk og kildepresisjon. Reelt offline/uten ekstern provider må kontrolleres med blokkert egress.
4. **Database/identitet**: Driftsklar intern Supabase-stack eller separat adapter med samme kontrakter. Kjør migrasjoner i riktig rekkefølge; Auth, PostgREST, RLS, rolle-/adminrettigheter, historikk, tilbakeføring og gjenoppretting må testes mot ekte lokal database.
5. **Pakking og drift**: Låste avhengigheter og programvareforsyningskjede (SBOM/signatur), lokale installasjonspakker, TLS/sertifikatdistribusjon, backup, overvåkning og sikker import av oppdateringspakker. Ikke overfør hemmeligheter eller reelle personalsaker fra utviklingsmiljøet.
6. **Sikkerhets- og fagakseptanse**: Reproduserbar ren installasjon, negative nettverks-/tilgangstester, datahåndtering, kilde-/rettighetsrevisjon og virksomhetens formelle godkjenning før bruk.

## 5. Slik står det i innleveringen

Dette er **klargjøring for intern drift**, ikke at hele lukket-nett-leveransen er ferdig. Det opprinnelige målet er dokumentert i Product Brief/PRD, med bevisst skille mellom prototype og framtidig produksjon. Kildearkivering, egen KI og databaseutbytting er separate sikkerhets- og verifikasjonsaktiviteter. Unngå å telle syntetiske tester som reell produksjonsgodkjenning.
