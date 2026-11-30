# Godkjent offline-kildepakke – dataformat

**Denne filen beskriver et implementert grensesnitt, ikke allerede nedlastede kilder.** Originalfilene i `offline-data/source-snapshots` er bevismateriale, men **rå HTML/PDF blir aldri automatisk sendt til KI som rettskilde**.

Etter tillatelse og kontroll av hver kildes tekst opprettes et internt arbeidsområde med:

```text
offline-data/approved-source-package/
├── manifest.json
└── documents/
    ├── source001.txt
    └── ...
```

Eksempel `manifest.json`:

```json
{
  "schemaVersion": 1,
  "documents": [
    {
      "id": "EKSEMPEL_GODKJENT_KILDE_ID",
      "file": "source001.txt",
      "sha256": "ERSTATT_MED_64_HEX_TEGN_FRA_SHA256_AV_FIL",
      "rightsCleared": true,
      "contentReviewed": true,
      "reviewer": "Identifikator for faglig godkjenner",
      "reviewedAt": "2026-11-30",
      "sourceVersion": "Dokumentversjon eller rettslig gyldighetsdato"
    }
  ]
}
```

Kilde-ID må finnes i de 167 registrerte oppføringene. `sha256` er nøyaktig SHA-256 over innholdet i UTF-8-`.txt`-filen. Gjennomgangen må bekrefte lovlig lokal bruk, korrekt utgave, faktiske utdrag og faglig betydning. En generert PDF- eller HTML-tekst bør ikke godkjennes uten menneskelig kontroll. Ikke angi `contentReviewed:true` uten faktisk gjennomgang.

Sett `INTERNAL_SOURCE_PACKAGE_DIR=/intern/sti/approved-source-package`. Applikasjonen leser pakken ved oppstart og avviser ugyldige ID-er, feil filnavn, manglende godkjenning og kontrollsumavvik. Med tom eller ikke-konfigurert pakke brukes **ingen** registrerte eksterne URL-er som dokumenterte offline-kilder. Godkjente utdrag kan hentes deterministisk blant allerede utvalgte kandidater og legges til KI-prompten med rett kilde-ID. Innføringen gir **lokal tekstgjenfinning**, ikke semantisk vektorsøk eller en full RAG-arkitektur.

Et utvalg med 167 oppføringer i registeret er fortsatt **ikke** 167 innholdsgodkjente dokumenter. Før faktisk drift må man ha kontroll på manglende kilder, gyldighet, systemets håndtering av senere regelendringer og en faglig attestert komplett pakke. Automatisk intern test kan verifisere teknisk kontrollsum og ruting, men ikke juridisk korrekthet.


## Kontroll før intern utrulling

Kjør `npm run offline:preflight` med intern konfigurasjon. Den leser alle 167 registrerte kilder og rapporterer nøyaktig hvilke som mangler godkjent, kontrollsumverifisert lokalt dokument. Den avslutter med feilstatus når noe mangler. **Et grønt preflight-resultat erstatter ikke test med den faktiske lokale KI-en, autentisering, formell sikkerhetsgodkjenning eller faktisk blokkert ekstern nettverkstrafikk.**
