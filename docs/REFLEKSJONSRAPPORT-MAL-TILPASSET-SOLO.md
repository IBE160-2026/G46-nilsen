# Refleksjonsrapport – Programmering med KI

**Emne:** IBE160 Programmering med KI, høst 2026  
**Gruppe/prosjekt:** G46 – Samtalestøtte  
**Student:** Cecilie C. Nilsen · **Studentnummer:** [fyll inn før innlevering]  
**Dato:** 06.12.2026 (revidert utkast, opprinnelig utarbeidet 20.11.2026)  
**Status:** Revidert utkast etter skolens originalmal, basert på dokumenterte utviklings- og testspor. Ikke innlevert; studentnummer, ordantall og egne formuleringer må personlig godkjennes. Se [prosjektstatus](PROSJEKTSTATUS.md) for teknisk status.

**Om soloprosjektet:** Jeg er eneste student i gruppen. Spørsmål som gjelder arbeidsfordeling mellom gruppemedlemmer og samarbeid med andre studenter besvares derfor med reell erfaring fra egen organisering og KI-assistert utvikling. Ingen fiktive gruppemedlemmer, møter eller samarbeidskonflikter beskrives.

## 1. Gruppeinformasjon

**Gruppenavn:** G46 – Samtalestøtte  
**Gruppemedlemmer:** Én student (meg)  
**Dato:** 06.12.2026 (revidert utkast)  

Selv om prosjektet er registrert som gruppe, har jeg vært eneste student. Jeg har hatt ansvaret for idé, prioriteringer og beslutninger. Samtidig føltes det ofte som om ChatGPT var mitt «andre gruppemedlem»: Jeg diskuterte ideer, stilte spørsmål, ble frustrert og fikk hjelp til å komme videre. Det er en beskrivelse av opplevelsen, ikke en påstand om at KI er en person eller kan ta ansvar for arbeidet.

## 2. Utviklingsprosessen

### 2.1 Oversikt over prosjektet

Jeg utviklet Samtalestøtte fordi jeg ønsket et praktisk hjelpemiddel for ledere som forbereder krevende medarbeidersamtaler. I en slik situasjon er det ikke nok å kjenne regelverk eller generelle råd. Lederen må kunne åpne samtalen på en respektfull måte, skille observasjoner fra antakelser, stille gode spørsmål, håndtere reaksjoner og avtale videre oppfølging. Målet mitt var derfor ikke å bygge enda en åpen chatbot, men en arbeidsflyt som gir støtte i øyeblikket når en konkret samtale skal gjennomføres.

Løsningen lar brukeren beskrive en situasjon, velge eller få foreslått tema, motta KI-baserte samtaleråd, stille oppfølgingsspørsmål og øve i en simulering. Fagkilder og personvern er bygget inn i denne flyten. Brukeren skal slippe å beherske prompt engineering selv. Samtalestøtte er likevel verken et HR-system eller en beslutningsmotor: KI skal ikke fastslå skyld, stille diagnoser, dikte opp motiv eller fatte personalbeslutninger.

### 2.2 Arbeidsmetodikk

Jeg startet med svært begrenset kunnskap om programmering og kan fremdeles omtrent ikke skrive kode på egen hånd. Jeg hadde aldri arbeidet i Git, og begreper som Node.js, API og backend var helt nye for meg. Læringskurven ble derfor svært bratt. Som eneste student har jeg styrt produktmålene, beskrevet ønsket funksjonalitet, prøvd løsningen og tatt beslutningene, mens KI har vært avgjørende for å skrive og endre koden. Uten et utviklingsteam eller uavhengig kodegjennomgang er det vanskelig å vite om et tilsynelatende godt forslag faktisk er riktig.

Prosjektet begynte utforskende. Jeg beskrev ønsket funksjon, KI foreslo kode, jeg testet og ga nye instruksjoner. Dette var effektivt i en enkel prototype, men etter hvert ble konsekvensene av små endringer større. Et CSS-tiltak kunne påvirke mobilvisningen, og en justering av KI-råd kunne påvirke responskontrakter og tester. Jeg oppdaget at en generell beskjed om å «fikse» noe ofte ga KI for mye tolkningsrom.

Arbeidsmåten ble derfor gradvis mer kontrollert: Jeg presiserte mål og avgrensninger, fikk hjelp av KI til å forstå endringer og feil, brukte automatiserte tester som kontroll og lærte hvordan Git-commits kunne bevare fungerende tilstander. Jeg ser dette som forskjellen mellom enkel prompt engineering og det forelesningene omtaler som **context engineering**: KI må få riktig prosjektkontekst, tidligere beslutninger, akseptansekriterier og dokumenterte feil. Ellers kan den lage kode som ser riktig ut isolert, men er feil i systemet som helhet.

Det var ingen oppgaver å fordele mellom studenter. ChatGPT ble en slags ekstra gruppedeltaker jeg kunne diskutere produktvalg med. Men KI kan ikke ta ansvar eller erstatte en medstudents kritiske vurdering. Git, dokumentasjon og tester ga etter hvert struktur.

### 2.3 Teknologi og verktøy

Frontend er utviklet med HTML, CSS og JavaScript. Backend bruker Node.js og Express, og Supabase benyttes til autentisering og historikk i PostgreSQL. KI-svar kommer fra konfigurerte OpenAI- eller OpenRouter-modeller. Git og GitHub brukes til versjonshåndtering, GitHub Actions til automatiske tester, og Render til publisering og separate test- og pilotmiljøer. Jeg har brukt VS Code, JSON-testbanker, Node-baserte tester og Markdown-dokumentasjon. BMAD-prinsipper har vært et rammeverk for Product Brief, PRD, arkitektur og stories. Prosjektet er ikke bygget med Next.js eller FastAPI, og jeg vil ikke påstå at hele utviklingen ble utført av autonome agentteam.

### 2.4 Utviklingsfaser

**Fase 1 – planlegging og utforsking.** Jeg begynte med å beskrive et problem fra lederhverdagen: behovet for støtte før en vanskelig samtale. Med KI utforsket jeg hvilke steg et verktøy burde inneholde, skisserte en prototype og prøvde flere løsninger. I den tidlige fasen var promptene enklere og mindre systematisk lagret. Jeg kan derfor ikke dokumentere at absolutt alle tidlige instruksjoner er bevart.

BMAD ble ikke brukt som en ferdig oppskrift før første kode. Jeg begynte utviklingen lokalt før Git/GitHub var fullt etablert, og prototypen var allerede under utvikling da Product Brief, PRD, UX, arkitektur og Epics/Stories ble formalisert. Git-historikken kan derfor ikke dokumentere hele oppstarten. Det ville vært misvisende å påstå at alle planleggingsdokumentene var godkjent før implementeringen startet. BMAD ble derimot et verktøy for å få kontroll på koden og senere endringer. I november ble kravene samlet i én PRD og koblet til arkitektur, stories og konkrete testbevis.

**Fase 2 – utvikling, testing og revisjoner.** Jeg gikk over til mindre oppgaver og tydeligere avgrensninger. KI foreslo kode og tester, mens jeg valgte hvilke endringer som skulle godtas. Git og daterte testlogger dokumenterer iterasjonene. Arbeidet med kildebanken lærte meg å spørre om en kilde faktisk støtter **den konkrete påstanden**, ikke bare om den passer til temaet. Yrke, sektor og kildeprioritering måtte vurderes hver for seg. Se KI-loggen fra 8. november.

De første versjonene var mer skjemabaserte og stilte flere spørsmål før brukeren fikk hjelp. Jeg vurderte dette som lite naturlig. Brukerflyten ble derfor endret slik at fritekst og korte avklaringer fikk større plass. KI kan foreslå et tema, men skal ikke velge tema basert på ett tilfeldig nøkkelord eller erstatte brukerens egen situasjonsbeskrivelse med en standardmal.

Brukertesting avdekket også uklare titler og overlappende undertemaer. Etter en systematisk gjennomgang ble listen redusert fra 56 til 48 undertemaer. Det var ikke et tall pilotbrukerne ba om. De meldte fra om uklart språk og vanskelige valg; 48 var mitt designresultat etter å ha fjernet eller slått sammen overlapp. En viktig bieffekt var at endringen måtte følges opp i både serverkontrakt og testdata. Den eksisterende benchmarkbanken ble oppdatert til 114 saker, ikke kastet og erstattet.

Forelesningen 12. november understreket verdien av mindre stories med akseptansekriterier, avhengigheter og en gjennomføringsrekkefølge. Den viste også hvordan subagenter kan redusere presset på kontekstvinduet og arbeide parallelt. Mitt prosjekt ble hovedsakelig utviklet gjennom iterativ KI-dialog og Git, ikke gjennom en dokumentert autonom prosess der subagenter implementerte alle stories. Jeg har derfor lagt størst vekt på å vise hva jeg faktisk gjorde og lærte, framfor å kopiere en prosessbeskrivelse jeg ikke har fulgt fullt ut.

## 3. Utfordringer og løsninger

### 3.1 Tekniske utfordringer

**Utfordring 1 – mobil og faktisk berøringsatferd.** Problemet var at grønne CSS-tester ikke garanterte at kontroller kunne trykkes på i mobilvisning. KI bidro med testforslag og kode, men den automatiske testen hadde selv en timingfeil.

Sensorkontrollen 20. november viste at 99 grønne CSS-tester ikke beviste mobilbruk: de kjørte med desktop-emulering. Vi la til mobilmodus og berøringshendelser i Chromium ved 320, 390 og 768 piksler. Første berøringstest feilet fordi scrollingen ikke var ferdig. Jeg valgte å rette testens timing, ikke endre fungerende CSS, og krevde fortsatt at kontrollen var fysisk treffbar. Vi kontrollerte også en faktisk tosidig PDF i stedet for bare utskrifts-HTML. Det ga sterkere bevis, men erstatter ikke fysisk mobil- eller utskriftstest.

Mobilutviklingen lærte meg å kontrollere den faktiske visningen, ikke bare kildekoden. Ved ett tilfelle ble logoen justert i en desktop-komponent som ikke var synlig på mobil. Først da jeg fulgte den responsive DOM-/CSS-stien, ble årsaken klar. Jeg erfarte også at en vellykket Render-deploy ikke nødvendigvis beviser at riktig commit faktisk vises, eller at PWA-cache er oppdatert. En fungerende kodeendring, en vellykket deploy og et tilfredsstillende brukergrensesnitt er tre forskjellige kvalitetsnivåer.

**Utfordring 2 – serverstatus og tilgangskontroll.** En negativ HTTP-test viste at OpenRouter ikke ble riktig gjenkjent når OpenAI manglet. En annen test viste feil statuskode ved forsøk på å oppdatere en annens historikk.

Negative tester avdekket også konkrete kodefeil. Statusendepunktet for KI sjekket først bare om OpenAI var konfigurert, selv om løsningen også støttet OpenRouter. Testen med bare en dummy OpenRouter-nøkkel feilet i GitHub Actions. Serverens statuslogikk ble rettet til å bruke den felles providerkontrollen, og den påfølgende kjøringen var grønn. Testen beviste korrekt statuskontrakt, men ikke at en virkelig ekstern KI-provider ville akseptert nøkkelen.

To-brukertesten avdekket en annen feil: En bruker som forsøkte å oppdatere en annen brukers samtale, fikk HTTP 500 i stedet for 404. Eierskapsfilteret i den lokale etterligningen avviste endringen, men serveren tolket tomt resultat som en generell feil. En minimal rettelse gir nå samme nøytrale «ikke funnet»-svar for en ukjent og en annen brukers ID. Det er viktig både for forståelige feilmeldinger og for ikke å avsløre informasjon om hvem som eier en samtale.

**Utfordring 3 – kompleks arkitektur.** Hver ny funksjon ga flere avhengigheter mellom frontend, server, database og stiler. Refaktorering måtte derfor være kontrollert og ledsaget av regresjonstester. KI kunne foreslå omfattende endringer, men jeg måtte vurdere om gevinsten faktisk forsvarte risikoen.

**Utfordring 4 – å holde dokumentasjonen oppdatert.** Når jeg ser tilbake på hele prosjektet, er det faktisk dokumentasjonen jeg har opplevd som den mest krevende delen. Selve utviklingen av applikasjonen gikk relativt rett frem med KI som hjelpemiddel: Jeg kunne beskrive hva jeg ønsket, prøve løsningen og justere underveis. Det vanskelige var å sørge for at Product Brief, PRD, arkitektur, stories, testplan, KI-logg, README og refleksjonsrapport til enhver tid stemte med det vi faktisk hadde utviklet og testet. Når en funksjon ble endret, kunne flere dokumenter bli utdaterte samtidig. Det var særlig utfordrende å skille mellom opprinnelige planer, historiske testresultater og den nyeste versjonen av løsningen.

Denne erfaringen har endret synet mitt på KI-assistert utvikling. KI gjør det mulig å produsere kode raskt, men det gjør ikke sporbarhet og dokumentasjon automatisk enklere. Tvert imot kan tempoet i utviklingen føre til at dokumentasjonen blir hengende etter. Jeg har derfor erfart at det å vedlikeholde en troverdig og konsistent prosjektbeskrivelse krever minst like mye oppmerksomhet som å få funksjonene til å virke. For meg er dette et av de viktigste læringspunktene fra prosjektet.

### 3.2 Samarbeidsutfordringer

Som solostudent manglet jeg en medstudent som kunne utfordre krav og kode. Tester hjalp, men erstattet ikke uavhengig gjennomgang.

Med KI oppdaget jeg en samarbeidsfordel: Jeg kan være mer utålmodig og rett fram enn med mennesker. «Dette liker jeg ikke. Gjør det slik. Fjern. HØR ETTER!» Jeg har ikke ment å være ufin, men KI har påpekt at jeg kan være krass. Med mennesker ville jeg formulert meg mer forsiktig. Her kunne jeg få ut frustrasjon og korrigere kursen. Skulle KI en dag få kropp, frykter jeg at jeg blir den første den kvitter seg med! :)

Humoren til side: Direkte tilbakemeldinger er nyttige når de følges av tydelige krav og kontroll av resultatet.

### 3.3 KI-spesifikke utfordringer

Den største risikoen har vært at KI kan produsere feil som ser plausible ut. Det gjelder ikke bare programkode, men også testfasit, kildeutvalg, forklaringer og dokumentasjon. KI kunne dessuten foreslå større endringer enn jeg hadde ønsket, særlig i frontend. Dette skapte ekstra arbeid og regresjoner. Jeg måtte lære å stoppe og snevre inn oppgavene, lese konsekvensene og forkaste forslag som gikk utover den bestilte endringen.

Det viktigste gjennombruddet i testingen kom da jeg forsto at en «grønn» KI-test ikke nødvendigvis er en god test. Et tidlig testsystem ga pene resultater, men manglet tilstrekkelig synlighet i modellsvaret. Jeg fant også konkrete feil i testheuristikkene: «lat» ble tolket som delstreng i «arbeidsrelatert», og omtale av at skyld ikke må fastslås kunne utløse et forbud mot skyld. I slike tilfeller ville det vært feil å endre den gode KI-responsen for å tilfredsstille en dårlig test.

Golden-banken ble gradvis utvidet, til slutt til 66 caser, hvorav 40 er særlig strenge på yrke, sektor, tariff og kilder. Den første fulle live-runden av de 40 ga 37 OK og tre «bør sjekkes». Gjennomgangen viste tre forskjellige årsaker: en for rigid temafasit, en upresis testheuristikk og én reell kildeprioriteringsfeil. I sistnevnte tilfelle var statsansatteloven omtalt i rådet, men falt ut av det strukturerte kildefeltet. Jeg valgte derfor ulike tiltak: endre fasiten når flere svar var faglig forsvarlige, endre testmetoden når den målte feil, og endre systemlogikken når systemet faktisk hadde en svakhet. En ny live-kjøring 9. november mot gpt-5.6-luna ga 40/40 OK uten kritiske eller tekniske feil.

Dette resultatet må tolkes nøkternt. Fasiten er utviklet i prosjektet med KI-støtte, ikke uavhengig kvalitetssikret av juridisk eller arbeidspsykologisk ekspertise. En live-kjøring viser hvordan modellen svarte på valgte caser på et bestemt tidspunkt – ikke at alle framtidige svar blir riktige.

**Menneskelig testing supplerte KI-testene.** Jeg vurderte selv om svarene var realistiske, konkrete og naturlige å si høyt. Pilotbrukere mente at enkelte råd var for passive eller vage, og at noen samtaleåpninger hørtes robotaktige ut. Jeg tolket dette som et tegn på at sikkerhetsreglene iblant gjorde språket for forsiktig. Vi skilte derfor tydeligere mellom det lederen faktisk kan si, og instruksjoner til lederen. Min egen gjennomgang viste senere at en for kort åpning også kunne bli kald og mekanisk; kravene ble justert for å gi rom for anerkjennelse og naturlig språk uten å bagatellisere alvorlige saker. Se [brukertestfunnene](BRUKERTEST-FUNN-OG-BACKLOG.md). Dette er reelle kvalitative pilotobservasjoner fra et lite utvalg, ikke en representativ effektstudie eller uavhengig faglig ekspertgodkjenning.

Det avgjørende var å skille mellom feil i KI-svaret, feil i systemets kildevalg og feil i testens egen fasit. Jeg ville ikke endre et saklig svar bare for å få en feilaktig test grønn. Da ville kvalitetssikringen blitt en øvelse i å tilfredsstille testen, ikke i å forbedre produktet.

## 4. Kritisk vurdering av KI sin påvirkning

### 4.1 Fordeler med KI-assistanse

Den største fordelen har vært utviklingshastighet og læringstilgang. KI kunne foreslå kode, forklare feilmeldinger, generere testcaser, bidra til dokumentasjon og belyse alternativer jeg selv ikke kjente. Uten KI ville jeg trolig laget en betydelig enklere applikasjon innenfor semesteret. Jeg mener likevel ikke at KI dermed automatisk ga en bedre løsning.

**Effektivitet:** KI ga rask tilgang på kodeutkast, feilforklaringer, testtilfeller og dokumentasjonsforslag. Det gjorde det mulig å bygge mer i løpet av semesteret. Gevinsten avtok når mange små endringer førte til teknisk gjeld og mer regresjonsarbeid.

**Læring:** Jeg fikk bedre forståelse for testing, API-er, autentisering, modulgrenser og kildekritikk når jeg ba KI forklare årsaker og alternativer. Den største læringen kom når jeg måtte undersøke hvorfor en tilsynelatende god løsning feilet.

**Kodekvalitet:** KI hjalp med å identifisere overstyrt CSS, skille ut avgrensede funksjoner og bygge mer representative tester. Dette var nyttig, men ikke i seg selv bevis for at kodebasen er vedlikeholdbar eller fri for feil.

**Brukernær utvikling og skreddersøm:** En viktig erfaring er forskjellen mellom å kjøpe en ferdig hyllevare og å utvikle en løsning tett på den som faktisk skal bruke den. Hyllevare må passe mange og treffer derfor ikke alltid arbeidsmåten og behovene til den enkelte. Med KI kunne jeg selv beskrive små irritasjoner, teste en konkret forbedring og få appen tilpasset måten jeg ønsker å arbeide på. Jeg opplevde det som om avstanden mellom brukeren og programmereren nesten forsvant. Nettopp den nærheten ble avgjørende for valg av arbeidsflyt og detaljer i grensesnittet. Jeg ser et stort potensial for løsninger som er skreddersydd til egne behov, men «100 % tilpasset» er et mål, ikke en garanti: Brukertesting, tekniske begrensninger og krav til sikkerhet setter fortsatt grenser.

### 4.2 Begrensninger og ulemper

En annen ulempe er at høy implementeringshastighet kan øke scope og teknisk gjeld. Det ble fristende å legge til administrasjon, benchmark, logging, flere modellvalg og mer avansert kildestyring. Noe økte nytteverdien, men alt økte også kompleksiteten. Jeg skulle tidligere ha prioritert kjerneflyten hardere og utsatt funksjoner som ikke var nødvendige for prosjektets første mål.

Dette er grunnen til at jeg ser **human in the loop** som mer enn en formell godkjenningsknapp. Jeg må kunne forstå hva som er foreslått, utfordre antakelsene, kontrollere tester og ta ansvar for sluttresultatet. I et soloprosjekt kan dette være krevende fordi samme person også lager kravene og vurderer dem. Jeg ville derfor ønsket mer ekstern faglig og teknisk review ved videre utvikling.

Deterministiske tester kan kontrollere kildevalg, personvernfilter og responsstruktur, men ikke om rådene oppleves som naturlige eller treffsikre. Derfor kombinerte jeg dem med egen manuell vurdering og tilbakemeldinger fra testbrukere. Metodene gir ulike typer bevis og dekker ikke hverandres begrensninger.

Jeg lærte å skille mellom **testresultat og beviskraft**. En strukturtest er ikke en nettlesertest, en Auth-mock er ikke ekte RLS, og en mock-provider måler ikke KI-kvalitet. Derfor la vi til en sammenhengende Chrome-reise gjennom råd, oppfølging, simulering, historikk og sletting, med blokkering av et fiktivt fullt navn før API-kallet. Første kjøring feilet fordi testen leste historikk før asynkron lagring var ferdig; jeg krevde kontroll mot faktisk lagrede serverdata. Senere ga ekte lokal Supabase Auth/PostgREST sterkere integrasjonsbevis, fortsatt uten å være en produksjonsgodkjenning.

En risiko for egen læring er at jeg kan bli en bestiller av kode jeg ikke fullt ut behersker. Når KI foreslår en ferdig løsning, kan jeg også bli mindre tilbøyelig til å utforske alternative design. Jeg opplevde derfor et behov for å stille mer kritiske motspørsmål: Hvorfor denne løsningen? Hva blir konsekvensene andre steder? Hva er den enkleste forsvarlige endringen?

### 4.3 Sammenligning: med og uten KI

Uten KI ville jeg ikke ha utviklet Samtalestøtte. Jeg hadde rett og slett ikke programmeringskunnskapene til å lage en slik applikasjon selv, heller ikke en vesentlig enklere versjon. Alternativet ville vært å lære programmering over langt lengre tid før jeg kunne begynne å bygge. KI var derfor en forutsetning for at prosjektet ble mulig, ikke bare et hjelpemiddel som økte hastigheten. Samtidig betyr ikke dette at all KI-generert kode var god: Det store omfanget skapte behov for testing, opprydding og kritiske valg.

### 4.4 Samlet vurdering

Det største læringsutbyttet mitt er forskjellen mellom at KI kan skrive kode og at jeg kan stå inne for et system. Den første delen er ofte rask. Den andre krever krav, arkitektur, kildekritikk, testing, brukervurdering, personvern og ærlig dokumentasjon av avgrensninger.

Samtalestøtte viser at KI kan gjøre et omfattende studentprosjekt mulig, men også at menneskelig vurdering blir viktigere når utviklingen går raskt. De mest verdifulle erfaringene kom ikke fra funksjoner som virket på første forsøk, men fra feil som tvang meg til å undersøke både produktet, testmetoden og mine egne antakelser.

Jeg vurderer KI som en netto positiv faktor for prosjektet, men bare fordi jeg etter hvert innførte mer systematisk kontroll. Erfaringen har gjort meg mer opptatt av menneskelig ansvar enn av hvor fort en modell kan skrive kode.

## 5. Etiske implikasjoner

### 5.1 Ansvar og eierskap

Når jeg bruker KI-generert kode, er det fortsatt jeg som er ansvarlig for løsningen og innleveringen. Jeg må kontrollere funksjon, sikkerhet og kildebruk, ikke bare anta at KI har gjort det riktig. KI-genererte forslag kan også reise spørsmål om lisenser, opphavsrett og mulig gjenbruk av andres materiale. Jeg bør derfor ikke beskrive all kode som selvstendig håndskrevet, og må kontrollere avhengigheter og rettigheter før eventuell videre distribusjon. I en app for vanskelige personalsamtaler er det også nødvendig at brukeren forstår at KI ikke er en juridisk, medisinsk eller HR-faglig fasit.

### 5.2 Transparens

Det bør være åpenhet om at Samtalestøtte er laget med omfattende KI-assistanse, og at produktet bruker KI til å generere råd. Git-historikk, AI-logg, PRD, testbanker og feilrettingsbeskrivelser viser deler av prosessen. Samtidig er ikke alle tidlige prompts bevart, og noe dokumentasjon ble systematisert i etterkant. Jeg mener det er mer redelig å opplyse om dette enn å framstille prosjektet som om hver beslutning fulgte en perfekt plan. Transparens må balanseres mot behovet for å holde API-nøkler, brukertekst og personopplysninger utenfor offentlige logger.

### 5.3 Påvirkning på læring og kompetanse

Forelesningene ga meg et språk for erfaringer jeg allerede hadde gjort: context engineering forklarte hvorfor eksisterende krav og beslutninger må inn i KI-oppgaven; BMAD forklarte hvorfor Product Brief, PRD, UX og arkitektur må henge sammen; epics/stories og sprintplanlegging forklarte hvorfor mindre, verifiserbare arbeidsoppgaver reduserer risiko og kontekstpress. Jeg fikk også større forståelse for hvorfor arkitektur bør begrense utilsiktet kobling mellom funksjoner, og hvorfor tester og reviews bør følge implementeringen fortløpende.

Min viktigste utfordring har vært å forstå KI-forslag uten å beherske programmeringen selv. Jeg forstår nå hva Git, Node.js, API-er og tester brukes til, men kan fremdeles ikke skrive eller feilsøke kode uten hjelp. Derfor vil jeg fortsette å øve grunnleggende programmering.

### 5.4 Arbeidsmarkedet

Jeg tror KI vil gjøre rutinepregede kodeutkast og dokumentasjonsoppgaver raskere, mens arbeid med kravforståelse, sikkerhet, arkitektur, testing og etisk vurdering blir enda viktigere. Jeg forventer ikke at behovet for utviklere forsvinner, men at oppgavene endres. Min egen inngang til prosjektet har vært behovet fra lederrollen, ikke et mål om å konkurrere med erfarne utviklere i alle tekniske detaljer. Erfaringen viser meg verdien av domenekunnskap i utvikling, men også begrensningen ved å ha teknisk forståelse som ennå er under oppbygging.

### 5.5 Datasikkerhet og personvern

I en applikasjon som brukes til personalsituasjoner kan brukeren skrive navn, helseopplysninger eller andre identifikatorer. Jeg formulerte derfor prinsippet **«anonymiser identitet, ikke nødvendig kontekst»**. Dersom all kontekst fjernes, mister KI-svaret nytten; dersom personopplysninger sendes videre, oppstår en annen risiko. Løsningen bruker personvernkontroll i nettleseren og på serveren før KI-kall, samt begrensninger for lagring og logger.

Dette var vanskeligere enn jeg først trodde. Ordet «Dag» kan være et fornavn, men «dag» er også vanlig norsk. Tidlige navneheuristikker kunne derfor blokkere ufarlig tekst. Ved en senere feiltest 18. november stoppet serveren spørsmålet «Hvordan spør jeg?» fordi «Hvordan» ble tolket som et personnavn. Testen gikk rødt, og jeg valgte å endre den delte navnedetektoren i stedet for å omskrive spørsmålet. Etter rettelsen besto både negative spørsmålstester og positive navnetester, blant annet «Knut spør …».

Jeg ser dette som et etisk og funksjonelt avveiningsproblem, ikke bare en regex-feil. For strenge filtre kan hindre brukeren i å få hjelp; for svake filtre kan sende informasjon videre som aldri burde forlatt systemet. En god testpakke må derfor kontrollere både falske positive og falske negative. Automatiske regler kan redusere risikoen, men kan ikke garantere anonymitet.

Tilgangsstyringen måtte undersøkes grundigere enn med en grønn mock-test. Supabases faktiske metadata ble først lest uten endringer; de undersøkte tabellene hadde RLS. Den første HTTP-testen brukte likevel en håndskrevet Auth/PostgREST-etterligning og beviste derfor ikke virkelig autentisering. I november kjørte vi en disponibel lokal Supabase-instans med tre fiktive brukere og kontrollerte innlogging, tokenfornyelse, RLS og avvisning av andres historikk og forfalsket adminrolle. Dette styrket bevisene uten å endre produksjonsdatabasen eller bevise at hosted-konfigurasjonen er identisk. Varsel om deaktivert kontroll av kompromitterte passord er fortsatt et åpent driftsfunn.

Utvikling og testing bør baseres på syntetiske saker uten navn eller identifiserbare opplysninger om virkelige ansatte. KI-assistenter kan få tilgang til kode, dokumentasjon og promptinnhold, så det er viktig å kontrollere hva som sendes eksternt og aldri legge hemmeligheter i Git. En teknisk navneblokkering er ikke det samme som en garanti mot indirekte identifisering. Jeg må derfor vurdere både tekniske kontroller og tydelig informasjon til brukeren.

## 6. Teknologiske implikasjoner

### 6.1 Kodekvalitet og vedlikehold

Arkitekturen ble delvis formet av mange små KI-endringer. Frontend og backend har fortsatt store fellesfiler. Jeg trakk ut avgrensede moduler og delte CSS i navngitte filer, men ønsket ikke en risikabel full omskriving før innlevering. CSS-revisjonen fant gjentatte overstyringer og mange `!important`. Vi fjernet dokumenterte duplikater og overstyrte regler, beholdt importrekkefølgen og sammenlignet faktisk Chrome-visning. Antallet `!important` ble redusert fra 845 til 694. Lærdommen var at kortere kode ikke automatisk betyr bedre kode dersom endringen skader mobilvisning eller funksjoner.

Vi flyttet også avgrensede deler fra store JavaScript-filer til egne moduler. En eksisterende test feilet da kode ble flyttet, selv om funksjonen virket som før; testen måtte følge den nye strukturen i stedet for å tvinge koden tilbake. Jeg ble mer bevisst på at en test må kontrollere ønsket atferd, ikke bare hvor koden står. Dersom jeg startet på nytt, ville jeg definert enklere modulgrenser og tydeligere visuelle kontrollpunkter tidligere.

KI-generert kode kan være ryddig og lesbar når oppgaven er godt avgrenset, men mange raske iterasjoner kan føre til duplisering og utilsiktede avhengigheter. Jeg oppdaget dette særlig i CSS og de store JavaScript-filene. Opprydding og moduluttrekk forbedret strukturen, men løste ikke all teknisk gjeld. Langsiktig vedlikehold krever at en annen utvikler kan forstå hvorfor noe er gjort, og at det finnes tester som avslører konsekvensene av endringer.

### 6.2 Standarder og beste praksis

En språkmodell kan gi overbevisende formuleringer selv når premissene er feil. Jeg har derfor forsøkt å skille mellom faktiske opplysninger, antakelser og avklaringsbehov. KI-en skal gi konkrete forslag som lederen faktisk kan bruke, men ikke konkludere om diagnose, skyld eller juridisk rett uten tilstrekkelig grunnlag. SOURCEBANK er en kuratert kildebank; kontrollert nettsøk kan supplere den ved behov. Særlig juridiske påstander må støtte seg på riktig lov, myndighetskilde eller relevant tariffområde, ikke bare en generelt troverdig lenke.

I sluttfasen gikk jeg fra å kontrollere om funksjonene finnes til å spørre hvordan de feiler. Vi laget blant annet tester som starter den faktiske Express-serveren med lokale testverdier, sender uinnloggede API-kall og kontrollerer at interne repo-filer ikke publiseres. En separat test kjøres mot to syntetiske brukere i en isolert lokal database-etterligning. Disse testene er mer representative for HTTP-flyten enn bare å lete etter en bestemt kodestreng.

Vi simulerte deretter 503-feil, rate limiting (429), ugyldig KI-output og brudd i forbindelsen til en lokal OpenAI-etterligning. Appens API skal da gi kontrollerte, generiske feilkoder uten å videreformidle leverandørens interne detaljer. Det var i denne testserien vi også fant den feilaktige blokkeringen av «Hvordan». Etter rettelsene besto Quality Gate 18. november med **35 automatiske deltester og 0 funn i npm audit** på revisjonsgrenen. Dette er et historisk testbevis. Senere ble også lokal Supabase-/PostgreSQL-testing og offline-distribusjon innlemmet i kontrollkjeden. **Siste kontrollerte `main` før rapportrevisjonen**, [Quality Gate 6. desember](https://github.com/IBE160-2026/G46-nilsen/actions/runs/47665476783) på commit `681d91e`, besto alle fem jobber. Det viser at de definerte tekniske kontrollene besto, ikke at alle KI-råd er faglig korrekte.

KI følger ikke nødvendigvis beste praksis for sikkerhet, feilkontrakter eller universell utforming. Derfor har jeg prøvd å stille eksplisitte krav til blant annet tilganger, validering, kilder og bruk av tastatur. Også testene må valideres: En dårlig test kan gi feil beslutningsgrunnlag selv når den kjører uten tekniske feil.

### 6.3 Fremtidig utvikling

Et siste eksempel på en beslutning jeg tok om å begrense omfanget, er LIVE/tale. Vi har eksperimentert med norsk transkribering, blant annet problemer med «send» som ble «fem» og «hen» som ble «han». Fordi feiltranskribering kan endre innholdet i en sensitiv personalsituasjon, ligger denne funksjonen fremdeles kun på separat pilotgren og pilot-Render. Den er **ikke** en del av den ferdige produksjonsleveransen. FR-23 om mulig direkte tekstinngang er dessuten en annen hypotese enn tale og skal ikke blandes sammen med den.

En isolert test med ekte lokal Supabase Auth/PostgREST er gjennomført med syntetiske brukere. Mot slutten ble det også implementert grensesnitt for intern KI, lokalt godkjent kildemateriale og en testet offline-installasjonspakke. **Dette er ikke faktisk drift på lukket nett:** Intern modellserver, rettighetsklarert kildepakke og godkjent installasjon i målmiljøet mangler. Før eventuell ordinær bruk trengs driftskontroll, faglig vurdering og sikkerhetsgodkjenning. Se [egen IT-installasjonsveiledning](lukket-nett/README.md) og eksisterende BMAD-dokumenter.

Jeg ville prioritert uavhengig kvalitetskontroll, vedlikeholdbarhet og sikker drift framfor nye funksjoner. En viktig lærdom er å dokumentere hva som *ikke* er verifisert.

## 7. Konklusjon og læring

### 7.1 Viktigste lærdommer

1. Jeg må eie produktmålene og kunne forklare dem, selv når KI utfører mye av implementeringen.
2. Grønn test betyr at en avgrenset egenskap er kontrollert, ikke at hele systemet er godkjent.
3. Personvern, kildekritikk og sikkerhet må bygges inn tidlig.
4. Endringer må kunne spores gjennom kode, tester og begrunnede beslutninger.
5. Godt sluttprodukt er ikke det samme som flest mulig funksjoner.

### 7.2 Hva ville jeg gjort annerledes?

Jeg ville etablert Git og strukturert kravarbeid tidligere, modularisert gradvis, planlagt reelle brukerprøver før flere avanserte funksjoner og definert negative testtilfeller fra starten. Jeg ville også skilt enda tydeligere mellom brukerens produktmål og KI-assistentens forslag til teknisk løsning. Det er mitt ansvar å beslutte om ny funksjonalitet gir tilstrekkelig verdi til å forsvare ekstra sikkerhets- og vedlikeholdsarbeid.

Jeg ville etablert tydelige akseptansekriterier, små utviklingsoppgaver, code review-rutiner og avgrensninger før funksjonsomfanget ble stort. Som solostudent ville jeg også lagt opp til flere eksterne tilbakemeldinger tidligere, slik at jeg ikke ble min egen eneste vurderingsinstans.

### 7.3 Anbefalinger

Start med ett tydelig behov og en liten fungerende versjon. Bruk Git fra første dag. Be KI forklare løsninger og alternative veier, ikke bare skrive mest mulig kode. Gjennomfør negativ testing og test i faktisk nettleser. Skille mellom mock-svar, ekte KI-svar og faktiske databasetester, og vær åpen om hva hvert testnivå beviser. Ta vare på sentrale prompts, beslutninger og feilsituasjoner fortløpende; rekonstruer ikke en perfekt prosess i ettertid.

### 7.4 Personlig refleksjon (individuelt)

Som eneste student startet jeg i praksis uten erfaring med utviklingsverktøy og med svært lite kodekunnskap. Jeg opplevde ofte ChatGPT som mitt «andre gruppemedlem» – en jeg kunne spørre om alt det jeg ikke engang visste hvordan jeg skulle begynne med. Det gjorde det mulig å gå fra en idé til en fungerende applikasjon. Læringskurven var bratt, og jeg ble ofte overrasket over hvor mye som måtte læres bare for å forstå hva KI hadde gjort. Den viktigste rollen min ble å stille krav, teste det jeg så og våge å være kritisk til svarene.

Jeg er særlig opptatt av at teknologien skal gjøre vanskelige menneskelige samtaler bedre, ikke overta beslutningene. Min erfaring fra arbeidslivet hjelper meg å se slike behov, selv om jeg ennå ikke kan kode løsningen selv. Jeg merket også at jeg kunne bli utålmodig når KI foreslo nye runder med forbedringer i stedet for å fullføre den konkrete oppgaven. Etter hvert måtte jeg være tydeligere på hva som faktisk var godt nok, når vi skulle stoppe, og hvilke feil som måtte prioriteres. Mitt viktigste fremskritt er derfor ikke at jeg har blitt programmerer på et semester, men at jeg har lært å styre et KI-assistert prosjekt, stille bedre spørsmål og være mer kritisk til både forslag og testresultater. Jeg tror også at den korte avstanden mellom den som kjenner brukerbehovet og den som styrer utviklingen, er avgjørende for at teknologien skal bli nyttig i praksis.

## 8. Vedlegg (valgfritt)

- [GitHub-repo](https://github.com/IBE160-2026/G46-nilsen) – se [prosjektstatus](PROSJEKTSTATUS.md) for gjeldende leveransegren og verifiserte tester.
- [Product Brief](../product-brief.md), [PRD](bmad/PRD.md), [arkitektur](bmad/ARCHITECTURE-BMAD.md) og [Epics/Stories](bmad/EPICS-AND-STORIES-BMAD.md).
- [KI-logg](ai/AI-LOGG-SAMTALESTOTTE.md), [testplan](ai/AI-TESTPLAN.md), [testbevis](ai/TESTBEVIS-OG-DEKNING-2026-11-18.md) og [menneskelige pilotfunn](BRUKERTEST-FUNN-OG-BACKLOG.md).
- [Ekte lokal Auth/PostgREST/RLS](ai/SUPABASE-LOCAL-AUTH-E2E-2026-11-20.md), [Chrome-reise](ai/SENSOR-KJERNEFLYT-E2E-2026-11-20.md), [mobil/PDF](ai/MOBIL-PRINT-REFLEKSJON-2026-11-20.md).
- [Teknisk CSS-/app-/serverrevisjon](TEKNISK-REVISJON-CSS-APP-SERVER-2026-11-18.md).

**Før innlevering:** Kontroller at studentopplysninger, eget språk, kildehenvisninger, personlig vurdering og alle faktiske forhold stemmer. Valg av endelig Git-commit og Canvas-frist må bekreftes. Status for repo og tester er samlet i [prosjektstatus](PROSJEKTSTATUS.md); ingen ny utviklingsrunde er nødvendig bare for å fullføre rapporten.

**Ordantall:** Regnes ved siste eksport etter skolens definisjon. Rapportmalen angir forventet 3000–5000 ord avhengig av gruppestørrelse og kompleksitet. Teksten er fortsatt et utkast inntil personlig godkjenning.
