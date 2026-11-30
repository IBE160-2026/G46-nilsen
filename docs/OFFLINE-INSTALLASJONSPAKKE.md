# Samtalestøtte – klargjør og verifiser offline-installasjonspakke

**Status:** Byggeverktøy til teknisk evaluering. Verken pakken eller denne prosedyren gir i seg selv produksjonsgodkjenning.

## Forutsetninger

Bruk en godkjent **byggearbeidsstasjon med samme operativsystem, prosessorarkitektur og Node.js hovedversjon** som det lukkede driftsmiljøet. Prosjektets \`package.json\` krever Node 22–26. En pakke bygget under Windows skal **ikke** brukes som en ferdig Linux-installasjon.

En intern KI-tjeneste, lokal Supabase-kompatibel Auth/PostgREST/PostgreSQL-stack og godkjente kildefiler er **ikke** inkludert. De må leveres, driftes og testes separat. Ikke pakk inn hemmeligheter, brukerkontoer eller reelle medarbeiderdata.

## 1. Bygg på godkjent maskin

Kontroller at repository er rent på den versjonen som er godkjent for overføring.

\`\`\`bash
git switch main
git pull --ff-only origin main
git status --short
node --version
npm ci --omit=dev
npm run offline:bundle -- --out ../samtalestotte-offline-release
\`\`\`

Bygget feiler dersom sporbare filer ikke samsvarer med commit, målmappen finnes fra før eller produksjonsavhengigheter mangler. Målmappen skal være **utenfor** repoet.

Byggeverktøyet kopierer filer sporet av Git og \`node_modules/\` fra byggemaskinen. Det kopierer aldri \`.env\` eller \`offline-data/\`; slike filer skal ikke overføres via et offentlig repo. Pakken får \`OFFLINE-BUNDLE-MANIFEST.json\` med alle filer, størrelser og SHA-256, git-commit, plattform, arkitektur og Node-hovedversjon.

Kontroller at alle prosjektfiler og avhengigheter er lisens-/sikkerhetsvurdert. \`npm ci\` på en nett-tilkoblet maskin er **ikke** en supply-chain-godkjenning. Gjennomfør SBOM, skanning og signering i virksomhetens godkjente prosess. Den genererte manifestfilen har checksums, men er **ikke signert** og gir ikke autentisitet alene.

## Alternativ: hent verifisert CI-arkiv fra `main`

Etter en **fullstendig grønn** Quality Gate-kjøring på `main` lager GitHub en kortvarig nedlastbar artefakt kalt `samtalestotte-offline-linux-x64`. Den inneholder en `.tar.gz`-fil og tilhørende `.sha256`. Den bygges på GitHub sin Linux x64-runner, ikke til Windows, og er tilgjengelig i 14 dager. Kontroller at workflow-commit stemmer med den versjonen som er godkjent av virksomheten. Pakk ut arkivet med bevart filstruktur og symbolske lenker på autorisert Linux-maskin; kjør alltid `node scripts/verify-offline-bundle.mjs` etter uttrekk.

GitHub-artefakten er **ikke digitalt signert**, og kontrollsummen som leveres sammen med den er ikke i seg selv et uavhengig autentisitetsbevis. Virksomheten må godkjenne forsyningskjede og overføring før arkivet tas med inn i et lukket nett.

## 2. Overfør etter godkjent kontroll

Overfør den ferdige mappen til lukket nett via virksomhetens godkjente medier og inspeksjonsprosess. Oppbevar signerte kontrollsummer og godkjenninger i godkjent dokumentlager. Kontroller at all overføring er autorisert.

Eksempel på målkatalog:

\`\`\`text
/srv/samtalestotte/
  OFFLINE-BUNDLE-MANIFEST.json
  package.json
  package-lock.json
  node_modules/
  server.js
  scripts/
  src/
  ...
\`\`\`

Ikke kjør \`npm ci\`, \`npm install\` eller \`npm audit\` over nett i det lukkede miljøet. Alle nødvendige Node-avhengigheter skal allerede ligge i denne pakken. Kjør med forhåndsgodkjent Node.js runtime installert separat.

## 3. Verifiser pakke **før** intern konfigurasjon

Kjør fra rotkatalogen, før du oppretter \`.env\` eller legger inn kildepakke:

\`\`\`bash
node scripts/verify-offline-bundle.mjs
\`\`\`

Kontrollen feiler ved endrede, manglende eller ekstra filer; ugyldige symbolske lenker; feil OS, arkitektur eller Node-hovedversjon. Kontrollen kontakter ikke eksterne tjenester. Den er ikke en digital signatur og kan ikke påvise at en angriper har erstattet **både** filer og manifest. Derfor må overført manifest/arkiv valideres mot en uavhengig, signert kontrollsum fra godkjent byggemiljø.

## 4. Konfigurer og start

Etter verifisering: opprett en lokal \`.env\` med faktiske interne tjenesteverdier, uten å kopiere eksempelhemmeligheter. Legg den faglig godkjente kildepakken i sikret intern katalog **utenfor kildekodens offentlige arbeidsflyt**.

\`\`\`dotenv
INTERNAL_NETWORK_MODE=1
INTERNAL_AI_BASE_URL=https://ai.internal/v1
INTERNAL_AI_MODEL=verified-internal-model
INTERNAL_AI_API_STYLE=chat_completions
INTERNAL_AI_API_KEY=SETT_GODKJENT_INTERN_HEMMELIGHET
SUPABASE_URL=https://supabase.internal
SUPABASE_PUBLISHABLE_KEY=SETT_GYLDIG_INTERN_NOEKKEL
SUPABASE_SECRET_KEY=SETT_GYLDIG_INTERN_HEMMELIGHET
INTERNAL_SOURCE_PACKAGE_DIR=/srv/approved-source-package
NODE_ENV=production
APP_BASE_URL=https://samtalestotte.internal
INTERNAL_ALLOW_HTTP=0
\`\`\`

\`\`\`bash
npm run offline:preflight
npm start
\`\`\`

Preflight krever at **alle 167 registrerte kilder** er fag-/rettighetsgodkjent med lokale tekstdokumenter og samsvarende SHA-256. Med manglende innhold skal kontrollen feile. Ekte KI-modell, API, RLS, nettisolasjon og virksomhetens sikkerhets-/personverngodkjenning må testes separat.

## 5. Oppgraderinger

Bygg en *ny* mappe fra godkjent commit, verifiser den før konfigurasjon og ta sikkerhetskopi av database og godkjent kildedata. Rull tilbake via godkjent plan. Ikke erstatt tilfeldige filer i den verifiserte programkatalogen – det ødelegger sporbarheten.

## Begrensninger

- En installasjonsmappe med lokale \`node_modules\` er en første offline-distribusjonsmekanisme, ikke en container, virtualisert appliance eller full leveranse av intern infrastruktur.
- Ingen online innhenting, autorisasjonsomgåelse eller automatisk faglig godkjenning av kildedokumenter inngår.
- Det er ikke utført air-gapped produksjonstest på virksomhetens servere.
- Se \`docs/LUKKET-NETT-AKSEPTANSE.md\` for obligatoriske GO/NO-GO-punkter.
