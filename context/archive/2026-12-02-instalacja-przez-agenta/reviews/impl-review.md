<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Strona pod runmaestro.si z przyciskiem Install maestro i setup.md

- **Plan**: context/changes/instalacja-przez-agenta/plan.md
- **Scope**: Phases 1–4 of 4 (range 70b8fbe..90812a4)
- **Date**: 2026-12-02
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 8 observations

## Review points of this run

- **(1) Sekrety w CI** — przechodzi. `.github/workflows/` bez zmian w zakresie. W `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` sekrety (`CLOUDFLARE_API_TOKEN` jako `apiToken`, `RESEND_API_KEY`, `OWNER_EMAIL` w `env`) trafiają tylko do kroku „Publish sign-up function” z `cloudflare/wrangler-action`, narzędzia z pola „narzędzia z sekretami” w `## Wdrożenie`; job `build` dostaje tylko `needs.worker.outputs.url` (nie sekret). `context/foundation/infrastructure.md` nie istnieje. Kopia różni się od działającego workflow dwiema liniami (`NEXT_PUBLIC_BASE_PATH: /www-maestro` → `""`).
- **(2) Migracje bazy** — nie dotyczy: projekt nie ma bazy, gałąź nie dodaje migracji.

## Verification

- `npm run test:e2e` (4.1, I8) → przyjęte z O22 (runs/2026-12-02-212547-goal-implement.md), commit a4b2ec4 — `OK: npm run test:e2e ← O22`; 28 passed (kroki 1–14 na telefon-360 i komputer-1280) i krok 15 passed (w nim `npm test`: verify 21 passed, gitleaks no leaks found ×2).
- `npm run test:e2e -- --grep "krok 14\b"` (1.1, I6), `--grep "krok (2|4|5|10|11|13)\b"` (2.1), `--grep "krok (1|7|8|9)\b"` (3.1), `--grep "krok (1|7)\b"` (I1), `--grep "krok 9\b"` (I2), `--grep "krok 8\b"` (I3), `--grep "krok (4|10)\b"` (I4), `--grep "krok (10|11)\b"` (I5) → `RAN:` (brak wpisu Observed z tym filtrem na drzewie HEAD); te same testy przeszły w pełnym `npm run test:e2e` O22 na drzewie HEAD poza `context/` (krok autopilota, pliki poza `context/` bez zmian od a4b2ec4), więc wynik z tego przebiegu: passed.
- `npm ci && npm run verify` (1.4, 2.2, 3.2) → `RAN:` dla obu części; krok autopilota nie uruchamia pełnego zestawu; zmienione pliki testów `repo` (`tests/repo/zakres-przejecia.spec.ts`, `tests/repo/zbudowana-strona.spec.ts`) mają wynik na tym samym kodzie: `npm test` w kroku 15 przebiegu O22 (verify 21 passed, no leaks found ×2) — passed.
- `test "$(sha256sum < public/setup.md …)" = "$(git -C /home/factory/fabryka show … | sha256sum …)"` (1.2, I7) → exit 0.
- `diff .github/workflows/pages.yml context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml | grep -c '^[<>]' | grep -qx 2` (1.3, I11) → exit 0.
- `npm ci && npm run verify && python3 ~/.claude/skills/impl-review/scripts/validate_change.py instalacja-przez-agenta --rules 6` (4.2, I12) → verify jak wyżej (O22); `validate_change.py --rules 6` → exit 0, `OK: instalacja-przez-agenta: rules 6 passed`.
- I9 (weryfikator) → spełnione: `CLAUDE.md:36-41` ma linie `teksty-sekcji`, `teksty-porownania`, `coming-soon`, `faq-strony`, `przycisk-instalacji`, `setup-md` z `node scripts/strona-na-zywo.mjs`, opis skryptu bez prefiksu (`$NA_ZYWO_ADRES/`, plik wyniku z pustą listą usług); `## Wdrożenie` różni się od 70b8fbe tylko linią `adres: https://runmaestro.si/`.
- I10 (weryfikator) → spełnione: `plan.md:305-308` ma `#### Manual` 4.3 („tak” Luke'a) i 4.4 (domena z certyfikatem i „Enforce HTTPS”), oba `[ ]`.
- Manual 4.3, 4.4 → pending (nie zaznaczone, brak rubber-stampingu).

## Findings

### F1 — Komentarz w test-e2e.sh o przechwytywaniu adresu atrapy

- **Severity**: 👁 OBSERVATION
- **Location**: scripts/test-e2e.sh:37
- **Detail**: Komentarz dalej mówi, że testy przechwytują adres atrapy (`ADRES_FUNKCJI` w `tests/e2e/pomoc.ts`), a ta zmiana usunęła `ADRES_FUNKCJI` i `atrapaFunkcji` i zmieniła linie obok (LEFTOVER).
- **Fix**: Napisać, że adres atrapy idzie do budowy jak w publikacji, strona go nie używa, a „zbudowana strona” sprawdza jego brak w `out/`.
- **Decision**: AUTO-SKIP (styl): Komentarz w `scripts/test-e2e.sh:37` wskazuje usunięte `ADRES_FUNKCJI` i nie zmienia ani budowy, ani testów, więc to nieaktualny opis, a nie błąd przy normalnym używaniu (zmiana nie opisuje modelu zagrożenia, przyjęto „przypadkowy błąd agenta, nie celowe obejście”).

### F2 — Nieużywany CSS usuniętego formularza

- **Severity**: 👁 OBSERVATION
- **Location**: app/globals.css:39, 117–125, 134, 174–175
- **Detail**: Reguły `.btn[disabled]`, `.join`, `.join label`, `.field-row*`, `.status`, `.status.failed`, `.form-trap` i mobilne `.field-row` nie mają już użytkownika po usunięciu `WaitlistForm`. Plan (P2.3 Contract: „bez zmian innych reguł”) je zostawił, więc to martwy kod, nie dryf.
- **Fix**: Usunąć te reguły w kolejnej zmianie.
- **Decision**: AUTO-SKIP (styl): Reguły CSS formularza nie mają już użytkownika i nic nie robią na stronie, a nie są kodem dodanym przez zmianę (plan, kontrakt P2.3, celowo zostawił „bez zmian innych reguł”), więc to sprzątanie martwego kodu bez skutku dla odwiedzającego.

### F3 — DESIGN.md opisuje stary nagłówek i formularz

- **Severity**: 👁 OBSERVATION
- **Location**: DESIGN.md:105, 107, 156, 162
- **Detail**: Opisuje nagłówek z „Join the first release” → `#waitlist` i blok końcowy z „the only sign-up form”, polem-pułapką, `aria-invalid` i komunikatem `role=status`; linia 105 mówi „not from cards, icons or shadows”, a nowy panel ma `box-shadow` i ikonę `Check` (ikona z prośby, cień nie).
- **Fix**: Opisać w DESIGN.md panel „Install maestro” (disclosure) zamiast formularza.
- **Decision**: AUTO-SKIP (styl): `DESIGN.md` opisuje stary nagłówek i formularz, a nie wpływa na zbudowaną stronę ani na żadne kryterium I1–I12, więc to nieaktualny opis.

### F4 — PRD i plan testów opisują tryb `/www-maestro` i formularz

- **Severity**: 👁 OBSERVATION
- **Location**: context/foundation/prd.md:104; context/foundation/test-plan.md:133–134, 141, 150, 156, 162; context/foundation/stack-assessment.md:24, 53, 86
- **Detail**: Sprawdzenie kroku 14 w PRD dalej mówi „pod ścieżką `/www-maestro/`” (linia 103 zaktualizowana, 104 nie); test-plan opisuje budowę z prefiksem, serwer tylko pod `/www-maestro/`, wysyłkę formularza, CTA „Join the first release” i `#waitlist-status`; stack-assessment wymienia `WaitlistForm` i `lib/waitlist.ts`.
- **Fix**: Zaktualizować linię kroku 14 w PRD i sekcje test-planu o uruchamianiu testów; historyczne zrzuty zostawić.
- **Decision**: AUTO-SKIP (styl): Zdanie PRD o kroku 14 („do S-05 z prefiksem… od S-06 bez prefiksu”, linia 103) jest już zaktualizowane, a linia 104, test-plan i stack-assessment to opisy testów i stosu bez skutku dla budowy, testów ani publikacji.

### F5 — Wpisy ograniczeń i README wskazują usunięty formularz

- **Severity**: 👁 OBSERVATION
- **Location**: context/foundation/limitations.md:3–5 (D-001), 120–125 (D-015), 170–175 (D-020); README.md:84
- **Detail**: D-001 (formularz zbiera adresy bez informacji o prywatności) i D-020 (kontrast ramki pola e-mail) dotyczą formularza, którego już nie ma; D-015 mówi o „plikach formularza”; README dalej wskazuje D-001 jako bieżącą lukę.
- **Fix**: Zamknąć albo przepisać te wpisy z notą, że strona nie zbiera już danych.
- **Decision**: AUTO-SKIP (styl): Wpisy D-001, D-015 i D-020 oraz README:84 opisują lukę formularza, którego już nie ma, więc są nieaktualnym opisem bez błędu przy normalnym używaniu, a strona nie zbiera już danych.

### F6 — Komentarz funkcji zapisu cytuje usunięty plik

- **Severity**: 👁 OBSERVATION
- **Location**: worker/index.ts:19
- **Detail**: Komentarz „Ten sam wzorzec sprawdza formularz strony (`lib/waitlist.ts`)” wskazuje plik usunięty w tej zmianie; Ograniczenia zamrażają `worker/`, więc nie da się tego poprawić tutaj.
- **Fix**: Poprawić komentarz w późniejszej zmianie, która może ruszać `worker/`.
- **Decision**: AUTO-SKIP (styl): Komentarz w `worker/index.ts:19` cytuje usunięty plik i nie zmienia działania funkcji zapisu, a Ograniczenia zmiany zamrażają `worker/`.

### F7 — Brak reakcji, gdy kopiowanie promptu się nie uda

- **Severity**: 👁 OBSERVATION
- **Location**: components/interactive.tsx:113–120
- **Detail**: Gdy `navigator.clipboard.writeText` odrzuci (brak zgody, niektóre przeglądarki w aplikacjach), `catch` tylko ustawia `copied=false` i odwiedzający nie dostaje żadnej informacji. Intencja nie opisuje tego przypadku.
- **Fix**: Zapisać jako lukę dla właściciela (np. komunikat „Copy failed — select the prompt” w kolejnej zmianie).
- **Decision**: AUTO-SKIP (przypadek szczególny): Opcja „Copy setup prompt” służy do wklejenia w Claude Desktop, więc w zwykłej przeglądarce na komputerze, pod HTTPS i po kliknięciu, `navigator.clipboard.writeText` się udaje; odmowa zdarza się tylko przy zablokowanym uprawnieniu albo w przeglądarce wbudowanej w inną aplikację, czego nie opisuje ani scenariusz, ani „Chroni przed” (zmiana nie ma tej sekcji).

### F8 — Drugie kliknięcie „Copy setup prompt” nie restartuje 2 s

- **Severity**: 👁 OBSERVATION
- **Location**: components/interactive.tsx:107–111
- **Detail**: `setCopied(true)` przy `copied` już `true` nie uruchamia efektu ponownie, więc licznik biegnie od pierwszego kliknięcia.
- **Example**: kliknięcie „Copy setup prompt” w t=0 i ponownie w t=1,5 s → oczekiwane (krok 10, „ptaszek przez 2 s”): ptaszek do t≈3,5 s; kod: znika w t=2 s, 0,5 s po drugim kliknięciu.
- **Fix**: Trzymać w stanie licznik albo znacznik czasu (np. `setCopied(n => n + 1)`) i od niego uzależnić efekt.
- **Decision**: AUTO-SKIP (przypadek szczególny): Scenariusz i I4 opisują jedno kliknięcie z ptaszkiem na „około 2 s”, a zwykły podwójny klik (odstęp ułamka sekundy) dalej daje około 2 s; widoczne skrócenie zdarza się tylko przy drugim kliknięciu w odstępie 1–2 s.
