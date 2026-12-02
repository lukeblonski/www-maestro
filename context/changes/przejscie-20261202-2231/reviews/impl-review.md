<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Przejście na produkcję (c01146a..c410673)

- **Plan**: context/changes/przejscie-20261202-2231/plan.md
- **Scope**: Phase 1–2 of 2 (zmiana c41067398..ccdf5d9 i cały zakres przejścia c01146a..c41067398, przy pierwszym wejściu na produkcję cała aplikacja w c41067398 razem z `worker/`)
- **Date**: 2026-12-02
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 5 observations

## Punkty przeglądu z promptu

- **(1) Sekrety w CI — przeszło.** `.github/workflows/pages.yml` (ten sam w c41067398 i HEAD) ma trzy użycia `secrets.` (linie 30, 37, 38), wszystkie w jednym kroku „Publish sign-up function” z `cloudflare/wrangler-action` przypiętym do SHA, co zgadza się z polem „narzędzia z sekretami” w `## Wdrożenie`; żaden inny krok nie dostaje sekretu, workflow ma `permissions: {}`, a oba checkouty `persist-credentials: false`. Zakres zmienia tylko linię `NEXT_PUBLIC_BASE_PATH: ""`. `context/foundation/infrastructure.md` i katalog `chronione/.github/workflows/` nie istnieją.
- **(2) Migracje bazy — nie dotyczy.** Zakres nie dodaje migracji; `worker/wrangler.toml` (Durable Object `LimitZapisow`, `tag = "v1"`) bez zmian.
- **(3) Pełne sprawdzenie bezpieczeństwa przejścia — brak otwartej sprawy A.** Strona to statyczny eksport bez logowania i bez danych, bez adresu e-mail w treści i w `public/setup.md`; `InstallButton` kopiuje stały prompt i otwiera `claude.ai` z `rel="noopener noreferrer"`; `scripts/serwer-statyczny.mjs` odrzuca ścieżki poza `out/`; `worker/index.ts` bierze klucz i adres tylko z `env`, zwraca tylko `{ ok }`, ma limity i maskuje klucz i adresy w logach; `public/setup.md` wymaga zgody przed czterema akcjami. Sprawy wiadome bez blokady: F3.

## Kryteria i polecenia

- 1.1 `npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/przejscie-na-zywo.spec.ts` (PC1) — przyjęte z O1 (runs/2026-12-02-224940-goal-implement.md), commit 261351a.
- 1.2 `npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/na-zywo.spec.ts` (PC1) — przyjęte z O2, commit 261351a.
- 1.3 / 2.3 `npm ci && npm run verify` — przyjęte z O3, commit 261351a.
- 2.1 pętla `awk` po czterech częściach `przejscie.md` — exit 0.
- 2.2 `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .` — przyjęte z O9, commit 5dd87e5.
- 2.4 `npm run test:e2e` — przyjęte z O11, commit 5dd87e5.
- 2.5 (Manual) — `[ ]`, czeka na sesję główną (F1).
- P1 spełnione (punkt 3 wyżej, `## Bezpieczeństwo` z `- wynik: przeszło`); P3 spełnione (`kopia: brak`, `przywrócenie: brak` w `## Wdrożenie`, `## Kopia i powrót` z wynikiem); P4 spełnione (rejestr bez `- Termin:`, 2.2); P5 spełnione (uwagi plan-review poprawione w 4f8febb, ten przegląd nie ma uwag blokujących); P2 czeka na wiersz ręczny 2.5 (F1).

## Findings

### F1 — `## Wdrożenie` nie ma jeszcze pól `- przeniesienie:` i `- porównanie:`

- **Severity**: 👁 OBSERVATION
- **Location**: CLAUDE.md, sekcja `## Wdrożenie`
- **Detail**: P2 wymaga tych dwóch linii. Plan przypisuje je wierszowi ręcznemu 2.5 (sesja główna, za zgodą człowieka), który jest `[ ]`, i każe przeglądowi traktować ich brak jako czekający wiersz ręczny, a nie uwagę blokującą; krok agenta `## Wdrożenie` nie zmienia („What We're NOT Doing”). `## Dane` w `przejscie.md` opisuje już `brak` dla obu pól.
- **Fix**: Sesja główna dopisuje `- przeniesienie: brak` i `- porównanie: brak` za zgodą człowieka (wiersz 2.5); zatrzymanie `przygotowanie-wdrozenia` o zgodę jest wtedy oczekiwane (plan-review F4).
- **Decision**: AUTO-SKIP (styl): Uwaga nie wskazuje błędu w kodzie, tylko stan czekającego wiersza ręcznego 2.5: plan daje dopisanie `- przeniesienie: brak` i `- porównanie: brak` sesji głównej za zgodą człowieka, a krok agenta nie zmienia `## Wdrożenie`, więc krok poprawek nie ma tu nic do zrobienia.

### F2 — `przejscie-odlozone` nie widzi przyjęcia wpisu przez właściciela

- **Severity**: 👁 OBSERVATION
- **Location**: scripts/przejscie-na-zywo.mjs:289-312
- **Detail**: Skrypt liczy każdy obowiązujący wpis z `- Termin: przed produkcją` jako blokujący, a przyjęcie przez `--przyjmij` żyje w stanie autopilota (`przejscie_przyjete`), nie w repo. To świadomy wybór planu („Decyzje planu”), a bramka i tak pokazuje te wpisy przy zatrzymaniu. Dziś rejestr nie ma żadnej linii `- Termin:`, więc przypadek jest hipotetyczny.
- **Fix**: Zostawić; ewentualnie w późniejszej zmianie Factory przekazywać skryptowi numery przyjętych wpisów.
- **Decision**: AUTO-SKIP (przypadek szczególny): Rejestr nie ma dziś żadnej linii `- Termin:`, więc przyjęty przez właściciela wpis „przed produkcją” to przypadek wymyślony; plan świadomie trzyma przyjęcie w stanie autopilota (`--przyjmij`), a bramka i tak pokazuje te wpisy przy zatrzymaniu.

### F3 — Opublikowana funkcja zapisu poza sprawdzeniem `przejscie-bezpieczenstwo`, a CI dalej podaje jej klucz Resend i adres właściciela

- **Severity**: 👁 OBSERVATION
- **Location**: .github/workflows/pages.yml:15-38; scripts/przejscie-na-zywo.mjs:155-190; worker/index.ts:18, 234 (c41067398)
- **Detail**: Funkcja w `workers.dev` to jedyna część aplikacji, która w działaniu trzyma sekrety; po przejściu strona jej nie woła, a `Origin` wskazuje starą stronę, który klient spoza przeglądarki poda sam. Sprawdzenie kroku 1 czyta stronę i `api.resend.com`, a adresu funkcji nie odpytuje. Kod funkcji zwraca tylko `{ ok }` i ma limity (5/min i 10/dobę z IP, 90/dobę łącznie), więc wycieku nie ma; ryzyko to dopisywanie cudzych adresów do kontaktów Resend i e-maile do właściciela, opisane w D-025. Plan świadomie zostawia funkcję (pytanie do człowieka rozstrzygnięte rekomendacją).
- **Fix**: Pokazać przy „Wdrażamy” jako sprawę wiadomą (D-025); przy domknięciu D-025 usunąć job `worker` razem z sekretami w CI.
- **Decision**: AUTO-SKIP (przypadek szczególny): Funkcja zapisu z jobem `worker` i sekretami w CI jest na produkcji już w c01146a, a przejście zmienia w `pages.yml` tylko `NEXT_PUBLIC_BASE_PATH`, więc zmiana nie daje obcemu nic więcej; funkcja nie zwraca klucza ani danych (tylko `{ ok }`) i ma limity, a nadużycie wymaga celowo podrobionego `Origin` spoza przeglądarki, czego nie obejmuje model zagrożenia (`change.md` nie ma „Chroni przed”, więc przyjęte jest „przypadkowy błąd agenta, nie celowe obejście”); sprawa jest już opisana w D-025 jako decyzja planu `rozstrzygnął: agent`.

### F4 — Pozostałości usuniętego formularza w zakresie przejścia

- **Severity**: 👁 OBSERVATION
- **Location**: app/globals.css:117-123, 134, 174-175; DESIGN.md:156, 162; .impeccable/design.json:494, 571; README.md:84; context/foundation/limitations.md (D-001, D-020)
- **Detail**: Style `.join`, `.field-row*`, `.form-trap` i wzmianki dotyczą usuniętych `WaitlistForm` i `lib/waitlist.ts`; większość z nich triage zmiany instalacja-przez-agenta oznaczył już AUTO-SKIP, poza `.impeccable/design.json`. Bez skutku dla budowy, testów i bezpieczeństwa.
- **Fix**: Posprzątać w późniejszej zmianie; przejście nie dodaje funkcji.
- **Decision**: AUTO-SKIP (styl): Martwe style `.join`, `.field-row*` i `.form-trap` oraz wzmianki w `DESIGN.md`, `.impeccable/design.json`, `README.md` i rejestrze to pozostałości sprzed przejścia, a nie kod dodany przez zmianę; nie wpływają na budowę, testy ani bezpieczeństwo, a „Czego nie robimy” ogranicza przejście do sprawdzenia i poprawek tego, co idzie na produkcję.

### F5 — Postać `%xx` adresu właściciela nie trafi, gdy kod znaku ma literę szesnastkową

- **Severity**: 👁 OBSERVATION
- **Location**: scripts/przejscie-na-zywo.mjs:119-120, 130-131
- **Detail**: `encodeURIComponent(male)` daje wielkie litery w kodach (`+` → `%2B`), a tekst odpowiedzi przed szukaniem idzie na małe litery; `%40` działa, bo nie ma liter.
- **Example**: adres właściciela `a+b@x.com`, odpowiedź zawiera `a%2Bb%40x.com` → oczekiwane (krok 1 scenariusza: „żadna odpowiedź nie ma sekretu”) `nie przeszło`; kod szuka `a%2Bb%40x.com` w `a%2bb%40x.com` i daje `przeszło`.
- **Fix**: `encodeURIComponent(male).toLowerCase()`.
- **Decision**: AUTO-FIX (bezpieczeństwo A): Zabezpieczyłem wykrywanie adresu właściciela w postaci `%xx` w sprawdzeniu `przejscie-bezpieczenstwo`, stosując małe litery w zakodowanej postaci (`encodeURIComponent(male).toLowerCase()`), bo tekst odpowiedzi jest już porównywany małymi literami.
