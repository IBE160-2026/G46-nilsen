# Architecture – Samtalestøtte

> **Arkitekturstatus 06.12.2026:** `INTERNAL_NETWORK_MODE=1`, intern KI-adapter (Responses/Chat Completions), tilkobling til intern Supabase-kompatibel Auth/PostgREST/PostgreSQL, SHA-256-verifisert kildepakke, lokal passasjeindeks og Linux x64/Node 26-distribusjon er implementert. **Ikke levert:** faktisk intern modellserver, databaseinstallasjon, kildedokumenter, nettisolasjon, drift/backup og formell sikkerhetsaksept. Installasjonstrinn står i [egen IT-README](../lukket-nett/README.md); sensorens hoved-README endres ikke.

> **Dokumentrolle:** Arkitekturvalg og utviklingshistorikk, ikke sanntidsstatus for publisering. Daterte revisjoner og versjonsopplysninger nedenfor gjelder opprinnelige kontrolltidspunkt. LIVE/tale er separat pilot, ikke bekreftet produksjonsfunksjon. Se [prosjektstatus](../PROSJEKTSTATUS.md) og [testbevisoversikten](../TESTBEVIS-OVERSIKT.md).


**Prosjekt:** Samtalestøtte  
**Dokumenttype:** Architecture Document  
**Rammeverk:** BMAD  
**Status:** Revidert arkitektur med faktisk leveransestatus  
**Versjon ved dokumentasjon:** Produksjonsgrunnlag 20.11.5, historisk synkronisering 08.11.2026; krav-/avhengighetskontroll 18.11.2026  
**Språk:** Norsk

---

## Tillegg 20.11.2026 – server-only RPC-adapter og testbevis i faktiske SQL-transaksjoner

Arkitekturgrensen er videreført med `src/server/benchmark-budget-rpc.js`: en test-only serveradapter som injiserer `supabaseAdmin.rpc` for `benchmark_budget_reserve/settle`. Alle bruker-ID-er kommer fra verifisert serverøkt; `spentSoFar` fra browser brukes ikke. Adapteren aksepterer kun godkjente JSON-kontrakter og feiler lukket ved manglende/ugyldig RPC-svar. Ingen KI-kall kan utføres uten bekreftet reservasjon; vellykket svar gis først etter bekreftet oppgjør. Uavklart oppgjør returnerer 503 og bevarer den varige ticketen.

I **vanlig produksjonsmodus er denne flyten fortsatt deaktivert**. Lokal testmodus krever loopback-Supabase, fake-provider-port og `NODE_ENV=test`; både OpenAI og OpenRouter SDK rutes til lokal fake. I GitHub Actions kan den lokale PostgREST-formatbroen videresende faktiske RPC-er til **disponibel PostgreSQL 17**. Dermed testes grensesnittet `Express → Supabase JS → lokal RPC-bro → ekte PostgreSQL → lokal KI-simulator → oppgjør`, men fortsatt **ikke ekte Supabase PostgREST/Auth eller live KI**.

Integrasjonstesten avslørte en SQL-transaksjonsfeil: nytt run-ID ble opprettet før `BUDGET_RUN_BUSY`. Den faktiske SQL-filen er rettet til å unngå «spøkelseskjøringer» på avviste forsøk; SQL-testen verifiserer dette. Se [separat RPC-rapport](../ai/BENCHMARK-RPC-INTEGRASJON-2026-11-20.md). Det gjenstår varig drift/avviksavklaring, ekte isolert Supabase/PostgREST-akseptanse og pålitelig KI-kostnadsbegrensning før produksjon.

---

## Tillegg 20.11.2026 – varig, atomisk benchmark-regnskap som SQL-forslag

Arkitekturgrensen er nå tydelig dokumentert: Tildeling og oppgjør av budsjett er planlagt som **egen PostgreSQL-transaksjon**, ikke som en klientvariabel eller Node-minnekart. `database/security/benchmark-budget-postgres-proposal.sql` inneholder private `budget_owners/days/runs/attempts` med RLS og backend-only `SECURITY INVOKER`-RPC `benchmark_budget_reserve/settle`. En radlås på bruker serialiserer parallelle forsøk fra forskjellige DB-forbindelser. Uavklarte forsøk forblir sperret over omstarter til eksplisitt avklaring. Ingen prompt eller samtaletekst lagres i regnskapet.

Prosjektets GitHub Actions verifiserer **faktisk PostgreSQL 17** med reelle transaksjoner, tilgangsnekt, konkurrerende separate forbindelser, omstart, oppgjør og dagsgrense. SQL-forslaget er **ikke** en deployet Supabase-migrasjon. Betalt benchmark-/pilottest i Express er fortsatt fail-closed og bruker bare den tidligere in-memory-prototypen i lokal fiktiv providertest. Innføring av en testet Supabase-serviceadapter, driftbar sikkerhetskopi/revisjonslogg, testmiljø og faktisk provider-kostgrense gjenstår før det er forsvarlig å åpne betalte kjøringer.

Se [full teknisk design](../ai/BENCHMARK-POSTGRES-LEDGER-2026-11-20.md).

---

## Tillegg 20.11.2026 – datadrevet antall testsaker i adminvisningen

Kilde til antall pilot-/fulltester er nå den faktisk lagrede `tests/AI-GOLDEN-CASES.json` på serveren, ikke hardkodet markup. Adminbeskyttet `GET /api/admin/pilot-regression/cases?summary=1` returnerer bare tellinger og flagget for lokal test-only tilgang. Klientens `loadRegressionCounts` oppdaterer tekst, knapper og anslag (`2` KI-kall per testcase). Benchmarkvalget «alle» er nå `value="all"` og løses via ren `resolveCaseCount` mot hele den innlastede, validerte API-listen. Dette fjerner feilvalg `112` som tidligere kunne hoppe over to av 114 benchmarkcaser.

Feil i data eller manglende servergodkjenning holder betalte knapper deaktivert; admin-UI blir aldri selvstendig autorisasjonsgrense. Reell Express-HTTP-test, isolert hjelpefunksjonstest og full headless Chrome-flyttest med syntetiske banker er lagt til, uten eksterne KI-kall. PWA-cache `20.11.73`. Den fail-closed serverkontrollen og kravet om varig budsjettregnskap fra forrige revisjon gjelder uendret.

---

## Tillegg 20.11.2026 – kostnadssperre og autoritativ rolle for pilottest

På revisjonsgrenen er `src/server/benchmark-budget.js` et eget, konservativt testregnskap som reserverer før lokale fiktive providerkall; det ignorerer nettleserens påståtte `spentSoFar`. Ledgeren er minnebasert og er derfor **ikke** et produksjonsegnet system for atomisk regnskap på flere instanser, omstart eller faktisk dollar-tak.

Serverruten for betalt benchmark er **fail-closed utenfor eksplisitt testmodus**. Administrasjonens pilot-/full-produksjonsflyt-tester må ha samme test-only tillatelse og er ellers sperret før de kan kalle KI. Normale brukerforespørsler forblir tilgjengelige. Testmerkingen benytter nå rollen som autentiseringslaget allerede har kontrollert (`req.user.role`), ikke et forsøk på å rekalkulere rollen fra feil format. Klienten respekterer `liveEnabled` og viser stengte knapper.

Verifisering: `tests/test-benchmark-budget.cjs` og `tests/test-benchmark-live-http.cjs` (lokal, syntetisk HTTP OpenAI SDK-provider og Auth/PostgREST); ekstra negative Express HTTP-tester for sperret benchmark/pilot, samt Chrome og PostgreSQL/RLS. Total nå **50** npm-delsteg. Dette er et testet sikkerhetsmellomsteg, ikke grunnlag for produksjonsutrulling uten videre design og testing. Se [benchmarkrapport](../ai/BENCHMARK-KOSTNAD-OG-KVALITET-2026-11-20.md).

---

## Tillegg 20.11.2026 – avgrenset benchmarkevaluering og kostnadsrisiko

I draft-PR #12 er de rene funksjonene for representativt testutvalg og evalueringsregler for samtaleåpninger flyttet til `src/client/benchmark-evaluation.js` (klassisk, frontendlastet modul). Dette laget bruker ikke DOM, nettverk, nøkkel eller KI-provider. `app.js` beholder betalt benchmark- og pilotorkestrering, kontrollknapper, visning av resultater og serverkontakt. `src/client/benchmark-evaluation.js` lastes før `app.js` fra eksplisitt asset-allowlist og PWA-cache.

Lagdelte kontroller: Node-VM tester pure funksjoner, ekte Chrome med injiserte fiktive responser tester bekreftelse/kansellering og visning, og Express med lokal Auth-fake tester gratis fulltest og administratorgrense. Den faktiske navnedetektoren kontrolleres mot hele syntetisk benchmarkbank. Innholdsfeil i B113 (adjektivet «nærmeste» feilidentifisert som navn) er snevert utbedret uten svekket gjenkjenning av reelle navn.

**Arkitektonisk gjeld:** Den tidligere `spentSoFar`-baserte kostnadskontrollen er erstattet av servereid lokal reservasjon **kun i isolert testmodus**, og betalte testmoduser avvises i produksjon. En sikker, varig atomisk budsjettgrense er fortsatt ikke implementert. Dette er **ikke** en verifisert kostnadsgaranti og må rettes og testes uten ekte API-kostnader før betalt benchmarkkjøring kan godkjennes. Se [benchmarkrapport](../ai/BENCHMARK-KOSTNAD-OG-KVALITET-2026-11-20.md). Ingen produksjonsmerge eller LIVE-endringer.

---

## Tillegg 20.11.2026 – innholdsredigering på revisjonsgrenen

`src/client/admin-content.js` kapsler nå visningen av redigerbare tekster, tilstanden «ulagret» og `PUT`-lagring. Modulen bruker eksplisitt dependency injection for DOM, nettverk, HTML-escaping, feltliste, oppdatering av globale innholdstekster og dynamisk brukerrolle. `app.js` er fortsatt integrasjonspunktet; de eksisterende dialog-eventene, feltkatalogen, `GET /api/content` og generelle innholdsoppdateringer er ikke flyttet.

Klientens rollekontroll er et grensesnittvern, **ikke** autorisasjonsgrensen. Express `requireContentEditor` håndhever dette separat. Testbevis er både VM-runtime og headless Chrome for redaktør/admin, og en Express-HTTP-integrasjon mot lokalt syntetisk Supabase/PostgREST. Ingen ekte Supabase-endepunkter eller persondata brukes. Eksisterende benchmark og KI-kostnadsflyt er uendret.

Frontendfilen er eksplisitt tillatt fra produksjonsserver og sensordemo, lastes før `app.js`, og inngår i PWA-shell `20.11.71`. Se [testbevis](../ai/TESTBEVIS-OG-DEKNING-2026-11-18.md) og [teknisk revisjon](../TEKNISK-REVISJON-CSS-APP-SERVER-2026-11-18.md). Ingen merge/deploy fra draft-PR er gjennomført.

---

## Teknisk revisjonsnotat 20.11.2026 – kun draft-PR #12

Den **pågående revisjonsgrenen**, ikke deployet `main`, har fått et separat klientansvar for administrasjonsdata: `src/client/admin-data.js` registrerer `window.SamtalestotteAdminData.create({ document, fetch, escapeHtml, getCurrentUser })`. `app.js` sender inn avhengighetene og bruker modulens fem funksjoner for brukeroversikt/rolleknapper, rapporterte KI-svar, KI-modellvalg, forbruksstatistikk og kostnadsformattering. `getCurrentUser` leses ved behov slik at endret rolle får virkning i klienten uten ny modulinstans. **Autorisasjonsgrensen ligger fortsatt i Express-serveren**, ikke i disse UI-funksjonene.

Modulen er en klassisk `script`-fil, lastet før `app.js`, med eksplisitt server-/demoasset og PWA-cache. Ingen ny bundle-/byggeprosess er innført. Isolert runtime-test av modulen, headless Chrome-adminflow med fiktive brukere og egen server-HTTP-rollegrensetest dekker regressjoner. Den isolerte PostgreSQL-jobben tester faktisk `V20-8` RLS-policyatferd, men **ikke** reell Supabase Auth/PostgREST, som krever separat testmiljø. Se [Teknisk revisjon](../TEKNISK-REVISJON-CSS-APP-SERVER-2026-11-18.md) og [Testbevis og dekning](../ai/TESTBEVIS-OG-DEKNING-2026-11-18.md).

Dette er et avgrenset skritt mot mindre hovedfil og tydeligere ansvar. Innlogging, benchmark, øvrig admin-UI, serverruter og eventuell offline/RAG-arkitektur er **ikke** endret av dette moduluttrekket. Ingen produksjonsdeploy eller LIVE-endringer.

---

# 1. Formål

Dette dokumentet beskriver den tekniske arkitekturen i den leverte Samtalestøtte-prototypen.

Dokumentet skiller mellom:

- **nåværende implementert arkitektur**
- **delvis/prototypebasert funksjonalitet**
- **framtidig målarkitektur**

Målet er å gjøre det tydelig hvordan løsningen faktisk er bygget, hvilke sikkerhets- og personvernvalg som er gjort, hvordan komponentene kommuniserer, og hvilke deler som kan videreutvikles senere.

Arkitekturen er utviklet iterativt og har blitt endret etter:

- testing
- tekniske feil
- KI-evaluering
- personvernvurderinger
- sikkerhetsgjennomgang
- brukerflyt
- kostnadsvurdering
- nye produktbehov

---

# 2. Arkitekturmål

Arkitekturen skal støtte en KI-basert applikasjon som er:

- sikker
- personvernbevisst
- testbar
- forståelig
- mulig å videreutvikle
- mulig å feilsøke
- ikke unødvendig låst til én KI-modell
- egnet som prototype for framtidig intern/lukket løsning

Den viktigste arkitekturregelen er:

> Sensitive nøkler, tilgangskontroll og sentrale sikkerhetsbeslutninger skal ligge på serversiden.

---

**Visualisering:** En redigerbar oversikt over hovedkomponenter og logiske epic-avhengigheter ligger i `docs/bmad/ARKITEKTUR-OG-AVHENGIGHETSKART.md` (diagram, ikke maskinelt bevis).

## 2.1 Architecture Spine – eksplisitt kobling til produktkrav

Dette arkitekturskjelettet er oppdatert med henvisninger til den **gjeldende PRD-en**, basert på produksjonskoden i `main` (commit `2ae505adc22a9ea86ef89e5cf045f4ec5f68d0cf`). Hver rad peker på relevant arkitekturvalg, men er **ikke** automatisk bevis på funksjonell testdekning. Se `docs/bmad/KRAVSPORING-KONTROLL-2026-11-18.md` for akseptanser og åpne verifikasjoner.

| Arkitekturbeslutning / komponent | PRD-krav | Implementeringsspor | Særlig feilmodus / kontroll |
|---|---|---|---|
| AD-01: Responsivt klientlag med modulær CSS og eksplisitt state | FR-01, FR-02, FR-19, FR-20, FR-21, NFR-03, NFR-05 | `index.html`, `app.js`, `styles-*.css` | Ny samtale, sammenfoldet utskrift, mobil/desktop kan påvirkes forskjellig; fysisk UX/print-test gjenstår |
| AD-02: Applikasjonsserver som tillitsgrense for KI og data | FR-03, FR-04, AI-01, AI-05, NFR-04 | `server.js`, `src/server/ai-schemas.js` | Eksternt KI-kall, timeout, ugyldig JSON og kontekstlekkasje må kontrolleres særskilt |
| AD-03: Separat simulatorflyt med kontrollert medarbeiderrolle | FR-05, AI-02, AI-03 | `app.js`, `server.js`, `tests/test-simulation.js` | Oppdiktet diagnose, familie, skyld eller motiv; deterministisk strukturtest erstatter ikke full live-vurdering |
| AD-04: Personverngateway i både klient og server | FR-06, NFR-02 | `src/privacy-detector.js`, `server.js`, `tests/test-privacy.js`, `tests/test-server-privacy.cjs` | Klient kan omgås; vurder personopplysning ved både første og senere input |
| AD-05: Supabase Auth, sesjoner, database- og rollegrenser | FR-07, FR-08, FR-09, FR-11, FR-12, NFR-01 | `server.js`, `database/`, `scripts/create-invite.js` | RLS/IDOR og rolleeskalering; ekte integrasjonstest kreves utover kildekodesøk |
| AD-06: Tilbakemelding og feilhåndtering med dataminimering | FR-10, NFR-02, NFR-04 | `app.js`, `server.js`, `docs/SIKKERHET-OG-PERSONVERN-v20.4.md` | Rapportering må ikke kopiere identifiserende tekst eller lekkasje i feilrespons |
| AD-07: Provider-/modellabstraksjon med servereide nøkler | FR-13, FR-14, AI-06, NFR-01 | `server.js`, `tests/test-model-compare.js` | Modeller kan gi ulike strukturer, kostnader og feil; full modellbenchmark er ikke dokumentert |
| AD-08: Kuraterte kilder, profesjonsruting og kildeautoritet | FR-16, FR-18, FR-22, AI-04 | `data/SOURCEBANK.json`, `src/server/occupation-router.js`, `src/server/occupation-context.js`, `tests/test-source-policy.cjs` | Feil tariff/virkeområde, overdreven kildebruk, foreldet kilde; webdelen er delvis/prototype |
| AD-09: Separat test-, golden- og reviewarkitektur | FR-15, FR-15A, FR-17, NFR-QA-01 | `tests/`, `docs/ai/AI-TESTPLAN.md`, `.github/workflows/quality-gate.yml` | Egen fasit er ikke ekspertvalidering; falsk grønn og feil i testene må håndteres |
| AD-10: Direkte samtaleinngang uten full temameny | FR-23 | Kun hypotese i PRD, ikke implementert i `main` | **Ikke** samme funksjon som LIVE/taletranskripsjon; ingen produksjonsgodkjenning |

### 2.1.1 Tverrgående avhengigheter og modularisering

Arkitekturen er i hovedsak ett repo, med felles server og klient. Det gir enkel lokal oppstart og en sensorvennlig demo, men også risiko for at endringer i `app.js` eller `server.js` påvirker flere epics samtidig. Dette er **ikke** en fullt isolert microservice-/vertikal-slice-arkitektur. De eksisterende modulene i `src/server/` og de oppdelte CSS-filene reduserer enkelte avhengigheter, men hovedfilene er fortsatt felles. Det er en kjent tradeoff for en studentprototype, og begrunner bred regresjonstesting ved endring.

**Kritisk avhengighetsrekkefølge:** tilgang/personvern og kilde-/responskontrakter må fungere før full brukerstøtte og simulator kan godkjennes; kvalitetstestene må lese den faktisk brukte koden; databasetilganger må verifiseres for flere brukere. Parallelt arbeid i isolerte oppgaver kan spare tid, men ingen flere dokumenter bør anta at kode ble skrevet av subagenter eller Git worktrees uten faktiske Git-spor.

### 2.1.2 Ikke-funksjonelle feilscenarier som krever bevis

- **NFR-01/02 – Sikkerhet/personvern:** test uautorisert direkte API, utløpt sesjon, kryssbruker-ID, server-side PII og kilde-/feillogger.
- **NFR-03 – Brukervennlighet:** vurder UJ-01 og UJ-02 på mobil og desktop, inkludert minimert meny, skjermstørrelse, PWA og utskrift.
- **NFR-04 – Robusthet:** simuler nettutfall, provider-timeout, feil JSON, tomt modellresultat og databaseavbrudd. Verifiser kontrollert avslutning og brukerfeedback; ikke tilskriv utestede garantier til kildekoden.
- **NFR-05/NFR-QA-01 – Vedlikehold:** kvalitetssperren må kjøres på identifisert commit, og avhengighetssjekken må faktisk fullføres. Siste `main`-run 12.11.2026 feilet på repo-struktur og hoppet over dependency audit; se revisjonsrapport.

### 2.1.3 Status for LIVE-funksjonen

Tale/transkripsjon er et **isolert piloteksperiment**, ikke funksjonalitet i `main`, og ikke en ferdig del av AD-02 eller FR-23. En grønn Render-pilotdeploy er ikke bevis for at transkripsjon, talekommandoer, mikrofon, personvern og modellkvalitet er godkjent. Detaljene ligger på pilotgrenen i [LIVE-pilotspesifikasjonen (kun egen pilotgren)](https://github.com/IBE160-2026/G46-nilsen/blob/pilot-ux-v20.11/docs/pilot/LIVE-V1-PILOT-SPEC.md); ingen produksjonsmerge er godkjent.

# 3. Arkitekturstatus

| Område | Status |
|---|---|
| Frontend | Implementert |
| Node/Express backend | Implementert |
| Supabase Auth | Implementert |
| PostgreSQL/Supabase data | Implementert |
| Rollemodell | Implementert |
| Personverngateway | Implementert og testet |
| KI-integrasjon | Implementert |
| Samtalesimulator | Implementert og testet |
| Historikk | Implementert |
| Admin | Implementert |
| Flere KI-modeller | Implementert i prototypeform |
| OpenRouter/providerlag | Implementert i prototypeform |
| Benchmark | Prototype/testform |
| Kostnads-/tokenanalyse | Prototype/testform |
| Web-/kildeanalyse | Delvis/prototype |
| Lokal RAG | Framtidig arbeid |
| Intern KI | Framtidig arbeid |
| Lukket nettverk | Framtidig målarkitektur |

---

# 4. Overordnet arkitektur

Den leverte nettversjonen består av fire sentrale hovedlag:

```text
Bruker / nettleser
        │
        ▼
Frontend
HTML / CSS / JavaScript
        │
        │ HTTPS / API
        ▼
Node.js / Express
Applikasjonsserver
        │
        ├──────────────► KI-provider
        │                OpenAI / OpenRouter
        │
        ▼
Supabase
Auth + PostgreSQL + RLS
```

Applikasjonsserveren fungerer som sikkerhets- og kontrollpunkt mellom frontend og eksterne tjenester.

Frontend skal ikke kommunisere direkte med hemmelige KI-nøkler eller Supabase service credentials.

---

# 5. Arkitekturprinsipper

## 5.1 Serveren er tillitsgrensen

Frontend regnes ikke som et tilstrekkelig sikkerhetslag.

Serveren skal derfor håndtere:

- autentisering
- autorisering
- rollevalidering
- personverngateway
- KI-routing
- hemmelige nøkler
- modellvalg
- sikkerhetskontroller
- relevante adminfunksjoner

Dette gjør at en bruker ikke skal kunne omgå kritiske regler bare ved å endre JavaScript i nettleseren.

---

## 5.2 Privacy by design

Personvern er en del av arkitekturen, ikke bare en tekst i brukergrensesnittet.

Arkitekturen skal redusere risiko gjennom:

- personvernsjekk før KI-kall
- server-side kontroll
- klientbasert forhåndsvarsling
- dataminimering
- minst mulig logging av samtaleinnhold
- bruker-eid historikk
- separasjon mellom brukerdata og teknisk analyse

Prinsippet er:

> Anonymiser identitet, ikke nødvendig kontekst.

---

## 5.3 Defense in depth

Sikkerhet baseres ikke på ett enkelt tiltak.

Flere lag skal virke sammen:

```text
brukerinput
→ klientkontroll
→ autentisering
→ servervalidering
→ personverngateway
→ autorisasjon
→ KI/provider
→ kontrollert svar
```

---

## 5.4 Provider-uavhengighet

KI-integrasjonen skal ikke spre provider-spesifikk logikk gjennom hele applikasjonen.

Serveren skal fungere som et mellomlag mellom produktlogikken og KI-leverandøren.

Dette gjør det mulig å:

- bytte modell
- sammenligne modeller
- bruke OpenAI
- bruke OpenRouter
- senere koble til intern KI

Provider-uavhengigheten er delvis implementert og er også et framtidig arkitekturmål.

---

# 6. Frontend

## Teknologi

Frontend bruker:

- HTML
- CSS
- JavaScript

Sentrale filer:

- `index.html`
- `styles.css` – inngangspunkt
- `styles-core.css` – grunnlayout og komponenter
- `styles-responsive.css` – responsiv/mobil/PWA
- `styles-overrides.css` – senere målrettede overrides
- `app.js`

## Ansvar

Frontend håndterer blant annet:

- navigasjon
- hovedtemaer og undertemaer
- situasjonsinput
- personvernfeedback
- visning av KI-svar
- oppfølgingsdialog
- simulator
- historikk
- adminvisninger
- innstillinger
- UI-tilstand

## Frontend skal ikke inneholde

- OpenAI API-nøkkel
- OpenRouter API-nøkkel
- Supabase service role key
- andre serverhemmeligheter

---

# 7. Applikasjonsserver

Backend kjører Node.js og Express.

Sentral fil:

`server.js`

## Ansvar

Serveren håndterer:

- autentisering
- session/cookies
- rollevalidering
- API-endepunkter
- personverngateway
- KI-integrasjon
- modellvalg
- historikkoperasjoner
- adminfunksjoner
- benchmarklogikk
- kostnads-/tokeninformasjon
- feilbehandling
- rate limiting
- sikkerhetsheadere
- origin-kontroll
- databasekommunikasjon

Serveren er dermed applikasjonens viktigste kontrollpunkt.

---

# 8. KI-dataflyt

En typisk KI-forespørsel følger denne flyten:

```text
Bruker skriver tekst
        │
        ▼
Frontend personvernkontroll
        │
        ▼
API-kall til server
        │
        ▼
Autentisering / tilgangssjekk
        │
        ▼
Server-side personverngateway
        │
        ▼
Kontekst bygges
        │
        ▼
Modell/provider velges
        │
        ▼
KI-kall
        │
        ▼
Svar mottas
        │
        ▼
Svar returneres til frontend
```

Dette er et viktig arkitekturvalg fordi personvernkontrollen dermed ikke bare er avhengig av klientkode.

---

# 9. Personverngateway

## Status

**Implementert og automatisert testet.**

Personverngatewayen skal redusere risikoen for at identifiserende informasjon sendes videre til KI.

Kontrollen håndterer blant annet:

- navn
- e-post
- telefonnummer
- fødselsopplysninger
- identifikatorer
- direkte familieopplysninger
- mulig identifiserende arbeidsinformasjon
- kjønnede formuleringer der nøytralisering er relevant

## Arkitekturmønster

```text
Input
→ klientkontroll
→ serverkontroll
→ KI
```

Klientkontrollen gir brukerfeedback.

Serverkontrollen er den endelige barrieren før KI-kall.

## Testbevis

`tests/test-privacy.js`

Siste kontroll:

**33/33 kontroller bestått**

---

# 10. KI-integrasjon

## Status

**Implementert.**

KI-laget mottar kontekst som kan omfatte:

- systeminstruks
- situasjonsbeskrivelse
- tema
- undertema
- samtalekontekst
- simulatorrolle
- relevant faglig kontekst

KI-laget brukes til:

- situasjonsforståelse
- hovedveiledning
- oppfølgingsdialog
- temaidentifikasjon
- simulering

---

# 11. KI-regler og responskontrakt

KI-atferd er ikke kun styrt gjennom kode.

Prosjektet bruker også eksplisitte instruksjoner og dokumenterte regler.

Sentrale dokumenter:

- `docs/ai/AI-SYSTEMPROMPT.md`
- `docs/ai/AI-RESPONSE-CONTRACT.md`
- `docs/ai/SAMTALEPARTNER-MODELL.md`

Disse brukes til å styre blant annet:

- tone
- forsiktighet
- faglig avgrensning
- diagnoser
- skyld
- spekulasjon
- simulering
- bruk av manglende informasjon

Dette er viktig fordi KI-systemets arkitektur består av både programkode og modellstyring.

---

# 12. Modell- og providerarkitektur

## Status

**Implementert i prototypeform.**

Serveren støtter konfigurerbare KI-modeller.

Providerlaget er utviklet for å redusere koblingen mellom applikasjonen og én enkelt leverandør.

Aktuelle providere:

- OpenAI
- OpenRouter

Hemmeligheter lagres kun server-side:

- `OPENAI_API_KEY`
- `OPENROUTER_API_KEY`

## Formål

Dette gjør det mulig å:

- teste ulike modeller
- sammenligne kvalitet
- sammenligne responstid
- sammenligne kostnad
- redusere provider-lock-in

---

# 13. Autentisering

## Status

**Implementert.**

Supabase brukes til autentisering.

Autentiseringsarkitekturen støtter blant annet:

- innlogging
- utlogging
- session
- lukket registrering
- invitasjoner
- brukere
- roller

Frontend skal ikke selv avgjøre om en bruker har adminrettigheter.

Rollebeskyttelse skal kontrolleres server-side.

---

# 14. Sessions og cookies

Sessions skal bruke sikre cookie-prinsipper.

Relevant konfigurasjon omfatter:

- HttpOnly
- Secure i produksjon
- SameSite
- server-side validering
- kontrollert levetid

Formålet er å redusere risikoen for at autentiseringsinformasjon blir tilgjengelig for klientkode eller misbrukes på tvers av nettsteder.

---

# 15. Roller og autorisasjon

Systemet støtter:

- `user`
- `editor`
- `admin`

## User

Ordinære brukerfunksjoner.

## Editor

Kan i tillegg redigere godkjent innhold.

## Admin

Har tilgang til utvidede drifts- og kvalitetsfunksjoner.

## Arkitekturregel

Tilgang skal ikke sikres bare ved å skjule knapper i frontend.

Sensitive endepunkter skal validere rolle på serveren.

---

# 16. Database

## Teknologi

Supabase PostgreSQL.

Databasefiler og migreringer ligger under:

`database/`

## Dataområder kan omfatte

- brukerdata
- roller
- samtalehistorikk
- innstillinger
- feedback
- innhold
- appinnstillinger
- modellkonfigurasjon
- test-/benchmarkdata
- brukertestsvar uten direkte bruker-ID
- separat deltakelsesmarkering for engangs brukertest

---

## Brukertest og frakoblet svarlagring

Brukertestsvar lagres i `survey_responses` uten `user_id`. En separat `survey_participation`-tabell markerer kun at en konto har gjennomført testen. Dette gjør det mulig å begrense én innsending per konto uten å lagre en direkte kobling mellom konto og evalueringssvar.

Designet er en personvernavveining: det reduserer kobling/profilering, men betyr også at et enkelt svar ikke senere kan identifiseres sikkert som tilhørende en bestemt konto.

# 17. Row Level Security

RLS brukes som et ekstra datalag for tilgangskontroll.

Hovedprinsipp:

> Brukeren skal ikke kunne lese eller endre en annen brukers personlige data bare fordi klienten kjenner en ID.

RLS kombineres med server-side validering.

Dette gir flere lag med beskyttelse.

---

# 18. Historikkarkitektur

## Status

**Implementert.**

Samtalehistorikk knyttes til riktig bruker.

Typisk dataflyt:

```text
innlogget bruker
→ server
→ autentisering
→ Supabase
→ RLS
→ brukerens samtaler
```

Historikk skal ikke være en global samling samtaler.

## Testbevis

`tests/test-history-hotfix.cjs`

---

# 19. Samtalesimulator

## Status

**Implementert og testet.**

Simulatoren bruker samme grunnarkitektur som øvrige KI-funksjoner:

```text
brukermelding
→ personvernkontroll
→ server
→ simulatorinstruks
→ KI
→ simulatorsvar
```

KI spiller medarbeiderrollen.

Simulatorreglene skal redusere risikoen for:

- oppdiktede diagnoser
- oppdiktede familieforhold
- unødvendig dramatikk
- fasitsvar til lederen

## Testbevis

`tests/test-simulation.js`

Siste kontroll:

**24/24 kontroller bestått**

---

# 20. Adminarkitektur

## Status

**Implementert.**

Adminområdet bruker samme applikasjon, men tilgang til kritiske funksjoner er rollebeskyttet.

Admin kan brukes til blant annet:

- rolleadministrasjon
- innholdsredigering
- modellvalg
- benchmark
- KI-feedback
- relevant systeminformasjon

Store adminseksjoner bruker progressiv visning for å redusere visuell kompleksitet.

---

# 21. Faggrunnlag og SOURCEBANK

## Status

**Implementert som dokumentert kildegrunnlag.**

Samtalestøtte har en dokumentert SOURCEBANK.

Sentrale filer:

- `docs/SOURCEBANK.md`
- `data/SOURCEBANK.json`
- `docs/faggrunnlag/`

Faggrunnlaget brukes til:

- systeminstruksjoner
- faglige avgrensninger
- temaorientering
- kildevalg

Dette er ikke en full lokal RAG-løsning.

---

# 22. Web- og kildearkitektur

## Status

**Delvis / prototype.**

Prosjektet har funksjoner og arkitektur for kilde-/webrelatert analyse.

Målet er å kunne registrere relevant teknisk metadata uten å lagre selve personalsaken.

Mulig teknisk metadata:

- modell
- tidspunkt
- tema
- domene
- URL
- kildebruk

Samtaletekst skal ikke automatisk brukes som teknisk kildeanalyse.

Full kildeobservability er ikke definert som ferdig produksjonsfunksjon.

---

# 23. Benchmarkarkitektur

## Status

**Prototype/testform.**

Benchmarkfunksjonaliteten er bygget for å kunne sammenligne modeller på samme eller sammenlignbart testgrunnlag. Arkitekturen og testverktøyet er implementert i prototype/testform, men en full fler-modell-benchmark er ikke dokumentert som gjennomført.

Aktuelle måleområder:

- modell
- svar
- responstid
- tokenbruk
- kostnad
- feil
- kvalitet

Benchmarkdata skal behandles separat fra ordinær brukertrafikk der dette er relevant.

Sentrale spor:

- `data/BENCHMARK-CASES.json`
- `tests/test-model-compare.js`
- benchmarklogikk i app/server

---

# 24. Testarkitektur

Testing er en del av arkitekturen, ikke bare en sluttaktivitet.

Aktive tester ligger under:

`tests/`

Eksempler:

- `tests/test-privacy.js`
- `tests/test-simulation.js`
- `tests/test-ai.js`
- `tests/test-ai-stress.js`
- `tests/test-simulation-ai.js`
- `tests/test-model-compare.js`
- `tests/test-ai-golden.js`
- `tests/test-golden-schema.cjs`
- `tests/test-golden-utils.js`
- `tests/test-history-hotfix.cjs`
- `tests/test-bubble-cleanup.cjs`
- `tests/test-server-privacy.cjs`
- `tests/test-ui-regression.cjs`
- `tests/test-clipboard.cjs`

---

# 25. Testmiljø og autentisering

Automatiserte serverbaserte tester støtte på et konkret arkitekturproblem:

Testserveren fikk `401` på autentiserte endepunkter.

En mulig løsning ville vært å svekke autentisering generelt.

Dette ble avvist.

I stedet bruker serveren en eksplisitt test-only bypass som bare kan aktiveres når:

```text
NODE_ENV=test
TEST_AUTH_BYPASS=1
```

Dette gjør at testene kan kjøres uten å redusere sikkerheten i produksjonsmodus.

Dette er et eksempel på hvordan testbarhet er bygget inn uten å kompromittere ordinær tilgangskontroll.

---

# 26. Sikkerhetsarkitektur

Sikkerheten er delt i flere lag.

## Klient

- personvernvarsling
- inputvalidering
- ingen hemmelige nøkler
- begrenset teknisk feildetalj

## Server

- autentisering
- autorisering
- rollevalidering
- personverngateway
- rate limiting
- same-origin-kontroll
- sikkerhetsheadere
- feilbehandling
- KI-nøkler server-side

## Database

- RLS
- minst nødvendige rettigheter
- separate roller
- kontrollert bruk av service credentials

---

# 27. Rate limiting

Rate limiting brukes for å redusere risiko knyttet til:

- brute force
- misbruk
- automatiserte angrep
- unødvendige KI-kostnader

Særlig relevante områder er:

- innlogging
- registrering
- KI-kall
- benchmark
- passordrelaterte endepunkter

---

# 28. Feilhåndtering

Sluttbrukeren skal få forståelige feil.

Frontend skal ikke vise:

- stack trace
- API-hemmeligheter
- interne credentials
- unødvendige leverandørdetaljer

Tekniske logger kan inneholde:

- tidspunkt
- endpoint
- feilkode
- teknisk kategori

Samtaletekst skal ikke automatisk logges som teknisk feildata.

---

# 29. Observability og kostnad

## Status

**Prototype/testform.**

Systemet har arkitektur for å kunne registrere tekniske data som:

- modell
- tokenbruk
- estimert kostnad
- responstid
- feil

Formålet er:

- modellvalg
- debugging
- benchmark
- kostnadsvurdering

Full produksjonsobservability er ikke et krav for dagens leveranse.

---

# 30. Hosting

## Status

**Implementert for prototype.**

Nettversjonen bruker:

- Render for Node/Express
- Supabase for Auth/PostgreSQL
- ekstern KI-provider

Dette er valgt fordi det gir:

- enkel deploy
- rask testing
- lav terskel for prototype
- GitHub-basert arbeidsflyt

## Begrensning

Prototypehosting kan ha begrensninger som:

- dvale ved inaktivitet
- treg første oppstart
- ekstern tjenesteavhengighet

Dette regnes som prototypebegrensning og ikke som ønsket produksjonsytelse.

---

# 31. Teknologistack

## Frontend

- HTML
- CSS
- JavaScript

## Backend

- Node.js
- Express

## Database og autentisering

- Supabase
- PostgreSQL
- Supabase Auth
- RLS

## KI

- API-baserte språkmodeller
- OpenAI
- OpenRouter

## Hosting

- Render

## Versjonskontroll

- Git
- GitHub

---

# 32. Begrunnelse for teknologivalg

## Node.js / Express

Valgt fordi:

- samme språk kan brukes i frontend og backend
- enkel API-utvikling
- godt egnet til webprototype
- enkelt å integrere eksterne KI-tjenester

## Supabase

Valgt fordi:

- autentisering
- PostgreSQL
- RLS
- rask prototypeutvikling
- god støtte for brukerbaserte data

## Render

Valgt fordi:

- enkel deploy
- GitHub-integrasjon
- egnet for Node-applikasjon
- praktisk testmiljø

## Flere KI-modeller

Valgt fordi:

- kvalitet varierer
- pris varierer
- modellmarkedet endres raskt
- lock-in reduseres

---

# 33. Arkitekturvalg som ble endret gjennom utviklingen

Arkitekturen ble ikke bestemt fullstendig før første kode.

Flere valg oppstod gjennom testing.

## Personvern

**Tidligere:** sterkere avhengighet av klientkontroll.

**Problem:** frontend alene er ikke tilstrekkelig sikkerhetsbarriere.

**Endring:** server-side personverngateway.

---

## Autentisering

**Problem:** KI- og testflyt måtte fungere sammen med lukket innlogging.

**Endring:** autentisering og sessions ble gradvis strammet inn og korrigert.

---

## Database

**Problem:** KI-generert databaseoppsett fungerte ikke nødvendigvis korrekt i faktisk drift.

**Endring:** konkrete rettigheter og migreringer ble justert etter testing.

---

## Simulator

**Problem:** språkmodellen kunne fylle inn opplysninger brukeren aldri hadde gitt.

**Endring:** strengere simulatorregler og egne automatiserte tester.

---

## Testarkitektur

**Problem:** automatiserte tester ble stoppet av ordinær auth.

**Avvist løsning:** svekke produksjonsauth.

**Valgt løsning:** eksplisitt test-only bypass.

---

## Providerarkitektur

**Tidligere:** sterkere kobling til én provider.

**Endring:** modell- og providerlaget ble utvidet slik at flere modeller kunne testes og sammenlignes.

---

# 34. Arkitekturrisikoer

## KI-leverandør endrer pris eller API

Tiltak:

- providerabstraksjon
- modellkonfigurasjon
- flere modellalternativer

---

## KI gir feil svar

Tiltak:

- systemprompt
- responskontrakt
- faggrunnlag
- tester
- menneskelig ansvar

---

## Sensitive data sendes inn

Tiltak:

- klientkontroll
- serverkontroll
- dataminimering
- anonymiseringshjelp

---

## Databasefeil eller tilgangsfeil

Tiltak:

- server-side validering
- RLS
- migreringer
- testing

---

## Prosjektet blir for komplekst

Tiltak:

- tydelige lag
- dokumentasjon
- tester
- avgrensning mellom nåværende og framtidig arkitektur

---

# 35. Kjente arkitekturbegrensninger

Den leverte løsningen er en prototype.

En kjent vedlikeholdbarhetsbegrensning er at hovedfrontend, server og stilark fortsatt er relativt store filer. Ved siste kontroll var omtrentlige størrelser:

- `app.js`: ca. 3410 linjer etter uttrekk av statiske klientdata
- `server.js`: ca. 1600 linjer etter uttrekk av tema-/KI-kontrakter
- `styles.css`: ca. 6450 linjer
- `index.html`: ca. 900 linjer

Dette fungerer i dagens prototype og er dekket av regresjonstester, men en videre produksjonsmodning bør splitte ansvar i mindre moduler. En slik sen refaktorering er bevisst ikke gjort rett før levering fordi den ville økt regresjonsrisikoen uten å endre produktverdien.

Følgende er derfor ikke fullført som produksjonsarkitektur:

- full skaleringsarkitektur
- full produksjonsobservability
- lokal RAG
- intern KI
- intern SSO
- full offline-klient
- full produksjonsherding
- omfattende lasttesting
- høytilgjengelig infrastruktur

Disse områdene skal ikke fremstilles som implementert funksjonalitet.

---

# 36. Framtidig målarkitektur – lukket nettverk

En framtidig intern variant kan bygges slik:

```text
Intern klient
      │
      ▼
Samtalestøtte
intern applikasjonsserver
      │
      ├─────────────► Intern KI
      │
      ▼
Intern database
      │
      ▼
Lokal kunnskapsbank / RAG
```

I denne varianten kan eksterne komponenter erstattes:

| Nettprototype | Mulig intern variant |
|---|---|
| OpenAI/OpenRouter | intern LLM |
| Supabase | intern PostgreSQL |
| Supabase Auth | intern identitetsløsning/SSO |
| webkilder | lokal kunnskapsbank |
| Render | intern applikasjonsserver |

Dette er en **målarkitektur**, ikke en del av dagens implementerte leveranse.

---

# 37. Lokal RAG – framtidig arkitektur

En mulig framtidig kunnskapsflyt:

```text
brukerinput
→ personverngateway
→ dokumentoppslag
→ relevante godkjente tekstutdrag
→ intern KI
→ svar
```

Mulige lokale kilder:

- interne HR-rutiner
- lederhåndbøker
- sikkerhetsprosedyrer
- arbeidsrettslige veiledere
- virksomhetsgodkjente dokumenter

Dette er ikke implementert i dagens leveranse.

---

# 38. Testbarhet og sporbarhet

Arkitekturen skal være mulig å kontrollere gjennom konkrete repo-spor.

| Arkitekturområde | Bevis |
|---|---|
| Frontend | `app.js`, `index.html`, `styles.css` |
| Server | `server.js` |
| Database | `database/` |
| Personvern – klient | `tests/test-privacy.js` |
| Personvern – server | `tests/test-server-privacy.cjs` |
| Simulator | `tests/test-simulation.js` |
| Historikk | `tests/test-history-hotfix.cjs` |
| Server-personvern | `tests/test-server-privacy.cjs` |
| UI-regresjon | `tests/test-ui-regression.cjs` |
| KI-testing | `tests/test-ai.js` |
| KI-stresstest | `tests/test-ai-stress.js` |
| Golden/fasit | `tests/AI-GOLDEN-CASES.json`, `tests/test-ai-golden.js` |
| Golden struktur/matcher | `tests/test-golden-schema.cjs`, `tests/test-golden-utils.js` |
| Modelltesting | `tests/test-model-compare.js` |
| Faggrunnlag | `docs/faggrunnlag/` |
| KI-styring | `docs/ai/` |
| Kilder | `docs/SOURCEBANK.md`, `data/SOURCEBANK.json` |

---

# 39. Sammenheng med øvrige BMAD-dokumenter

Arkitekturen skal leses sammen med:

- `product-brief.md`
- `docs/bmad/PRD.md`
- `docs/bmad/IMPLEMENTATION-PLAN-BMAD.md`
- `docs/bmad/UX-DESIGN-BMAD.md`
- `docs/bmad/EPICS-AND-STORIES-BMAD.md`

KI-prosess:

- `docs/ai/AI-LOGG-SAMTALESTOTTE.md`

Sikkerhet:

- `docs/SIKKERHET-OG-PERSONVERN-v20.4.md`

Testing:

- `docs/ai/AI-TESTPLAN.md`
- `tests/`

---

# 40. Arkitekturens kvalitetskriterier

Arkitekturen vurderes som vellykket dersom det kan svares ja på følgende:

1. Kan frontend kjøres uten at hemmelige KI-nøkler eksponeres?
2. Valideres kritisk tilgang server-side?
3. Går sentrale KI-input gjennom server-side personverngateway?
4. Er brukerhistorikk beskyttet per bruker?
5. Kan KI-modell endres uten å bygge hele løsningen på nytt?
6. Kan sentrale sikkerhets- og personvernregler testes?
7. Er testing mulig uten å svekke produksjonsauth?
8. Er tekniske data skilt fra unødvendig samtaleinnhold?
9. Er dagens arkitektur tydelig skilt fra framtidig offlinearkitektur?
10. Kan sensor finne konkrete kode- eller testspor for sentrale arkitekturvalg?

---

# 41. Oppsummering

Samtalestøtte er bygget som en lagdelt KI-basert webapplikasjon.

Den leverte arkitekturen består hovedsakelig av:

```text
Frontend
→ Node/Express
→ sikkerhet/personvern
→ KI/provider
→ Supabase
```

De viktigste arkitekturvalgene er:

- server-side kontroll
- privacy by design
- flere sikkerhetslag
- brukerbeskyttet data
- KI-regler i tillegg til programkode
- testbarhet
- provider-uavhengighet
- tydelig skille mellom faktisk leveranse og framtidig arkitektur

Arkitekturen har blitt utviklet iterativt og endret som følge av testing og feilretting.

Det betyr at dokumentet ikke beskriver en idealisert plan som aldri ble prøvd, men den arkitekturen prosjektet faktisk har utviklet fram til versjon 20.11.0.

Framtidige mål som intern KI, lokal RAG og lukket nettverk er dokumentert separat og fremstilles ikke som ferdige deler av dagens leveranse.

# Tillegg A – Historisk dokumentasjon av sensor-demo og kjørbarhet

Produksjonsarkitekturen bruker Supabase og ekstern KI-provider. For at repoet samtidig skal kunne vurderes lokalt uten studentens nøkler, betalte kontoer eller egen infrastruktur, finnes en separat test-/demoadapter:

- `scripts/sensor-demo.js`
- startes med `npm run demo`
- bruker samme `index.html`, `app.js`, `styles.css` og bildeassets som hovedproduktet
- emulerer autentisering, historikk og sentrale KI-endepunkter i minnet
- returnerer eksplisitt deterministiske mock-svar
- gjør ingen eksterne KI- eller databasekall
- endrer ikke produksjonsserveren eller produksjonsautentiseringen

Demomodus skal derfor brukes til å kontrollere brukerflyt og lokal kjørbarhet. Den skal ikke brukes som bevis på faglig kvalitet i de ekte KI-svarene; dette dokumenteres gjennom live KI-tester, golden/fasit og publisert testversjon.

Regresjonstest: `tests/test-sensor-demo.cjs`.


## Nested frontend-assets og eksplisitt allowlist

Sluttkontroll av produksjonsserveren avdekket at allowlisten inneholdt filer under `assets/images/`, mens den opprinnelige Express-ruten bare matchet ett path-segment. Dette kunne gjøre nested assets utilgjengelige fra dagens `server.js`.

Ruten ble endret til å kontrollere hele request-pathen mot samme eksplisitte allowlist. Sikkerhetsprinsippet er dermed beholdt:

- bare eksplisitt godkjente frontendfiler kan serveres
- `.env`, tester, dokumentasjon og databasefiler er fortsatt ikke offentlig tilgjengelige
- nested bilder under `assets/images/` kan faktisk nås

Dette kontrolleres av `tests/test-public-assets.cjs`, som starter produksjonsserveren i testmiljø og verifiserer både tillatte og blokkerte filer.


## Kontrollert modularisering

I utviklingsfasen fram til 26.10.2026 ble den dokumenterte vedlikeholdbarhetsgjelden redusert uten å gjennomføre en stor omskriving.

Følgende ansvar ble flyttet ut:

- `src/client-data.js`: statiske SVG-ikoner og tema-/undertemakatalog for frontend
- `src/server/topic-contracts.js`: serverens temakatalog og klassifiseringsschema
- `src/server/ai-schemas.js`: strukturskjema for analyse og veiledning

Resultat:

- `app.js` ble redusert fra ca. 3605 til ca. 3411 linjer
- `server.js` ble redusert fra ca. 1776 til ca. 1600 linjer

Autentisering, databaseflyt og levende UI-state ble bevisst ikke flyttet i denne modulariseringsrunden. Målet var å redusere ansvar i hovedfilene med lav regresjonsrisiko, ikke å maksimere antall moduler mens prosjektet fortsatt var under aktiv utvikling.

Samtidig ble produksjonsserverens håndtering av nested frontend-assets korrigert og dekket med en egen integrasjonstest.


## Verifisering etter modularisering

Etter uttrekk av klientdata, serverens temakontrakt og KI-skjemaer ble hele den deterministiske regresjonspakken kjørt på nytt med `npm test`.

Resultat: **alle tester grønne**.

Dette inkluderte blant annet:

- syntakskontroll av hovedfiler og nye moduler
- personvern 33/33
- simulator 24/24
- server-personvern
- UI-regresjon og UU-kontroller
- historikk, snakkeboble og clipboard
- golden-schema 9/9 og matcher-regresjon
- lokal sensordemo
- integrasjonstest for offentlige frontend-assets
- repo-struktur
- package-lock-konsistens

Modulariseringen beholdes derfor som en verifisert arkitekturforbedring og ikke som en utestet endring.


# Tillegg B – Historisk PWA- og produksjonsarkitektur fra v20.11.0

PWA-funksjonaliteten er lagt som et klientnært installasjons- og cachelag over den eksisterende webarkitekturen:

    Nettleser / installert PWA
            |
            +-- manifest.webmanifest + appikoner
            +-- sw.js (app-shell/cache)
            |
            v
    HTML/CSS/JavaScript
            |
            v
    Node/Express -> Supabase / KI-provider

Service workeren cacher bare eksplisitte frontendressurser og skal ikke fungere som cache for API-kall eller ikke-GET-forespørsler. Dette reduserer risikoen for at autentiserte eller dynamiske API-svar blir liggende i app-shell-cachen. Produksjonsserverens vanlige sikkerhets- og personverngrenser gjelder uendret når løsningen åpnes som installert PWA.

PWA-laget endrer dermed distribusjonsopplevelsen, men ikke tillitsgrensen: serveren er fortsatt kontrollpunkt for autentisering, autorisasjon, personverngateway, hemmeligheter og KI-kall.


## Status for yrkes-/sektorlaget per 08.11.2026

Yrkes-/sektorarkitekturen finnes i `main` gjennom hele kjeden: valgfritt UI-felt, lokal klassifisering, relevansvurdering, serverkontekst, autoritativt kilderegister og regresjonstester. Feature flagget beholdes som driftskontroll.

Kildemodellen støtter nå både `sectors` og valgfri `occupations`. Det er et viktig arkitekturgrep fordi én sektor kan inneholde yrker med helt ulike rettslige/profesjonelle krav. Ruteren filtrerer derfor profesjonskilder på valgt yrke før de kan inngå i KI-konteksten.

Registeret inneholder 86 autoritative startkilder etter gjennomgang 08.11.2026.


## CSS-modularisering 08.11.2026

Sensorinnspill om en svært lang CSS-fil ble fulgt opp uten en risikofylt total omskriving. Den tidligere `styles.css` på ca. 9 389 linjer ble splittet i tre filer i samme rekkefølge som originalen. `styles.css` fungerer nå som et lite, stabilt inngangspunkt med imports.

Dette er kontrollert modularisering: målet er bedre ansvar og navigerbarhet samtidig som eksisterende cascade bevares. `app.js` og `server.js` er fortsatt store og er dokumentert som neste naturlige refaktoreringskandidater.


## Kildearkitektur etter kvalitetsrevisjon 08.11.2026

Kildegrunnlaget er nå delt i tre eksplisitte lag:

1. `data/SOURCEBANK.json` – generell forskning, evidens, faglige rammeverk og generelle lov-/myndighetskilder
2. `data/OCCUPATION-LEGAL-SOURCES.json` – overordnet arbeidsgivergrunnlag og sektor-/profesjonssærkilder
3. `data/AGREEMENT-SOURCE-MAP.json` – avtaleområder og konkrete kuraterte tariff-/hovedavtale-/arbeidsgiverreferanser

Serveren bygger én samlet `source_ids`-kontrakt fra alle tre. Dette retter en tidligere begrensning der yrkes-/sektorkilder kunne ligge i prompten uten å kunne registreres som kuratert kilde i modellresponsen.

Kildevalg filtreres før modellen på:
- arbeidsgivertype
- sektor
- yrke
- situasjon/tema

Kildeautoritet skilles gjennom `sourceTier`, blant annet:
- `primary_law`
- `collective_agreement`
- `authority_guidance`
- `official_employer_reference`
- `authority_index`
- `research_evidence`
- `research_communication`
- `specialist_guidance`
- `professional_framework`

`authority_index` er bevisst lavere rangert: en regelverksoversikt er en retrieval-inngang og ikke en direkte juridisk hjemmel.

Tariffvurdering er skilt fra yrkesvalg. Lønn, arbeidstid eller medbestemmelse kan derfor utløse behov for avklaring av arbeidsgivertype selv om yrke ikke er oppgitt.

Se `docs/SOURCE-QUALITY-AUDIT-2026-11-08.md`.


## Verifikasjonsarkitektur 08.11.2026

Testing behandles som flere separate bevislag:

```text
Kode/data
  -> syntaks + testsyntaks
  -> deterministic unit/regresjon
  -> kilde-/tariff-/yrkespolicy
  -> 28 sektor-golden direkte mot router
  -> personvern/UI/PWA/simulator
  -> dependency audit
  -> GitHub Actions quality gate
  -> live KI-golden/stress (separat stokastisk lag)
  -> manuell faglig vurdering / brukertest
```

### Hvorfor lagene er separate

En deterministic test kan bevise at:
- riktig source_id er tilgjengelig
- feil profesjonskilde filtreres bort
- en tariffkilde krever riktig arbeidsgivertype
- schema og personvernregler holder

Den kan ikke bevise at en ekstern språkmodell alltid velger den beste formuleringen.

Live-modelltest kan på sin side avdekke språk-/resonneringsavvik, men er mindre deterministisk og krever provider/API.

### Golden som arkitekturtest

`tests/AI-GOLDEN-CASES.json` fungerer nå både som eval-datasett og kravkontrakt.

40 strenge caser har eksplisitte source-oracles:
- expected
- expected-any
- forbidden
- no-source
- occupationRelevant
- needsEmployerType

`tests/test-golden-occupation-routing.cjs` bruker de samme casene direkte mot `occupation-router.js`. Dermed gjenbrukes fasiten på både router- og live-KI-nivå.

### CI

`.github/workflows/quality-gate.yml` er den automatiske kvalitetssperren på `main`.

Den kjører full testpakke og dependency audit. Testene selv syntakssjekkes før øvrige tester, fordi denne verifikasjonsrunden viste at testkode også kan inneholde feil.

### Designendringer avdekket av test

Verifikasjonsrunden førte til arkitekturforbedringer:
- `authority_index` krever faktisk konteksttreff
- yrkesrelevans kan komme fra kildebankens `useFor`, ikke bare hardkodede triggerord
- matching er negasjonsbevisst
- generelle NAV-kilder holdes utenfor yrkesruteren
- sektor-/kildereferanser har sterkere integritetstester
- dependency audit er en eksplisitt gate

Full sporbarhet:
`docs/ai/AI-VERIFICATION-ROUND-2026-11-08.md`.
