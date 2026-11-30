# Samtalestøtte – akseptansesjekkliste for lukket nett

**Status:** Klargjørings- og testgrunnlag. Dette dokumentet innebærer **ingen** godkjenning for produksjon. Bruk kun syntetiske data før virksomhetens skriftlige sikkerhetsaksept.

## A. Programvare og reproduksjon
- [ ] Fast, godkjent Git-commit er låst; kilde og avhengigheter er kontrollert med programvareinventar (SBOM), relevante lisenser, sårbarhetsrapport og dokumenterte kontrollsummer.
- [ ] Installasjon med låste, lokalt tilgjengelige Node-/npm-avhengigheter er testet uten tilgang til internett på *samme operativsystem og arkitektur* som målserveren.
- [ ] `npm test` og `npm run test-internal-network` består på aktuell leveranse.
- [ ] TLS-sertifikater, nøkkelforvaltning, host-allowlist, DNS, reverse proxy, brannmur og prosessdrift er dokumentert og kontrollert.
- [ ] Ekstern egress er blokkert og testet med *faktiske* nettverkskontroller og logging – ikke bare applikasjonens URL-validering.

## B. Intern KI og database
- [ ] `INTERNAL_NETWORK_MODE=1`; `INTERNAL_AI_BASE_URL`, `INTERNAL_AI_MODEL` og API-stil er satt til verifisert intern tjeneste.
- [ ] En faktisk intern modell returnerer schema-gyldige svar på norsk for første veiledning, oppfølging, refleksjon og samtaleøvelse.
- [ ] Ingen web-søk eller eksterne KI-tjenester kontaktes under nettverksovervåket test.
- [ ] Lokalt Supabase-kompatibelt Auth/PostgREST/admin/RLS og PostgreSQL er installert og migrert, med dokumenterte rolle- og tilgangsbegrensninger.
- [ ] Autentisering, sesjonsfornying, brukerisolasjon og adminrettigheter er testet med minst to syntetiske kontoer.
- [ ] Kryptert lagring, sikkerhetskopi, tilbakeføring, loggpolicy, hendelseshåndtering og sletting er praktisk testet.

## C. Fagkilder – 167 registreringer er ikke 167 godkjente dokumenter
- [ ] Alle 167 kilde-ID-er har dokumentert rettighetsvurdering (inkludert begrensninger for lokal kopiering).
- [ ] Faktiske lokale PDF-/HTML-/tekstkopier er innhentet på godkjent maskin; checksum og versjon er ført.
- [ ] Maskinelle tekstuttrekk er manuelt sammenholdt med originalen: tabeller, paragrafer, fotnoter og ikrafttredelsesdatoer.
- [ ] For hver kilde brukt av KI: godkjent UTF-8-tekst og manifest med ID, rettighetsgrunnlag, godkjenner, versjon, dato og SHA-256.
- [ ] `npm run offline:preflight` består og rapporterer **167 godkjente lokale dokumenter**, uten mangler.
- [ ] Utdaterte eller utilgjengelige kilder blir eksplisitt blokkert eller gis en godkjent erstatning før produksjon.
- [ ] Fagansvarlige kontrollerer faktiske svar, kildehenvisninger og at avtalegrunnlag ikke antas uten dekning.

## D. Godkjenning og utrulling
- [ ] Personvernkonsekvenser, dataklassifisering, tilgangsmatrise, lagringstider og brukeropplæring er godkjent av virksomheten.
- [ ] Godkjente systemeiere har signert risikoaksept og teknisk/faglig testprotokoll.
- [ ] Først da kan ordinær produksjonsdrift åpnes. Programmet er samtalestøtte, ikke autonomt HR- eller rettslig beslutningssystem.

## Kontrollkommandoer

```bash
# Kjøres i allerede overført, verifisert programkatalog, før .env opprettes:
node scripts/verify-offline-bundle.mjs

# Etter virksomhetsgodkjent intern konfigurasjon og kildepakke:
npm run offline:preflight
```

**Viktig:** De vanlige regresjonstestene (`npm test` og `npm run test-internal-network`) kjøres på autorisert, isolert testmiljø med nødvendige testavhengigheter – de følger ikke nødvendigvis med en distribusjon med kun produksjonsavhengigheter. Det er **ikke** nødvendig eller ønskelig å kjøre `npm ci --offline` på målserveren når verifisert `node_modules/` allerede inngår i leveransepakken. Offline-installasjonsverktøyet er beskrevet i [installasjonsprosedyren](OFFLINE-INSTALLASJONSPAKKE.md). Kjør aldri pakkeinstallasjon mot offentlige registre fra lukket nett.

## Dokumentasjon og ansvar

Se `docs/LUKKET-NETT-KLARGJORING.md` og `docs/OFFLINE-KILDEPAKKE-FORMAT.md`. Oppbevar attestasjoner, kontrollsumliste, sikkerhetsprotokoll og kildebeslutninger i virksomhetens godkjente dokumentlager – **ikke** i offentlig GitHub. Reelle personopplysninger eller driftsnøkler skal aldri brukes som CI-fixtures.

**GO/NO-GO:** Fravær av én obligatorisk teknisk, sikkerhetsmessig eller faglig akseptanse betyr **NO-GO** for produksjon selv om GitHub Actions er grønn.
