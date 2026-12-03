<!-- REVIEW-CLOSURE -->
# Closure check: context/changes/przycisk-instalacji-makieta/reviews/impl-review.md

- **Report**: context/changes/przycisk-instalacji-makieta/reviews/impl-review.md
- **Fix commit**: 0033c8e
- **Date**: 2026-12-03
- **Verdict**: APPROVED

## Uwagi

- F1 — Sprawdzenie na żywo `przycisk-instalacji` nie przechodzi na nowych znacznikach menu: załatwione. Funkcja `przyciskInstalacji` ze `scripts/strona-na-zywo.mjs`, uruchomiona na świeżo zbudowanym `out/index.html` bez skryptów i stylów, zwraca `braki: []`. W nagłówku, hero i sekcji na dole znajduje „Install maestro” z „Copy setup prompt” (Paste into Claude Desktop → Code tab) i „Start in Claude.ai” (_blank, noopener noreferrer). Po 0033c8e `<button>` i `<a>` mają tylko ikonę i tytuł, a podpis (`<p class="inst-note">`) i ↗ są obok w wierszu `.inst-item`.

## Polecenia

- `npm run test:e2e -- --grep "krok 10\b"` → exit 0
- `npm run test:e2e -- --grep "krok 4\b"` → exit 0
- `npm run test:e2e -- --grep "krok 13\b"` → exit 0
- `npm run typecheck` → exit 0
- `npm run test:e2e -- --grep "wygląd jak makieta"` → exit 0
- worktree z `c8aad79` i `npm run test:e2e -- --grep "wygląd jak makieta"` (plan 2.2) → exit 0
- `test "$(ls context/changes/przycisk-instalacji-makieta/zrzuty/*.png | wc -l)" -eq 120` → exit 0
- `npm run test:e2e -- --grep "krok 10"` → exit 0
- `npm run test:e2e -- --grep "krok 4"` → exit 0
- `npm ci && npm run test:e2e -- --pass-with-no-tests tests/e2e/interakcje.spec.ts tests/e2e/wyglad-jak-makieta.spec.ts && python3 ~/.claude/skills/impl-review/scripts/validate_change.py przycisk-instalacji-makieta --rules 6` → exit 0. W kroku autopilota zastępuje polecenie C8 z pełnym zestawem testów; pełny zestaw biegnie w bramce przed scaleniem.

## Kryteria

- C1: spełnione. `npm run test:e2e -- --grep "wygląd jak makieta"` na 0033c8e: 4 passed, exit 0.
- C2: spełnione. Polecenie z `c8aad79` z fazy 2 daje „4 failed” i żadnego „passed”, exit 0. Plik `wyglad-s06.txt` wrócił potem do wersji z commita.
- C3: spełnione. `npm run test:e2e -- --grep "krok 10"`: 4 passed. Podpis i ↗ test sprawdza w wierszu linku (`tests/e2e/interakcje.spec.ts:330-333`).
- C4: spełnione. `npm run test:e2e -- --grep "krok 10"`: 4 passed (status, ukryte „Copy setup prompt” i podpis, ptaszek w ramce).
- C5: spełnione. `npm run test:e2e -- --grep "krok 10"`: 4 passed (zamykanie kliknięciem poza menu i otwarciem innego menu).
- C6: spełnione. `npm run test:e2e -- --grep "krok 4"`: 4 passed (menu w oknie przy 360 i 390 px, dokument nie przewija się w bok).
- C7: spełnione. Asercje z S-06 zostały. Poprawka zmienia tylko zakres `getByText` z linku albo przycisku na wiersz albo panel, bo tekst się przeniósł; warunki `toBeVisible` i `toBeHidden` zostają.
- C9: spełnione. `zrzuty/` ma 120 plików PNG: każda z 60 kombinacji ma jeden plik strony i jeden makiety.
- C8: spełnione. Testy zmienionych plików przeszły (14 passed), `validate_change.py --rules 6` daje OK. Pełny zestaw testów biegnie w bramce przed scaleniem.
