<!-- PLAN-REVIEW-REPORT -->
# Plan Review: Przejście na produkcję (c01146a..c410673) Implementation Plan

- **Plan**: context/changes/przejscie-20261202-2231/plan.md
- **Mode**: Deep
- **Date**: 2026-12-02
- **Verdict**: REVISE
- **Findings**: 2 critical, 2 warnings, 1 observation

## Grounding

Grounding: 10/10 istniejących ścieżek ✓ (2 nowe pliki planu jeszcze nie istnieją, zgodnie z planem), symbole autopilota `live_required`, `live_verdict`, `no_data`, `transition_missing`, `before_production` ✓; R4 (`validate_change.py --rules 4`): exit 0; Progress↔Phase: zgodne (1.1–1.3, 2.1–2.5).

Najmniejsza zmiana spełniająca intencję: polecenia dwóch sprawdzeń na żywo, których bramka wymaga (`przejscie-bezpieczenstwo`, `przejscie-odlozone`), z testami bez sieci; `przejscie.md` z czterema wynikami opartymi na przejrzeniu całej różnicy c01146a..c410673; linie `- przeniesienie: brak` i `- porównanie: brak` w `## Wdrożenie` za zgodą człowieka; poprawki blokujących uwag przeglądów. Plan nie wychodzi poza ten zakres (wpis D-025 to zapis odłożonej sprawy w rejestrze, nie nowy mechanizm).

## Findings

### F1 — Polecenie kryterium 2.2 `sprawy_bezpieczenstwa.py --repo` kończy się kodem 2

- **Severity**: ❌ CRITICAL
- **Location**: Phase 2 — Success Criteria (2.2) i Changes Required 1 (`## Odłożone sprawy`); Current State Analysis
- **Detail**: Plan każe uruchomić `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo`. `--repo` wymaga wartości: bez niej skrypt wypisuje `error: bad usage: --repo` i kończy się kodem 2, więc kryterium 2.2 nie przejdzie, a dowód w `## Odłożone sprawy` byłby wynikiem błędu użycia. `--repo .` (albo bez flagi) daje `OK: brak otwartej sprawy A; wpisy: 24, wpisy bezpieczeństwa: 0, otwarte sprawy B: 0` i kod 0.
- **Fix A ⭐ Recommended**: Zamienić w planie (kryterium 2.2, kontrakt `## Odłożone sprawy`, Current State Analysis) polecenie na `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .` uruchamiane z katalogu repo.
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): Polecenie `sprawy_bezpieczenstwa.py --repo` bez wartości kończy się kodem 2, więc kryterium 2.2 nie przejdzie przy zwykłym wykonaniu planu, a dowód w `## Odłożone sprawy` byłby wynikiem błędu użycia; `--repo .` mieści się w intencji i niczego w niej nie zmienia.

### F2 — Test porównuje `stan_koncowy` z `change.md`, który po archiwizacji znika z `context/changes/`

- **Severity**: ❌ CRITICAL
- **Location**: Phase 1 — Changes Required 3 (`tests/repo/przejscie-na-zywo.spec.ts`, Contract)
- **Detail**: Kontrakt testu: „`stan_koncowy` porównany z tekstem kroku w `change.md`”. Test biegnie w `npm run verify` na stałe i autopilot go zablokuje (`.claude/locked-tests`), a `/archive` przenosi `context/changes/przejscie-20261202-2231/` do `context/archive/`; od tej chwili test nie znajdzie pliku i `npm run verify` nie przejdzie w każdej kolejnej zmianie. Istniejący wzór tego nie robi: `scripts/strona-na-zywo.mjs:33-48` trzyma stany końcowe zarchiwizowanej zmiany `instalacja-przez-agenta` jako stałe skopiowane znak w znak, a `tests/repo/na-zywo.spec.ts:52-60` czyta `context/foundation/start.md`, który zostaje. Autopilot i tak porównuje `stan_koncowy` z obietnicą z `change.md` (`live_verdict`, `autopilot.py:12098-12156`).
- **Fix A ⭐ Recommended**: Skrypt trzyma oba stany końcowe jako stałe skopiowane znak w znak z kroków 1 i 4 scenariusza (jak `STANY` w `strona-na-zywo.mjs`), a test porównuje `stan_koncowy` z tymi samymi dosłownymi tekstami zapisanymi w teście, bez czytania `context/changes/`.
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): Po `/archive` katalog `context/changes/przejscie-20261202-2231/` znika, więc test czytający `change.md` sprawi, że `npm run verify` nie przejdzie w każdej kolejnej zmianie; stałe skopiowane znak w znak, jak `STANY` w `strona-na-zywo.mjs`, zostawiają zgodność `stan_koncowy` z krokami 1 i 4 scenariusza.

### F3 — `po-publikacji` bez czekania trafi na starą stronę bez `/setup.md` i zatrzyma wdrożenie

- **Severity**: ⚠️ WARNING
- **Location**: Decyzje planu („Tryby `przejscie-bezpieczenstwo`”); Phase 1 — Changes Required 1 (Contract)
- **Detail**: Plan: „`po-publikacji`: odczyt `$NA_ZYWO_ADRES` bez czekania (stara i nowa strona muszą tak samo nie mieć sekretów)”, a kontrakt wymaga `<adres>/setup.md` z 200. Przy „Wdrażamy” autopilot uruchamia obietnice przejścia w miejscu `po-publikacji` zaraz po udanej publikacji (`deploy_checks`, `autopilot.py:14775-14781`, `14950-14959`), 3 próby co 30 s (`autopilot.py:573-574`), bez czekania na odświeżenie GitHub Pages. Dzisiejsza produkcja daje 404 dla `/setup.md` (`research.md`, „Stan produkcji i domeny”), więc przy opóźnieniu Pages sprawdzenie da „nie przeszło”, a przy `cofnięcie: brak` to zatrzymanie z wersją już na produkcji (`autopilot.py:14979-14983`). `strona-na-zywo.mjs` z tego powodu czeka co 15 s do 15 minut (`:28-29`, `:466-480`); `LIVE_TIMEOUT` to 1200 s.
- **Fix A ⭐ Recommended**: W `po-publikacji` skrypt czeka jak `strona-na-zywo.mjs` (odczyt z parametrem omijającym pamięć podręczną co 15 s, najwyżej 15 minut), aż `<adres>/setup.md` odpowie 200, i dopiero wtedy robi jedno pełne sprawdzenie; sekret albo plik prywatny z 200 daje „nie przeszło” od razu, bez czekania (warianty testu „nie przeszło” nie czekają).
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): Przy „Wdrażamy” (krok 1 scenariusza) autopilot uruchamia sprawdzenie zaraz po publikacji, a produkcja z opóźnieniem GitHub Pages daje 404 dla `/setup.md`, więc sprawdzenie bez czekania da „nie przeszło” i zatrzyma wdrożenie z wersją już na produkcji; czekanie jak w `strona-na-zywo.mjs` z natychmiastowym „nie przeszło” przy sekrecie albo pliku prywatnym z 200 mieści się w intencji i nie osłabia sprawdzenia.

### F4 — Dopisanie dwóch linii do `## Wdrożenie` w trakcie przebiegu zatrzyma `przygotowanie-wdrozenia`

- **Severity**: ⚠️ WARNING
- **Location**: Phase 2 — Manual Verification (2.5); Critical Implementation Details; Decyzje planu („Pola `przeniesienie`/`porównanie`”)
- **Detail**: Plan zakłada, że sesja główna dopisze `- przeniesienie: brak` i `- porównanie: brak` „po implementacji” i że „`brak` niczego nie zmienia w działaniu autopilota”. To prawda dla `no_data` (`autopilot.py:6347-6353`; `porównanie` czytane tylko przy `przeniesienie` różnym od `brak`, `:6227`, `:6248`), ale autopilot przy starcie zapisał migawkę linii `## Wdrożenie` (`autopilot.py:11364-11377`), a `prep_run` porównuje ją z HEAD (`:14060-14063`, `:11380-11395`): zmiana sekcji po starcie daje zatrzymanie rodzaju zgoda w `przygotowanie-wdrozenia`. Przejście wymaga wtedy zgody człowieka zapisanej w linii zatrzymania i ponownego uruchomienia z `--przyjmij` (nowa migawka z HEAD, `:11086-11089`, `:16537-16557`). Plan tego nie opisuje, więc sesja główna i człowiek nie wiedzą, że to zatrzymanie jest oczekiwane.
- **Fix A ⭐ Recommended**: Dopisać w wierszu ręcznym 2.5 i w „Critical Implementation Details”, że dopisanie linii po starcie autopilota zatrzyma `przygotowanie-wdrozenia` zatrzymaniem o zgodę i że droga dalej to zgoda człowieka w linii zatrzymania i ponowne uruchomienie z `--przyjmij`; `przejscie.md` (`## Dane`) mówi o polach jako dopisywanych przez sesję główną.
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): Wiersz ręczny 2.5 jest zwykłą ścieżką planu, a dopisanie linii do `## Wdrożenie` po starcie autopilota zatrzyma `przygotowanie-wdrozenia` o zgodę; poprawka tylko opisuje w planie to oczekiwane zatrzymanie i drogę dalej (zgoda człowieka i `--przyjmij`), bez zmiany sekcji ani kryteriów.

### F5 — Decyzja z góry „każde sprawdzenie ze scenariusza dostaje polecenie” a brak poleceń dla kroków 2 i 3

- **Severity**: 👁 OBSERVATION
- **Location**: Decyzje planu („Testy skryptu”); Desired End State
- **Detail**: `change.md` (`**Decyzje z góry.**`, źródło: autopilot): „Każde sprawdzenie ze scenariusza dostaje polecenie w ## Sprawdzenie na żywo”. Plan daje polecenia tylko `przejscie-bezpieczenstwo` i `przejscie-odlozone`; `przejscie-dane` i `przejscie-kopia` przy `no_data` dostają „nie dotyczy” bez polecenia (`autopilot.py:12037`, `:12046-12049`) i `live_running` je pomija (`:12562`), więc bramka działa. Plan nie łączy tego jawnie z decyzją.
- **Fix**: Dopisać w „Decyzjach planu” jedno zdanie, że decyzja z góry jest spełniona mechanizmem `no_data` autopilota (jej źródła), bo polecenia kroków 2 i 3 nigdy by nie biegły.
- **Decision**: AUTO-SKIP (styl): Uwaga dotyczy tylko opisu: bramka działa, bo kroki 2 i 3 dostają „nie dotyczy” mechanizmem `no_data`, a brak zdania łączącego to z decyzją z góry nie jest błędem ani złamanym kryterium.
