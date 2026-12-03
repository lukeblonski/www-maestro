<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: setup-aktualizacja-zawsze

- **Plan**: context/changes/setup-aktualizacja-zawsze/plan.md
- **Scope**: Phase 1 of 1 (range 9a1cbd6..0712fc9)
- **Date**: 2026-12-03
- **Verdict**: APPROVED
- **Findings**: 0 critical, 0 warnings, 1 observation

## Sprawdzenia

- `git -C /home/factory/fabryka show 13c9c9b6:context/changes/instalacja-przez-agenta/setup.md | cmp - public/setup.md` → exit 0 (uruchomione w przeglądzie; `RAN: parts joined by |`) — C1 spełnione.
- `npm run test:e2e -- --grep "krok 14"` → przyjęte z O2 (`runs/2026-12-03-092124-goal-implement.md`), commit 43eb47d — C3 spełnione.
- `npm ci && npm run verify && npm run test:e2e && python3 ~/.claude/skills/impl-review/scripts/validate_change.py setup-aktualizacja-zawsze --rules 6` → każda część przyjęta z O3 (`runs/2026-12-03-092124-goal-implement.md`), commit 43eb47d — C4 spełnione.
- `npm run verify` → przyjęte z O3, commit 43eb47d — C2 spełnione (`tests/repo/setup-md.spec.ts:11` sprawdza zdanie; projekt `repo` bierze każdy plik z `tests/repo/`).
- Punkt (1) sekrety w CI: przechodzi — gałąź nie dodaje ani nie zmienia plików w `.github/workflows/` ani w `context/changes/setup-aktualizacja-zawsze/chronione/.github/workflows/`.
- Punkt (2) migracje bazy: przechodzi — gałąź nie dodaje migracji; projekt nie ma bazy.

## Findings

### F1 — Opis testów bez przeglądarki w README nie wymienia nowego testu zdania

- **Severity**: 👁 OBSERVATION
- **Location**: README.md:41
- **Detail**: README wylicza rodziny testów bez przeglądarki z `npm run verify` i nie wymienia nowego testu „setup.md — instalator także przy najnowszej wersji” z `tests/repo/setup-md.spec.ts`. To samo wyliczenie jest w `## Verify` w `CLAUDE.md`, ale plan wprost wyklucza zmianę `CLAUDE.md`.
- **Fix**: Dopisać w README.md:41 test zdania w `public/setup.md` („setup.md — …”) do opisu testów bez przeglądarki; `CLAUDE.md` zostawić.
- **Decision**: AUTO-SKIP (styl): Uwaga dotyczy tylko opisu w README, a nie działania strony ani kryterium; dopisanie README złamałoby też C4, które ogranicza zmianę do `public/setup.md`, testu z C2 i plików folderu zmiany.
