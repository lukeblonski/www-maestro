<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Testy funkcji zapisu na prawdziwym Resend i atrapie z zapisu

- **Plan**: context/changes/resend-prawdziwe-testy/plan.md
- **Scope**: Phase 1 of 1 — tylko różnica poprawki po nieudanym sprawdzeniu przed archiwum: `ac8f043dc113326524ef06caad145d53d1ea8129..47794e6` (pliki: `scripts/test-e2e.sh`, `CLAUDE.md`, `change.md`; wpis PC1 w planie)
- **Date**: 2026-12-10
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 3 observations

## Sprawdzenia

- `npm run typecheck` → exit 0 (uruchomione w przeglądzie; wyniki implementacji są z drzewa 47021b5, innego niż HEAD).
- `npx playwright test -c playwright.bez-przegladarki.config.ts --project repo --grep "funkcja zapisu — (poprawny zapis|oba wywołania Resend)"` → bez przebiegu: bramka przed scaleniem.
- `bash scripts/przebieg-na-atrapie.sh context/changes/resend-prawdziwe-testy/przebieg-na-atrapie.txt` → bez przebiegu: bramka przed scaleniem.
- `npm ci && npm run verify` (też C3) → bez przebiegu: bramka przed scaleniem (dowód samonaprawy w `change.md`: `npm run verify` 24 passed, no leaks found; `npm run test:e2e` w obrazie factory-projekt:v1.65.0-1: 32 passed i krok 15 passed).
- Kryteria C1, C2, C4, C5: różnica poprawki nie dotyka `worker/index.ts`, `tests/repo/funkcja-zapisu.spec.ts`, `scripts/przebieg-na-atrapie.sh`, zapisu kształtu ani `.github/workflows/`, więc ocena z `reviews/impl-review.md` i jego zamknięcia się nie zmienia.
- Punkt (1) sekrety w CI: różnica nie dodaje ani nie zmienia pliku w `.github/workflows/` ani w `context/changes/resend-prawdziwe-testy/chronione/.github/workflows/` — nie dotyczy.
- Punkt (2) migracje bazy: różnica nie dodaje migracji, a projekt nie ma bazy — nie dotyczy.

## Findings

### F1 — Plan testów nie opisuje trzeciej drogi uruchomienia testów przeglądarki

- **Severity**: 👁 OBSERVATION
- **Location**: context/foundation/test-plan.md:133
- **Detail**: Poprawka dodaje w `scripts/test-e2e.sh:44-47` drogę „w kontenerze projektu Factory (bez Dockera, z `PLAYWRIGHT_BROWSERS_PATH`) wprost, bez instalacji”, opisaną w `CLAUDE.md:22`; §6.1 planu testów wymienia dalej tylko kontener Dockera i CI. Ta linia była nieaktualna już wcześniej (`NEXT_PUBLIC_BASE_PATH=/www-maestro`), co nie pochodzi z tej poprawki.
- **Fix**: Dopisać w `context/foundation/test-plan.md:133` w nawiasie „; w kontenerze projektu Factory (bez Dockera, z `PLAYWRIGHT_BROWSERS_PATH`) wprost, bez instalacji”.
- **Decision**: AUTO-SKIP (styl): Uwaga dotyczy tylko opisu w planie testów (§6.1 nie wymienia trzeciej drogi uruchomienia testów przeglądarki, a linia była nieaktualna już przed poprawką), nie ma w niej błędu przy normalnym używaniu, ataku z „Chroni przed” ani kodu zmiany, który da się usunąć albo uprościć.

### F2 — Odpowiedź D-008 w planie jest nieaktualna po poprawce

- **Severity**: 👁 OBSERVATION
- **Location**: context/changes/resend-prawdziwe-testy/plan.md:76
- **Detail**: `## Odłożone sprawy` mówi „D-008: zostaje, bo zmiana nie dotyka `scripts/test-e2e.sh`”, a poprawka 47794e6 ten plik zmienia (warunek „Kiedy wrócić” D-008, `context/foundation/limitations.md:54`). Poprawka nie rusza liczenia testów ani `--project readme "$@"`, więc ograniczenie D-008 zostaje takie samo; nieaktualny jest tylko powód.
- **Fix**: Zmienić powód w linii D-008 na: zmiana dotyka `scripts/test-e2e.sh` tylko wyborem drogi uruchomienia (nowa gałąź bez Dockera), bez zmian w liczeniu testów i argumentach `--project readme`, a plan i `CLAUDE.md` dalej wybierają testy tylko przez `--grep`.
- **Decision**: AUTO-SKIP (styl): Odpowiedź D-008 „zostaje” dalej jest prawdziwa, bo poprawka nie zmienia liczenia testów ani `--project readme "$@"`, a nieaktualny jest tylko jej powód, więc to sprawa opisu, a nie błąd przy normalnym używaniu ani złamane kryterium akceptacji.

### F3 — Nowa gałąź nie odcina sieci sama i może się włączyć poza kontenerem Factory

- **Severity**: 👁 OBSERVATION
- **Location**: scripts/test-e2e.sh:44-47
- **Detail**: Gałąź Dockera odcina sieć sama (`--network none`); nowa gałąź polega na tym, kto uruchamia kontener (bramka uruchamia go z `--network none`), a krok 11 i tak łapie każde żądanie poza adres strony. Na komputerze bez `docker`, ale z `PLAYWRIGHT_BROWSERS_PATH` wskazującym istniejący katalog, skrypt uruchomi Chromium wprost i zakończy się mniej czytelnym błędem bibliotek zamiast komunikatu o braku Dockera. Przypadek hipotetyczny.
- **Fix**: Wybierać gałąź po jawnym znaczniku kontenera Factory (zmienna ustawiana przez bramkę) zamiast „brak docker i katalog przeglądarek”.
- **Decision**: AUTO-SKIP (przypadek szczególny): Komputer bez `docker`, ale z `PLAYWRIGHT_BROWSERS_PATH` wskazującym istniejący katalog, to przypadek wymyślony spoza scenariusza człowieka i spoza „Chroni przed” (zmiana nie opisuje modelu zagrożenia, więc przyjęto „przypadkowy błąd agenta, nie celowe obejście”), skutkiem byłby tylko mniej czytelny błąd, bramka i tak uruchamia kontener z `--network none`, a krok 11 łapie każde żądanie poza adres strony; nowej gałęzi nie da się usunąć, bo bez niej testy przeglądarki nie przechodzą w bramce przed scaleniem.
