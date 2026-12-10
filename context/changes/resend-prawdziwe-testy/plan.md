# Plan: Testy funkcji zapisu na prawdziwym Resend i atrapie z zapisu

## Overview

Funkcja zapisu (`worker/index.ts`) bierze adres Resend ze zmiennej `RESEND_URL` swoich ustawień, z `https://api.resend.com` jako adresem domyślnym, tak jak nazywa ją przepis `context/foundation/sprawdzenia-dostepow.json` (pole `zmienna_adresu`). Dwa testy funkcji zapisu bez limitów i odmów (poprawny zapis i nagłówek `User-Agent`) biegną na usłudze spod `RESEND_URL`, gdy bramka ją poda: z kluczem testowym (`RESEND_KLUCZ_TESTOWY_PLIK`) na prawdziwym Resend, z adresami testowymi Resend jako osobą zapisaną i właścicielem, i czekają na stan „delivered” każdego wysłanego e-maila; bez klucza na wspólnej atrapie usług Factory. Bez `RESEND_URL` (np. `npm run verify` na serwerze) wszystkie testy biegną jak dziś na atrapie projektu. Skrypt `scripts/przebieg-na-atrapie.sh` robi jeden przebieg testów funkcji zapisu na wspólnej atrapie usług Factory z zapisu kształtu i wypisuje dziennik wywołań atrapy oraz linie „niesprawdzone na żywo”.

**Co usuwa albo zastępuje.** Adres Resend wpisany na stałe w wywołaniu `fetch` funkcji zapisu (zastąpiony adresem ze zmiennej `RESEND_URL` z tym samym adresem domyślnym) i atrapę `fetch` w dwóch testach bez limitów i odmów, gdy bramka podaje adres usługi.

## Części

- funkcja zapisu — `worker/index.ts`
- testy funkcji zapisu — `tests/repo/funkcja-zapisu.spec.ts`, `scripts/przebieg-na-atrapie.sh`
- instrukcje projektu — `CLAUDE.md` (`## Verify`)

Zmienia układ: nie

## Decyzje planu

- Na usłudze biegną tylko testy „poprawny zapis” i „oba wywołania Resend mają nagłówek User-Agent”, bo to jedyne testy, w których Resend odpowiada sukcesem bez limitów i odmów; testy odmów, limitów i ponownego zapisu (odmowa 409/422) zostają na atrapie projektu (C3).
- Tryb testu wynika ze zmiennych bramki (`atrapa_uslug.test_env` Factory): `RESEND_URL` z `RESEND_KLUCZ_TESTOWY_PLIK` to prawdziwy Resend, sam `RESEND_URL` to wspólna atrapa, bez `RESEND_URL` atrapa projektu, bo tak bramka przed scaleniem podaje środowisko testom.
- Podsłuch `fetch` w testach na usłudze przepuszcza tylko adresy zaczynające się od `RESEND_URL` i odstępuje między wywołaniami co najmniej 600 ms, bo limit Resend to (najgorszy przypadek, bez sprawdzenia w źródle w tym kroku) 2 żądania na sekundę, a inny host nie może dostać klucza.
- Adresy testowe Resend: właściciel `delivered@resend.dev`, osoba zapisana `delivered+zapis@resend.dev`, bo tylko na nie nadawca `onboarding@resend.dev` dostarcza, a etykieta po `+` odróżnia kontakt.
- Na wspólnej atrapie test odczytuje stan e-maila raz i wypisuje odmowę atrapy zamiast czekać na „delivered”, bo zapis kształtu nie ma operacji odczytu stanu e-maila (linia `krok: dostępy` w `change.md`), a C4 wymaga odmowy i linii „niesprawdzone na żywo”, nie porażki.
- Przebieg C4 robi skrypt projektu na module `scripts/atrapa_uslug.py` laboratorium (ścieżka ze zmiennej `FABRYKA`, domyślnie `/home/factory/fabryka`), na losowym porcie `127.0.0.1`, bo bramka przed scaleniem puszcza testy tylko raz, a z kluczem testowym na prawdziwym Resend; wynik skrypt zapisuje w `context/changes/resend-prawdziwe-testy/przebieg-na-atrapie.txt`.
- Ta sesja nie woła prawdziwego Resend i nie uruchamia `sprawdz_dostep.py` drugi raz: wywołania kluczem testowym robi bramka przed scaleniem, a zgoda na sprawdzenie kluczem produkcji była na jedno.

## What We're NOT Doing

- E-maila z podziękowaniem dla osoby zapisanej, zweryfikowanej domeny nadawcy, publikacji, pusha na `main`.
- Zmian w `worker/wrangler.toml` i ustawieniach funkcji w Cloudflare (bez `RESEND_URL` funkcja woła `https://api.resend.com`).
- Zmian w przepisie i zapisie kształtu (`context/foundation/sprawdzenia-dostepow.json`, `zapis-uslug.json`) i drugiego sprawdzenia klucza.
- Zmian w testach strony, krokach 1–16 i pozostałych testach `tests/repo/`.

## Phase 1: Adres Resend ze zmiennej i testy na usłudze

**Criteria**: C1, C2, C3, C4, C5

### Changes Required:

#### 1. Funkcja zapisu

**File**: `worker/index.ts`

**Intent**: pole `RESEND_URL` w ustawieniach funkcji (opcjonalne) jest adresem Resend wszystkich wywołań; bez niego `https://api.resend.com`, jak dziś.

#### 2. Testy funkcji zapisu

**File**: `tests/repo/funkcja-zapisu.spec.ts`

**Intent**: testy „poprawny zapis” i „User-Agent” biegną na usłudze spod `RESEND_URL`, gdy jest ustawiony (prawdziwy Resend z kluczem testowym albo wspólna atrapa), z podsłuchem zamiast atrapy `fetch`, i wypisują identyfikator każdego wysłanego e-maila z jego stanem; bez `RESEND_URL` biegną jak dziś.

#### 3. Przebieg na wspólnej atrapie

**File**: `scripts/przebieg-na-atrapie.sh`

**Intent**: uruchamia atrapę usług Factory z `context/foundation/zapis-uslug.json`, testy funkcji zapisu z `RESEND_URL` atrapy i wypisuje wynik testów, dziennik wywołań atrapy i linie „niesprawdzone na żywo”; z argumentem zapisuje to też w pliku.

#### 4. Instrukcje projektu

**File**: `CLAUDE.md`

**Intent**: `## Verify` mówi, że z `RESEND_URL` dwa testy funkcji zapisu wołają usługę spod tego adresu, i nazywa skrypt przebiegu na atrapie.

### Success Criteria:

#### Automated Verification:

- [ ] Typy: `npm run typecheck`
- [ ] Testy zmienione bez usługi: `npx playwright test -c playwright.bez-przegladarki.config.ts --project repo --grep "funkcja zapisu — (poprawny zapis|oba wywołania Resend)"`
- [ ] Przebieg na wspólnej atrapie: `bash scripts/przebieg-na-atrapie.sh context/changes/resend-prawdziwe-testy/przebieg-na-atrapie.txt`
- [ ] Pełny zestaw: `npm ci && npm run verify`

## Odłożone sprawy

- D-006: zostaje, bo zmiana nie dodaje nowego testu w `tests/repo/` (zmienia dwa istniejące testy funkcji zapisu), a żadne kryterium nie wybiera testu projektu `repo` przez `npm run test:e2e -- --grep`.
- D-008: zostaje, bo zmiana nie dotyka `scripts/test-e2e.sh`, a plan i `CLAUDE.md` nie każą uruchamiać `npm run test:e2e` ze ścieżką pliku ani z `--project`.
- D-013: zostaje, bo kolejność wywołań Resend w `worker/index.ts` się nie zmienia (zmienia się tylko adres bazowy), plan Resend jest ten sam, a testy na prawdziwym Resend wysyłają dwa e-maile na przebieg bramki, w darmowym limicie.
- D-014: zostaje, bo zmiana nie dotyka odczytu treści żądania (`request.text()` / `JSON.parse`) w `worker/index.ts`.
- D-016: zostaje, bo sekwencja wywołań Resend w `worker/index.ts` jest ta sama (`POST /contacts`, przy odmowie `GET /contacts/{adres}`, `POST /emails`); zmienia się tylko adres bazowy.
- D-009: zostaje, bo poprawka 47794e6 dodaje w `scripts/test-e2e.sh` tylko gałąź uruchomienia Playwrighta wprost w kontenerze projektu Factory, a budowa do `out/` dalej kończy się przed startem serwera statycznego i testów, bez budowy równoległej i trybu obserwowania.
- D-026: zostaje, bo różnica poprawki nie dotyka `context/foundation/sprawdzenia-dostepow.json` ani `zapis-uslug.json`, a program `scripts/sprawdz_dostep.py` Factory nie został zmieniony w tej zmianie.
- D-027: zostaje, bo różnica poprawki nie dotyka zapisu kształtu ani przepisu i nie dodaje testu ani przebiegu na wspólnej atrapie z ponownym zapisem (`GET /contacts/{adres}` po odmowie `POST /contacts`).

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: poprawka po nieudanym sprawdzeniu na commicie ac8f043dc113326524ef06caad145d53d1ea8129
  - **Why**: bramka przed scaleniem uruchamia testy przeglądarki w kontenerze projektu Factory bez Dockera, a skrypt zakładał Dockera poza CI
  - **Criteria**: C1, C2, C3, C4, C5
  - **Files**: `scripts/test-e2e.sh`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles.

### Phase 1: Adres Resend ze zmiennej i testy na usłudze

#### Automated

- [x] 1.1 Typy — 47021b5
- [x] 1.2 Testy zmienione bez usługi — 47021b5
- [x] 1.3 Przebieg na wspólnej atrapie — 47021b5
- [x] 1.4 Pełny zestaw — 47021b5
