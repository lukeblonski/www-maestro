# Strona pod runmaestro.si z przyciskiem Install maestro i setup.md — plan

## Overview

Strona przechodzi z adresu GitHuba z prefiksem `/www-maestro` pod adres główny https://runmaestro.si/, podaje `/setup.md` z laboratorium, zamiast formularza listy oczekujących ma trzy przyciski „Install maestro” z dwiema opcjami i dostaje nowe teksty. Problem, efekt i kryteria I1–I12 są w `change.md`.

## Current State Analysis

Stan kodu i lista miejsc z prefiksem, formularzem i starymi tekstami są w `research.md` (sekcje „Treść strony”, „Przycisk…”, „Testy przeglądarki do przepisania”, „Budowa bez prefiksu”, „Testy `repo`”, „Sprawdzenie na żywo”, „Dokumentacja”). Czego research nie mówi albo co plan ustala:

- `## Wdrożenie` w `CLAUDE.md` ma już `adres: https://runmaestro.si/` (`CLAUDE.md:61`); plan tej sekcji nie zmienia.
- Kod strony nie potrzebuje zmian dla prefiksu: `next.config.ts` i `app/layout.tsx` biorą go z `NEXT_PUBLIC_BASE_PATH`, więc wystarczy budować bez tej zmiennej (albo z pustą).
- `scripts/strona-na-zywo.mjs` już przy budowie usuwa `NEXT_PUBLIC_WAITLIST_URL` (`:281`), a `pobierz` (`:257-265`) zwraca tekst i nie patrzy na `content-type`; każde sprawdzenie dostaje tylko HTML (`SPRAWDZENIA`, `:248-253`), więc `setup-md` potrzebuje drugiego odczytu (`<adres>/setup.md`).
- Workflow publikacji przekazuje budowie `NEXT_PUBLIC_WAITLIST_URL` (`.github/workflows/pages.yml:49`) i sprawdza go krokiem „Check sign-up function address”; to zostaje (I11: różnica tylko w prefiksie), więc kod strony musi nie używać tej zmiennej, a nie liczyć na jej brak.
- `.claude/locked-tests` nie istnieje; zapisuje go autopilot.

Trzeci przebieg łańcucha (`research.md`, po dodaniu danych testowych): fazy 1–4 są zbudowane (`401599e`, `f570787`, `2c6da68`, `a4b2ec4`). Od `a4b2ec4` poza `context/changes/` zmieniły się tylko `CLAUDE.md` (linia „- dane testowe: …” w `## Uruchomienie lokalne`, bez `/www-maestro`), `context/foundation/dane-testowe.json` (nikt go nie czyta) i `.github/workflows/pages.yml` (wpisany przez autopilota z `chronione/` w `222c363`; względem `main` jedna zamieniona linia 47 `NEXT_PUBLIC_BASE_PATH: /www-maestro` → `""`). Plan nie ma nowej pracy; otwarte zostają tylko wiersze `#### Manual` 4.3–4.4.

## Desired End State

`npm ci && npm run verify` i `npm run test:e2e` przechodzą na stronie zbudowanej bez prefiksu; `/setup.md` jest bajt w bajt równy plikowi laboratorium; kopia `pages.yml` w `chronione/` różni się od obecnej jedną linią prefiksu; `scripts/strona-na-zywo.mjs` zna sześć sprawdzeń bez prefiksu; scalenie czeka na „tak” Luke'a i domenę w GitHub Pages (wiersze `#### Manual` fazy 4).

### Key Discoveries:

- Testy e2e wpisują oczekiwane teksty dosłownie (`tests/e2e/sekcje-i-uklad.spec.ts:21-96`, `tests/e2e/interakcje.spec.ts:15-69`), nie z `content` — nowe teksty też dosłownie.
- `tests/e2e/pomoc.ts:51-56` (`poHydracji`) czeka na `#waitlist button[type="submit"]` — po fazie 2 czeka na hydrację przycisku „Install maestro”.
- `tests/e2e/sekcje-i-uklad.spec.ts:283-310` (krok 4) wymaga 0 przycisków w nagłówku i braku ról `menu`/`menubar`; opcje przycisku idą wzorcem disclosure (`button` z `aria-expanded`/`aria-controls`), bez roli `menu`.
- `tests/repo/zbudowana-strona.spec.ts:35` wymaga adresu atrapy w `out/`; bez wywołania funkcji zapisu bundler go usunie.
- `tests/repo/zakres-przejecia.spec.ts:26-42` dopuszcza już `components/interactive.tsx`, `lib/waitlist.ts`, `lib/content.ts`, `app/globals.css`, `app/page.tsx`, `app/layout.tsx`, `pages.yml`; brakuje tylko `public/setup.md`.
- `.github/workflows/pages.yml:47` — `NEXT_PUBLIC_BASE_PATH: /www-maestro`; linię trzeba zamienić, nie usunąć (I11 liczy 2 linie różnicy).

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Dopisek do „What will it cost?” (Open Question research) | Do `answer` na końcu: „Before you pay for the server, Claude shows you its price now and after the first billing period.”; pogrubione „We don’t charge you anything for maestro.” zostaje ostatnie | Oczekiwany efekt podaje tylko treść; jedno zdanie przed pogrubionym zdaniem nie zmienia układu odpowiedzi (`components/interactive.tsx:66-74`). |
| Pisownia nazwy poza zdaniami (Open Question research) | Z małej: kolumna porównania „maestro”, „Why maestro”, logo i znak słowny, `applicationName`; z dużej tylko na początku zdania, nagłówka, tytułu karty albo etykiety (`Maestro — You bring the idea. Maestro builds it.`, „Maestro compared with prompt-to-app builders”, „Maestro, back to top”) | To dosłowne zastosowanie reguły z Oczekiwanego efektu („z dużej tylko na początku zdania”); etykieta i tytuł zaczynają się jak zdanie. |
| Zdanie „Maestro takes everything AI does better off your plate” | Zastępuje początek leadu rozdziału `observer`: „Maestro takes everything AI does better off your plate, so you can focus on what only humans do best.” | Research wskazał to miejsce (`lib/content.ts:29`), a druga połowa zdania zostaje bez zmian. |
| `WaitlistForm` i `lib/waitlist.ts` (Open Question research) | Usunąć oba; `worker/`, jego testy i job w workflow zostają | Martwy kod z jedynym żądaniem poza adres strony; krok 16 dopuszcza usunięcie, a Ograniczenia chronią tylko `worker/`. |
| Typ treści `/setup.md` (Open Question research) | Sprawdzenie `setup-md` i krok 14 porównują treść odpowiedzi z `public/setup.md`, nie nagłówek `content-type`; `scripts/serwer-statyczny.mjs` dostaje typ `.md` → `text/markdown; charset=utf-8` | Typ na GitHub Pages nie jest sprawdzony w źródle, więc decyzja nie może od niego zależeć (najgorszy przypadek). |
| Gdzie przycisk | Komponent kliencki `InstallButton` w `components/interactive.tsx`, z unikalnym `id` panelu (`useId`) dla każdego z trzech miejsc | Plik jest już na liście kroku 16, więc nie trzeba nowego wyjątku. |
| Opcje w statycznym HTML | Panel opcji jest w HTML od razu, ukryty atrybutem `hidden` do kliknięcia | `scripts/strona-na-zywo.mjs` czyta zwykły HTML bez przeglądarki i musi zobaczyć obie opcje i link. |
| Zamknięcie panelu | Ponowne kliknięcie „Install maestro” i klawisz Escape | Najmniejszy wzorzec disclosure, bez obsługi kliknięcia poza panelem. |
| Kolor ptaszka i „Prompt copied” | Ciemna zieleń na białym tle panelu, kontrast ≥ 4.5:1 mierzony w kroku 13 | Panel ma własne tło `--bg`, więc ta sama zieleń działa w nagłówku, hero i sekcji na dole (`.close` ma tło `#c6d3df`). |
| Test „zbudowana strona” | Budowa w `verify` dalej dostaje adres atrapy (jak w publikacji z `pages.yml:49`), a test wymaga, by `out/` go **nie** zawierał; nazwa testu zostaje | Dowodzi w `verify` I5 (strona nie woła funkcji zapisu, choć budowa dostaje jej adres), bez zmiany workflow. |
| Atrapa funkcji w testach e2e | `ADRES_FUNKCJI` i `atrapaFunkcji` znikają z `tests/e2e/pomoc.ts`; `scripts/test-e2e.sh` dalej buduje z adresem atrapy | Testy nie mają już czego przechwytywać, a budowa zostaje jak w publikacji; krok 11 łapie każde żądanie poza adres strony. |
| Odczyt `public/setup.md` w `setup-md` | Skrypt czyta `public/setup.md` z katalogu roboczego (autopilot uruchamia go na commicie zmiany) | Po publikacji skrypt niczego nie uruchamia, a plik w checkoucie to „`public/setup.md` z commitu”. |
| Krok 12 (ograniczony ruch) | Bez zmian testu | Globalna reguła `prefers-reduced-motion` (`app/globals.css:137`) obejmuje panel, a scenariusz nie ma kroku ruchu przycisku. |
| I11 po wpisaniu workflow przez autopilota (ryzyko z `research.md`) | Polecenie I11 i wiersz 1.3 bez zmian: I11 jest dowiedzione na `401599e` (wiersz 1.3 i `reviews/impl-review.md` — kod 0), zanim autopilot wpisał kopię w `222c363`; dziś kopia i workflow są równe z założenia, a zakres zmiany workflow pokazuje `diff` z `git show main:.github/workflows/pages.yml` (jedna linia prefiksu) | Zmiana polecenia byłaby zmianą kryterium akceptacji (bramka 1), a kryterium opisuje stan przed wpisaniem pliku chronionego, który się nie zmienił; żaden skrypt łańcucha (`validate_change.py` woła tylko `git`) nie uruchamia poleceń kryteriów ponownie. |
| `npm run test:e2e` na obecnym commicie (Open Question `research.md`) | Wiersz 4.1 zostaje zaznaczony na `a4b2ec4`, bez ponownego przebiegu w planie | Od `a4b2ec4` kod strony, testy e2e i skrypty się nie zmieniły (`git diff --stat a4b2ec4..HEAD` poza `context/changes/`: `CLAUDE.md`, `dane-testowe.json`, workflow), a nowa linia `CLAUDE.md` nie ma `/www-maestro`, który czyta krok 14. |
| Czy claude.ai wstawia prompt z `q` (Open Question `research.md`) | Poza zakresem tej zmiany | `change.md` (tabela problemów) zamyka to „nie zbuduję” — sprawdzi przebieg na żywo pozycji laboratorium S-90 po publikacji; ta zmiana sprawdza adres linku (I4). |

## What We're NOT Doing

- Domena w GitHub Pages, certyfikat, „Enforce HTTPS”, DNS i przekierowanie starego adresu — robi je sesja główna po „tak” Luke'a (wiersze `#### Manual` fazy 4), poza kodem.
- Zmiany `worker/`, `scripts/na-zywo.mjs`, ich testów, jobu `worker` i kroku „Check sign-up function address” w workflow.
- Zmiany sekcji `## Wdrożenie` w `CLAUDE.md` (ma już adres runmaestro.si).
- Redakcja `public/setup.md`.
- Nowe zależności, analityka, żądania poza adres strony; rozpoznawanie Claude Desktop, opcje dla innych agentów.
- Testy skryptu `scripts/strona-na-zywo.mjs` w `repo` (I9 ocenia weryfikator, a wynik — autopilot przed scaleniem).

## Implementation Approach

Najpierw budowa bez prefiksu i `setup.md` (reszta testów idzie dalej na starych tekstach i formularzu), potem przycisk zamiast formularza, potem teksty, na końcu sprawdzenie na żywo, dokumentacja i pełne testy. Każda faza przepisuje testy tych kroków, których dotyka, i uruchamia je przez `--grep`.

## Critical Implementation Details

`public/setup.md` powstaje przekierowaniem `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md > public/setup.md`, bez edytora; potem `sha256sum` musi dać `aaedaee2d53f85e6126687d73fc4634d9d5278de6e8bb2a7c9c1f48b4fdb4493`.

Link „Start in Claude.ai” ma `href` równy dokładnie `https://claude.ai/new?q=` + `encodeURIComponent(prompt)`, co daje adres z kroku 10 `change.md` (kropka zostaje niezakodowana). Testy go nie klikają (kontener ma `--network none`), sprawdzają `href`, `target="_blank"` i `rel` z `noopener`.

Schowek w testach: `context.grantPermissions(["clipboard-read", "clipboard-write"])` i odczyt `navigator.clipboard.readText()`; zniknięcie ptaszka po ~2 s sprawdza `toBeVisible()`, potem `toBeHidden({ timeout })`, bez sztywnego `waitForTimeout`.

## Phase 1: Budowa bez prefiksu i setup.md

**Criteria**: I6, I7, I11

### Overview

Strona budowana, podawana i testowana spod `/`, z `/setup.md` z laboratorium; kopia workflow bez prefiksu czeka na autopilota.

### Changes Required:

#### 1. Plik instrukcji dla agenta

**File**: `public/setup.md`

**Intent**: Kopia bajt w bajt pliku laboratorium (Critical Implementation Details).

**Contract**: Plik w `public/`, trafia do `out/setup.md`.

#### 2. Budowa i serwer testów bez prefiksu

**File**: `package.json`, `scripts/test-e2e.sh`, `playwright.config.ts`, `scripts/serwer-statyczny.mjs`

**Intent**: `verify` i `test:e2e` budują bez `NEXT_PUBLIC_BASE_PATH` (adres atrapy funkcji zostaje); serwer statyczny podaje `out/` od `/` jak GitHub Pages pod domeną, z typem `.md`.

**Contract**: W `package.json` zmienia się tylko `scripts.verify`; `webServer.url` to `${baseURL}/`; serwer bez `PREFIKS` i bez przekierowania, 404 dla brakujących plików; komentarze bez `/www-maestro`.

#### 3. Testy kroku 14 i adres strony w testach

**File**: `tests/e2e/pomoc.ts`, `tests/e2e/zasoby.spec.ts`

**Intent**: Testy otwierają stronę pod `/`; krok 14 odwraca się: HTML, fonty, ikona, style, skrypty i obraz hero ładują się spod `/` (`/_next/…`, `/icon.svg`, `/fonts/…`, `/hero-lines.webp`), HTML nie ma `/www-maestro`, a `GET /setup.md` zwraca 200 i treść równą `public/setup.md` z repo.

**Contract**: `PREFIKS` znika z `pomoc.ts`, `ADRES_STRONY = "/"`; tytuł testu zaczyna się od „krok 14 — ”.

#### 4. Krok 16 dopuszcza plik tej zmiany

**File**: `tests/repo/zakres-przejecia.spec.ts`

**Intent**: Lista wyjątków dostaje `public/setup.md` jako plik zmiany instalacja-przez-agenta, z komentarzem.

**Contract**: Nowa stała z plikami tej zmiany dołączona do `WYJATKI`; tytuł testu bez zmian.

#### 5. Workflow publikacji bez prefiksu

**File**: `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml`, `.github/workflows/pages.yml`

**Intent**: Kopia obecnego workflow z jedną zmienioną linią `NEXT_PUBLIC_BASE_PATH: ""` w jobie `build`; do `.github/workflows/pages.yml` wpisuje ją autopilot, nie krok agenta.

**Contract**: `diff` obu plików to dokładnie jedna linia `<` i jedna `>`; job `worker`, `cloudflare/wrangler-action` i krok „Deploy to GitHub Pages” bez zmian.

### Success Criteria:

#### Automated Verification:

- Krok 14 przechodzi na obu ekranach: `npm run test:e2e -- --grep "krok 14\b"`
- Plik instrukcji równy plikowi laboratorium: `test "$(sha256sum < public/setup.md | cut -d' ' -f1)" = "$(git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md | sha256sum | cut -d' ' -f1)"`
- Kopia workflow różni się jedną linią prefiksu: `diff .github/workflows/pages.yml context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml | grep -c '^[<>]' | grep -qx 2`
- Polecenie sprawdzające przechodzi: `npm ci && npm run verify`

---

## Phase 2: Przycisk „Install maestro” zamiast formularza

**Criteria**: I4, I5

### Overview

Nagłówek, hero i sekcja na dole mają przycisk „Install maestro” z opcjami „Copy setup prompt” i „Start in Claude.ai”; formularz i adapter funkcji zapisu znikają.

### Changes Required:

#### 1. Teksty przycisku

**File**: `lib/content.ts`

**Intent**: Teksty przycisku i opcji zamiast tekstów formularza; prompt i adres claude.ai w jednym miejscu.

**Contract**: Pola dla „Install maestro”, „Copy setup prompt”, „Paste into Claude Desktop → Code tab”, „Start in Claude.ai”, „Prompt copied”, prompt „Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.” i adres `https://claude.ai/new?q=` + `encodeURIComponent(prompt)`; pola `label`, `placeholder`, `sending`, `success`, `failure`, `error` i `button` formularza znikają; `hero.primary` znika albo staje się „Install maestro”.

#### 2. Komponent przycisku i strona

**File**: `components/interactive.tsx`, `app/page.tsx`, `lib/waitlist.ts`

**Intent**: `InstallButton` (Decyzje planu: disclosure, panel w HTML z `hidden`, `useId`, zamknięcie kliknięciem i Escape) w nagłówku, w hero i w stopce `#waitlist` zamiast `WaitlistForm`; kopiowanie przez `navigator.clipboard.writeText`, ptaszek (ikona z `lucide-react`) z „Prompt copied” przez 2 s; link w nowej karcie. `WaitlistForm` i `lib/waitlist.ts` znikają.

**Contract**: Każdy przycisk ma dostępną nazwę „Install maestro”, `aria-expanded` i `aria-controls`; bez ról `menu`/`menubar`; link z `target="_blank"` i `rel="noopener noreferrer"`; kotwice `#waitlist` i `#first-release` zostają; drugi link hero „See how it’s different” zostaje.

#### 3. Style

**File**: `app/globals.css`

**Intent**: Wygląd przycisku i panelu opcji na 360 px i 1280 px bez przewijania w bok; panel na tle `--bg`, zieleń ptaszka z kontrastem ≥ 4.5:1.

**Contract**: Nowe klasy przycisku i panelu; bez zmian innych reguł.

#### 4. Testy kroków przycisku, nagłówka, motywu, żądań i kontrastu

**File**: `tests/e2e/pomoc.ts`, `tests/e2e/sekcje-i-uklad.spec.ts`, `tests/e2e/interakcje.spec.ts`, `tests/e2e/motyw-siec-dostepnosc.spec.ts`, `tests/repo/zbudowana-strona.spec.ts`

**Intent**: `poHydracji` czeka na hydrację przycisku „Install maestro”, `ADRES_FUNKCJI` i `atrapaFunkcji` znikają. Krok 2: brak linków „Join the first release”, kotwice `#waitlist` i `#first-release` istnieją. Krok 4: w nagłówku logo i jeden przycisk „Install maestro”, bez innej nawigacji i bez ról menu — linki i przyciski w `banner` liczone przy zamkniętym panelu bez `includeHidden` (1 link — logo, 1 przycisk „Install maestro”; ukryty panel ma link i przycisk, które `includeHidden: true` by policzył), po rozwinięciu dochodzą „Copy setup prompt” i „Start in Claude.ai”; sprawdzenie ról `navigation`/`menu`/`menubar` zostaje z `includeHidden: true` (plan-review F3). Krok 10 (nowy test w miejscu testu formularza): trzy przyciski, każdy rozwija obie opcje z opisem, schowek ma dokładnie prompt, ptaszek z „Prompt copied” znika po ~2 s, link ma adres z kroku 10 `change.md`, `target="_blank"` i `rel` z `noopener`, na stronie nie ma `form` ani `input[type=email]`. Krok 5: interakcja przez „Install maestro” i „Copy setup prompt” zamiast formularza. Krok 11 bez zmian logiki. Krok 13: mierzy opcje panelu i „Prompt copied” zamiast placeholdera i komunikatów. „Zbudowana strona”: `out/` bez adresu atrapy (Decyzje planu). Referencje do usuniętych pól `content` w innych testach (np. krok 1) dostają tymczasowo dosłowny tekst, żeby `npm run typecheck` przechodził.

**Contract**: Tytuły testów zaczynają się od „krok N — ” z tym samym numerem; tytuł „zbudowana strona — bez adresu Resend i nazwy klucza” bez zmian.

### Success Criteria:

#### Automated Verification:

- Kroki przycisku, nagłówka, linków, motywu, żądań i kontrastu przechodzą na obu ekranach: `npm run test:e2e -- --grep "krok (2|4|5|10|11|13)\b"`
- Polecenie sprawdzające przechodzi: `npm ci && npm run verify`

---

## Phase 3: Teksty strony

**Criteria**: I1, I2, I3

### Overview

Nazwa „maestro” z małej poza początkiem zdania, nowe zdania sekcji, porównania, sekcji na dole i FAQ, jedna zapowiedź Codex.

### Changes Required:

#### 1. Treść

**File**: `lib/content.ts`, `app/layout.tsx`, `components/brand.tsx`

**Intent**: Teksty z Oczekiwanego efektu `change.md` i z Decyzji planu (pisownia, lead `observer`, dopisek o koszcie); `indexLabel` rozdziału `deploy` to „From build to deploy”; `builders` w porównaniu „How to prompt, maintain and grow your app”; `next` „Codex and OpenCode coming soon” znika; sekcja na dole „Start building with maestro” i „Ask Claude to install maestro and get it up and running in minutes.”; FAQ „Do I need to know how to code?”, „What do I need to start?”, „When can I start?” z nowymi odpowiedziami, 11 pytań.

**Contract**: Dwie formy nazwy w `lib/content.ts` (mała w tekście, wielka na początku zdania, nagłówka, tytułu i etykiety); `app/layout.tsx` i `components/brand.tsx` zmieniają się tylko, gdy wymaga tego nowa forma nazwy.

#### 2. Testy kroków tekstów

**File**: `tests/e2e/sekcje-i-uklad.spec.ts`, `tests/e2e/interakcje.spec.ts`

**Intent**: Krok 1: `PUNKTY_SEKCJI` z „maestro” z małej, nowy lead, „From build to deploy” w spisie i w nagłówku, h2 sekcji na dole „Start building with maestro” i jej akapit dosłownie, `USUNIETE_TEKSTY` z „Join the first release” i „Join the waiting list”. Krok 7: kolumna „maestro”, „Why maestro”, „How to prompt, maintain and grow your app”. Krok 8: „Codex and others coming soon” dokładnie raz, „Codex and OpenCode coming soon” zero razy, „Coming soon” przy „After launch” i w FAQ o utrzymanie. Krok 9: 11 pytań z małym „maestro”, nowe odpowiedzi i zdanie o koszcie dosłownie, pogrubione „We don’t charge you anything for maestro.”.

**Contract**: Nowe teksty wpisane dosłownie, nie z `content`; tytuły testów zaczynają się od tych samych „krok N — ”.

### Success Criteria:

#### Automated Verification:

- Kroki tekstów przechodzą na obu ekranach: `npm run test:e2e -- --grep "krok (1|7|8|9)\b"`
- Polecenie sprawdzające przechodzi: `npm ci && npm run verify`

---

## Phase 4: Sprawdzenie na żywo, dokumentacja i pełne testy

**Criteria**: I8, I9, I10, I12

### Overview

Sześć sprawdzeń na żywo bez prefiksu, opisy w `CLAUDE.md`, README i `VERIFICATION.md` bez prefiksu i formularza, pełny zestaw testów i bramka publikacji.

### Changes Required:

#### 1. Skrypt sprawdzenia na żywo

**File**: `scripts/strona-na-zywo.mjs`

**Intent**: Przed publikacją budowa bez `NEXT_PUBLIC_BASE_PATH` i odczyt `${adres}/`; `STANY` znak w znak z pól `stan końcowy:` kroków 1, 4/10, 7, 8, 9 i 14 `change.md` (kroki 4 i 10 mają jeden wspólny stan końcowy `przycisk-instalacji`, bo autopilot porównuje wynik z każdym krokiem osobno, a skrypt zna tylko nazwę sprawdzenia — plan-review F1, decyzja człowieka); teksty czterech sprawdzeń zamienione na nowe (fazy 2–3); nowe `przycisk-instalacji` (trzy przyciski „Install maestro”, obie opcje z opisem, link z adresem z kroku 10, `target="_blank"`, `rel` z `noopener`, brak `<form>` i `type="email"`) i `setup-md` (odczyt `<adres>/setup.md` równy `public/setup.md`, HTML z `/_next/` i bez `/www-maestro`).

**Contract**: `SPRAWDZENIA` ma sześć nazw; sprawdzenie może dostać adres strony, żeby pobrać drugi plik; treść `setup.md` nie przechodzi przez `oczysc`; plik wyniku jak dziś, z pustą listą usług.

#### 2. Opisy projektu

**File**: `CLAUDE.md`, `README.md`, `VERIFICATION.md`

**Intent**: `## Verify`, `## Testy w CI` i opis skryptu w `## Sprawdzenie na żywo` bez prefiksu, z „zbudowaną stroną” bez adresu atrapy w `out/`, bez `ADRES_FUNKCJI`, z krokiem 16 dopuszczającym pliki instalacja-przez-agenta; w `## Sprawdzenie na żywo` linie `przycisk-instalacji` i `setup-md` z `node scripts/strona-na-zywo.mjs`. README: `## Testy` bez prefiksu, `## Gdzie wprowadzać zmiany` z przyciskiem i `public/setup.md` zamiast `WaitlistForm` i `lib/waitlist.ts`, `## Lista oczekujących` mówi, że strona nie ma formularza, a funkcja zapisu zostaje w repo i workflow. `VERIFICATION.md`: kroki 2, 4, 5, 9 (11 pytań), 10, 13 i 14 jak w testach.

**Contract**: `## Wdrożenie` w `CLAUDE.md` bez zmian; linia `zapis-na-liste` w `## Sprawdzenie na żywo` zostaje; README zachowuje bloki `## Uruchomienie lokalne` i `## Testy`, które czyta krok 15.

#### 3. Krok 14 sprawdza pliki projektu bez prefiksu budowy

**File**: `tests/e2e/zasoby.spec.ts`

**Intent**: Druga połowa I6 (plan-review F2): test kroku 14 czyta z repo (w kontenerze `/work`, ścieżka od `__dirname`) `package.json`, `playwright.config.ts`, `scripts/strona-na-zywo.mjs`, `README.md`, `VERIFICATION.md` i `CLAUDE.md` i wymaga, by żaden nie używał `/www-maestro` jako prefiksu budowy: `NEXT_PUBLIC_BASE_PATH` z `/www-maestro`, stała prefiksu `"/www-maestro"`, adres strony z `/www-maestro/`. Wzór pomija ścieżki sekretów z `## Dostępy` (`.secrets/www-maestro/`, `CLAUDE.md:47-49`). Dopiero w tej fazie, bo dokumenty i skrypt zmieniają się tutaj.

**Contract**: Tytuł testu dalej zaczyna się od „krok 14 — ”; pełny `npm run test:e2e` (4.1) go uruchamia.

### Success Criteria:

#### Automated Verification:

- Pełny zestaw testów przechodzi: `npm run test:e2e`
- Polecenie sprawdzające przechodzi, a zmiana dotyka tylko plików z planu: `npm ci && npm run verify && python3 ~/.claude/skills/impl-review/scripts/validate_change.py instalacja-przez-agenta --rules 6`

#### Manual Verification:

- Luke mówi „tak” na publikację strony z przyciskiem „Install maestro”; do tego gałąź się nie scala.
- Po „tak” sesja główna ustawia domenę runmaestro.si w GitHub Pages z certyfikatem i „Enforce HTTPS”, tuż przed scaleniem.

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Krok 14 sprawdza fonty i obraz hero pod /_next/static/media/ (np. /_next/static/media/hero-lines.<hash>.webp), a nie pod /fonts/… i /hero-lines.webp
  - **Why**: app/globals.css wskazuje fonty i obraz hero przez url("../public/…"), więc budowa kładzie je pod /_next/static/media/; zamiar planu (zasoby spod /, bez /www-maestro) bez zmian
  - **Criteria**: I6
  - **Files**: `tests/e2e/zasoby.spec.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Budowa bez prefiksu i setup.md

#### Automated

- [x] 1.1 Krok 14 przechodzi na obu ekranach — 401599e
- [x] 1.2 Plik instrukcji równy plikowi laboratorium — 401599e
- [x] 1.3 Kopia workflow różni się jedną linią prefiksu — 401599e
- [x] 1.4 Polecenie sprawdzające przechodzi — 401599e

### Phase 2: Przycisk „Install maestro” zamiast formularza

#### Automated

- [x] 2.1 Kroki przycisku, nagłówka, linków, motywu, żądań i kontrastu przechodzą na obu ekranach — f570787
- [x] 2.2 Polecenie sprawdzające przechodzi — f570787

### Phase 3: Teksty strony

#### Automated

- [x] 3.1 Kroki tekstów przechodzą na obu ekranach — 2c6da68
- [x] 3.2 Polecenie sprawdzające przechodzi — 2c6da68

### Phase 4: Sprawdzenie na żywo, dokumentacja i pełne testy

#### Automated

- [x] 4.1 Pełny zestaw testów przechodzi — a4b2ec4
- [x] 4.2 Polecenie sprawdzające przechodzi, a zmiana dotyka tylko plików z planu — a4b2ec4

#### Manual

- [x] 4.3 Luke mówi „tak” na publikację strony z przyciskiem „Install maestro”; do tego gałąź się nie scala. — 9e5b98e
- [x] 4.4 Po „tak” sesja główna ustawia domenę runmaestro.si w GitHub Pages z certyfikatem i „Enforce HTTPS”, tuż przed scaleniem. — 9e5b98e
