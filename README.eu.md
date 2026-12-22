# Listly

[English](README.md) · [Español](README.es.md) · [Català](README.ca.md) · [Galego](README.gl.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Italiano](README.it.md)

**Listly** egunerokorako zerrenda-kudeatzaile local-first bat da. Ahal adina zerrenda sortu — erosketa, zereginak, ekipajea, despentsa — kolekzioetan antolatu, eta elementuak markatu aurrera egin ahala. Zerrendak kontrol-zerrenda soilak izan daitezke, edo elementu bakoitzeko zenbateko bat eta kantitate bat erregistratzen dituzten zerrenda numerikoak, guztira metatua barne.

Dena **gailuan** exekutatzen da: zure datuak tokiko SQLite datu-basean bizi dira (sql.js + IndexedDB webean), ezer ez da zure telefonotik ateratzen, eta ez da konturik edo harpidetzarik behar.

| | |
|---|---|
| **Plataformak** | iOS, Android eta Web |
| **Bertsioa** | 1.4.0 |
| **Hizkuntzak** | Ingelesa, Gaztelania, Katalana, Galiziera, Euskara, Frantsesa, Alemana, Portugesa eta Italiera |
| **Datuak** | % 100 lokalak (SQLite natiboan, sql.js + IndexedDB webean) |
| **Gaiak** | Iluna, Argia eta Automatikoa (sistema jarraitzen du) |

## Funtzioak

- **Zerrendak** — ahal adina zerrenda sortu, bakoitza bere ikono eta kolorearekin, eta aukeratu bi zerrenda motaren artean: **Estandarra** (kontrol-zerrenda) edo **Numerikoa**, elementu bakoitzeko zenbateko batekin eta kantitate batekin.
- **Elementuak** — elementuak azkar gehitzen dira beheko barratik, markatu, eta ireki elementu bat **ohar** bat edo **argazki** bat gehitzeko (galeria plataforma guztietan, kamera iOS eta Android-en).
- **Zerrenda numerikoak** — esleitu elementu bakoitzari zenbateko bat eta kantitate bat; zerrendaren goiburukoak **balioaren aurrerapen-barra** bat (beti ikusgai, adib. `3.20 / 22.17 · 14.43 %`) erakusten du, eta elementu bakoitzak bere lerro-totala (zenbatekoa × kantitatea). Elementu baten zenbatekoa hutsik edo `0.00` denean ukitzean eremua husten da, prezioa zuzenean idatzi ahal izateko; kantitatea botoiekin edo teklatuarekin doitu eta **kalkulagailu** integratua erabili batuketa azkarretarako.
- **Kolekzioak** — zerrendak kolekzio (karpeta)etan multzokatu, hala nola *Etxea* edo *Lana*, eta arrastatu zerrenda bat kolekzio baten gainera hara eramateko.
- **Arrastatu eta jaregin** — berrantolatu zerrendak eta elementuak luze sakatuta eta arrastatuta; `position` zutabe baten bidez gordetzen da.
- **Blokeatutako zerrendak** — babestu zerrenda bat pasahitz batekin; bere elementuak **gailuan** zifratzen dira AES-256-GCM-rekin. Pasahitza ahazten baduzu, ez dago berreskuratzerik.
- **Bikoiztu, kopiatu eta batu** — bikoiztu zerrenda oso bat, kopiatu zerrenda bat oharrekin edo hauek gabe, kopiatu hautatutako elementuak beste zerrenda batera, edo batu elementuak beste zerrenda batean. Zerrenda numeriko bat kopiatzean elementu bakoitzaren zenbatekoa × kantitatea = totala eta Guztira/Eginda baturak ere sartzen dira.
- **Ordenatzea** — ordenatu zerrenda bat eskuz, izenaren arabera edo elementu bakoitza gehitu zen unekoaren arabera, gorantz edo beherantz.
- **Hautapen modua** — sartu hautapen moduan goiburutik ikusgai dagoen guztia **Hautatu guztiak / Deshautatu guztiak** botoiarekin hautatzeko, eta elementuak, zerrendak, kolekzioak edo argazkiak blokean ezabatzeko; hautapenak eta «hautatu guztiak» ekintzak ikusgai dagoen multzo iragazian soilik eragiten dute.
- **Bilaketa** — iragazi zerrendak, kolekzioak, elementuak eta argazkiak goiburuko bilaketatik; termino anitzeko kontsultak zerrenda-izenetan eta elementu-izenetan bat datoz, eta eremuko ezabatzeko botoiak kontsulta garbitzen du bilaketa itxi gabe.
- **Argazki-biblioteka** — arakatu elementu guztien argazkiak kolekzio eta zerrendaren arabera, tamaina osoaren eta babeskopiaren erabileraren laburpenarekin, erreferentzia hautsiak garbitzea, bilaketa, jabe partekatuak, pantaila osoko ikuslea eta bloke-hautapena/ezabaketa.
- **Ezarpenak** — gaia, testu-tamaina, hizkuntza, **Diru-formatua** (moneta eta dezimal bereizlea), pantaila bakoitzeko diseinuak (sareta edo errenkadak) eta zerrenda mota bakoitzeko eremu aukerakoak (oharrak eta argazkiak elementuaren ikuspegian eta edizio-pantailan).
- **Babeskopia** — esportatu eta inportatu JSON fitxategi bat, tamaina aldatuetako argazkiak eta kriptatutako kutxazainak barne (100 MB arte), ezabaketa osoa eta fabrikako berrezarpena babestutako ekintzekin.
- **Metadatuak** — edizio-inprimakiek zerrenden, kolekzioen eta elementuen sorrera- eta eguneratze-datak erakusten dituzte.

## Pantaila-argazkiak

![Hasierako pantaila](images/screenshots/v1.4.0-01-a-home-empty.png)<br>*Hasierako pantaila, kolekzio edo zerrendarik oraindik ez dagoenean.*<br><br>
![Hasiera datuekin](images/screenshots/v1.4.0-01-b-home.png)<br>*Hasiera bi kolekziorekin eta zerrenda solteekin, kolekzio bakoitzaren aurrerapenarekin.*<br><br>
![Alboko menua](images/screenshots/v1.4.0-02-hamburger.png)<br>*Alboko menua Hasiera, Kolekzioak, Zerrendak, Argazkiak eta Ezarpenekin — eta apparen bertsioa behean.*<br><br>
![Zerrenda sortu](images/screenshots/v1.4.0-03-create-list-v2.png)<br>*Zerrenda sortu: izena, mota (Estandarra edo Numerikoa), ikonoa eta kolorea.*<br><br>
![Zerrenda-xehetasuna](images/screenshots/v1.4.0-04-a-list-detail.png)<br>*Zerrenda estandar bat, markatutako elementuekin, oharrekin, argazki batekin, ordena-kontrolarekin eta lote-ekintzekin — goiburukoa finko mantentzen da korritzen duzunean.*<br><br>
![Zerrenda numerikoa](images/screenshots/v1.4.0-04-b-numeric-list.png)<br>*Zerrenda numeriko bat balioaren aurrerapen-barra batekin, lerro-totalekin eta zenbateko/kantitate errenkadarekin.*<br><br>
![Zerrenda editatu](images/screenshots/v1.4.0-05-edit-list-v2.png)<br>*Zerrenda editatzeko pantaila: izena, mota, ikonoa eta kolorea aldatu, eta zerrenda kolekzio batera eraman.*<br><br>
![Gehitu elementua zabalik](images/screenshots/v1.4.0-06-a-add-item-expanded-v2.png)<br>*Gehitzeko barra zabaldua, elementu berriari oharra eta argazkiak eransteko.*<br><br>
![Elementua editatu](images/screenshots/v1.4.0-06-b-item-edit-v2.png)<br>*Elementu bat editatzen: bi lerroko izena, oharra eta argazkiak.*<br><br>
![Zerrendak](images/screenshots/v1.4.0-07-a-lists.png)<br>*Zerrenden pantaila, kolekzio-egozpena eta zerrendako aurrerapena erakutsita.*<br><br>
![Kolekzioak](images/screenshots/v1.4.0-07-b-collections.png)<br>*Kolekzioen pantaila.*<br><br>
![Kolekzio-xehetasuna](images/screenshots/v1.4.0-07-c-collection-detail.png)<br>*Kolekzio bat bere kide diren zerrendekin.*<br><br>
![Zerrendaren ekintzak](images/screenshots/v1.4.0-07-d-list-actions.png)<br>*Zerrendaren ekintzen menua: elementuak beste zerrenda batera kopiatu, kolekzio batera eraman, batu, bikoiztu edo zerrenda ezabatu.*<br><br>
![Argazki-biblioteka](images/screenshots/v1.4.0-07-e-photos.png)<br>*Argazkiak: liburutegiaren laburpena, kolekzio/zerrenda bandak eta argazki-miniatureak.*<br><br>
![Zerrenda blokeatu](images/screenshots/v1.4.0-08-a-lock-list.png)<br>*Zerrenda bat pasahitz batekin blokeatzea.*<br><br>
![Blokeatutako zerrenda](images/screenshots/v1.4.0-08-b-locked-list.png)<br>*Blokeatutako zerrenda bat, pasahitzaren zain.*<br><br>
![Hautapen modua](images/screenshots/v1.4.0-09-select-mode.png)<br>*Hautapen modua beheko ekintza-barrarekin.*<br><br>
![Ezarpenak](images/screenshots/v1.4.0-10-a-settings.png)<br>*Ezarpenak: Itxura, Eskualdea, Pertsonalizazioa eta Datuak.*<br><br>
![Itxura-ezarpenak](images/screenshots/v1.4.0-10-b-appearance.png)<br>*Itxura: gaia eta testu-tamaina.*<br><br>
![Eskualde-ezarpenak](images/screenshots/v1.4.0-10-c-regional.png)<br>*Eskualde-ezarpenak: hizkuntza.*<br><br>
![Hizkuntza-hautatzailea](images/screenshots/v1.4.0-10-d-language.png)<br>*Hizkuntza-hautatzailea, bederatzi hizkuntzekin eta haien banderekin.*<br><br>
![Moneta-hautatzailea](images/screenshots/v1.4.0-10-e-currency-picker.png)<br>*Moneta-hautatzailea: erabilgarri dauden moneta guztiak beren ikurrarekin, bilaketarekin.*<br><br>
![Pertsonalizazio-ezarpenak](images/screenshots/v1.4.0-10-f-personalization.png)<br>*Pertsonalizazioa: pantaila bakoitzeko diseinuak eta zerrenda mota bakoitzeko eremu aukerakoak.*<br><br>
![Datu-ezarpenak](images/screenshots/v1.4.0-10-g-data.png)<br>*Datuak: esportatu/inportatu eta ezabaketa eta berrezarpen babestutako ekintzak.*<br><br>

## Teknologiak

| Geruza | Teknologia |
|---|---|
| Framework | React Native Expo-rekin (SDK 57) |
| Hizkuntza | TypeScript |
| Nabigazioa | React Navigation (Stack + Drawer) |
| Ikonoak | @expo/vector-icons (Ionicons) |
| Arrastatu eta jaregin | react-native-sortables |
| Kolore-hautatzailea | reanimated-color-picker |
| Zifratzea | quick-crypto (AES-256-GCM blokeatutako zerrendetarako) |
| Iraunkortasuna | SQLite (expo-sqlite) natiboan, sql.js (WASM) + IndexedDB webean |
| ORM | Drizzle ORM (query builder `DatabaseHandle` partekatu baten gainean) |
| Balidazioa | Zod eskemak gordetako errenkaden egia-iturri bakarra gisa |
| Web | react-native-web |
| Egoera | Context API (AppContext + ConfigContext + ToastContext) |
| Argazkiak | expo-image-picker, expo-image-manipulator, expo-file-system |
| Babeskopia | expo-sharing, expo-document-picker, listly-share modulu lokala |
| i18n | Sistema propioa (en, es, ca, gl, eu, fr, de, pt, it) |

## Garapena

Atal hau laguntzaileentzat da, eta appa exekutatu, fork egin edo zabaldu nahi duenarentzat.

### Eskakizunak

- Node.js 20+ (Node 24 gomendatzen da)
- npm
- Android emuladore aukerako bat (`android/` karpeta CNG-k sortzen du — ikusi behean)

### Klonatu ondorengo lehen aldia

```bash
cd ListlyApp
npm install
npx expo start
```

Honek Metro Bundler abiarazten du. Ondoren:

| Non ikusi… | Egin hau |
|---|---|
| **Nabigatzailea** | Ireki http://localhost:8081 edo exekutatu `npx expo start --web` |
| **Android (emuladorea)** | Exekutatu `npx expo run:android` |
| **iOS (simuladorea)** | Exekutatu `npx expo run:ios` (macOS soilik) |

> Oharra: blokeatutako zerrendek eta partekatze-orriak modulu natiboak behar dituzte, beraz erabili garapeneko edo releaseko konpilazio bat Expo Go-ren ordez.

### Komandoak

| Komandoa | Azalpena |
|---|---|
| `npm start` | Expo abiarazi garapen moduan |
| `npm run web` | Abiarazi eta ireki nabigatzailean |
| `npm run android` | Abiarazi Android emuladorean |
| `npm run ios` | Abiarazi iOS simuladorean (macOS soilik) |
| `npm run typecheck` | TypeScript egiaztapena (`tsc --noEmit`) |
| `npm run lint` | ESLint `expo lint` bidez |
| `npm test` | Vitest suitea exekutatu |
| `npm run test:watch` | Vitest watch moduan exekutatu |
| `npm run test:all` | typecheck + lint + tests (tokiko ate osoa) |
| `npm run screenshots` | Bertsioaren pantaila-argazki multzoa harrapatu (Playwright) |
| `npm run i18n` | Kudeatu itzulpen-gakoak 9 hizkuntza-paketeetan |

### Probak

- **Unitarioak / integrazioak** — Vitest. Suiteak datu-basearen biltegiak estaltzen ditu SQLite backend bietan (natiboa + sql.js), babeskopia-zikloak, zifratzea eta `@testing-library/react-native`-rekin errendatutako osagaiak.
- **Web egiaztapena** — funtzio bakoitzaren onarpen-irizpideak nabigatzaile erreal batean egiaztatzen dira 375px-an Playwright-ekin.
- CI pipelineak `npm run test:all` ate osoa exekutatzen du `develop` eta `main` adarretara egindako push eta pull request bakoitzean.

> **Tokiko atea:** aldaketa bat amaituta dago `npm run test:all` pasatzen denean soilik.

### Proiektuaren egitura

```
ListlyApp/
  modules/       — Expo modulu lokala (listly-share)
  patches/       — patch-package adabaki natiboak
  scripts/       — assets, i18n, pantaila-argazki eta fixture tresnak
  src/
    components/    — berrerabilgarriak diren UI osagaiak
    constants/     — gaiak, motak, koloreak, ikonoak
    context/       — AppContext, ConfigContext, ToastContext (egoera globala)
    database/      — SQLite/sql.js motorrak, biltegiak, migrazioak, Drizzle eskema
    hooks/         — hook propioak
    i18n/          — itzulpenak (en, es, ca, gl, eu, fr, de, pt, it)
    navigation/    — AppNavigator (Drawer + Stack)
    screens/       — pantaila-osagaiak (PascalCase)
    utils/         — formatzaileak, bilaketa, numerikoa, argazkiak, plataforma
```

### Datu-basea

- Motor-interfaze bakarra (`DatabaseHandle`) plataforma guztietan: expo-sqlite natiboan, sql.js (WASM) IndexedDB iraunkortasunarekin webean.
- Eskema `createSchema` kanoniko batetik sortzen da eta `PRAGMA user_version`-ekin bertsionatzen da; migrazioak behin exekutatzen dira, transakzio baten barruan.
- Biltegiak Drizzle-ren query builder-arekin idazten dira handle partekatuaren gainean; gordetako errenkadak Zod eskemen bidez balidatzen dira.
- Webean SQLite-ren byte esportatuak IndexedDB-n persistitzen dira, beraz datu berak berriz kargatzean ere bizirik diraute.

### Android APK / AAB bat sortu (EAS Build)

**Listly**-k EAS Build erabiltzen du; honek Android-en sinadura-giltza kudeatzen du, beraz ondoz ondoko bertsioek sinadura bera partekatzen dute eta tokian bertan eguneratzen dira. Expo kontu bat eta EAS CLI behar ditu:

```bash
npm install -g eas-cli
eas login
cd ListlyApp
```

| Profila | Komandoa | Emaitza |
|---|---|---|
| Development | `eas build --profile development` | dev-client build-a (barnekoa) |
| Preview | `eas build --platform android --profile preview` | instalagarria den APK-a (barnekoa) |
| Production | `eas build --platform android --profile production --no-wait` | argitaragarria den AAB-a (denda) |

`eas.json`-eko `production` profileak `"distribution": "store"` eta `"buildType": "app-bundle"` erabiltzen ditu, dendara bidaltzeko AAB bat sortuz. `cli.appVersionSource` `"local"` da, beraz bertsio-metadatuak zuzenean `app.json`-etik irakurtzen dira — **igo `android.versionCode` (osokoa, hertsiki gorakorra) eta `ios.buildNumber` bertsio bakoitzean**. EAS-ek release sinadura-giltza sortu eta gordetzen du lehen production build-ean; egin kopia bat `eas credentials`-ekin eta ez igo inoiz biltegira (giltzak .gitignore-n daude).

Tokiko proba azkar bat egiteko, oraindik ere debug-ekin sinatutako APK bat konpila dezakezu sortutako karpeta natibotik (beste sinadura-giltza bat erabiltzen du, debug-ekoa — ez da banatzeko):

```bash
cd ListlyApp
npx expo prebuild --platform android   # assets/config aldaketen ondoren proiektu natiboa birsortu
cd android
./gradlew assembleRelease   # APK → app/build/outputs/apk/release/app-release.apk
```

### Metodologia

Proiektu honek **Specification-Driven Development (SDD)** erabiltzen du. Espezifikazioak `spec/`-en bizi dira eta egia-iturri bakarra dira — zer eraiki behar den `1-spec.md` dokumentuetan definitzen da lehenik, gero inplementatzen da eta gero onarpen-irizpideen aurka egiaztatzen da. Bide-orria `spec/constitution/3-roadmap.md`-n jarraitzen da.

## Lizentzia

Listly MIT lizentziaren pean dago — ikusi [LICENSE](LICENSE) fitxategia.
