# Listly

[English](README.md) · [Català](README.ca.md) · [Galego](README.gl.md) · [Euskara](README.eu.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Português](README.pt.md) · [Italiano](README.it.md)

**Listly** es un gestor de listas local-first para el día a día. Crea tantas listas como necesites — compra, tareas, equipaje, despensa — organízalas en colecciones y ve marcando los elementos a medida que avanzas. Las listas pueden ser listas de comprobación simples o listas numéricas que registran un importe y una cantidad por elemento con un total acumulado.

Todo funciona **en el dispositivo**: tus datos viven en una base de datos SQLite local (sql.js + IndexedDB en la web), nada sale de tu teléfono y no necesitas cuenta ni suscripción.

| | |
|---|---|
| **Plataformas** | iOS, Android y Web |
| **Versión** | 1.4.0 |
| **Idiomas** | Inglés, Español, Catalán, Gallego, Euskera, Francés, Alemán, Portugués e Italiano |
| **Datos** | 100 % locales (SQLite en nativo, sql.js + IndexedDB en web) |
| **Temas** | Oscuro, Claro y Automático (sigue el sistema) |

## Funciones

- **Listas** — crea tantas listas como quieras, cada una con su propio icono y color, y elige entre dos tipos de lista: **Estándar** (de comprobación) o **Numérica**, con un importe y una cantidad por elemento.
- **Elementos** — añade elementos rápidamente desde la barra inferior, márcalos y abre un elemento para añadir una **nota** o una **foto** (galería en todas las plataformas, cámara en iOS y Android).
- **Listas numéricas** — asigna a cada elemento un importe y una cantidad; la cabecera de la lista muestra una **barra de progreso por valor** (siempre visible, p. ej. `3.20 / 22.17 · 14.43 %`) y cada elemento muestra su total de línea (importe × cantidad). Tocar el importe de un elemento cuando está vacío o a `0.00` vacía el campo para poder escribir un precio directamente, ajusta la cantidad con los botones o el teclado y usa la **calculadora** integrada para sumas rápidas.
- **Colecciones** — agrupa listas en colecciones (carpetas) como *Casa* o *Trabajo*, y arrastra una lista sobre una colección para moverla dentro.
- **Arrastrar y soltar** — reordena listas y elementos manteniendo pulsado y arrastrando; se guarda mediante una columna `position`.
- **Listas bloqueadas** — protege una lista con una contraseña; sus elementos se cifran **en el dispositivo** con AES-256-GCM. Si olvidas la contraseña, no hay recuperación.
- **Duplicar, copiar y fusionar** — duplica una lista entera, copia una lista con o sin sus notas, copia los elementos seleccionados a otra lista o fusiona elementos en otra lista. Al copiar una lista numérica también se incluye el importe × cantidad = total de cada elemento y las sumas Total/Hecho.
- **Ordenación** — ordena una lista manualmente, por nombre o por el momento en que se añadió cada elemento, de forma ascendente o descendente.
- **Modo selección** — entra en modo selección desde la cabecera para elegir todo lo visible con **Seleccionar todo / Deseleccionar todo** y eliminar en bloque elementos, listas, colecciones o fotos; la selección y «seleccionar todo» actúan solo sobre el conjunto visible filtrado.
- **Búsqueda** — filtra listas, colecciones, elementos y fotos desde la búsqueda de la cabecera; las consultas de varios términos coinciden con nombres de listas y elementos, y el botón de borrar del campo limpia la consulta sin cerrar la búsqueda.
- **Biblioteca de fotos** — explora todas las fotos de los elementos por colección y lista, con un resumen del tamaño total y del uso de la copia de seguridad, limpieza de referencias rotas, búsqueda, propietarios compartidos, visor a pantalla completa y selección/eliminación en bloque.
- **Ajustes** — tema, tamaño del texto, idioma, **Formato de dinero** (divisa y separador decimal), diseños por pantalla (cuadrícula o filas) y campos opcionales por tipo de lista (notas y fotos en la vista del elemento y en la pantalla de edición).
- **Copia de seguridad** — exporta e importa un archivo JSON que incluye fotos redimensionadas y bóvedas cifradas (hasta 100 MB), con acciones protegidas de borrado total y restablecimiento de fábrica.
- **Metadatos** — los formularios de edición muestran las fechas de creación y actualización de listas, colecciones y elementos.

## Capturas de pantalla

![Pantalla de inicio](images/screenshots/v1.4.0-01-a-home-empty.png)<br>*Pantalla de inicio antes de que exista ninguna colección o lista.*<br><br>
![Inicio con datos](images/screenshots/v1.4.0-01-b-home.png)<br>*Inicio con dos colecciones y listas sueltas, con el progreso de cada colección.*<br><br>
![Menú lateral](images/screenshots/v1.4.0-02-hamburger.png)<br>*Menú lateral con Inicio, Colecciones, Listas, Fotos y Ajustes — y la versión de la app abajo.*<br><br>
![Crear lista](images/screenshots/v1.4.0-03-create-list-v2.png)<br>*Crear una lista: nombre, tipo (Estándar o Numérica), icono y color.*<br><br>
![Detalle de lista](images/screenshots/v1.4.0-04-a-list-detail.png)<br>*Una lista estándar con elementos marcados, notas, una foto, el control de orden y las acciones por lotes — la cabecera permanece fija mientras te desplazas.*<br><br>
![Lista numérica](images/screenshots/v1.4.0-04-b-numeric-list.png)<br>*Una lista numérica con barra de progreso por valor, totales de línea y la fila de importe/cantidad.*<br><br>
![Editar lista](images/screenshots/v1.4.0-05-edit-list-v2.png)<br>*La pantalla Editar lista: renombrar, cambiar el tipo, el icono y el color, y mover la lista a una colección.*<br><br>
![Añadir elemento ampliado](images/screenshots/v1.4.0-06-a-add-item-expanded-v2.png)<br>*La barra de añadir ampliada para adjuntar una nota y fotos al nuevo elemento.*<br><br>
![Editar elemento](images/screenshots/v1.4.0-06-b-item-edit-v2.png)<br>*Editar un elemento: nombre de dos líneas, nota y fotos.*<br><br>
![Listas](images/screenshots/v1.4.0-07-a-lists.png)<br>*La pantalla de Listas, con la pertenencia a colecciones y el progreso por lista.*<br><br>
![Colecciones](images/screenshots/v1.4.0-07-b-collections.png)<br>*La pantalla de Colecciones.*<br><br>
![Detalle de colección](images/screenshots/v1.4.0-07-c-collection-detail.png)<br>*Una colección con sus listas miembro.*<br><br>
![Acciones de la lista](images/screenshots/v1.4.0-07-d-list-actions.png)<br>*El menú de acciones de la lista: copiar elementos a otra lista, mover a una colección, combinar, duplicar o eliminar la lista.*<br><br>
![Biblioteca de fotos](images/screenshots/v1.4.0-07-e-photos.png)<br>*Fotos: resumen de la biblioteca, bandas de colecciones/listas y miniaturas.*<br><br>
![Bloquear lista](images/screenshots/v1.4.0-08-a-lock-list.png)<br>*Bloquear una lista con una contraseña.*<br><br>
![Lista bloqueada](images/screenshots/v1.4.0-08-b-locked-list.png)<br>*Una lista bloqueada, esperando la contraseña.*<br><br>
![Modo selección](images/screenshots/v1.4.0-09-select-mode.png)<br>*Modo selección con la barra de acciones inferior.*<br><br>
![Ajustes](images/screenshots/v1.4.0-10-a-settings.png)<br>*Ajustes: Apariencia, Regional, Personalización y Datos.*<br><br>
![Ajustes de apariencia](images/screenshots/v1.4.0-10-b-appearance.png)<br>*Apariencia: tema y tamaño del texto.*<br><br>
![Ajustes regionales](images/screenshots/v1.4.0-10-c-regional.png)<br>*Ajustes regionales: idioma.*<br><br>
![Selector de idioma](images/screenshots/v1.4.0-10-d-language.png)<br>*El selector de idioma con los nueve idiomas y sus banderas.*<br><br>
![Selector de moneda](images/screenshots/v1.4.0-10-e-currency-picker.png)<br>*El selector de moneda: todas las monedas disponibles con su símbolo, con búsqueda.*<br><br>
![Ajustes de personalización](images/screenshots/v1.4.0-10-f-personalization.png)<br>*Personalización: diseños por pantalla y campos opcionales por tipo de lista.*<br><br>
![Ajustes de datos](images/screenshots/v1.4.0-10-g-data.png)<br>*Datos: exportar/importar y las acciones protegidas de borrado y restablecimiento.*<br><br>

## Tecnologías

| Capa | Tecnología |
|---|---|
| Framework | React Native con Expo (SDK 57) |
| Lenguaje | TypeScript |
| Navegación | React Navigation (Stack + Drawer) |
| Iconos | @expo/vector-icons (Ionicons) |
| Arrastrar y soltar | react-native-sortables |
| Selector de color | reanimated-color-picker |
| Cifrado | quick-crypto (AES-256-GCM para las listas bloqueadas) |
| Persistencia | SQLite (expo-sqlite) en nativo, sql.js (WASM) + IndexedDB en web |
| ORM | Drizzle ORM (query builder sobre un `DatabaseHandle` compartido) |
| Validación | Esquemas Zod como única fuente de verdad para las filas almacenadas |
| Web | react-native-web |
| Estado | Context API (AppContext + ConfigContext + ToastContext) |
| Fotos | expo-image-picker, expo-image-manipulator, expo-file-system |
| Copia de seguridad | expo-sharing, expo-document-picker, módulo local listly-share |
| i18n | Sistema propio (en, es, ca, gl, eu, fr, de, pt, it) |

## Desarrollo

Esta sección es para colaboradores y para cualquiera que quiera ejecutar, hacer un fork o ampliar la app.

### Requisitos

- Node.js 20+ (se recomienda Node 24)
- npm
- Un emulador de Android opcional (la carpeta `android/` la genera CNG — ver abajo)

### La primera vez tras clonar

```bash
cd ListlyApp
npm install
npx expo start
```

Esto arranca Metro Bundler. Después:

| Para verlo en… | Haz esto |
|---|---|
| **Navegador** | Abre http://localhost:8081 o ejecuta `npx expo start --web` |
| **Android (emulador)** | Ejecuta `npx expo run:android` |
| **iOS (simulador)** | Ejecuta `npx expo run:ios` (solo macOS) |

> Nota: las listas bloqueadas y la hoja de compartir dependen de módulos nativos, así que usa una compilación de desarrollo o de release en lugar de Expo Go.

### Comandos

| Comando | Descripción |
|---|---|
| `npm start` | Arranca Expo en modo desarrollo |
| `npm run web` | Arranca y abre en el navegador |
| `npm run android` | Arranca en el emulador de Android |
| `npm run ios` | Arranca en el simulador de iOS (solo macOS) |
| `npm run typecheck` | Comprobación de TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint mediante `expo lint` |
| `npm test` | Ejecuta la suite de Vitest |
| `npm run test:watch` | Ejecuta Vitest en modo watch |
| `npm run test:all` | typecheck + lint + tests (la puerta local completa) |
| `npm run screenshots` | Captura el conjunto de capturas de la versión (Playwright) |
| `npm run i18n` | Gestiona las claves de traducción en los 9 idiomas |

### Pruebas

- **Unitarias / de integración** — Vitest. La suite cubre los repositorios de la base de datos en ambos backends de SQLite (nativo + sql.js), los ciclos de copia de seguridad, el cifrado y componentes renderizados con `@testing-library/react-native`.
- **Verificación web** — los criterios de aceptación de cada función se verifican en un navegador real a 375px con Playwright.
- El pipeline de CI ejecuta la puerta completa `npm run test:all` en cada push y pull request a `develop` y `main`.

> **Puerta local:** un cambio solo está terminado cuando `npm run test:all` pasa.

### Estructura del proyecto

```
ListlyApp/
  modules/       — módulo local de Expo (listly-share)
  patches/       — parches nativos de patch-package
  scripts/       — herramientas de assets, i18n, capturas y fixtures
  src/
    components/    — componentes de UI reutilizables
    constants/     — temas, tipos, colores, iconos
    context/       — AppContext, ConfigContext, ToastContext (estado global)
    database/      — motores SQLite/sql.js, repositorios, migraciones, esquema Drizzle
    hooks/         — hooks propios
    i18n/          — traducciones (en, es, ca, gl, eu, fr, de, pt, it)
    navigation/    — AppNavigator (Drawer + Stack)
    screens/       — componentes de pantalla (PascalCase)
    utils/         — formateadores, búsqueda, numérico, fotos, plataforma
```

### Base de datos

- Una única interfaz de motor (`DatabaseHandle`) en todas las plataformas: expo-sqlite en nativo, sql.js (WASM) con persistencia en IndexedDB en web.
- El esquema se crea desde un `createSchema` canónico y se versiona con `PRAGMA user_version`; las migraciones se ejecutan una vez, dentro de una transacción.
- Los repositorios se escriben con el query builder de Drizzle sobre el handle compartido; las filas almacenadas se validan con esquemas Zod.
- En web los bytes exportados de SQLite se persisten en IndexedDB, así que los mismos datos sobreviven a las recargas.

### Generar un APK / AAB de Android (EAS Build)

**Listly** usa EAS Build, que gestiona la clave de firma de Android para que las versiones consecutivas compartan una misma firma y se actualicen en el sitio. Requiere una cuenta de Expo y la CLI de EAS:

```bash
npm install -g eas-cli
eas login
cd ListlyApp
```

| Perfil | Comando | Resultado |
|---|---|---|
| Development | `eas build --profile development` | build de dev-client (interno) |
| Preview | `eas build --platform android --profile preview` | APK instalable (interno) |
| Production | `eas build --platform android --profile production --no-wait` | AAB publicable (tienda) |

El perfil `production` de `eas.json` usa `"distribution": "store"` y `"buildType": "app-bundle"`, produciendo un AAB para enviar a la tienda. `cli.appVersionSource` es `"local"`, así que los metadatos de versión se leen directamente de `app.json` — **sube `android.versionCode` (entero, estrictamente creciente) e `ios.buildNumber` en cada versión**. EAS genera y guarda la clave de firma de release en el primer build de producción; haz una copia con `eas credentials` y no la subas nunca al repositorio (las claves están en .gitignore).

Para una prueba local rápida puedes seguir compilando un APK firmado con debug desde la carpeta nativa generada (usa una clave de firma distinta, de debug — no para distribuir):

```bash
cd ListlyApp
npx expo prebuild --platform android   # regenera el proyecto nativo tras cambios de assets/config
cd android
./gradlew assembleRelease   # APK → app/build/outputs/apk/release/app-release.apk
```

### Metodología

Este proyecto usa **Specification-Driven Development (SDD).** Las especificaciones viven en `spec/` y son la única fuente de verdad — lo que hay que construir se define primero en documentos `1-spec.md`, luego se implementa y después se verifica contra los criterios de aceptación. La hoja de ruta se sigue en `spec/constitution/3-roadmap.md`.

## Licencia

Listly está bajo la licencia MIT — consulta el archivo [LICENSE](LICENSE).
