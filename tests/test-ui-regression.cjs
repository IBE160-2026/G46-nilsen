const fs = require('fs');
const assert = require('assert');
const html = fs.readFileSync('index.html', 'utf8');
const css = [
  fs.readFileSync('styles.css', 'utf8'),
  fs.readFileSync('styles-core.css', 'utf8'),
  fs.readFileSync('styles-core-foundation.css', 'utf8'),
  fs.readFileSync('styles-core-dialogue.css', 'utf8'),
  fs.readFileSync('styles-core-simulation.css', 'utf8'),
  fs.readFileSync('styles-core-utilities.css', 'utf8'),
  fs.readFileSync('styles-core-01-shell.css', 'utf8'),
  fs.readFileSync('styles-core-02-forms.css', 'utf8'),
  fs.readFileSync('styles-core-03-situation.css', 'utf8'),
  fs.readFileSync('styles-core-04-topic-layout.css', 'utf8'),
  fs.readFileSync('styles-core-05-guidance.css', 'utf8'),
  fs.readFileSync('styles-core-06-auth-history.css', 'utf8'),
  fs.readFileSync('styles-core-07-reports.css', 'utf8'),
  fs.readFileSync('styles-core-08-simulation-flow.css', 'utf8'),
  fs.readFileSync('styles-core-09-simulation-controls.css', 'utf8'),
  fs.readFileSync('styles-core-10-auth-views.css', 'utf8'),
  fs.readFileSync('styles-core-11-speech-bubbles.css', 'utf8'),
  fs.readFileSync('styles-core-12-admin.css', 'utf8'),
  fs.readFileSync('styles-core-13-survey.css', 'utf8'),
  fs.readFileSync('styles-core-14-final-adjustments.css', 'utf8'),
  fs.readFileSync('styles-responsive.css', 'utf8'),
  fs.readFileSync('styles-overrides.css', 'utf8')
].join('\n');
const app = fs.readFileSync('app.js', 'utf8');
const continuationFormatter = fs.readFileSync('src/client/continuation-formatting.js', 'utf8');
const server = fs.readFileSync('server.js', 'utf8');

const topicSuggestionUi = app.slice(
  app.indexOf('function renderSuggestion(query)'),
  app.indexOf('function filterTopicCards(query)')
);
const subtopicSuggestionUi = app.slice(
  app.indexOf('function renderSubtopicSuggestion(query)'),
  app.indexOf('function filterSubtopicCards(query)')
);
assert(topicSuggestionUi.length > 100 && subtopicSuggestionUi.length > 100,
  'Temaforslag og undertemaforslag maa finnes i app.js');
for (const expected of [
  'escapeHtml(topic.id)', 'escapeHtml(topic.title)',
  'escapeHtml(item.topic.title)', 'escapeHtml(best.topic.title)',
  'escapeHtml(subTitle)', 'escapeHtml(subHelp)',
  'escapeHtml(best.topic.description)'
]) {
  assert(topicSuggestionUi.includes(expected), 'Dynamisk tekst i temaforslag maa HTML-escapes: ' + expected);
}
for (const expected of ['escapeHtml(title)', 'escapeHtml(help)']) {
  assert(subtopicSuggestionUi.includes(expected), 'Dynamisk undertematekst maa HTML-escapes: ' + expected);
}
for (const direct of ['${topic.title}', '${item.topic.title}', '${best.topic.title}', '${subTitle}', '${subHelp}', '${best.topic.description}']) {
  assert(!topicSuggestionUi.includes(direct), 'Raadtekst skal ikke interpoleres direkte i HTML: ' + direct);
}
for (const direct of ['${title}', '${help}']) {
  assert(!subtopicSuggestionUi.includes(direct), 'Undertematekst skal ikke interpoleres direkte i HTML: ' + direct);
}

const overrides = fs.readFileSync('styles-overrides.css','utf8');
assert(
  overrides.includes('.spoken-example {') &&
  overrides.includes('font-style: italic;') &&
  overrides.includes('color: var(--accent);'),
  'Muntlige KI-formuleringer skal ha kursiv og en egen lesbar aksentfarge'
);
assert(
  app.includes('function formatSpeechExamples(text)') &&
  app.includes('class="spoken-example"') &&
  app.includes('class="guidance-spoken-example spoken-example"'),
  'Hovedråd, muntlige sitater og åpning må skilles visuelt fra lederinstruksjonene'
);
assert(
  app.includes('map(item => `• ${formatSpeechExamples(item)}`)') &&
  app.includes('formatSpeechExamples(item.leader_response)'),
  'Muntlige eksempler i spørsmål, punkter og reaksjoner skal fremheves'
);
assert(
  continuationFormatter.includes('formatInlineReplyMarkdown(headingText)') &&
  continuationFormatter.includes('formatInlineReplyMarkdown(line)') &&
  app.includes('continuationFormattingModule.createFormatting({ escapeHtml, cleanStoredConversationText })') &&
  html.includes('src/client/continuation-formatting.js'),
  'Oppfølgingssvar må beholde sitatformatering og appen må laste modulen med tekstvask'
);
assert(
  app.includes('.spoken-example { color:#1d7184; font-style:italic;') &&
  app.includes('guidance-spoken-example'),
  'Utskrift må beholde skille mellom sitert muntlig tekst og veiledning'
);


for (const page of ['admin', 'help', 'survey']) {
  assert(html.includes(`data-page-icon="${page}"`), `${page}: mangler minimert sideikon`);
}
assert(html.includes('id="admin-view"') && /id="admin-view"[\s\S]*?utility-page-logo/.test(html), 'Admin mangler logo ved overskrift');
assert(html.includes('id="help-view"') && /id="help-view"[\s\S]*?utility-page-logo/.test(html), 'Hjelp mangler logo ved overskrift');
assert(html.includes('id="survey-view"') && /id="survey-view"[\s\S]*?utility-page-logo/.test(html), 'Brukertest mangler logo ved overskrift');
assert(/width:\s*42px\s*!important/.test(css), 'Minimert ikon er ikke gjort større');
assert(/transform:\s*translateY\(-4px\)/.test(css), 'Minimert ikon er ikke hevet');
assert(/font-weight:\s*600\s*!important/.test(css), 'Accordion-overskrifter er ikke tonet ned');
const openDetails = [...html.matchAll(/<details\b[^>]*\sopen(?:\s|>|=)[^>]*>/g)].map(match => match[0]);
assert.equal(openDetails.length, 1, 'Nøyaktig ett details-kort skal være åpent som standard');
assert(openDetails[0].includes('id="install-app-card"'), 'Det åpne details-kortet skal være installasjonskortet');
assert(css.includes('v20.11.2 COMPACT DESKTOP TOPBAR'), 'Kompakt desktop-topplinje mangler');
assert(css.includes('@media (min-width:641px) and (max-width:1500px)'), 'Mellombredde-regel for topplinje mangler');
assert(css.includes('@media (min-width:641px) and (max-width:1100px)'), 'To-raders kompakt desktopregel mangler');
assert(css.includes('v20.11.3 COMPACT DESKTOP ALIGNMENT'), 'Høyrejustert kompakt desktop-topplinje mangler');
assert(css.includes('justify-content: flex-end !important;'), 'Kompakt desktop skal høyrejustere topbar-høyresiden');
assert(css.includes('padding-left: 44px !important;'), 'Kompakt desktop mangler avstand fra sidefeltknappen');
assert(css.includes('.topbar-right .profile-wrap') && css.includes('margin-left: auto !important;'), 'Profilen er ikke forankret til høyre');
assert(/id="history-view"[\s\S]*?class="content-header history-header utility-header"/.test(html), 'Historikk mangler felles utility-header');
assert(/id="history-view"[\s\S]*?utility-title-row[\s\S]*?utility-page-logo/.test(html), 'Historikklogoen mangler i felles utility-title-row');
assert(css.includes('.utility-title-row') && css.includes('flex-wrap: nowrap;'), 'Felles utility-header mangler stabil desktop-layout');
assert(css.includes('.utility-title-row .utility-page-logo') && css.includes('width: 132px !important;'), 'Felles utility-logo mangler forventet desktopstørrelse');
assert(css.includes('#simulation-view .simulation-logo-crop') && css.includes('border: 0 !important;') && css.includes('background: transparent !important;'), 'Samtaleøvelse har fortsatt kort/ramme rundt KI-merket');
assert(css.includes('v20.11.5 DARK SIDEBAR HOVER CONTRAST'), 'Mørk sidebar-hover mangler sluttregel');
assert(css.includes('background: #245d6d !important;') && css.includes('color: #ffffff !important;'), 'Mørk sidebar-hover mangler tydelig kontrast');
assert(css.includes('@media (max-width: 760px)') && css.includes('.utility-title-row .utility-page-logo'), 'Felles utility-logo mangler responsiv regel');
assert(html.includes('Hjelp til å bruke Samtalestøtte') && html.includes('Ressurser og lenker'), 'Hjelp skiller ikke tydelig mellom brukerveiledning og eksterne ressurser');
assert(html.includes('id="print-guidance"'), 'Rådsvisningen mangler utskriftsknapp');
assert(app.includes('function printCurrentGuidance()'), 'Utskriftsfunksjonen mangler');
assert(app.includes('function renderContinueSuggestions('), 'Dynamiske oppfølgingsforslag mangler i klienten');
assert(html.includes('id="guidance-complete"'), 'Tydelig ferdigstatus for råd mangler');
assert(app.includes('function applyGuidanceDisclosure()'), 'Progressiv visning av råd mangler');
assert(app.includes('function printCurrentGuidance()'), 'Utskriftsfunksjon mangler');
assert(app.includes("localStorage.setItem('samtalestotte-theme', 'hybrid')"), 'Hybrid-standard mangler');
assert(app.includes("localStorage.setItem('samtalestotte-sidebar', 'collapsed')"), 'Minimert sidebar-standard mangler');
assert(server.includes('continuationSchema') && server.includes('suggestions'), 'KI-oppfølging returnerer ikke nye forslag til neste spørsmål');
assert(css.includes('.sidebar.sidebar-collapsed .nav-item[data-tooltip]::after'), 'Minimert sidestolpe mangler tooltips');
assert(css.includes('drop-shadow(0 0 1px rgba(255,255,255'), 'Samtaleøvelse-ikonet mangler lys profilkontur i mørk sidebar');




function assertUi(condition, message) {
  if (!condition) {
    console.error("FEIL - " + message);
    process.exitCode = 1;
  }
}

assertUi(/id=["']continue-input["'][^>]*aria-label=["'][^"']+["']/i.test(html), "UU: continue-input mangler aria-label");
assertUi(/id=["']direct-simulation-situation["'][^>]*aria-label=["'][^"']+["']/i.test(html), "UU: direct-simulation-situation mangler aria-label");
assertUi(/id=["']simulation-input["'][^>]*aria-label=["'][^"']+["']/i.test(html), "UU: simulation-input mangler aria-label");
if (!process.exitCode) console.log("UU: sentrale fritekstfelt har programmatisk etikett");

const expectedVersion = require("../package.json").version;
assert(html.includes('id="about-app-version">'+expectedVersion+'</strong>'), "Versjon i Info må samsvare med package.json");
if (!process.exitCode) console.log("Versjonskonsistens i HTML: OK");

assert(html.includes('id="report-meta">Versjon '+expectedVersion+'</div>'), "Versjon i Kontakt må samsvare med package.json");
if (!process.exitCode) console.log("Kontakt-versjon: OK");

const privacyNamePos = html.indexOf('src/privacy-name-data.js?v=');
const privacyDetectorPos = html.indexOf('src/privacy-detector.js?v=');
const clientDataPos = html.indexOf('src/client-data.js?v=');
const topicSearchPos = html.indexOf('src/client/topic-search.js?v=');
const situationAnalysisPos = html.indexOf('src/client/situation-analysis.js?v=');
assert(situationAnalysisPos > clientDataPos && situationAnalysisPos < html.indexOf('app.js?v='), 'Situasjonsanalyse må lastes før app.js');
assert(topicSearchPos > clientDataPos && topicSearchPos < html.indexOf('app.js?v='), 'Temasøkmodul må lastes før app.js');
const benchmarkEvaluationPos = html.indexOf('src/client/benchmark-evaluation.js?v=');
assert(benchmarkEvaluationPos > 0 && benchmarkEvaluationPos < html.indexOf('app.js?v='), 'Benchmark-evaluering må lastes før app.js');
assert(app.includes('window.SamtalestotteBenchmarkEvaluation.selectCases(') && app.includes('window.SamtalestotteBenchmarkEvaluation.evaluateOpening('), 'app.js må delegere benchmarkvurdering til egen modul');
const adminContentPos = html.indexOf('src/client/admin-content.js?v=');
assert(adminContentPos > topicSearchPos && adminContentPos < html.indexOf('app.js?v='),
  'Innholdsredigeringsmodulen må lastes før app.js');
assert(app.includes('window.SamtalestotteAdminContent.create('),
  'app.js må bruke innholdsredigering via egen modul');
const adminDataPos = html.indexOf('src/client/admin-data.js?v=');
assert(adminDataPos > topicSearchPos && adminDataPos < html.indexOf('app.js?v='),
  'Administrasjonsmodulen må lastes før app.js');
assert(app.includes('window.SamtalestotteAdminData.create('),
  'app.js må bruke administrasjonsmodulen via avhengighetsinjeksjon');

const pilotWarningStart = html.indexOf('id="pilot-regression-description"');
const pilotWarningEnd = html.indexOf('</div>', pilotWarningStart);
const pilotWarning = pilotWarningStart >= 0 && pilotWarningEnd > pilotWarningStart
  ? html.slice(pilotWarningStart, pilotWarningEnd) : '';
assert.equal(pilotWarning.split('<strong>').length - 1, 3,
  'Dynamisk pilot-/fulltestinformasjon må beholde tre eksisterende uthevingselementer for CSS/DOM-paritet');
assert(html.includes('<option value="all" disabled>Alle testsaker') &&
  !html.includes('value="112"') &&
  !html.includes('Alle 112 saker'),'Benchmark-UI må ha symbolsk «alle»-valg uten foreldet 112');
assert(app.includes('SamtalestotteBenchmarkEvaluation.resolveCaseCount('),
  'Benchmark skal omsette «alle» til gjeldende lengde på testsaklisten');
assert(app.includes('data.cases.length !== data.totalCases'),
  'Klienten skal avvise API-svar med motstridende antall caser');
assert(html.includes('id="pilot-regression-run" type="button" disabled') &&
  html.includes('id="production-regression-run" type="button" disabled') &&
  html.includes('id="benchmark-run-live" type="button" disabled'),
  'Kostnadsbærende knapper må være avstengt før serveren har verifisert tilgangen');
const appScriptPos = html.indexOf('app.js?v=');
assert(
  privacyNamePos >= 0 &&
  privacyDetectorPos > privacyNamePos &&
  clientDataPos > privacyDetectorPos &&
  appScriptPos > clientDataPos,
  "Personvernmodul og klientdata lastes ikke i sikker rekkefølge før app.js"
);
console.log("Klientmodul-innlasting og rekkefølge: OK");

// Ansvarlig bruk: brukergrensesnittet skal tydelig vise at KI-råd er veiledning og ikke faglig fasit.
assert(html.includes('Veiledning – ikke faglig fasit'), 'Mangler synlig advarsel om at KI-råd ikke er faglig fasit');
assert(html.includes('KI-råd kan være ufullstendige eller feil') || html.includes('KI-rådene er veiledning, ikke en faglig fasit'), 'Mangler tydelig begrensning om KI-rådenes usikkerhet');

// Brukertest-personvern skal være synlig i personvernerklæringen.
assert(html.includes('Svar i den korte brukertesten lagres separat uten navn, e-post eller bruker-ID'), 'Mangler personverninformasjon om brukertest');
assert(html.includes('deltakelsesmarkering'), 'Mangler forklaring av separat deltakelsesmarkering');

// Runtime-UI skal ikke fremstille HR som universell fasit.
assert(app.includes("['Faglig / regelverk'"), 'Mangler flerfaglig overskrift i veiledningen');
assert(!app.includes("['HR / regelverk'"), 'Gammel HR-sentrert overskrift finnes fortsatt i veiledningen');

assert(html.includes('id="survey-privacy"'), 'Brukertestens fritekst mangler live personvernsjekk');
assert(html.includes('id="ai-feedback-comment-privacy"'), 'KI-tilbakemeldingskommentar mangler live personvernsjekk');
assert(html.includes('<strong>Personvern:</strong> Ikke skriv navn'), 'Kontaktskjemaet mangler personvernpåminnelse');
assert(app.includes("updateSurveyPrivacy"), 'Brukertestens live personvernsjekk er ikke koblet i app.js');
assert(app.includes("updateAiFeedbackCommentPrivacy"), 'KI-feedback live personvernsjekk er ikke koblet i app.js');
console.log("Personvernflater: OK");


assert(html.includes('id="survey-completed-message"') && html.includes('Brukertesten er sendt inn'), 'Brukertest skal vise tydelig bekreftelse etter innsending');
assert(!app.includes('setTimeout(()=>openSurvey(),250)'), 'Brukertest skal ikke åpnes på nytt rett etter vellykket innsending');
assert(app.includes("pendingSituationText = '';"), 'Ny/full reset skal nullstille bevart situasjonstekst');
assert(app.includes("if (detailSearch) detailSearch.value = '';"), 'Temadetaljfelt skal være tomt etter full reset');
assert(/if \(name === 'home'\) \{[\s\S]*?classList\.remove\('active-card'\)/.test(app), 'Valgt temakort skal ikke forbli uthevet etter retur til forsiden');
assert(app.includes('function clearFinderCarryoverAfterAdvice()'), 'Mangler eksplisitt opprydding av Finn tema-felter etter råd');
assert(app.includes("['#topic-search', '#topic-detail-search']"), 'Finn tema-opprydding dekker ikke begge søkefeltene');
assert(/clearGuidanceSession\(\{ clearInputs: false \}\);[\s\S]*clearFinderCarryoverAfterAdvice\(\);/.test(app), 'Finn tema-feltene tømmes ikke når råd startes');
console.log('Brukertest/reset-regresjon: OK');

assert(app.includes('if(surveySubmitting)return;'), 'Brukertest skal blokkere dobbel innsending mens POST pågår');
assert(app.includes("submit.textContent='Sender …'"), 'Brukertest skal vise at innsending pågår');
assert(!app.includes("document.querySelector('[data-view=\"survey\"]')?.addEventListener('click',openSurvey);"), 'Survey-nav skal ikke ha duplisert openSurvey-listener');
console.log('Brukertest dobbel-submit-regresjon: OK');


const clientDataSource = fs.readFileSync('src/client-data.js', 'utf8');
assert(/id:\s*'fravaer-oppfolging'[\s\S]*?iconKey:\s*'clock'/.test(clientDataSource), 'Fravær og oppfølging skal bruke klokkeikon');
assert(/id:\s*'samarbeid-kommunikasjon'[\s\S]*?iconKey:\s*'chatBubble'/.test(clientDataSource), 'Samarbeid og kommunikasjon skal bruke snakkebobleikon');
assert(clientDataSource.includes('settings: `<svg') && clientDataSource.includes('<circle cx="12" cy="12" r="3"></circle>'), 'Innstillinger skal bruke et vanlig flatt 2D-tannhjul');
const topicContractSource = fs.readFileSync('src/server/topic-contracts.js', 'utf8');
const expectedSubtopics = {
  'Alkohol og rus': ['Alkoholbruk','Andre rusmidler','Påvirket på jobb','Fungering på jobb','Rus og sikkerhet','Videre oppfølging'],
  'Fravær og oppfølging': ['Korttidsfravær','Langtidsfravær','Oppmøte og punktlighet','Planlagt fravær','Tilbake i jobb','Tilrettelegging'],
  'Prestasjon og utvikling': ['Måloppnåelse','Engasjement','Kvalitet','Arbeidsutførelse','Kompetanse','Ansvar og initiativ'],
  'Lønn og utvikling': ['Lønnsutvikling','Lønnskrav','Lønnsforskjeller','Forfremmelse'],
  'Samarbeid og kommunikasjon': ['Samarbeidsutfordringer','Konflikt med kollega','Konflikt med leder','Tillitsbrudd','Roller og forventninger'],
  'Oppsigelse og avslutning av arbeidsforhold': ['Mulig oppsigelse','Prøvetid','Endret stilling','Manglende bedring','Ønske om å slutte','Advarsel og oppfølging'],
  'Sikkerhet og ansvar': ['Sikkerhetsrutiner','Sikkerhetshendelser','Informasjonssikkerhet','Vold og trusler'],
  'Livssituasjoner': ['Samliv og familie','Sorg og tap','Omsorgsansvar','Psykisk belastning','Utmattelse'],
  'Mobbing og trakassering': ['Mobbing','Utestenging','Uønsket adferd','Seksuell trakassering','Diskriminering','Varslingssak']
};

for (const [theme, subtopics] of Object.entries(expectedSubtopics)) {
  for (const subtopic of subtopics) {
    assert(
      clientDataSource.includes(`['${subtopic}',`),
      `${theme}: klienten mangler undertemaet ${subtopic}`
    );
    assert(
      topicContractSource.includes(`"${subtopic}"`),
      `${theme}: serverkontrakten mangler undertemaet ${subtopic}`
    );
  }
}
console.log('Undertemastruktur: OK');

assert(app.includes("localStorage.setItem('samtalestotte-theme', 'hybrid')"), 'UX-reset setter ikke Hybrid som standard');
assert(app.includes("localStorage.setItem('samtalestotte-sidebar', 'collapsed')"), 'UX-reset setter ikke minimert sidemeny som standard');

const swSource = fs.readFileSync('sw.js', 'utf8');


console.log('v20.11.15 UI-kontroll: OK');


const overrideCss = fs.readFileSync('styles-overrides.css', 'utf8');
assert(html.includes('Yrke er valgfritt. Fyll det bare inn hvis du tror yrket eller arbeidsområdet har betydning for rådet du får.'), 'Yrkesfeltet forklarer ikke tydelig at det er valgfritt');
assert(app.includes("['Forslag til åpning','Spørsmål som passer denne saken'].includes(title)"), 'Mulige reaksjoner skal være kollapset som standard');
assert(app.includes("if(!inferOccupationSuggestion(situation)) return;"), 'Yrkesfeltet skal ikke autoscrolles til uten faktisk yrkesforslag');
assert(overrideCss.includes('width:min(100%,620px) !important;'), 'Kildekortene er ikke redusert minst omtrent en tredel i bredde');
const compactSourceSummaryRules = [...overrideCss.matchAll(/#help-view #complete-source-library \.compact-source-row>summary\s*\{([^{}]*)\}/g)];
const finalCompactSourceRule = compactSourceSummaryRules.at(-1)?.[1] || '';
assert(/font-size:\s*\.84rem\s*(?:!important)?\s*;/.test(finalCompactSourceRule) &&
  /font-weight:\s*400\s*(?:!important)?\s*;/.test(finalCompactSourceRule),
  'Konkrete kilder skal ha .84rem og normal skriftvekt i den siste regelen');
assert(app.includes('class="source-bank-top-title"') && app.includes('class="source-bank-sector-title"') && app.includes('class="compact-source-title"'), 'Kildehierarkiet mangler forventede overskriftselementer');
assert(overrideCss.includes('.source-bank-top-title::after') && /font-size:\s*1\.08em\s*(?:!important)?\s*;/.test(overrideCss), 'Hovedkategoriene bruker ikke piltypen som tidligere sto på yrkes-/sektoroverskriftene');
assert(overrideCss.includes('.source-bank-sector-title::after') && overrideCss.includes('content:none !important;'), 'Yrkes-/sektoroverskriftene har fortsatt kategoripilen');
assert(overrideCss.includes('.compact-source-row>summary::before') && /content:\s*"•"\s*(?:!important)?\s*;/.test(overrideCss), 'Kildene er ikke listet punktvis');
assert(overrideCss.includes('.compact-source-row[open]>summary .compact-source-title::after'), 'Liten inline-pil mangler på konkrete kilder');
console.log('Valgfritt yrke, kollapsede reaksjoner og kompakt kildebank: OK');

// Kontroller konkrete verdier i riktig regel; !important er et implementasjonsvalg.
// Den separate Chrome-paritetstesten kontrollerer beregnede verdier mot fasit.
function normalizedGuidanceRule(selector) {
  const marker = selector + '{';
  const index = overrideCss.lastIndexOf(marker);
  assert(index !== -1, 'Mangler CSS-regel: ' + selector);
  return overrideCss.slice(index + marker.length, overrideCss.indexOf('}', index))
    .replace(/\s*!important\b/g, '');
}
const collapsedGuidanceStyle = normalizedGuidanceRule('#structured-guidance .guidance-card:has(.evidence-details:not([open]))');
const expandedGuidanceStyle = normalizedGuidanceRule('#structured-guidance .guidance-card:has(.evidence-details[open])');
assert(collapsedGuidanceStyle.includes('max-width:460px;') && collapsedGuidanceStyle.includes('min-height:46px;') &&
  collapsedGuidanceStyle.includes('align-items:center;'), 'Sammentrukne rådskort skal være smale og vertikalt sentrerte');
assert(expandedGuidanceStyle.includes('width:100%;'), 'Åpne rådskort skal fortsatt bruke full bredde');

assert(app.includes('guidance-card-chevron'), 'Rådskortene mangler eksplisitt åpnepil i markup');
assert(app.includes('source-bank-category-chevron'), 'Hovedkategoriene mangler eksplisitt kategori-pil i markup');
assert(app.includes('compact-source-chevron'), 'Konkrete kilder mangler eksplisitt åpnepil i markup');
assert(overrideCss.includes('.guidance-card-chevron') && overrideCss.includes('.source-bank-category-chevron') && overrideCss.includes('.compact-source-chevron'), 'Eksplisitte piler mangler styling');

assert(overrideCss.includes('.history-actions .primary-button') && overrideCss.includes('min-height:30px !important;') && overrideCss.includes('font-size:.80rem !important;'), 'Historikk-knappene Åpne/Slett er ikke gjort kompakte');
