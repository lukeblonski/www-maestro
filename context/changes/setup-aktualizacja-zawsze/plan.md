# Plan: setup-aktualizacja-zawsze

## Overview

`public/setup.md` dostaje dosłownie treść pliku `context/changes/instalacja-przez-agenta/setup.md` z commitu laboratorium 13c9c9b6 (różnica to jedna linia: zdanie „Run the installer even when the server already has the newest release…” przy serwerze z maestro). Nowy test bez przeglądarki w `tests/repo/` pilnuje, że plik ma to zdanie, i biegnie w `npm run verify`. Istniejący test „krok 14” sprawdza, że zbudowana strona podaje `/setup.md` równy `public/setup.md`; „krok 16” już wyłącza `public/setup.md` z porównania z `5e4dcac`.

## Decyzje planu

- Treść pliku bierze polecenie `git -C /home/factory/fabryka show 13c9c9b6:context/changes/instalacja-przez-agenta/setup.md > public/setup.md`, bez ręcznej edycji — bo C1 wymaga równości bajt w bajt, a ograniczenie zabrania redagowania treści.
- Test zdania to nowy plik `tests/repo/setup-md.spec.ts` z jednym przypadkiem „setup.md — instalator także przy najnowszej wersji” — bo projekt `repo` bierze każdy plik z `tests/repo/`, więc test wchodzi w `npm run verify` bez zmiany konfiguracji ani `package.json`.
- Jedna faza — bo zmiana to jeden plik treści i jeden test.

## What We're NOT Doing

- Nie zmieniamy kodu strony, tekstów, przycisku, sprawdzeń na żywo, workflow publikacji, `CLAUDE.md` ani konfiguracji testów.
- Nie zmieniamy instalatora ani szkicu laboratorium.
- Nie dodajemy testu równości z plikiem laboratorium (sprawdza ją raz `cmp` z C1).

## Phase 1: setup.md z laboratorium i test zdania

**Criteria**: C1, C2, C3, C4

### Changes Required:

#### 1. Instrukcja dla agenta

**File**: `public/setup.md`

**Intent**: treść równa plikowi laboratorium z commitu 13c9c9b6, z nowym zdaniem przy serwerze z maestro.

#### 2. Test zdania

**File**: `tests/repo/setup-md.spec.ts`

**Intent**: test bez przeglądarki czyta `public/setup.md` i sprawdza, że ma zdanie „Run the installer even when the server already has the newest release”.

### Success Criteria:

#### Automated Verification:

- `git -C /home/factory/fabryka show 13c9c9b6:context/changes/instalacja-przez-agenta/setup.md | cmp - public/setup.md`
- `npm run test:e2e -- --grep "krok 14"`
- `npm ci && npm run verify && npm run test:e2e && python3 ~/.claude/skills/impl-review/scripts/validate_change.py setup-aktualizacja-zawsze --rules 6`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: setup.md z laboratorium i test zdania

#### Automated

- [x] 1.1 public/setup.md równy plikowi laboratorium z 13c9c9b6 — 43eb47d
- [x] 1.2 Krok 14 w przeglądarce — 43eb47d
- [x] 1.3 Pełne sprawdzenie, testy w przeglądarce i zakres plików — 43eb47d
