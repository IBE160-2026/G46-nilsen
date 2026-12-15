# Dokumentasjonsguide – Samtalestøtte

> **Egen installasjonsveiledning for lukket nett:** [IT-README](lukket-nett/README.md), med status i [eksisterende BMAD-arkitektur](bmad/ARCHITECTURE-BMAD.md). Denne er separat fra sensorens [hoved-README](../README.md).

> **Start her dersom du er sensor, utvikler eller vil kontrollere prosjektets påstander.** Denne siden er en navigasjonsguide, ikke et nytt statusdokument. Den gjeldende tekniske statusen står i [PROSJEKTSTATUS](PROSJEKTSTATUS.md). Daterte revisjoner er historiske bevis, ikke nødvendigvis nåsituasjonen.

## 1. Sensor: vurder prosjektet i anbefalt rekkefølge

| Behov | Dokument / handling | Hva du finner |
| --- | --- | --- |
| Forstå produktet og kjøre uten nøkler | [README](../README.md#kjør-sensordemo-uten-nøkler) | Kort oppskrift for deterministisk sensordemo med fiktive svar |
| Se gjeldende status | [Prosjektstatus](PROSJEKTSTATUS.md) | Kode, gren, CI, publisering og avgrensninger |
| Problem og produktidé | [Product brief](../product-brief.md) | Målgruppe, verdi og prioriteringer |
| Krav og akseptansekriterier | [PRD](bmad/PRD.md) | Funksjonelle og ikke-funksjonelle krav |
| Se teknisk oppbygning | [Arkitektur](bmad/ARCHITECTURE-BMAD.md) | Moduler, dataflyt, komponenter og valg |
| Se plan og utviklingsprosess | [Epics og stories](bmad/EPICS-AND-STORIES-BMAD.md) og [implementeringsplan](bmad/IMPLEMENTATION-PLAN-BMAD.md) | Krav til oppgaver og gjennomføring |
| Kontrollere KI-bruk | [KI-logg](ai/AI-LOGG-SAMTALESTOTTE.md) | KI-bidrag, feil, læring og menneskelig kontroll |
| Kontrollere testmetode og testbevis | [Testbevis – kort oversikt](TESTBEVIS-OVERSIKT.md), [KI-testplan](ai/AI-TESTPLAN.md), [detaljregister](ai/TESTBEVIS-OG-DEKNING-2026-11-18.md) | Testtyper, resultatgrunnlag og begrensninger |
| Vurdere kilder | [Kildebank](SOURCEBANK.md), [kildedekning](KILDEDEKNING-OG-SPORBARHET-2026-11-20.md) | Kildehierarki og sporbarhet, ikke ekstern juridisk godkjenning |
| Lese studentens refleksjon | [Refleksjonsrapport – valgt innleveringsversjon](REFLEKSJONSRAPPORT-ENDLIG.md) | Versjonen studenten har bekreftet ble brukt i WISEflow (personopplysninger håndteres separat) |
| Kontrollere innleveringen | [Dokumentasjonssjekkliste](DOKUMENTASJON-SJEKKLISTE.md) | Utestående formaliteter og endelig SHA-kontroll |

### Tre konkrete KI-styringsforløp – les disse før du vurderer prosesskriteriet

Disse eksemplene peker til **faktiske tester og commits/PR-er**, ikke rekonstruerte ordrette prompts. De viser hvordan studenten stilte krav til KI-assistert utvikling, undersøkte avvik og krevde kontrollerbar korrigering. Den utfyllende redegjørelsen og begrensningene står i [KI-loggens leseguide](ai/AI-LOGG-SAMTALESTOTTE.md#leseguide-for-sensor-fra-instruksjon-til-dokumentert-endring).

| Problem / menneskelig kontroll | Faktisk utviklings- og testspor | Hva sensor kan kontrollere |
| --- | --- | --- |
| **Feil KI-providerstatus (18.11):** Med bare OpenRouter aktiv rapporterte appen feil status. Studenten krevde at den reelle HTTP-flyten skulle undersøkes, ikke bare at KI-forslaget skulle godtas. | [Feil- og korrigeringsrapport](ai/REGRESJON-OPENROUTER-2026-11-18.md), [HTTP-test](../tests/test-ai-provider-status-http.cjs), [rød CI](https://github.com/IBE160-2026/G46-nilsen/actions/runs/44339406194) → [grønn CI](https://github.com/IBE160-2026/G46-nilsen/actions/runs/44339569597). | Dokumentert negativ test, avgrenset rettelse og ny grønn kontroll. |
| **Falsk personvernvarsling for «Begge» (25.11):** Brukeren oppdaget at et alminnelig ord ble behandlet som personnavn. Kravet var å redusere feilvarsling uten å svekke reell personvernbeskyttelse. | [Merget PR #16](https://github.com/IBE160-2026/G46-nilsen/pull/16), [personverntester](../tests/test-privacy.js), [grønn `main`-kjøring](https://github.com/IBE160-2026/G46-nilsen/actions/runs/45662862335). | Produktobservasjon → testbar feil → målrettet kodeendring, uten å fjerne personvernkontrollen. |
| **CSS-gjeld og regresjonsrisiko (30.11):** Studenten krevde opprydding i overstyringer, men uten tap av fungerende design. Store automatisk foreslåtte ombygginger ble ikke akseptert uten nettleserbasert kontroll. | [Merget PR #38](https://github.com/IBE160-2026/G46-nilsen/pull/38), [CSS-revisjon](CSS-REVISJON-2026-11-18.md), [Chrome-regresjonstest](../tests/test-css-browser-regression.cjs) og [nyeste kontrollerte `main`](https://github.com/IBE160-2026/G46-nilsen/actions/runs/47669903888). | Begrunnet reduksjon av 189 unødvendige `!important` ved den konkrete revisjonen; testet før/etter-visning. Gjenværende CSS-gjeld er fortsatt dokumentert. |

**Metodegrense:** Git- og CI-spor dokumenterer arbeid og tekniske resultater, ikke alle opprinnelige instruksjoner ordrett. BMAD ble formalisert etter at prototypen startet, noe [implementeringsplanen](bmad/IMPLEMENTATION-PLAN-BMAD.md) og [refleksjonsrapporten](REFLEKSJONSRAPPORT-ENDLIG.md) forklarer. Menneskelig kvalitativ evaluering av KI-svar er dokumentert i [pilotfunnene](BRUKERTEST-FUNN-OG-BACKLOG.md), men utgjør ikke en uavhengig juridisk ekspertvalidering.

For å skille hoveddokumenter fra tidligere utkast og daterte revisjoner, se [dokumentkartet](DOKUMENTKART.md).

## 2. Hvor ligger hva?

- **Kjørbar app:** `index.html`, `app.js`, `server.js`, `src/client/` og `src/server/`.
- **Stiler:** `styles.css` med tilhørende modulære `styles-core*.css`-filer, `styles-responsive.css` og `styles-overrides.css`. Flere inngangsfiler er tilsiktet; ikke slå dem sammen bare for færre filer.
- **Kildegrunnlag og testdata:** `data/`. Innholdet må ikke tolkes som uavhengig kvalitetssikret.
- **Databaseskjema og forslag:** `database/`. Skille mellom faktisk benyttede migrasjoner og forslag.
- **Automatiserte tester:** `tests/`, med kommandoer i `package.json`.
- **Drift og verktøy:** `scripts/`, `.github/workflows/`, `manifest.webmanifest`, `sw.js`.
- **Produkt- og prosessdokumentasjon:** `docs/bmad/`, `docs/ai/`, `docs/faggrunnlag/` og øvrige `docs/`-dokumenter.
- **Historiske notater:** `docs/archive/`, daterte revisjoner og `CHANGELOG.md`. Disse kan ha statuser som ikke lenger gjelder.
- **Eksperimenter:** Tidligere pilotarbeid (blant annet `pilot-ux-v20.11`) er historisk utviklingsspor, ikke en aktiv produksjonsgren. Tale/live skal ikke presenteres som ferdig produksjonsfunksjon. Gjeldende kode vurderes fra `main`.

## 3. Kildehierarki – hvilken versjon er fasit?

1. Sjekk **faktisk GitHub-commit og CI** for koden som vurderes.
2. Sjekk [PROSJEKTSTATUS](PROSJEKTSTATUS.md), og merk kontrolltidspunktet.
3. Les [README](../README.md) og hoveddokumentene for funksjon og bruk.
4. Bruk daterte rapporter som **historiske bevis** – aldri som automatisk bekreftelse på nyeste produksjonsversjon.

En grønn CI bekrefter bare kontrollene som faktisk er kjørt. En lokal sensor-demo med fiktive svar er ikke en live modelltest. GitHub-commit og Render-deploy må kontrolleres hver for seg.

## 4. Endelig kvalitetskontroll før levering

1. Bekreft hvilken `main`-commit som faktisk leveres.
2. Kjør `npm ci`, `npm test` og `npm run audit:submission` fra samme commit; kontroller også tilhørende GitHub Actions-run.
3. Prøv `npm run demo` som sensor uten nøkler.
4. Kontroller at studenten har godkjent sine personlige refleksjoner og leverer endelig `.md`-rapport i WISEflow innen 15. desember. Faglærer tagger GitHub-repoet separat.
5. Oppdater bare *gjeldende* statusfiler med ny SHA, resultat og eventuelle forbehold – ikke skriv om eldre revisjoner.
