<!-- REVIEW-CLOSURE -->
# Closure check: context/changes/przejscie-20261202-2231/reviews/impl-review.md

- **Report**: context/changes/przejscie-20261202-2231/reviews/impl-review.md
- **Fix commit**: fdcbeb5
- **Date**: 2026-12-02
- **Verdict**: APPROVED

## Uwagi

- F5 — Postać `%xx` adresu właściciela nie trafi, gdy kod znaku ma literę szesnastkową: załatwione — fdcbeb5 zmienia scripts/przejscie-na-zywo.mjs:120 na `encodeURIComponent(male).toLowerCase()`, a `node -e` pokazuje, że dla `a+b@x.com` szukana postać to `a%2bb%40x.com` i trafia w odpowiedź `a%2Bb%40x.com` po zmianie na małe litery.

## Polecenia

- `npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/przejscie-na-zywo.spec.ts` → exit 0
- `npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/na-zywo.spec.ts` → exit 0
- `npm ci && npm run verify` (krok autopilota: zamiast pełnego zestawu testy zmienionego pliku, `tests/repo/przejscie-na-zywo.spec.ts`) → exit 0
- pętla `awk` po czterech częściach `przejscie.md` → exit 0
- `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .` → exit 0
- `npm run test:e2e` (krok autopilota: zamiast pełnego zestawu testy zmienionego pliku, `tests/repo/przejscie-na-zywo.spec.ts`) → exit 0

## Kryteria

- P1: spełnione — przejscie.md `## Bezpieczeństwo` ma `- wynik: przeszło`, `sprawy_bezpieczenstwa.py --repo .` daje „brak otwartej sprawy A; … otwarte sprawy B: 0”, a przegląd kodu nie ma otwartej uwagi bezpieczeństwa (F5 poprawione w fdcbeb5).
- P2: niespełnione — przejscie.md `## Dane` ma `- wynik: przeszło` i zapis, że produkcja startuje bez danych, ale `## Wdrożenie` w CLAUDE.md nie ma jeszcze linii `- przeniesienie:` ani `- porównanie:`, bo czeka ręczny wiersz planu 2.5 sesji głównej (uwaga F1 raportu).
- P3: spełnione — CLAUDE.md `## Wdrożenie` ma `- kopia: brak` i `- przywrócenie: brak`, a `## Kopia i powrót` ma drogę powrotu i `- wynik: przeszło`.
- P4: spełnione — limitations.md (D-001…D-025) bez żadnej linii `- Termin:`, a `## Odłożone sprawy` ma `- wynik: przeszło`.
- P5: spełnione — uwagi blokujące plan-review (F1–F4) poprawione w 4f8febb (zamknięcie SOUND); w impl-review same OBSERVATION, jedyne AUTO-FIX (F5) poprawione w fdcbeb5.
