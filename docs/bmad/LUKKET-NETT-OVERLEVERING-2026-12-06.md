# BMAD – beslutning om separat overlevering for lukket nett

**Dato:** 06.12.2026  
**Beslutningsstatus:** Besluttet for utviklingsleveransen  
**Omfang:** Dokumentasjon og klargjort infrastrukturgrensesnitt. Ikke produksjonsgodkjenning.

## Beslutning

**Prosjektets rot-`README.md` bevares som sensorens oppstartsguide og vurderingsgrunnlag.** Ingen installasjonsinstruksjoner for lukket nett skal erstatte eller gjøre denne til en omfattende driftsmanual. En egen og klart navngitt `docs/lukket-nett/README.md` er **eneste startpunkt for intern IT-installering**. Detaljdokumentene under `docs/` fungerer som vedlegg til denne.

Bakgrunn: Samtalestøtte er en studentprototype, men har som langsiktig mål å kunne kjøres uavhengig av offentlige KI-tjenester på et isolert nett. For at sensorleveranse og senere virksomhetsbruk ikke skal blandes, dokumenteres begge bruksformål med egne innganger og eksplisitt akseptanse.

## Arkitekturbeslutninger

| ID | Beslutning | Begrunnelse |
| --- | --- | --- |
| ADR-LN-01 | Separat IT-README i `docs/lukket-nett/README.md` | Hoved-README forblir kort og sensorrettet |
| ADR-LN-02 | `INTERNAL_NETWORK_MODE=1` med intern KI/API | Unngår utilsiktet eksternt KI-kall i godkjent intern drift |
| ADR-LN-03 | Supabase-kompatibel intern Auth/PostgREST + PostgreSQL/RLS | Appen har avhengigheter utover ren PostgreSQL |
| ADR-LN-04 | Kun lokalt, manuelt godkjent kildetekstmanifest | Rå nedlastede dokumenter skal ikke få autoritet via KI uten faglig kontroll |
| ADR-LN-05 | Verifiserbar Linux-distribusjon med SHA-256 og produksjonsavhengigheter | Reduserer avhengighet av npm i isolert driftsmiljø |
| ADR-LN-06 | Formell GO/NO-GO før ordinær drift | CI tester programlogikk, ikke virksomhetens nett, rettigheter eller sikkerhet |

## Sporbarhet mot BMAD

| BMAD-dokument | Oppdatert/forstått status |
| --- | --- |
| [PRD](PRD.md) | Opprinnelig mål om senere lokal fagbank, KI og lukket nett. **Teknisk grunnlag er implementert**, men ikke komplett godkjent sluttprodukt |
| [Architecture](ARCHITECTURE-BMAD.md) | Implementert intern nettmodus, lokal adapter, kildepakke og passasjesøk; full produksjonsarkitektur krever IT-beslutninger |
| [Epics & Stories](EPICS-AND-STORIES-BMAD.md) | Epic 23 er **delvis realisert i programkode og teknisk dokumentasjon**; ekstern modell/database, reelle kilder og driftsakseptanse er åpne |
| [Implementation Plan](IMPLEMENTATION-PLAN-BMAD.md) | Fase 17 er teknisk klargjort, men akseptansetest på isolert målmiljø er ikke utført |

Historiske formuleringer som «framtidig lukket nett» i eldre seksjoner skal fortsatt forstås **på datoen de ble skrevet**, ikke som gjeldende leveransestatus. Denne beslutningen og [sluttrapporten](../SLUTTKONTROLL-LUKKET-NETT-2026-12-06.md) angir nåværende avgrensning.

## Bevis for teknisk leveranse

- Siste tidligere kontrollert `main`: `b3673a6dd15bc6348b3004e7dfb078956432ace9`, [Quality Gate 46503227450](https://github.com/IBE160-2026/G46-nilsen/actions/runs/46503227450), 5/5 bestått.
- Offline-distribusjon: `npm run offline:bundle` og `node scripts/verify-offline-bundle.mjs`; testet med faktisk syntetisk demooppstart fra staging.
- Kildepakke: `npm run offline:preflight`, med streng kontroll på 167 registrerte kilder. Manglende godkjenning medfører forventet NO-GO.
- Se også `docs/IT-OVERLEVERING-LUKKET-NETT.md` og `docs/LUKKET-NETT-AKSEPTANSE.md`.

## Akseptansekriterier for «ferdig med utviklingsleveransen»

- [x] Applikasjonens kodebase har implementert interne grensesnitt og lokal kildehåndtering.
- [x] Reproduserbar offline-programdistribusjon med teknisk kontroll og syntetiske tester.
- [x] En egen installasjons-README uten å overstyre sensorens hoved-README.
- [x] Arkitektur, kravspor, akseptansekriterier og tekniske ansvarsgrenser dokumentert.
- [ ] Godkjent plattform, reell intern KI/database, rettighetsklarerte kildekopier, faktisk isolert installasjon, personvern- og sikkerhetsaksept.

**Konklusjon:** Utviklingsleveransen kan erklæres avsluttet etter grønn CI på dokumentasjonsendringen. **Utrulling og driftsgodkjenning er et eget, etterfølgende virksomhetsprosjekt.** Ikke marker de åpne punktene som ferdige uten faktisk bevis og autorisert signatur.
