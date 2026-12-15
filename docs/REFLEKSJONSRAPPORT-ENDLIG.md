# Refleksjonsrapport – Programmering med KI

**Emne:** IBE160 Programmering med KI, høsten 2026  
**Gruppenavn:** G46 – Samtalestøtte  
**Gruppemedlemmer:** Én student  
**Student:** [Fyll inn studentopplysninger før WISEflow-innlevering]  
**Dato:** 10.12.2026


## 1. Gruppeinformasjon

Jeg har vært alene i gruppen gjennom prosjektet. Det betyr at jeg har bestemt hva jeg ville lage, prioritert oppgavene og tatt avgjørelsene underveis. Samtidig har jeg ikke opplevd å jobbe helt alene. ChatGPT har vært en slags samarbeidspartner, eller mitt «andre gruppemedlem», gjennom store deler av prosessen. Forskjellen er selvfølgelig at KI ikke er et menneske som deler ansvaret eller har egne interesser i prosjektet. Likevel har samarbeidet vært så omfattende at det har påvirket både arbeidsmåten min og resultatet.

Rapporten handler derfor først og fremst om hvordan det var å utvikle en applikasjon med KI som samarbeidspartner, uten en vanlig prosjektgruppe rundt meg.

## 2. Utviklingsprosessen



### 2.1 Oversikt over prosjektet

Jeg har selv erfaring som leder med personalansvar, og det var denne erfaringen som ga meg ideen til Samtalestøtte. Det er mye en ny leder skal lære, men etter min erfaring får de vanskelige samtalene liten plass i utdanning og opplæring sammenlignet med hvor krevende de kan være i praksis. Man kan ha lært om ledelse og ansvar uten å ha øvd på hvordan man faktisk tar opp et vanskelig tema med et annet menneske. For en ny leder kan derfor overgangen fra teori til virkelighet bli bratt.

Jeg tror også vi har svært ulike forutsetninger for slike samtaler. Noen har en naturlig evne til å skape god dialog, stille de riktige spørsmålene og møte vanskelige reaksjoner. Andre må lære og øve på dette. Det betyr ikke at de nødvendigvis er dårligere ledere, men at samtalekompetanse, som annen kompetanse, kan utvikles. Jeg ønsket derfor å lage et lavterskelverktøy som kunne gi støtte både til den som er usikker, og til den som bare vil forberede seg litt bedre.

Tanken var at lederen skulle kunne beskrive en situasjon med egne ord og få hjelp til å forberede seg, øve og følge opp. KI skulle bidra med forslag til formuleringer og spørsmål, men ikke ta avgjørelser på vegne av lederen. Særlig ønsket jeg at brukeren skulle kunne øve i forkant, i stedet for at den første gangen man prøver å finne ordene, er når medarbeideren allerede sitter foran en.

Jeg hadde en ganske tydelig idé om hva jeg ønsket at løsningen skulle gjøre, men svært begrenset erfaring med programmering. Jeg kjente ikke verktøyene godt nok til å kunne bygge applikasjonen selv. Uten KI ville dette prosjektet rett og slett ikke vært mulig for meg innenfor ett semester. Det er en viktig forskjell mellom dette prosjektet og et prosjekt der KI bare brukes til å gjøre en allerede erfaren programmerer litt raskere.

### 2.2 Arbeidsmetodikk

I starten jobbet jeg ganske impulsivt. Jeg beskrev en funksjon, fikk et forslag fra KI, prøvde det og sa hva jeg likte eller ikke likte. Det var motiverende å se at noe som først bare var en idé, ganske raskt kunne vises som en fungerende applikasjon. Når jeg oppdaget noe jeg ville endre, kunne jeg ta det med en gang. Jeg trengte ikke å forklare ideen til en utvikler, avtale et møte eller vente på at andre skulle få tid.

Ulempen var at jeg også kunne ombestemme meg hele tiden. Det som begynte med et forholdsvis enkelt verktøy, fikk stadig flere funksjoner. KI var ofte svært villig til å foreslå nye muligheter. Det er morsomt når man utvikler, men ikke alltid klokt. Flere funksjoner betyr mer kode, flere sammenhenger som kan gå galt, og mer dokumentasjon som må holdes oppdatert.

Etter hvert oppdaget jeg at jeg måtte bli bedre til å stille krav. «Fiks dette» var ikke nødvendigvis en god instruksjon. KI kunne rette akkurat det den oppfattet som problemet, samtidig som andre deler av løsningen ble påvirket. Jeg begynte derfor å forklare mer presist hva som skulle endres, hva som ikke skulle endres, og hvordan jeg ville kontrollere resultatet. Jeg lærte også at det noen ganger var bedre å si nei til et forslag enn å bygge videre på det bare fordi KI hadde kommet med det.

Jeg trivdes med å jobbe alene. Jeg kunne arbeide når jeg hadde lyst og anledning, også på tidspunkt som ville vært upraktiske i en vanlig gruppe. Jeg slapp å vente på andre, fordele oppgaver eller diskutere små detaljer som jeg hadde sterke meninger om. Jeg kunne teste et forslag, forkaste det og prøve på nytt uten å bruke noen andres tid. Det ga stor fleksibilitet og eierskap til prosjektet.

Det er samtidig litt av problemet. Når man er alene, får man i stor grad viljen sin. Ingen andre i gruppen trenger å overbevises. Ingen sier automatisk at en idé kanskje er unødvendig, at noe er godt nok, eller at vi bør prioritere annerledes. KI kan komme med innvendinger hvis jeg ber om dem, men den kan også være veldig imøtekommende. Jeg tror derfor det er en risiko for at prosjektet blir mindre nyansert enn det ville blitt i en gruppe med flere mennesker og ulike meninger.

Jeg fikk riktignok tilbakemeldinger gjennom brukertesting, og de var nyttige nettopp fordi andre kunne reagere på ting jeg hadde vent meg til. Men under den daglige utviklingen savnet jeg av og til en uavhengig samarbeidspartner som kunne utfordre prioriteringene mine uten å måtte bli bedt om det. Jeg tror en menneskelig medstudent kunne ha stoppet meg tidligere i noen av de mange forbedringsrundene.

### 2.3 Teknologi og verktøy

Samtalestøtte er utviklet med HTML, CSS og JavaScript i frontend, Node.js/Express i backend og Supabase/PostgreSQL for innlogging og historikk. Jeg brukte ChatGPT aktivt til utvikling, VS Code som arbeidsmiljø og Git/GitHub til versjonshåndtering. Render ble brukt til utprøving av en nettbasert versjon. Etter hvert tok jeg også i bruk prinsipper fra BMAD, kravdokumentasjon og automatiske tester.

### 2.4 Utviklingsfaser

Prosjektet startet før jeg hadde full kontroll på Git og før BMAD-arbeidsmåten var etablert. Product Brief, PRD, arkitektur og oppgaver ble tydeligere etter hvert. Jeg vil ikke fremstille prosessen som om vi fulgte en perfekt plan fra første dag. For meg var det omvendt: Jeg forsto gradvis hvorfor planlegging, versjonshåndtering og avgrensede oppgaver er viktige, nettopp fordi jeg først hadde erfart hvor uoversiktlig det kan bli uten dem.

Noe av det mest overraskende var at selve utviklingen ofte opplevdes relativt rett frem. Jeg beskrev hva jeg ville ha, KI laget et forslag, og jeg vurderte hvordan det fungerte. Det betydde ikke at koden var enkel, men at det var mulig for meg å styre utviklingen gjennom behov og tilbakemeldinger uten å beherske programmeringsspråket.

## 3. Utfordringer og løsninger



### 3.1 Tekniske utfordringer

Et annet godt eksempel på KI sine begrensninger var oppryddingen i koden. Etter hvert ble noen filer veldig store. Jeg ba om å få dem delt opp, redusert og ryddet, ikke bare pyntet litt på. Vi jobbet med dette i mange runder. Det ble gjort reelle forbedringer, blant annet ved å fjerne overflødige CSS-regler og flytte deler av JavaScript-koden til egne moduler. Likevel var de største filene fortsatt store.

Det irriterte meg at KI kunne forklare svært godt hvorfor koden burde ryddes, uten å klare å gjennomføre hele oppryddingen slik jeg ønsket. Ofte fikk jeg mindre endringer enn jeg hadde bedt om. Noen ganger var det gode grunner til å være forsiktig, fordi en større omskriving kunne ødelegge funksjoner som allerede virket. Andre ganger opplevde jeg ganske enkelt at KI ikke fikk til det den foreslo. Jeg synes det er viktig å skille mellom de to forklaringene.

Jeg sitter igjen med inntrykket av at KI er flinkere til å legge til enn til å rydde bort. Det kan gjøre prosjekter større og mer kompliserte enn de trenger å være. Hadde jeg startet på nytt, ville jeg lagt mer vekt på en enkel struktur fra begynnelsen og stilt tydeligere krav til hvor store filer og moduler burde få bli. Og jeg ville ikke akseptert «nå er det ryddet» uten å se hva som faktisk var blitt mindre eller mer oversiktlig.

### 3.2 Samarbeidsutfordringer

En fordel jeg ikke hadde forventet å sette så stor pris på, var hvor direkte jeg kunne være. Med et menneske ville jeg tenkt mer over hvordan jeg formulerte kritikk, og jeg ville vært opptatt av å opprettholde en god samarbeidsrelasjon. Med KI kunne jeg skrive rett ut at noe var feil, at et forslag var dårlig, eller at den måtte høre etter. Jeg kunne også bli ganske utålmodig uten å bekymre meg for å såre noen. Det har vært befriende, og det har gjort det lett å gi raske tilbakemeldinger.

Samtidig er ikke dette bare en fordel. Når jeg blir irritert og skriver en kort, krass beskjed, blir ikke instruksjonen nødvendigvis bedre. KI trenger en presis beskrivelse av problemet, ikke bare en tydelig beskjed om at jeg er misfornøyd. Det lærte jeg flere ganger. Jeg kunne føle at jeg hadde vært veldig klar, mens KI likevel gjorde noe annet enn det jeg hadde tenkt.

Jeg tror også det er en fare ved at KI alltid er tilgjengelig og aldri blir lei av meg. Jeg kan fortsette å endre, justere og diskutere lenge etter at en menneskelig samarbeidspartner kanskje ville sagt: «Nå er dette godt nok.» Fleksibiliteten kan gjøre at jeg bruker mer tid enn nødvendig. Et vanlig gruppearbeid ville hatt flere praktiske begrensninger, men noen slike begrensninger kan faktisk være sunne.

### 3.3 KI-spesifikke utfordringer

Det jeg opplevde som mest krevende, var å holde dokumentasjonen riktig. Endret vi funksjonaliteten, kunne både PRD, arkitektur, testbeskrivelser, KI-logg og andre dokumenter bli utdatert. KI kunne hjelpe med å oppdatere dem, men det ble også enda en ting jeg måtte kontrollere. Jeg erfarte at det er lett å produsere mer tekst og mer kode, og langt vanskeligere å holde alt kort, oversiktlig og i samsvar med virkeligheten.

Dette var spesielt frustrerende mot slutten, da jeg ønsket å bli ferdig. Jeg kunne få beskjed om at prosjektet var klart, for så å oppdage at vi fortsatt hadde noe å rette eller samordne. Jeg lærte at «ferdig» ikke bare kan bety at KI mener alt ser bra ut. Jeg måtte etterspørre konkrete kontroller og vite hva som faktisk var undersøkt.

## 4. Kritisk vurdering av KI sin påvirkning



### 4.1 Fordeler med KI-assistanse

Den største fordelen var at KI gjorde prosjektet mulig. Jeg fikk hjelp med programmering, forklaringer, feilsøking og tekniske valg som jeg ellers ikke ville visst hvor jeg skulle begynne med. Når jeg møtte en feil, kunne jeg spørre med én gang. Når jeg ikke forsto et begrep, kunne jeg be om en enklere forklaring. Det senket terskelen for å prøve ut ideer og ga meg tro på at jeg faktisk kunne gjennomføre prosjektet.

En annen fordel var at løsningen kunne tilpasses svært tett til mine egne ønsker. I et ferdig program må man ofte tilpasse arbeidsmåten sin til produktet. Her kunne jeg prøve å gjøre det motsatte. Jeg kunne justere både arbeidsflyt, formuleringer og små detaljer til det fungerte slik jeg ønsket. Jeg opplevde at avstanden mellom den som kjenner behovet, og den som lager løsningen, nesten forsvant. Det er kanskje det som imponerte meg mest.

KI var også en tilgjengelig diskusjonspartner. Jeg kunne stille spørsmål jeg kanskje hadde vært redd for var dumme i en vanlig gruppe, og jeg kunne be om samme forklaring flere ganger. Det gjorde læringen mindre avhengig av at noen andre hadde tid og tålmodighet.

### 4.2 Begrensninger og ulemper

Det samme som gjorde samarbeidet enkelt, gjorde det også vanskeligere å holde igjen. KI kunne være enig med meg, foreslå enda en funksjon eller bekrefte at et valg var fornuftig. Jeg måtte selv huske å spørre etter motargumenter. Det er ikke det samme som å diskutere med et menneske som har egne erfaringer, preferanser og kanskje en helt annen forståelse av problemet.

Jeg tror derfor at en av de største farene er at KI kan forsterke mine egne tanker i stedet for å utfordre dem. Hvis jeg er veldig opptatt av en detalj, kan vi bruke mye tid på akkurat den. En menneskelig gruppe kunne kanskje ha løftet blikket og sagt at dette ikke var det viktigste. Når jeg både er bestiller, bruker og den som til slutt godkjenner løsningen, er det lett å bli litt blind for egne valg.

En annen ulempe er at et overbevisende svar fra KI kan høres mer sikkert ut enn det er grunnlag for. Jeg har flere ganger erfart at noe som ble presentert som løst, måtte undersøkes på nytt. Dette gjelder både kode og dokumentasjon. Jeg måtte lære å stille kontrollspørsmål og noen ganger være skeptisk til en tilsynelatende ryddig forklaring.

### 4.3 Sammenligning: med og uten KI

Dessuten har jeg blitt avhengig av KI på områder jeg ikke selv behersker. Jeg kan nå langt mer om Git, API-er og hvordan en applikasjon henger sammen enn da jeg startet, men jeg kan fortsatt ikke sette meg ned og skrive tilsvarende kode alene. Jeg har lært mye om å styre en utviklingsprosess, men det er ikke det samme som å ha blitt en erfaren programmerer. Det er viktig for meg å være ærlig om.

I et tradisjonelt prosjekt ville jeg vært helt avhengig av at noen med teknisk kompetanse oversatte ideene mine til kode. Her kunne jeg bruke mesteparten av energien på å avgjøre hva løsningen skulle gjøre og om den fungerte for brukeren. Jeg ble på mange måter en kravstiller og kvalitetskontrollør mer enn en programmerer.

### 4.4 Samlet vurdering

Det ga meg en nyttig erfaring: Fagkunnskap og kjennskap til brukerens behov kan ha stor verdi i utvikling, også når man ikke kan skrive koden selv. Men det innebærer et ansvar for å forstå nok til å oppdage feil og stille gode spørsmål. Hvis jeg bare godtar forslagene fra KI, mister jeg fort styringen over mitt eget prosjekt.

## 5. Etiske implikasjoner



### 5.1 Ansvar og eierskap

Det finnes dessuten et etisk spørsmål i selve arbeidsmåten: Hvem har ansvaret når KI skriver store deler av koden? Jeg mener ansvaret fortsatt ligger hos meg som har bestilt og godkjent løsningen. Jeg kan ikke skylde på KI dersom noe er feil. Samtidig må jeg være åpen om at jeg har fått omfattende hjelp, og at jeg ikke fullt ut behersker alle tekniske detaljene.

### 5.2 Transparens

Jeg mener det er riktig å være åpen om hvor stor del av utviklingen KI har bidratt til. Git-historikken og prosjektdokumentene viser mye av prosessen, men ikke alle de tidlige samtalene. Jeg vil ikke gi inntrykk av at jeg har skrevet koden alene eller at vi fulgte en perfekt plan fra starten.

### 5.3 Påvirkning på læring og kompetanse

KI har gitt meg en inngang til et fagområde jeg ellers ikke ville mestret på samme tid. Samtidig kan det være lett å la KI gjøre det tekniske arbeidet uten å forstå det. Jeg ønsker derfor å bli bedre på grunnleggende programmering, selv om jeg først og fremst har lært å beskrive behov, prioritere og vurdere resultatet.

### 5.4 Arbeidsmarkedet

Jeg tror KI gjør det enklere for mennesker med fagkunnskap å utvikle løsninger på egne problemer. Det betyr ikke at programmerere blir overflødige: Jo mer sammensatt løsningen blir, desto tydeligere blir behovet for folk som forstår arkitektur, sikkerhet og vedlikehold.

### 5.5 Datasikkerhet og personvern

Jeg har vært opptatt av at et verktøy for vanskelige medarbeidersamtaler skal hjelpe mennesker, ikke vurdere dem på egen hånd. En leder kan lett komme til å stole for mye på et svar som høres profesjonelt ut. Derfor har jeg ønsket at Samtalestøtte skal støtte forberedelse og refleksjon, og ikke konkludere om skyld, diagnoser eller andre sensitive forhold.

Personvern har også vært sentralt. Brukeren kan komme til å skrive om faktiske ansatte, og det er ikke informasjon som uten videre bør sendes til en ekstern KI-tjeneste. Jeg ville derfor at løsningen skulle oppfordre til å beskrive situasjoner uten navn og samtidig bevare nok kontekst til at rådene ble nyttige. Vi erfarte at automatiske navnekontroller både kan overse opplysninger og stoppe helt vanlige ord. Dette minnet meg om at tekniske sikkerhetstiltak må vurderes kritisk; de er ikke en garanti i seg selv.

Jeg tror også vi må være oppmerksomme på KI sin tendens til å være imøtekommende. En samtalepartner som sjelden protesterer, er behagelig å jobbe med, men gir ikke nødvendigvis de beste beslutningene. Å bruke KI ansvarlig handler derfor ikke bare om å kontrollere tekniske feil, men også om å sørge for at egne antakelser faktisk blir utfordret.

## 6. Teknologiske implikasjoner



### 6.1 Kodekvalitet og vedlikehold

Samtidig viser prosjektet mitt hvorfor teknisk kompetanse fortsatt er nødvendig. Når kodebasen vokser, er det ikke nok å kunne beskrive ønsket resultat. Noen må også forstå hvordan endringene påvirker helheten, hvordan programmet kan vedlikeholdes, og hvordan sikkerhet og kvalitet skal ivaretas. Vi gjennomførte både automatiserte kontroller og manuelle vurderinger, men det viktigste jeg lærte av testingen var ikke bestemte testtall. Det var at en test bare undersøker det den faktisk er laget for å undersøke. Selv om en test blir grønn, trenger ikke brukeropplevelsen eller rådene å være gode.

### 6.2 Standarder og beste praksis

Jeg har brukt prosjektet til å lære hvorfor mindre oppgaver, versjonshåndtering og tydelige krav er nyttige. Dette er ikke bare tekniske rutiner. De gjør det mulig for meg å se hva som er endret, stille spørsmål og komme tilbake til en fungerende løsning når et KI-forslag ikke virker. Hadde jeg forstått dette tidligere, tror jeg vi kunne spart mange runder med retting og opprydding.

### 6.3 Fremtidig utvikling

Teknologien har gjort det mulig å utvikle noe som tidligere ville krevd en annen kompetanse og sannsynligvis en større gruppe. Jeg tror dette åpner muligheter for mennesker som kjenner et problem godt, men som ikke er programmerere. De kan komme mye nærmere utviklingen av løsningen de selv trenger.

Det er også en viktig avgrensning mellom en studentprototype og et system som kan brukes i en virksomhet. Jeg har forsøkt å dokumentere denne forskjellen, uten å fremstille teknisk tilrettelegging som det samme som en ferdig driftsløsning. Mitt mål i dette prosjektet har vært å utforske mulighetene og lære av prosessen, ikke å påstå at KI kan erstatte faglig eller teknisk kontroll.

## 7. Konklusjon og læring



### 7.1 Viktigste lærdommer

Jeg er stolt av at jeg har klart å utvikle Samtalestøtte fra en idé til en fungerende applikasjon. Samtidig er det ikke nødvendigvis de mange funksjonene som har lært meg mest. Det er erfaringen av å måtte styre KI, være kritisk, ombestemme meg og finne ut når det var på tide å stoppe.

Det kanskje viktigste jeg har lært, er at en samarbeidspartner ikke bare skal hjelpe meg å få viljen min. En god samarbeidspartner skal også utfordre meg. KI kan gjøre det hvis jeg ber om det, men den daglige motstanden og de andre perspektivene som en menneskelig gruppe kunne gitt meg, kommer ikke av seg selv.

### 7.2 Hva ville dere gjort annerledes?

Jeg ville startet med en enklere løsning og vært strengere på hvilke funksjoner som faktisk var nødvendige. Jeg ville brukt Git og en tydeligere prosjektstruktur fra begynnelsen, ikke fordi det er pent å ha orden, men fordi det ville gjort endringene lettere å kontrollere. Jeg ville også bedt KI om flere motargumenter og vurdert å få en uavhengig person til å utfordre de største produktvalgene underveis.

Til slutt ville jeg satt tydeligere grenser for når prosjektet skulle være ferdig. Med KI er det nesten alltid mulig å ta «bare én forbedring til». Det betyr ikke at man bør gjøre det.

### 7.3 Anbefalinger

Mitt råd til andre er å starte enkelt, dokumentere viktige valg fra begynnelsen og stille konkrete krav når KI får oppgaver. Be ikke bare om løsninger, men også om motargumenter. Bruk mennesker som testere og diskusjonspartnere når det er mulig, særlig for å utfordre det man selv har blitt vant til.

### 7.4 Personlig refleksjon (individuelt)

For meg har det vært spesielt lærerikt å oppdage hvor mye jeg kan styre uten å kunne programmere selv, og hvor lett det samtidig er å bli for sikker på egne ideer. Det er fremdeles uvant å være den som må ta ansvar for tekniske valg jeg ikke fullt ut kan etterprøve alene. Det har gjort meg mer bevisst på forskjellen mellom å få et resultat jeg liker, og å vite at det er et godt resultat.

## 8. Vedlegg (valgfritt)

Den tekniske gjennomføringen, kravene og kontrollene er dokumentert i [GitHub-repoet](https://github.com/IBE160-2026/G46-nilsen), blant annet i [PRD](https://github.com/IBE160-2026/G46-nilsen/blob/main/docs/bmad/PRD.md), [KI-loggen](https://github.com/IBE160-2026/G46-nilsen/blob/main/docs/ai/AI-LOGG-SAMTALESTOTTE.md) og [testoversikten](https://github.com/IBE160-2026/G46-nilsen/blob/main/docs/TESTBEVIS-OVERSIKT.md). Rapporten vektlegger derfor erfaringene og vurderingene mine fremfor å gjenta den tekniske dokumentasjonen.