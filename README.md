# FitMate · тренування та харчування

Мобільний додаток на **React Native + Expo** для тренувань, харчування та прогресу. Працює повністю офлайн: усі дані зберігаються локально на пристрої (AsyncStorage).

## Можливості

- **Головна** — денний дашборд: залишок калорій, макроси, тижнева ціль тренувань, вага, поради AI-тренера та швидкі дії.
- **Тренування** — вільне тренування або готовий план: вправи, сети (вага × повтори), позначення виконаних сетів, таймер тренування й таймер відпочинку між підходами, історія з обсягом.
- **Техніка вправ** — для кожної з 32 вправ: покрокове виконання, порада та карта м'язів. Карта має два режими: інтерактивна **3D-модель** (реальна анатомічна модель м'язів, three.js + expo-gl, обертання пальцем) та 2D-схема (SVG). Підсвічуються цільові й допоміжні м'язи.
- **Харчування** — щоденник прийомів їжі (сніданок / обід / вечеря / перекуси), швидке додавання з бази продуктів або вручну, копіювання вчорашнього дня, збережені страви, підсумки макросів.
- **Плани** — готові програми тренувань і плани харчування одним натисканням у щоденник.
- **Прогрес** — графік ваги, калорії та обсяг тренувань за 7 днів, середні показники, серія тренувань.
- **AI-тренер** — правила-поради на основі твоїх даних: білок, калорії, динаміка ваги, тренування.
- **Бекап** — експорт усіх даних у JSON-файл через системний share-шит та імпорт на іншому пристрої (без бекенду).
- **Нагадування** — щоденні локальні сповіщення про тренування та харчування з налаштовуваним часом.
- **Синхронізація з Health** — завершені тренування та записи ваги записуються в Health Connect (Android) або Apple Health (iOS), якщо увімкнути в налаштуваннях.
- **Сканер штрихкодів** — камера розпізнає штрихкод продукту (з валідацією EAN/UPC та розгортанням UPC-E), макроси підтягуються послідовно з Open Food Facts, USDA FoodData Central, Nutritionix, Edamam та Spoonacular (перше джерело, що знайшло продукт, виграє; результат кешується на 30 днів). Пошук за назвою йде і по цих джерелах, і по вбудованих національних таблицях TACO, Ciqual та Frida; обрані й нещодавні продукти зберігаються для швидкого доступу.

## Запуск

```bash
npm install
npx expo start
```

Далі відкрий проєкт у **Expo Go** на телефоні або в емуляторі (`i` для iOS, `a` для Android).

> Health-синхронізація та інші нативні модулі (Health Connect, HealthKit) не працюють в Expo Go — для них потрібен development build: `npx expo run:ios|android` або `eas build --profile development`.

## Харчові API для сканера

Open Food Facts працює без ключів. Інші джерела вмикаються, коли задані їхні ключі — через змінні оточення `EXPO_PUBLIC_*` або `expo.extra` в `app.json`:

| Джерело | Змінні | Ключ |
|---|---|---|
| USDA FoodData Central | `EXPO_PUBLIC_USDA_API_KEY` | безкоштовний на https://fdc.nal.usda.gov/api-key-signup |
| Nutritionix | `EXPO_PUBLIC_NUTRITIONIX_APP_ID`, `..._APP_KEY` | https://developer.nutritionix.com |
| Edamam | `EXPO_PUBLIC_EDAMAM_APP_ID`, `..._APP_KEY` | https://developer.edamam.com |
| Spoonacular | `EXPO_PUBLIC_SPOONACULAR_API_KEY` | https://spoonacular.com/food-api |

Без ключів застосунок просто використовує Open Food Facts. Знайдені продукти кешуються локально (AsyncStorage, 30 днів).

## Національні таблиці

Для ручного пошуку вбудовані офлайн-таблиці складу продуктів:

- **TACO** (Бразилія) — NEPA/UNICAMP, 4ª ed. 2011
- **Ciqual** (Франція) — ANSES, Licence Ouverte
- **Frida** (Данія) — DTU Fødevareinstituttet, CC BY 4.0

Дані на 100 г. Пошук працює у мові оригіналу назв кожної таблиці.

## Деплой

### Android (EAS)

Проєкт привʼязаний до Expo: [@dxrty/fitmate](https://expo.dev/accounts/dxrty/projects/fitmate).

```bash
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest submit --platform android --profile production
```

- `eas.json` містить профілі: `development` (dev client), `preview` (внутрішній APK), `production` (AAB з автозбільшенням версії).
- Android keystore EAS генерує автоматично.

### iOS (AltStore, без App Store)

iOS-версія розповсюджується як **непідписаний IPA**, який AltStore підписує Apple ID користувача.

- Репозиторій: [Dxrty369/fitmate](https://github.com/Dxrty369/fitmate)
- Релізи з IPA: [releases](https://github.com/Dxrty369/fitmate/releases)
- **AltStore source**: `https://raw.githubusercontent.com/Dxrty369/fitmate/main/altstore/source.json` (AltStore → Sources → + → вставити URL)

Оновлення: новий реліз (`ios-vX.Y.Z` + IPA) і оновлений `altstore/source.json` → AltStore покаже оновлення в два кліки.

Автоматизований реліз: GitHub Actions → **iOS IPA** → Run workflow → вказати версію (напр. `1.1.0`). Workflow сам:

1. піднімає версію в `app.json` (build number = номер запуску),
2. збирає непідписаний IPA (`expo prebuild` → `pod install` → `xcodebuild`),
3. оновлює `altstore/source.json` (`scripts/update-altstore-source.mjs`),
4. комітить зміни й створює реліз `ios-vX.Y.Z` з IPA.

Без вказаної версії той самий workflow лише збирає IPA в артефакти (Apple-credentials не потрібні ніколи).
2. Встановлення через **AltStore Classic** (AltServer на компʼютері + Apple ID) або **AltStore PAL** (ЄС; потрібна нотаризація Apple і платний акаунт).

Застосунок перепідписується кожні 7 днів безкоштовним Apple ID (з платним акаунтом — до року). HealthKit із безкоштовним підписом недоступний; решта функцій працює.

- Health-модулі (Health Connect / HealthKit) не працюють в Expo Go — потрібна нативна збірка.

## Структура

```
src/
  app/            # маршрути Expo Router (_layout, index, workout, nutrition, plans, progress)
  screens/        # екрани застосунку
  components/     # UI-система (картки, кнопки, графіки, шити, іконки)
  state/          # AppContext: глобальний стан + збереження
  data/           # бібліотека вправ, плани тренувань, продукти, плани харчування, джерела штрихкодів
  coach/          # логіка AI-порад
  utils/          # дати, статистика, калорії
  config.ts       # ключі зовнішніх API (env / app.json extra)
  storage.ts      # обгортка AsyncStorage
  theme.ts        # кольори, відступи, радіуси
  types.ts        # доменні типи
```

## Команди

```bash
npx tsc --noEmit   # перевірка типів
npx expo start     # dev-сервер
npx expo export    # перевірка збірки бандла
```

## Ідеї для розвитку

- Бекенд і синхронізація між пристроями
- Автоматичний хмарний бекап (iCloud/Google Drive)
- Реальна AI-модель замість правил для порад
- Фото прогресу та виміри тіла

## 3D-модель та ліцензії

Анатомічна модель м'язів (`assets/models/male.glb`) адаптована з Z-Anatomy / BodyParts3D і розповсюджується за **CC BY-SA 4.0** через [fitmitwith-anatomy-atlas](https://github.com/slfresh/fitmitwith-anatomy-atlas). Повні кредити та перелік змін — у `assets/models/ATTRIBUTION.txt`. У застосунку модель показується без змін геометрії; змінюються лише кольори матеріалів для підсвітки м'язів.
