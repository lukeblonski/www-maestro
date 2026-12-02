# Research: instalacja-przez-agenta — co jest na gałęzi, a czego brakuje do Oczekiwanego efektu i I1–I12

Trzeci przebieg łańcucha od kroku start. Od poprzedniego researchu (`research-2.md`, commit `70d810c`) kod strony, testy, skrypty i workflow się nie zmieniły: `git diff --stat 70d810c..HEAD` dotyka tylko `CLAUDE.md` (linia danych testowych), `context/foundation/dane-testowe.json` i plików w `context/changes/instalacja-przez-agenta/`. Implementacja faz 1–4 planu jest na gałęzi (`401599e`, `f570787`, `2c6da68`, `a4b2ec4`).

## Detailed Findings

### Co się zmieniło od poprzedniego researchu

- `CLAUDE.md:28` — nowa linia `## Uruchomienie lokalne`: „- dane testowe: context/foundation/dane-testowe.json · zmienna: DANE_TESTOWE” (samonaprawa z zatrzymania autopilota 22:08 w `change.md`).
- `context/foundation/dane-testowe.json` — sam obiekt `{"uwaga": …}`: strona nie ma danych, sprawdzenia na żywo czytają tylko HTML i `/setup.md`. Żaden plik kodu, testu ani skryptu nie czyta `DANE_TESTOWE` ani tego pliku (grep po `*.mjs`, `*.ts`, `*.sh`, `*.json` poza `node_modules`) — i nie musi, bo `scripts/strona-na-zywo.mjs` nie używa danych.
- „krok 16” (`tests/repo/zakres-przejecia.spec.ts`) przechodzi z tymi plikami (verify niżej), więc nie wymagają wyjątku.

### Budowa bez prefiksu i workflow (Oczekiwany efekt 1, I6, I11)

- `git diff main -- .github/workflows/pages.yml` to jedna zamieniona linia 47: `NEXT_PUBLIC_BASE_PATH: /www-maestro` → `""`; job `cloudflare/wrangler-action` i krok „Deploy to GitHub Pages” bez zmian.
- Kopia `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` jest identyczna z `.github/workflows/pages.yml` (autopilot wpisał ją w `222c363`): `diff … | grep -c '^[<>]'` daje dziś `0`, więc polecenie I11 (`… | grep -qx 2`) kończy się kodem 1 — zob. `## Ryzyka do decyzji przed planem`.
- Brak prefiksu w plikach projektu i zasoby pod adresem głównym sprawdza krok 14 (`tests/e2e/zasoby.spec.ts:18-36`), jak opisano w `research-2.md`.

### `public/setup.md` (Oczekiwany efekt 2, I7)

- `sha256sum public/setup.md` = `aaedaee2d53f85e6126687d73fc4634d9d5278de6e8bb2a7c9c1f48b4fdb4493`, równe `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md | sha256sum` (sprawdzone 2026-12-02 w tym kroku). I7 spełnione.

### Przycisk, teksty, FAQ, brak formularza (Oczekiwany efekt 3–7, I1–I5)

- Bez zmian od `research-2.md`: prompt `lib/content.ts:9`, link claude.ai `lib/content.ts:261`, komponent `components/interactive.tsx:82-150` (disclosure z `aria-expanded`, panel `hidden` w HTML, Escape, ptaszek 2 s, `target="_blank" rel="noopener noreferrer"`), teksty i FAQ w `lib/content.ts`, kotwice `#waitlist`/`#first-release` w `app/page.tsx:125-126`, `lib/waitlist.ts` usunięty, `worker/` nietknięty.
- `npm run test:e2e` (kroki 1–15) nie był uruchomiony w tym kroku (Docker); plan zaznacza 4.1 jako przechodzące na `a4b2ec4`, a od tego commitu kod strony i testów e2e się nie zmienił.

### Polecenie sprawdzające i zakres (I12)

- `npm ci && npm run verify` przechodzi na `efd1d3c`: 21 testów `repo` „passed”, `gitleaks` „no leaks found” (uruchomione 2026-12-02 w tym kroku).
- `python3 ~/.claude/skills/impl-review/scripts/validate_change.py instalacja-przez-agenta --rules 6` → `OK: instalacja-przez-agenta: rules 6 passed` (uruchomione w tym kroku). I12 spełnione w całości.

### Sprawdzenie na żywo i `CLAUDE.md` (I9)

- `CLAUDE.md` `## Sprawdzenie na żywo` ma sześć linii z `node scripts/strona-na-zywo.mjs`; `## Wdrożenie` ma `adres: https://runmaestro.si/`, pozostałe pola jak w zgodzie z `## Zgody`.
- `scripts/strona-na-zywo.mjs:35-48` (`STANY`) — stany równe polom `stan końcowy:` z `change.md`, z jednym wspólnym stanem `przycisk-instalacji` dla kroków 4 i 10 (`:38`).

### Scalenie (I10)

- `plan.md` `#### Manual` fazy 4: 4.3 („tak” Luke'a na publikację) i 4.4 (domena runmaestro.si w GitHub Pages z certyfikatem i „Enforce HTTPS” przez sesję główną), oba niezaznaczone — tak ma być do „tak” Luke'a.

## Code References

- `CLAUDE.md:28` — linia danych testowych (nowa od `research-2.md`)
- `context/foundation/dane-testowe.json` — opis „strona bez danych”, nikt go nie czyta
- `.github/workflows/pages.yml:47` — `NEXT_PUBLIC_BASE_PATH: ""`
- `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` — kopia, dziś identyczna z workflow
- `public/setup.md` — plik laboratorium, sha256 `aaedaee2…4493`
- `lib/content.ts:9`, `:261` — prompt i link claude.ai
- `components/interactive.tsx:82-150` — przycisk „Install maestro”
- `scripts/strona-na-zywo.mjs:35-48` — stany sprawdzeń na żywo
- `tests/e2e/zasoby.spec.ts:18-36` — wzorce prefiksu kroku 14
- `context/changes/instalacja-przez-agenta/plan.md` `#### Manual` 4.3–4.4 — warunek scalenia

## Architecture Insights

- Kod strony, testy i skrypt sprawdzenia na żywo spełniają Oczekiwany efekt i I1–I9, I12; nowa linia danych testowych nie wymaga zmian w kodzie. Plan nie ma czego budować — jedyna otwarta rzecz to polecenie I11 i ręczne wiersze 4.3–4.4.
- Stany w `scripts/strona-na-zywo.mjs` muszą zostać znak w znak z `change.md`.
- `.github/workflows/**` zmienia tylko autopilot z kopii w `chronione/`; po wpisaniu porównanie kopii z obecnym plikiem daje 0 różnic, a zakres zmiany workflow mierzy porównanie z `main`.
- `.claude/locked-tests` zapisuje autopilot.

## Ryzyka do decyzji przed planem

- I11: polecenie `diff .github/workflows/pages.yml context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml | grep -c '^[<>]' | grep -qx 2` kończy się kodem 1, bo po `222c363` kopia i workflow są równe (0 linii różnicy); sens kryterium jest spełniony względem `main` (jedna zamieniona linia prefiksu). To samo ryzyko zgłosił `research-2.md`, a przebieg implement (`runs/2026-12-02-220705-goal-implement.md`, R1) go nie rozstrzygnął — zmiana polecenia to zmiana kryterium akceptacji, więc potrzebna decyzja człowieka, np. porównanie z `git show main:.github/workflows/pages.yml` zamiast z obecnym plikiem.

## Open Questions

- Czy `npm run test:e2e` przechodzi na `efd1d3c` — nie uruchomione w tym kroku (Docker); od `a4b2ec4` kod strony i testów e2e się nie zmienił.
- Czy claude.ai wstawia prompt z parametru `q` — poza zakresem zmiany (sprawdzi pozycja laboratorium S-90 po publikacji).
