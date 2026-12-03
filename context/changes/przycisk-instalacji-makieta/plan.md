# Plan: przycisk-instalacji-makieta

## Overview

Przycisk „Install maestro” w nagłówku, hero i sekcji na dole dostaje układ, style i stany makiety v3 (`context/changes/przycisk-instalacji-makieta/makieta/`): strzałka ⌄/⌃, opcje z ikonami w ramce, linia z „Or start in your browser”, „Start in Claude.ai” z podpisem i ↗, cały wiersz „Prompt copied” z ptaszkiem przez 2 s, zamykanie kliknięciem poza menu. Bazowy CSS makiety (`zasoby/style.css`) jest taki sam jak zbudowany CSS strony poza regułami przycisku, więc strona przejmuje reguły `.inst*` z `<style>` makiety, a semantyka panelu z S-06 (`aria-expanded`, `aria-controls`, `role="status"`) zostaje. Nowe testy „krok 4 — wygląd jak makieta” i „krok 10 — wygląd jak makieta” porównują zrzuty przycisku i menu strony ze zrzutami makiety otwartej w tej samej przeglądarce.

## Decyzje planu

- Porównanie: piksel jest różny, gdy któryś kanał RGBA różni się o więcej niż 24 (z 255); zrzut nie przechodzi, gdy różnych pikseli jest więcej niż 0,05% pikseli zrzutu albo gdy szerokość lub wysokość zrzutu różni się o więcej niż 1 px; menu nie przechodzi też, gdy jego położenie względem przycisku różni się o więcej niż 1 px — bo sama strzałka ⌄ zajmuje kilkadziesiąt pikseli przycisku (przy 0,05% dozwolonych jest kilka), a różnica 6 (menu z nagłówka na telefonie) to położenie, którego zrzut samego elementu nie pokazuje.
- Makieta jest podawana w teście przez `page.route` z dysku pod adresem strony (`/__makieta__/…`), bez sieci i bez zmiany serwera statycznego — bo testy idą w kontenerze `--network none`, a schowek wymaga bezpiecznego adresu (`127.0.0.1`).
- Szerokości dzielą się na projekty: `komputer-1280` porównuje przy 1280 i 1440 px, `telefon-360` przy 360 i 390 px (w tym samym urządzeniu co stronę) — bo konfiguracja Playwright ma te dwa projekty, a makieta i strona są zrzucane w tym samym kontekście.
- Pikseli nie dekoduje biblioteka: oba PNG są porównywane w canvasie przeglądarki (`createImageBitmap`, `getImageData`) — bo `package.json` może się różnić od `5e4dcac` tylko wpisami testów („krok 16”).
- Uruchomienie testów wyglądu na kodzie strony z `c8aad79` idzie w tymczasowym `git worktree` z `c8aad79`, do którego trafiają testy i makieta z katalogu roboczego; wyjście zapisuje `context/changes/przycisk-instalacji-makieta/wyglad-s06.txt` — bo kod strony z `c8aad79` jest dziś równy `HEAD`, a polecenie ma się dać powtórzyć po zmianie bez cofania plików w katalogu roboczym.
- Obszar `role="status"` siedzi w wierszu „Copy setup prompt”: po kopiowaniu wiersz pokazuje tylko jego zawartość (ptaszek w ramce i „Prompt copied”), a ikona kopiowania i „Copy setup prompt” są ukryte — bo C4 wymaga potwierdzenia w `role="status"` i całego wiersza jak w makiecie.
- Nieudane kopiowanie zostaje jak w S-06 (wiersz bez zmian), bez tekstu „Copy failed. Try again” ze skryptu makiety — bo opis zmiany nie wymienia tego stanu, a zrzuty makiety go nie mają.
- Escape zamyka menu i wraca fokusem na przycisk jak w S-06; kliknięcie poza menu (także w inny przycisk „Install maestro”) zamyka otwarte menu jak w makiecie — bo C4 i C5 tak mówią.
- Selektor pomiaru kontrastu w „krok 13” przechodzi z `.install-panel` na `.inst-menu` i obejmuje też podpisy `small` — bo klasa panelu zmienia się na klasę makiety, a pomiar ma objąć wszystkie teksty menu.

## What We're NOT Doing

- Nie zmieniamy treści promptu, adresu Claude.ai, `public/setup.md`, reszty strony ani sprawdzenia na żywo `przycisk-instalacji`.
- Nie przenosimy ról `menu`/`menuitem` ani adresu raw.githubusercontent.com z makiety.
- Nie zmieniamy makiety, `playwright.config.ts`, `scripts/test-e2e.sh` ani `package.json`.

## Phase 1: Przycisk i menu jak w makiecie

**Criteria**: C3, C4, C5, C6, C7

### Changes Required:

#### 1. Komponent, style i strona

**File**: `components/interactive.tsx`, `app/globals.css`, `app/page.tsx`

**Intent**: `InstallButton` dostaje miejsce (`top`, `hero`, `close`) i znaczniki makiety (`.inst`, `.inst-btn` ze strzałką SVG, `.inst-menu`, `.inst-item`, `.inst-ico`, `.inst-txt`, `.inst-sep`, `.inst-arrow`), zamyka się kliknięciem poza swoim menu; reguły `.install*` i `.close-actions` w CSS zastępują reguły `.inst*` z makiety; strona przekazuje miejsce zamiast `align` i opakowania `.close-actions`.

#### 2. Testy zachowania kroków 4, 10 i 13

**File**: `tests/e2e/sekcje-i-uklad.spec.ts`, `tests/e2e/interakcje.spec.ts`, `tests/e2e/motyw-siec-dostepnosc.spec.ts`

**Intent**: „krok 10” sprawdza w każdym miejscu strzałkę ⌄/⌃, ikony w ramce, podpisy, linię z „Or start in your browser”, ↗, cały wiersz po kopiowaniu i zamykanie kliknięciem poza menu oraz otwarciem innego; „krok 4” sprawdza menu z nagłówka w oknie przy 360 i 390 px na telefonie; „krok 13” mierzy kontrast menu pod nową klasą. Żadna dotychczasowa asercja nie znika ani nie łagodnieje.

### Success Criteria:

#### Automated Verification:

- `npm run test:e2e -- --grep "krok 10\b"`
- `npm run test:e2e -- --grep "krok 4\b"`
- `npm run test:e2e -- --grep "krok 13\b"`
- `npm run typecheck`

## Phase 2: Porównanie z makietą i zrzuty

**Criteria**: C1, C2, C9, C8

### Changes Required:

#### 1. Testy wyglądu

**File**: `tests/e2e/wyglad-jak-makieta.spec.ts`

**Intent**: „krok 4 — wygląd jak makieta” (nagłówek) i „krok 10 — wygląd jak makieta” (hero i sekcja na dole) zrzucają przycisk i menu strony i makiety w stanach zamknięty, rozwinięty, po kopiowaniu, przy dwóch szerokościach projektu, porównują je z progiem z „Decyzje planu” osobnym miękkim sprawdzeniem na przypadek i zapisują zrzuty jako `<miejsce>-<stan>-<szerokość>-<przycisk|menu>-<strona|makieta>.png`.

#### 2. Zrzuty i wynik na kodzie z S-06

**File**: `context/changes/przycisk-instalacji-makieta/zrzuty/`, `context/changes/przycisk-instalacji-makieta/wyglad-s06.txt`

**Intent**: zrzuty z wersji po zmianie (120 plików) i wyjście testów wyglądu na kodzie strony z `c8aad79` z błędem w każdym przypadku.

### Success Criteria:

#### Automated Verification:

- `npm run test:e2e -- --grep "wygląd jak makieta"`
- `bash -c 'd=$(mktemp -d) && git worktree add -q --detach "$d" c8aad79 && cp -r tests playwright.config.ts "$d"/ && mkdir -p "$d"/context/changes/przycisk-instalacji-makieta && cp -r context/changes/przycisk-instalacji-makieta/makieta "$d"/context/changes/przycisk-instalacji-makieta/ && (cd "$d" && npm ci --silent && npm run test:e2e -- --grep "wygląd jak makieta") > context/changes/przycisk-instalacji-makieta/wyglad-s06.txt 2>&1; s=$?; git worktree remove --force "$d"; test $s -ne 0 && grep -Eq "^ +4 failed" context/changes/przycisk-instalacji-makieta/wyglad-s06.txt && ! grep -Eq "^ +[0-9]+ passed" context/changes/przycisk-instalacji-makieta/wyglad-s06.txt'`
- `test "$(ls context/changes/przycisk-instalacji-makieta/zrzuty/*.png | wc -l)" -eq 120`
- `npm ci && npm run verify && npm run test:e2e && python3 ~/.claude/skills/impl-review/scripts/validate_change.py przycisk-instalacji-makieta --rules 6`

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Teksty „Or start in your browser” i „Claude explains everything first” dopisane do c.install w lib/content.ts
  - **Why**: teksty przycisku są w lib/content.ts, nie w komponencie; plan nie wymienił tego pliku
  - **Criteria**: C3
  - **Files**: `lib/content.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Przycisk i menu jak w makiecie

#### Automated

- [x] 1.1 Krok 10: strzałka, ikony, podpisy, wiersz po kopiowaniu i zamykanie poza menu w trzech miejscach — 87db712
- [x] 1.2 Krok 4: menu z nagłówka w oknie przy 360 i 390 px — 87db712
- [x] 1.3 Krok 13: kontrast menu pod nową klasą — 87db712
- [x] 1.4 Sprawdzenie typów — 87db712

### Phase 2: Porównanie z makietą i zrzuty

#### Automated

- [x] 2.1 Testy „wygląd jak makieta” przechodzą przy 1280, 1440, 360 i 390 px — 9b47075
- [x] 2.2 Testy „wygląd jak makieta” na kodzie strony z c8aad79 kończą się błędem w każdym przypadku (wyglad-s06.txt) — 9b47075
- [x] 2.3 Zrzuty strony i makiety dla każdej kombinacji w zrzuty/ — 9b47075
- [x] 2.4 Verify, testy kroków 1–15 i zakres plików zmiany — 9b47075
