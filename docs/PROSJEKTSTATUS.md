# Samtalestøtte – prosjektstatus

**Oppdatert statuskontroll 13.12.2026 (studentprototype, ikke produksjonsgodkjenning).** Se [README](../README.md) for oppstart og [dokumentasjonsguiden](OVERSIKT.md) for krav- og testspor. Kontroller alltid den nyeste innleveringscommiten i [GitHub Actions på `main`](https://github.com/IBE160-2026/G46-nilsen/actions/workflows/quality-gate.yml), ikke bare eldre testbevis nedenfor.

## Aktuell innleveringsstatus – kontroll 13.12.2026

- **Verifisert kodegrunnlag:** `main`-commit `b0aac45be50f24c04a5f6f1dd669c1e2564cbae9` besto [Quality Gate #48551809292](https://github.com/IBE160-2026/G46-nilsen/actions/runs/48551809292), **5 av 5 jobber** (ren installasjon/demo, deterministiske tester, lokal Supabase/Auth/RLS, PostgreSQL og offline-pakke).
- **Nyere dokumentasjonsendringer:** README-commit `30296c2a6d74b0804136948ffc3e0b3241503092` hadde også [grønn Quality Gate](https://github.com/IBE160-2026/G46-nilsen/actions/runs/49167948334). Senere README-endring `e24c84a6bc021dd47797bffce11ae7d714873f6e` og ytterligere dokumentasjonsendringer må kontrolleres mot deres **egne** GitHub-kjøringer før endelig SHA fryses.
- **Render:** Deploy `dep-dcfgrbetlv9c73dguhog` ble bekreftet `live` 13.12.2026 med kodecommit `b0aac45be50f24c04a5f6f1dd669c1e2564cbae9`. Nyere dokumentasjonscommits er ikke påstått deployet til Render; applikasjonskoden i disse er uendret.
- **Sensor:** [README](../README.md) beskriver både publisert app med invitasjonslenker og lokal oppstart, inkludert demo uten nøkler. Sjekk lenkenes tilgjengelighet ved vurdering; de er offentlige og kan brukes én gang.
- **Formalia:** Studenten har opplyst 13.12.2026 at refleksjonsnotatet er levert i WISEflow. GitHub-utkastet er historisk arbeidsmateriale, ikke bekreftelse på innholdet som faktisk ble levert. KI-erklæringens status og eksakt frist er ikke verifisert her. Faglærer skal etter opplysningene tagge repoet 15. desember.
- **Grenser:** Grønne tekniske tester er ikke uavhengig godkjenning av live KI-råd. Reell installasjon på lukket nett er fortsatt ikke ferdig sikkerhets- og driftsgodkjent.

## Historiske kontroller – 06.12.2026

### Historisk innleveringskandidat – 06.12.2026

- **Kontrollert `main`-commit før denne dokumentasjonsjusteringen:** `0efc557bc85dba83091c26490fbe0a4b99faead1`; [Quality Gate #47669903888](https://github.com/IBE160-2026/G46-nilsen/actions/runs/47669903888) er **completed/success, 5/5 jobber**. Jobbene omfatter nøkkelfri ren installasjon og faktisk demooppstart, deterministisk nettleser-/API-kontroll, lokal Auth/PostgREST/RLS, PostgreSQL og offline-bundle. Dette er **tekniske tester**, ikke kvalitetsgaranti for levende KI eller Canvas-godkjenning.
- **Sensorstien:** [README](../README.md) starter sensordemo uten nøkler; [dokumentasjonsguiden](OVERSIKT.md) gir de viktigste krav-, prosess- og testsporene. Tre kontrollerbare KI-styringsforløp er samlet i guiden med konkrete PR-, kode- og CI-lenker. De opprinnelige utviklingsbevisene er bevart.
- **Refleksjonsrapporten:** [Maltilpasset soloutkast](REFLEKSJONSRAPPORT-MAL-TILPASSET-SOLO.md) har omtrent 4 776 mellomromsdelte ord og alle hoveddeler i skolemalen. Den står fortsatt korrekt som **arbeidsutkast**, fordi studenten selv må gjennomlese/godkjenne og legge personlige opplysninger i selve innleveringsfilen – aldri offentlig i Git.
- **Fortsatt ikke attestert:** eksakt Canvas-frist/format, studentens personlige godkjenning og innleveringshandling, samt hvorvidt publisert Render-pilot matcher `main`. Faktisk lukket-nett-installasjon er framtidig virksomhetsarbeid og ikke en del av studentens kjørbare sensorleveranse.
- **Kildehierarki:** Dette avsnittet har forrang for eldre statusavsnitt på denne siden. Det endelige innleveringsgrunnlaget er likevel den **faktiske commiten ved fristen** og dens Quality Gate – ikke en datert statuspåstand.

## Sluttkontroll 06.12.2026

- Siste verifiserte `main` før denne dokumentasjonsoppdateringen: `b3673a6dd15bc6348b3004e7dfb078956432ace9`, [Quality Gate #46503227450](https://github.com/IBE160-2026/G46-nilsen/actions/runs/46503227450), alle fem jobber bestått.
- Teknisk kode, offline-distribusjon og IT-overleveringsgrunnlag er klargjort. [Fullstendig sluttrapport med GO/NO-GO](SLUTTKONTROLL-LUKKET-NETT-2026-12-06.md).
- Reell lukket-nett-drift er fremdeles **NO-GO**: ingen godkjente lokale kopier av alle 167 kilder er dokumentert, intern modell/database er ikke testet i målmiljøet, og virksomhetens sikkerhetsaksept foreligger ikke.
- Den offentlige Render-piloten og akademiske innleveringsformalia har separate verifiseringskrav og er ikke automatisk bekreftet av GitHub-testene.

## Kode og test

- **GitHub:** [IBE160-2026/G46-nilsen](https://github.com/IBE160-2026/G46-nilsen), innleveringsgren `main`.
- **Tidligere historisk kontrollbevis:** [PR #33](https://github.com/IBE160-2026/G46-nilsen/pull/33) hadde grønn [Quality Gate #45928595052](https://github.com/IBE160-2026/G46-nilsen/actions/runs/45928595052) og ble flettet til `main` i commit `fa1cb929cbe85e5d375709459d1d1fc075ae64a7`. **Grønn CI på PR-en er ikke i seg selv en kontroll på en senere sluttcommit.** [Alle kjøringer for `main`](https://github.com/IBE160-2026/G46-nilsen/actions/workflows/quality-gate.yml) må vurderes for faktisk innleverings-SHA.
- **Kjørbarhet for sensor:** `npm ci`, `npm run demo`, `npm test` og `npm run audit:submission` er dokumentert i [README](../README.md). Sensordemoen har fiktive svar og krever ikke tilgangsnøkler.
- **Omfang:** Studentprototype med KI-støtte til forberedelse, samtaleøvelse og oppfølging. Testresultater og avgrensninger er beskrevet i [testbevis](ai/TESTBEVIS-OG-DEKNING-2026-11-18.md). Bestått CI er ikke en uavhengig faglig validering av live KI-råd.

## Lukket nett – teknisk status 30.11.2026

- **Sist bekreftede integrasjon på `main`:** [PR #51](https://github.com/IBE160-2026/G46-nilsen/pull/51), [PR #52](https://github.com/IBE160-2026/G46-nilsen/pull/52) og [PR #53](https://github.com/IBE160-2026/G46-nilsen/pull/53) er slått sammen. PR #53 hadde grønn [Quality Gate #46492690717](https://github.com/IBE160-2026/G46-nilsen/actions/runs/46492690717), før squash-merge til `main`-commit `3b07925e89a086e2fe8af29efe8afb4d9740f197`.
- **Implementert:** Intern KI-ruting til godkjente private API-verter, støtte for intern Supabase-kompatibel database, innhentingsinventar for 167 kilder, rettighetsstyrt kildearkiv, utkastproduksjon for tekst/PDF/HTML, validering av godkjent lokal tekstpakke og deterministisk passasjesøk i KI-rutingen.
- **Teknisk testet:** Regresjons-, sikkerhets-, PostgreSQL- og lokal Supabase-test med syntetiske data. Ingen av disse er en godkjenning av reelle rettskilder eller virksomhetens nett.
- **Ikke ferdig:** Reell kildeinnhenting og fag-/rettighetsgodkjenning av alle 167 lokale dokumenter, installasjon og validering av faktisk intern KI og database i driftsmiljø, nettisolasjon med egress-test og virksomhetens formelle sikkerhets-/personverngodkjenning.
- **Produksjon: NO-GO** inntil alle krav i [akseptansesjekklisten](LUKKET-NETT-AKSEPTANSE.md) er oppfylt. Se [klargjøringsveiledningen](LUKKET-NETT-KLARGJORING.md), [offline-kildeformat](OFFLINE-KILDEPAKKE-FORMAT.md) og `npm run offline:preflight`.
- **Merk:** CI på PR før merge dokumenterer PR-commit, ikke automatisk resultatet for squash-commit på `main`. Sjekk [Quality Gate for main](https://github.com/IBE160-2026/G46-nilsen/actions/workflows/quality-gate.yml) separat.

### Offline-programvarepakke og overføring

- [PR #54](https://github.com/IBE160-2026/G46-nilsen/pull/54) ble slått sammen til `main` i commit `a19db039df8474df801fd137b4d57772a9f43634`. Den siste PR-testkjøringen [Quality Gate #46495829860](https://github.com/IBE160-2026/G46-nilsen/actions/runs/46495829860) besto **5/5 jobber**, inkludert bygging av faktisk offline-programkatalog med lokale avhengigheter, integritetskontroll og oppstart av sensordemo uten ny npm-installasjon.
- Kommandoer på godkjent byggemaskin: `npm ci --omit=dev`, `npm run offline:bundle -- --out ../samtalestotte-offline-release`. På mottakermaskin kontrolleres pakken med `node scripts/verify-offline-bundle.mjs`.
- Når komplett `main` Quality Gate kjører grønt, kan workflowen publisere en **14 dagers Linux x64-tarball** med SHA-256 som nedlastbar GitHub Actions-artefakt. Kontroller faktisk kjøring og artefakt før bruk; ingen pakke er kryptografisk signert av dette verktøyet.
- Dette er **programkode og avhengigheter**, ikke en installert intern KI, database, godkjente fagtekster eller sikkerhetssertifisert løsning. Drift er fremdeles **NO-GO** til akseptansepunktene er attestert.
- Se [installasjonsprosedyren](OFFLINE-INSTALLASJONSPAKKE.md) og [akseptansesjekklisten](LUKKET-NETT-AKSEPTANSE.md).

## Publisering og pilot

- **Siste særskilt dokumenterte Render-deploy i tidligere prosjektstatus:** `61d282dc`, bekreftet live 25.11.2026. **Verifisert via Render-tilkoblingen 29.11.2026: nyeste deploy er fortsatt `61d282dc`, med status `live`.** Render-tjenesten står med `autoDeploy: yes`, men deployhistorikken viser ingen nyere deploy etter GitHub-endringene. Dette må ikke beskrives som oppdatert produksjon. Se [tidligere detaljer](archive/PROSJEKTSTATUS-UTVIDET-2026-11-25.md).
- **LIVE/tale:** Eksperimentell funksjonalitet, separat fra innlevert produksjonsapp. Ikke presenter pilot som ferdig produksjonsfunksjon.
- GitHub-`main` og den faktisk publiserte Render-versjonen må kontrolleres separat før eventuelle produksjonspåstander.

## Gjenstående sluttkontroll

- [x] Refleksjonsnotat levert i WISEflow, opplyst av studenten 13.12.2026; faktisk kvittering og filinnhold er ikke kontrollert i dette repoet.
- [ ] Kontroller om KI-erklæringen har eget leveringskrav og om den er levert, samt eksakt WISEflow-frist.
- [ ] Velg og noter endelig 40-tegns SHA på `main` etter siste dokumentasjonsendringer; kontroller at tilhørende GitHub Quality Gate er grønn.
- [ ] Unngå nye funksjonsendringer før faglærers tagging 15. desember. Kontroller eventuelt invitasjonslenkene for sensor.

Se [aktiv innleveringssjekkliste](DOKUMENTASJON-SJEKKLISTE.md) for detaljer.

## Dokumentasjon og historikk

- [PRD](bmad/PRD.md) · [Arkitektur](bmad/ARCHITECTURE-BMAD.md) · [KI-logg](ai/AI-LOGG-SAMTALESTOTTE.md) · [Testplan](ai/AI-TESTPLAN.md).
- [Dokumentasjonsrevisjon](DOKUMENTASJONSREVISJON-2026-11-25.md) viser hvilke dokumenter som er gjeldende eller historiske.
- [Tidligere utvidet prosjektstatus](archive/PROSJEKTSTATUS-UTVIDET-2026-11-25.md) bevarer versjonsnotater, tidligere PR-er, deploy-identifikatorer, grenspesifikk historikk og detaljerte revisjonsfunn.

**Viktig:** Historiske kontrollpunkter gjelder den versjonen de ble tatt på. Oppdater status først etter faktisk kontroll; ikke endre eldre bevis i ettertid.
