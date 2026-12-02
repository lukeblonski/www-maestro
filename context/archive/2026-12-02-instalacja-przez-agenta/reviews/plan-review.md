<!-- PLAN-REVIEW-REPORT -->
# Plan Review: Strona pod runmaestro.si z przyciskiem Install maestro i setup.md

- **Plan**: context/changes/instalacja-przez-agenta/plan.md
- **Mode**: Deep
- **Date**: 2026-12-02
- **Verdict**: REVISE
- **Findings**: 1 critical, 2 warnings, 2 observations

## Grounding

Grounding: 21/21 paths ✓; 7/7 symbols ✓ (`poHydracji`, `PREFIKS`, `ADRES_FUNKCJI`, `atrapaFunkcji`, `SPRAWDZENIA`, `pobierz`, `oczysc`). Rule 4 passes and Progress↔Phase is consistent. The sha256 of the laboratory `setup.md` matches the Ograniczenia. The repo has no `lessons.md` and no `contract-surfaces.md`.

Smallest change: build and publish without the `/www-maestro` prefix (in `verify`, `test:e2e`, the static server and a protected copy of `pages.yml`). Copy `setup.md` from the laboratory into `public/`. Replace the two links and the form with three „Install maestro” disclosure buttons (copy the prompt, or open a link to claude.ai) and change the texts in `lib/content.ts`. Rewrite the tests of the affected steps and extend `scripts/strona-na-zywo.mjs` and `CLAUDE.md` with two checks. The plan does exactly this, with no extra elements.

## Findings

### F1 — Steps 4 and 10 share `przycisk-instalacji` with two different final states

- **Severity**: ❌ CRITICAL
- **Location**: Phase 4 — 1. Skrypt sprawdzenia na żywo (`STANY`), and `change.md`, Scenariusz człowieka, steps 4 and 10
- **Detail**: In `change.md`, step 4 has `Sprawdzenie: przycisk-instalacji · stan końcowy: opublikowana strona podaje trzy przyciski „Install maestro” (nagłówek, hero, sekcja na dole), opcje …`. Step 10 has the same check with a different final state (`opublikowana strona podaje przycisk „Install maestro” z obiema opcjami i link https://claude.ai/new?q=Fetch%20… otwierany w nowej karcie`). The autopilot runs the command once per step promise (`/home/factory/fabryka/scripts/autopilot.py:12039-12059`). It passes the script only `NA_ZYWO_SCIEZKA`, with no step number (`autopilot.py:12480-12482`). It then requires `result.stan_koncowy == check["stan_koncowy"]` of that step (`autopilot.py:12142-12144`). The script writes `stan_koncowy: STANY[sciezka]`, one string per name (`scripts/strona-na-zywo.mjs:342`). The plan says „`STANY` znak w znak z pól `stan końcowy:` kroków 1, 4/10, …” and does not say how one string can equal two different ones. So one of steps 4 and 10 will always end LIVE_FAILED in the live check before the merge. The promises are recorded at the start (`recorded_promises`, `autopilot.py:11979`), and a different change.md on the branch stops the step (`promises_changed`). So the plan alone cannot fix this: it needs a change to the scenario in `change.md` and a new record of the promises.
- **Fix A ⭐ Recommended**: In `change.md`, give steps 4 and 10 one identical `stan końcowy` for `przycisk-instalacji` (step 4's text, which already covers the three buttons, the options, the link and the missing form, extended with the full link address from step 10). Use that one text as `STANY["przycisk-instalacji"]` in Phase 4. The autopilot records the promises again.
  - Intent: changes Scenariusz człowieka (stan końcowy kroku 4 albo 10)
- **Fix B**: Give step 4 its own check `przycisk-w-naglowku` (its own `STANY`, its own line in `## Sprawdzenie na żywo` in `CLAUDE.md`, and the check in the script), and leave `przycisk-instalacji` with step 10.
  - Intent: changes Scenariusz człowieka i Decyzje z góry (trzy nowe sprawdzenia zamiast dwóch)
- **Decision**: FIXED (Fix A) — człowiek: „Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.” (było: AUTO-ESCALATE (bramka 1)): Obie opcje zmieniają „stan końcowy” sprawdzenia `przycisk-instalacji` w Scenariuszu człowieka w `change.md` (A łączy teksty kroków 4 i 10, B daje krokowi 4 nowe sprawdzenie), a skrypt dostaje tylko nazwę sprawdzenia, więc samym planem nie da się sprawić, żeby kroki 4 i 10 oba przeszły na żywo.

### F2 — The second half of I6 (no prefix in project files) is not checked by „krok 14”

- **Severity**: ⚠️ WARNING
- **Location**: Phase 1 — 3. Testy kroku 14; Phase 4
- **Detail**: I6 promises that `package.json`, `playwright.config.ts`, `scripts/strona-na-zywo.mjs`, README, `VERIFICATION.md` and `CLAUDE.md` no longer use `/www-maestro` as a build prefix, and its check is `npm run test:e2e -- --grep "krok 14\b"`. The plan's krok 14 checks only the HTML, the assets and `/setup.md`. None of the plan's tests reads those files, so krok 14 passes even if, for example, README still describes building with the prefix. Most of those files change only in Phase 4 (docs, the live-check script), so a check of the files can enter krok 14 only in Phase 4. A bare `/www-maestro` string is the wrong signal, because `CLAUDE.md:47-49` (`## Dostępy`) has paths like `.secrets/www-maestro/`.
- **Fix**: In Phase 4, add to `tests/e2e/zasoby.spec.ts` (krok 14) a read of these six files (the repo is mounted in the container at `/work`). Assert that they contain no build-prefix use: `NEXT_PUBLIC_BASE_PATH` with `/www-maestro`, a prefix constant `"/www-maestro"`, or a site address with `/www-maestro/`. The pattern must skip the secrets paths of `## Dostępy`. Add `tests/e2e/zasoby.spec.ts` to the `**File**:` line of Phase 4.
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): Kryterium I6 obiecuje, że `npm run test:e2e -- --grep "krok 14\b"` sprawdza też brak prefiksu `/www-maestro` jako prefiksu budowy w sześciu plikach projektu, a krok 14 z planu ich nie czyta, więc przy zwykłej budowie to kryterium przechodzi niesprawdzone.

### F3 — Krok 4 counts hidden elements, and the panel in the header has a link and a button

- **Severity**: ⚠️ WARNING
- **Location**: Phase 2 — 4. Testy (krok 4)
- **Detail**: `tests/e2e/sekcje-i-uklad.spec.ts:288-298` counts links and buttons in `banner` with `includeHidden: true`. It expects exactly 2 links and 0 buttons. The plan puts the options panel in the HTML with `hidden` (Decyzje planu), so the header has the logo, „Start in Claude.ai”, „Install maestro” and „Copy setup prompt”: 2 links and 2 buttons when hidden elements are counted. The plan says „w nagłówku logo i jeden przycisk „Install maestro”” and does not say whether the test counts hidden elements. If the implementer keeps `includeHidden: true` and expects 1 button, krok 4 fails.
- **Fix**: State in Phase 2 that krok 4 counts links and buttons in `banner` with the panel closed and without `includeHidden`: 1 link (logo) and 1 button „Install maestro”. When the panel is open, it also has „Copy setup prompt” and „Start in Claude.ai”. The check of the `navigation`/`menu`/`menubar` roles keeps `includeHidden: true`.
  - Intent: within
- **Decision**: AUTO-FIX (normalne używanie): Obecny test kroku 4 liczy przyciski i linki w nagłówku z `includeHidden: true`, a plan wstawia do HTML panel ukryty atrybutem `hidden`, więc test z „jednym przyciskiem” policzy dwa przyciski i dwa linki i nie przejdzie, jeśli plan nie powie, jak liczyć.

### F4 — `poHydracji` does not say which of the three buttons it waits for

- **Severity**: 👁 OBSERVATION
- **Location**: Phase 2 — 4. Testy (`tests/e2e/pomoc.ts`)
- **Detail**: Today `poHydracji` waits for the `__reactProps$` key on `#waitlist button[type="submit"]` (`tests/e2e/pomoc.ts:51-56`). The disclosure button looks the same in the static HTML and after hydration. There will be three „Install maestro” buttons, and the plan only says „czeka na hydrację przycisku „Install maestro””.
- **Fix**: Keep the `__reactProps$` mechanism and wait for it on all three „Install maestro” buttons (or on the one in `#waitlist`, the last on the page).
- **Decision**: AUTO-SKIP (styl): To uwaga o dokładności opisu `poHydracji`: React hydratuje całą stronę naraz (brak granic Suspense), więc czekanie na którykolwiek z trzech przycisków „Install maestro” działa tak samo, a uwaga nie wskazuje błędu.

### F5 — `setup-md` looks for `/www-maestro` in HTML with the scripts removed

- **Severity**: 👁 OBSERVATION
- **Location**: Phase 4 — 1. Skrypt sprawdzenia na żywo (`setup-md`)
- **Detail**: Each check gets `oczysc(html)` (`scripts/strona-na-zywo.mjs:300`, `:318`). `oczysc` removes whole `<script>…</script>` and `<style>` elements (`:109-114`), so the check of „HTML z `/_next/` i bez `/www-maestro`” sees only `<link href>` and misses the prefix in `<script src>` and in the inline Next data.
- **Fix**: `setup-md` checks for `/_next/` and the absence of `/www-maestro` on the raw HTML (before `oczysc`), passed in the same way as the page address.
- **Decision**: AUTO-SKIP (przypadek szczególny): `oczysc` usuwa tylko elementy `<script>`, `<style>` i komentarze, a zostawia `<link href>`, więc zwykła budowa z prefiksem i tak pokaże `/www-maestro/_next/` w linkach do stylów i sprawdzenie `setup-md` ją wykryje; prefiks tylko w `<script src>` to przypadek wymyślony spoza „Chroni przed” (zmiana nie opisuje modelu zagrożenia, przyjęto „przypadkowy błąd agenta, nie celowe obejście”).
