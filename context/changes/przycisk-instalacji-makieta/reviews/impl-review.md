<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: przycisk-instalacji-makieta

- **Plan**: context/changes/przycisk-instalacji-makieta/plan.md
- **Scope**: Phase 1–2 of 2 (zakres 5dfd82f..3e3d55e)
- **Date**: 2026-12-03
- **Verdict**: REJECTED
- **Findings**: 1 critical, 0 warnings, 4 observations

## Sprawdzenia

- `npm run test:e2e -- --grep "krok 10\b"` → exit 0 (4 passed)
- `npm run test:e2e -- --grep "krok 4\b"` → exit 0 (4 passed)
- `npm run test:e2e -- --grep "krok 13\b"` → exit 0 (2 passed)
- `npm run typecheck` → przyjęte z O14 (runs/2026-12-03-065629-goal-implement.md), commit 9b47075
- `npm run test:e2e -- --grep "wygląd jak makieta"` (C1) → przyjęte z O8 (runs/2026-12-03-065629-goal-implement.md), commit 9b47075
- worktree z `c8aad79` i `npm run test:e2e -- --grep "wygląd jak makieta"` (C2, plan 2.2) → exit 0 (na kodzie S-06: 4 failed, 0 passed); plik `wyglad-s06.txt` różnił się tylko czasami i wrócił do wersji z commita
- `test "$(ls …/zrzuty/*.png | wc -l)" -eq 120` → przyjęte z O10, commit 9b47075
- `npm ci && npm run verify && npm run test:e2e && python3 … --rules 6` (C8) → wszystkie części przyjęte z O11, commit 9b47075
- `npm run test:e2e -- --grep "krok 10"` (C3, C4, C5) → exit 0 (4 passed)
- `npm run test:e2e -- --grep "krok 4"` (C6) → exit 0 (4 passed)
- C2 (weryfikator): spełnione. `wyglad-s06.txt` ma 4 failed i 60 miękkich błędów, po jednym na przypadek. Przycisk S-06 jest o 24 px węższy niż w makiecie (brak strzałki ⌄ łapie samo porównanie rozmiaru), a menu z nagłówka na telefonie jest przesunięte o −32 px (położenie łapie różnicę 6).
- C7 (weryfikator): spełnione. Żadna asercja schowka, adresu, nowej karty, 2 s, Escape, panelu w oknie ani kontrastu nie zniknęła. Selektor kroku 13 objął dodatkowo `small`.
- C9 (weryfikator): spełnione. `zrzuty/` ma 120 plików: 60 kombinacji miejsca, stanu, szerokości i elementu, każda z plikiem `-strona` i `-makieta`.
- Dodatkowy punkt (1), sekrety w CI: nie dotyczy, przechodzi. Gałąź nie zmienia `.github/workflows/` ani `context/changes/przycisk-instalacji-makieta/chronione/`.
- Dodatkowy punkt (2), migracje bazy: nie dotyczy, przechodzi. Gałąź nie dodaje migracji.

## Findings

### F1 — Sprawdzenie na żywo `przycisk-instalacji` nie przechodzi na nowych znacznikach menu

- **Severity**: ❌ CRITICAL
- **Location**: scripts/strona-na-zywo.mjs:277-279 wobec components/interactive.tsx:199-261
- **Detail**: Sprawdzenie `przycisk-instalacji` (linie „Sprawdzenie:” kroków 4 i 10 scenariusza) porównuje dokładny tekst elementów. Szuka `<button>` o tekście dokładnie „Copy setup prompt”, `<p>` z opisem „Paste into Claude Desktop → Code tab” i `<a>` o tekście dokładnie „Start in Claude.ai”. Po zmianie przycisk wiersza ma też `<small>` z opisem, czyli tekst „Copy setup prompt Paste into Claude Desktop → Code tab”. Opis nie jest już w `<p>`, tylko w `<small>`. Link ma tekst „Start in Claude.ai Claude explains everything first ↗”. „Czego nie robimy” obiecuje, że sprawdzenie zostaje bez zmian i dalej potwierdza trzy przyciski z opcjami. `npm run verify` tego nie łapie, bo `tests/repo` nie ma testu `strona-na-zywo.mjs`. Publikacja zatrzyma się na sprawdzeniu `przed-publikacja`.
- **Example**: funkcje sprawdzenia uruchomione na `out/index.html` zbudowanym z nowego kodu. Oczekiwane według kroków 4 i 10 scenariusza: pusta lista `braki`. Wynik: 9 braków, czyli `nagłówek: brak opcji „Copy setup prompt”`, `nagłówek: brak opisu „Paste into Claude Desktop → Code tab”`, `nagłówek: brak opcji „Start in Claude.ai”` i te same trzy dla `hero` i `sekcja na dole`.
- **Fix A ⭐ Recommended**: Przebudować znaczniki wiersza tak, żeby `<button>` i `<a>` miały w tekście tylko tytuł opcji (ikona bez tekstu), a opis jako `<p>` i ↗ były obok w opakowaniu wiersza. Nakładka `::after` przycisku albo linku obejmuje cały wiersz, więc obszar kliknięcia i wygląd zostają jak w makiecie, a potwierdzają to testy „wygląd jak makieta”.
  - Intent: within
- **Fix B**: Zmienić `przyciskInstalacji` w `scripts/strona-na-zywo.mjs`, żeby czytał tytuł `.inst-t` i opis z `<small>`.
  - Intent: changes „Czego nie robimy” (sprawdzenie na żywo `przycisk-instalacji` bez zmian)
- **Decision**: AUTO-FIX (normalne używanie): Sprawdzenie `przycisk-instalacji` z kroków 4 i 10 scenariusza daje 9 braków na zbudowanej stronie, więc publikacja zatrzyma się na `przed-publikacja`; Fix A zostaje w granicach intencji, a Fix B zmienia sprawdzenie na żywo, którego „Czego nie robimy” zabrania ruszać, dlatego A.

### F2 — `lucide-react` nie jest już używany

- **Severity**: 👁 OBSERVATION
- **Location**: package.json:17; context/foundation/prd.md:27, context/foundation/streszczenie.md:54, context/foundation/stack-assessment.md:24
- **Detail**: Zmiana usunęła `import { Check } from "lucide-react"`, jedyne użycie pakietu w `app/`, `components/`, `lib/` i `tests/`. Pakiet został w zależnościach, a opisy stosu dalej mówią, że ikony pochodzą z lucide-react. Plan zabrania zmiany `package.json` („krok 16”), więc w tej zmianie nie da się go usunąć.
- **Fix**: Zanotować usunięcie `lucide-react` i poprawkę opisów stosu na osobną, późniejszą zmianę.
- **Decision**: AUTO-SKIP (styl): Nieużywany już `lucide-react` i opisy stosu w dokumentach nie psują żadnego zachowania strony ani kryterium, a pakietu nie da się usunąć w tej zmianie, bo `package.json` musi zostać jak w `5e4dcac` („krok 16”).

### F3 — Kliknięcie wewnątrz menu nie zamyka go, a w makiecie zamyka

- **Severity**: 👁 OBSERVATION
- **Location**: components/interactive.tsx:133-136
- **Detail**: W makiecie słuchacz kliknięć dokumentu zamyka menu także po kliknięciu „Start in Claude.ai” i podpisu „Or start in your browser”. Na stronie menu zostaje w obu przypadkach otwarte, więc ktoś wracający z karty Claude.ai dalej je widzi. Intencja mówi tylko o kliknięciu poza menu.
- **Fix**: Zostawić właścicielowi do decyzji w późniejszej zmianie, czy menu ma się zamykać po „Start in Claude.ai”.
- **Decision**: AUTO-SKIP (przypadek szczególny): Intencja wylicza zamykanie przyciskiem, kliknięciem poza menu i Escape i tak działa C5, a menu otwarte po powrocie z karty Claude.ai nie łamie żadnego kryterium ani kroku scenariusza.

### F4 — Dostępność stanu po kopiowaniu

- **Severity**: 👁 OBSERVATION
- **Location**: components/interactive.tsx:200-218
- **Detail**: Przez 2 s przycisk pokazuje „Prompt copied”, ale `aria-labelledby` zostawia mu nazwę „Copy setup prompt” (WCAG 2.5.3). Obszar `role="status"` siedzi wewnątrz `<button>`, którego dzieci są w ARIA prezentacyjne, więc część czytników ekranu może go nie odczytać. Plan wybrał ten układ świadomie.
- **Fix**: Sprawdzić czytnikiem ekranu w późniejszej zmianie dostępności.
- **Decision**: AUTO-SKIP (przypadek szczególny): C4 wymaga „Prompt copied” w obszarze `role="status"` i przechodzi; odczyt zależy od konkretnego czytnika, plan wybrał układ świadomie, a pełny audyt dostępności jest w Non-Goals PRD.

### F5 — Zamykanie dotknięciem poza menu na iPhonie niesprawdzone

- **Severity**: 👁 OBSERVATION
- **Location**: components/interactive.tsx:138
- **Detail**: Słuchacz siedzi na `document`. W iOS Safari dotknięcie elementu, którego nie da się kliknąć, może nie dać zdarzenia `click` na `document`. C5 jest testowane tylko w Chromium. Makieta ma ten sam mechanizm, więc zachowanie i tak jest z nią zgodne.
- **Fix**: Przed publikacją sprawdzić na iPhonie zamykanie dotknięciem poza menu z kroku 10.
- **Decision**: AUTO-SKIP (przypadek szczególny): Zachowanie iOS Safari to niepotwierdzone przypuszczenie o jednej przeglądarce, a mechanizm jest taki sam jak w zaakceptowanej makiecie i menu dalej zamyka się przyciskiem.
