# Przejście na produkcję (c01146a..c410673) Implementation Plan

## Overview

Zakres c01146a..c410673 idzie na produkcję pełną drogą: plan dodaje dwa sprawdzenia na żywo, których bramka przejścia wymaga (`przejscie-bezpieczenstwo`, `przejscie-odlozone`), i pisze `przejscie.md` z czterema wynikami opartymi na sprawdzeniu całego zakresu. Problem i kryteria P1–P5 są w `change.md`.

## Current State Analysis

Stan zakresu, produkcji, danych, rejestru i bramki opisuje `research.md` (sekcje „Zakres przejścia”, „Stan produkcji i domeny”, P1–P4, „Sprawdzenia na żywo przejścia”, „przejscie.md”). Czego badanie nie mówi:

- Otwarte pytanie badania (które z D-001, D-004, D-014 bramka uzna za otwartą sprawę bezpieczeństwa) jest rozstrzygnięte: żadne. `sprawy_bezpieczenstwa.py --repo .` (z katalogu repo; samo `--repo` bez wartości to błąd użycia z kodem 2) na `fc95293` daje „brak otwartej sprawy A; wpisy: 24, wpisy bezpieczeństwa: 0, otwarte sprawy B: 0”. Wpis jest sprawą bezpieczeństwa tylko z linią `- Kategoria:`, `- Termin:` albo „reguła bezpieczeństwo A/B” w `- Podstawa:`, a D-001, D-004 i D-014 żadnej z nich nie mają.
- Decyzja właściciela o wpisie „przed produkcją” żyje w stanie autopilota (`przejscie_przyjete` z `--przyjmij`, `autopilot.py:5852-5859`), a nie w repo. Sprawdzenie `przejscie-odlozone` widzi więc tylko rejestr: wpis obowiązujący z `- Termin: przed produkcją` to „nie przeszło” z listą wpisów, a przyjęcie idzie zatrzymaniem bramki (`transition_gate`, `autopilot.py:6657`).
- Wynik sprawdzenia na żywo to linia JSON w `$NA_ZYWO_WYNIK` w kształcie z `scripts/strona-na-zywo.mjs:482-500` (`sciezka`, `miejsce`, `adres`, `ustawienia: "docelowe"`, `atrapy: []`, `uslugi`, `stan_koncowy`, `dowod`, `sprzatanie`, `wynik`, `powod`); `stan_koncowy` musi być znak w znak tekstem `stan końcowy:` kroku scenariusza z `change.md` (`live_verdict`, `autopilot.py:12099-12157`). Autopilot uruchamia polecenie bez powłoki ze zmiennymi `NA_ZYWO_SCIEZKA`, `NA_ZYWO_MIEJSCE`, `NA_ZYWO_ADRES`, `NA_ZYWO_WYNIK`, `PORT`.
- Pola `- przeniesienie:` i `- porównanie:` w `## Wdrożenie` (P2) dopisuje według `<factory>/docs/sesja/koniec-kawalka-aplikacji.md:65` sesja główna przy zatrzymaniu przejścia; dopisała tylko `kopia`/`przywrócenie` (`c410673`). Krok agenta `## Wdrożenie` nie zmienia (reguła tej sekcji w `CLAUDE.md`).
- Test „krok 16” (`tests/repo/zakres-przejecia.spec.ts:11-20`) pilnuje tylko `app`, `components`, `lib`, `public`, `pages.yml` i konfiguracji budowy; nowy plik w `scripts/` i `tests/repo/` go nie dotyczy.

## Desired End State

- `CLAUDE.md` `## Sprawdzenie na żywo` ma linie `- przejscie-bezpieczenstwo:` i `- przejscie-odlozone:` z poleceniem nowego skryptu, a jego testy w projekcie `repo` przechodzą bez sieci.
- `context/changes/przejscie-20261202-2231/przejscie.md` ma cztery części, każdą z jedną linią `- wynik: przeszło` i dowodem.
- `## Wdrożenie` ma `- przeniesienie: brak` i `- porównanie: brak` (sesja główna, za zgodą człowieka).
- `npm ci && npm run verify` i `npm run test:e2e` przechodzą.

### Key Discoveries:

- `scripts/strona-na-zywo.mjs:430-478` — wzór trybów `przed-publikacja`/`galaz-glowna` (budowa, `scripts/serwer-statyczny.mjs`, odczyt) i `po-publikacji` (odczyt z czekaniem).
- `scripts/na-zywo.mjs:117-153` — odczyt ścieżek z `## Dostępy` i wartości pliku bez wypisywania treści (`dostep`).
- `tests/repo/na-zywo.spec.ts:1-60` i `tests/repo/atrapa-resend.mjs:1-40` — wzór testu skryptu na żywo bez sieci: katalog tymczasowy z własnym `CLAUDE.md` i atrapowymi plikami dostępów, atrapa Resend przez `node --import`.
- `/home/factory/fabryka/scripts/autopilot.py:6347-6353` — `no_data`: przy `kopia: brak` i braku albo `brak` w `przywrócenie`/`przeniesienie` kroki `przejscie-dane` i `przejscie-kopia` dostają „nie dotyczy” bez polecenia; dopisanie `brak` tego nie zmienia.
- `/home/factory/fabryka/scripts/autopilot.py:6627-6654` — `transition_missing` (jedna linia `- wynik:` zaczynająca się od `przeszło` w każdej części) i `before_production`.

## Decyzje planu

| Decyzja | Wybór | Uzasadnienie |
|---|---|---|
| Gdzie żyją dwa nowe sprawdzenia | Nowy skrypt `scripts/przejscie-na-zywo.mjs` z oboma nazwami | `strona-na-zywo.mjs` z zasady nie czyta plików z `## Dostępy`, a sprawdzenie sekretów ich potrzebuje; osobny skrypt zostawia tamten bez zmian (D-023, D-024 dotyczą jego kodu). |
| Co sprawdza `przejscie-bezpieczenstwo` | Odczyt `/`, `/setup.md` i ścieżek plików prywatnych repo (`/CLAUDE.md`, `/.env`, `/.git/config`, `/worker/index.ts`, `/context/foundation/start.md`) z odmową 404 dla tych ostatnich, `GET https://api.resend.com/contacts` bez klucza z odmową 401/403, i żadna odpowiedź nie ma wartości trzech plików z `## Dostępy` | Jedyne chronione dane aplikacji to kontakty w Resend i sekrety; strona statyczna nie ma logowania, więc odmowa to 404 plików prywatnych i 401 Resend, a sekrety porównuje się z prawdziwymi wartościami w pamięci, bez wypisywania. |
| Funkcja zapisu w `pages.yml` (badanie, „Ryzyka do decyzji”) | Zostaje bez zmian; opis w `## Bezpieczeństwo` i `## Dane`, nowy wpis rejestru bez terminu „przed produkcją” | Usunięcie joba nie wyłącza już opublikowanej funkcji, a jej skasowanie w Cloudflare to operacja trudna do cofnięcia poza repo; funkcja ma limity i niczego nie zwraca, a `worker/` jest poza różnicą zakresu. |
| Pola `przeniesienie`/`porównanie` (badanie, „Ryzyka do decyzji”) | Wiersz `#### Manual`: sesja główna dopisuje `- przeniesienie: brak` i `- porównanie: brak` za zgodą człowieka | Krok agenta nie zmienia `## Wdrożenie`; `brak` niczego nie zmienia w działaniu autopilota (`no_data`), a P2 wymaga tych linii dosłownie. |
| Wpis „przed produkcją” z decyzją właściciela | `przejscie-odlozone` liczy każdy obowiązujący wpis z `- Termin: przed produkcją` jako niezamknięty | Przyjęcie właściciela jest w stanie autopilota, nie w repo, a bramka i tak pokazuje te wpisy przy zatrzymaniu. |
| Tryby `przejscie-bezpieczenstwo` | `przed-publikacja`/`galaz-glowna`: budowa bez prefiksu i serwer lokalny jak w `strona-na-zywo.mjs`; `po-publikacji`: odczyt `$NA_ZYWO_ADRES` z parametrem omijającym pamięć podręczną co 15 s, najwyżej 15 minut, aż `<adres>/setup.md` odpowie 200, potem jedno pełne sprawdzenie; sekret w odpowiedzi albo plik prywatny z 200 to „nie przeszło” od razu, bez czekania (plan-review F3) | Ten sam przebieg co istniejące sprawdzenia strony; autopilot uruchamia sprawdzenie zaraz po publikacji (`deploy_checks`, 3 próby co 30 s), a stara strona daje 404 dla `/setup.md`, więc bez czekania opóźnienie GitHub Pages zatrzymałoby wdrożenie z wersją już na produkcji (`cofnięcie: brak`). `LIVE_TIMEOUT` (1200 s) mieści 15 minut. |
| Testy skryptu | Jeden test na sprawdzenie (krok 1 i krok 4 scenariusza), każdy z wariantem „przeszło” i „nie przeszło”, w trybie `po-publikacji` na lokalnym serwerze z katalogu tymczasowego i z atrapą Resend | Wzór `na-zywo.spec.ts`; tryb `po-publikacji` nie buduje strony, więc test biegnie szybko i bez sieci. Kroki 2 i 3 scenariusza nie mają polecenia (`no_data`). |

## What We're NOT Doing

- Nie zmieniamy `## Wdrożenie` w kroku agenta (tylko wiersz `#### Manual` dla sesji głównej) ani `.github/workflows/pages.yml`, `worker/` i kodu strony.
- Nie kasujemy funkcji zapisu w Cloudflare ani kontaktów w Resend.
- Nie uruchamiamy poleceń z `## Wdrożenie` ani sprawdzeń na żywo (uruchamia je tylko autopilot) i nie publikujemy.
- Nie poprawiamy nieaktualnych opisów w `prd.md`, `test-plan.md`, `stack-assessment.md` (D-021 i uwagi impl-review instalacja-przez-agenta).
- Nie robimy audytu zależności przez zewnętrzną bazę luk (aplikacja nie ma zależności Pythona; npm audit to wysyłka danych, poza tą zmianą).
- Nie dotykamy `.claude/locked-tests`.

## Implementation Approach

Najpierw polecenia sprawdzeń, bo bramka bez nich zatrzyma autopilota (`live_required`), potem sprawdzenie całego zakresu i `przejscie.md` z wynikami. Przegląd kodu (`/impl-review`) robi pełne sprawdzenie bezpieczeństwa zakresu c01146a..c410673; jego blokujące uwagi poprawia triage tej zmiany (P5).

## Critical Implementation Details

Skrypt nigdy nie wypisuje wartości z plików `## Dostępy` ani fragmentu odpowiedzi, w którym je znalazł: dowód mówi tylko, w której odpowiedzi i który rodzaj sekretu (np. „adres właściciela w /setup.md”). Testy nie czytają plików z `## Dostępy` repo, tylko atrapowe pliki z własnego `CLAUDE.md` w katalogu tymczasowym.

P2 i P3 zależą od wiersza `#### Manual` 2.5 (pola `przeniesienie`/`porównanie` w `## Wdrożenie`), który sesja główna robi po implementacji; przegląd kodu traktuje brak tych linii jako czekający wiersz ręczny, a nie jako uwagę blokującą. Autopilot przy starcie zapisał migawkę linii `## Wdrożenie` i porównuje ją z HEAD w `przygotowanie-wdrozenia` (`autopilot.py:11364-11395`, `:14060-14063`), więc dopisanie tych linii po starcie da tam oczekiwane zatrzymanie o zgodę; droga dalej to zgoda człowieka zapisana w linii zatrzymania i ponowne uruchomienie autopilota z `--przyjmij`, które bierze nową migawkę z HEAD (`autopilot.py:11086-11089`, `:16537-16557`) (plan-review F4).

## Phase 1: Sprawdzenia na żywo przejścia

**Criteria**: P1, P4

### Overview

Polecenia `przejscie-bezpieczenstwo` i `przejscie-odlozone`, których wymaga bramka przejścia, z testami bez sieci.

### Changes Required:

#### 1. Skrypt sprawdzeń przejścia

**File**: `scripts/przejscie-na-zywo.mjs`

**Intent**: Nowy skrypt bez zależności, uruchamiany tylko przez autopilota, który według `NA_ZYWO_SCIEZKA` robi jedno z dwóch sprawdzeń i zapisuje wynik w `$NA_ZYWO_WYNIK` i na stdout, kod 0 tylko przy `przeszło`.

**Contract**: Wejście i wynik jak w `scripts/strona-na-zywo.mjs` (nagłówek pliku i `zapisz`), `stan_koncowy` znak w znak z `stan końcowy:` kroków 1 i 4 scenariusza w `change.md`, trzymany w skrypcie jako stała skopiowana z `change.md` (jak `STANY` w `strona-na-zywo.mjs`), bez czytania `context/changes/` w czasie działania (plan-review F2), `sprzatanie: {usuniete: [], wynik: "nic nie tworzy"}`.
- `przejscie-bezpieczenstwo`: wartości trzech linii `## Dostępy` z `CLAUDE.md` katalogu roboczego (sposób `dostep` z `scripts/na-zywo.mjs`); odczyt `<adres>/` i `<adres>/setup.md` (200), ścieżek plików prywatnych z „Decyzji planu” (każda nie 200 i bez treści pliku), `GET https://api.resend.com/contacts` bez nagłówka `Authorization` (401 albo 403); żadna treść ani nagłówek odpowiedzi nie zawiera żadnej z trzech wartości (adres e-mail bez względu na wielkość liter). `uslugi`: host strony i `api.resend.com`. Tryby jak w „Decyzjach planu”.
- `przejscie-odlozone`: czyta `context/foundation/limitations.md` z katalogu roboczego; `przeszło`, gdy żaden wpis, którego pierwszy `- Status:` nie zaczyna się od „nieaktualne”, nie ma linii `- Termin: przed produkcją`; inaczej `nie przeszło` z numerami i tytułami wpisów. Nie czyta sieci, `uslugi: []`.
- Brak pliku, brak linii w `## Dostępy`, błąd sieci albo nieznana nazwa to `nie przeszło` z powodem, bez treści sekretu.

#### 2. Atrapa Resend dla odpowiedzi bez klucza

**File**: `tests/repo/atrapa-resend.mjs`

**Intent**: Atrapa odpowiada 401 na `GET /contacts` bez nagłówka `Authorization`, żeby test sprawdzenia bezpieczeństwa biegł bez sieci; istniejące scenariusze `na-zywo.spec.ts` bez zmian.

**Contract**: Nowy scenariusz `ATRAPA_RESEND_SCENARIUSZ` (np. `bez-klucza`) albo reguła dla żądania bez `Authorization`; opis w nagłówku pliku.

#### 3. Testy skryptu

**File**: `tests/repo/przejscie-na-zywo.spec.ts`

**Intent**: Test kroku 1 („skrypt przejścia — przejscie-bezpieczenstwo …”) i kroku 4 („skrypt przejścia — przejscie-odlozone …”) w projekcie `repo`, każdy z wariantem „przeszło” i „nie przeszło”: sekret w odpowiedzi strony albo plik prywatny podany z 200 daje „nie przeszło” bez wartości sekretu w wyniku i na stdout; wpis obowiązujący z `- Termin: przed produkcją` daje „nie przeszło” z jego numerem, a wpis `nieaktualne` z tym terminem nie blokuje.

**Contract**: Wzór `tests/repo/na-zywo.spec.ts`: katalog tymczasowy z własnym `CLAUDE.md` (`## Dostępy` na atrapowe pliki), `limitations.md` i plikami strony podawanymi przez `scripts/serwer-statyczny.mjs` albo serwer w teście na `127.0.0.1`, tryb `po-publikacji`, `node --import` atrapy Resend; `stan_koncowy` porównany z dosłownym tekstem kroku zapisanym w teście (skopiowanym znak w znak z `change.md`), bez czytania `context/changes/`, bo `/archive` przenosi ten katalog, a test zostaje w `npm run verify` (plan-review F2). Warianty „nie przeszło” (sekret w odpowiedzi, plik prywatny z 200) kończą się bez czekania, bo strona testowa podaje `/setup.md` z 200.

#### 4. Polecenia w CLAUDE.md

**File**: `CLAUDE.md`

**Intent**: `## Sprawdzenie na żywo` dostaje linie obu sprawdzeń i akapit o skrypcie; `## Verify` wymienia nowe testy „skrypt przejścia — …” w opisie testów `repo`.

**Contract**: Linie `` - przejscie-bezpieczenstwo: `node scripts/przejscie-na-zywo.mjs` `` i `` - przejscie-odlozone: `node scripts/przejscie-na-zywo.mjs` `` (format `live_commands`); akapit: wejście, tryby, czytane pliki `## Dostępy` bez wypisywania, uruchamia tylko skrypt autopilota. `## Dostępy` i `## Wdrożenie` bez zmian.

### Success Criteria:

#### Automated Verification:

- Testy skryptu przejścia przechodzą: `npx playwright test -c playwright.bez-przegladarki.config.ts --project repo tests/repo/przejscie-na-zywo.spec.ts`
- Testy skryptu na żywo z atrapą Resend dalej przechodzą: `npx playwright test -c playwright.bez-przegladarki.config.ts --project repo tests/repo/na-zywo.spec.ts`
- Typy, budowa, testy `repo` i gitleaks przechodzą: `npm ci && npm run verify`

---

## Phase 2: Sprawdzenie zakresu i przejscie.md

**Criteria**: P1, P2, P3, P4, P5

### Overview

Sprawdzenie bezpieczeństwa, danych, kopii i odłożonych spraw całego zakresu c01146a..c410673 i zapis czterech wyników w `przejscie.md`.

### Changes Required:

#### 1. Plik wyników przejścia

**File**: `context/changes/przejscie-20261202-2231/przejscie.md`

**Intent**: Cztery części z dowodem i dokładnie jedną linią `- wynik:` każda, oparte na przeczytaniu całej różnicy `git diff c01146a..c410673` (nie tylko commitów tej zmiany) i na faktach z `research.md`.

**Contract**: Nagłówki `## Bezpieczeństwo`, `## Dane`, `## Kopia i powrót`, `## Odłożone sprawy` (`TRANSITION_PARTS`), w każdej jedna linia `- wynik: przeszło` albo `- wynik: nie przeszło`, plus dowód:
- `## Bezpieczeństwo`: strona statyczna bez logowania i chronionych danych; `out/` bez śladów Resend (test „zbudowana strona”), gitleaks historii; `public/setup.md` (zgody przed czterema akcjami, przypięta wersja z SHA-256, bez haseł i kart, łańcuch zaufania `runmaestro.si` → wydanie `lukeblonski/maestro-install`); funkcja zapisu poza zakresem, z limitami, `Origin` starej strony i bez zwracania danych; `pages.yml` tylko bez prefiksu, uprawnienia jobów bez zmian; polecenie `przejscie-bezpieczenstwo`. Uwaga, której nie da się zamknąć w zakresie, to `- wynik: nie przeszło`.
- `## Dane`: układ danych się nie zmienia (`worker/` i Durable Object `LimitZapisow` bez zmian w zakresie, strona bez danych), `przeniesienie`/`porównanie`: `brak`, dopisywane w `## Wdrożenie` przez sesję główną za zgodą człowieka (wiersz 2.5), dane testowe wersji próbnej (`dane-testowe.json`: brak danych) nie trafiają na produkcję; bez treści kontaktów.
- `## Kopia i powrót`: `kopia: brak`, `przywrócenie: brak` (strona bez danych, kontakty żyją w Resend bez zmian); droga powrotu: cofnięcie scalenia na `main` i publikacja `pages.yml` (`push` albo `workflow_dispatch`) poprzedniej wersji, z zastrzeżeniem, że wersja `c01146a` ma pod domeną zepsute zasoby.
- `## Odłożone sprawy`: rejestr bez linii `- Termin:`, wynik `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .` (0 wpisów bezpieczeństwa, 0 otwartych spraw), nowy wpis z punktu 2, polecenie `przejscie-odlozone`.

#### 2. Wpis rejestru o funkcji zapisu

**File**: `context/foundation/limitations.md`

**Intent**: Nowy wpis D-025: funkcja zapisu dalej publikowana przez `pages.yml` i przyjmuje zapisy (z limitami), choć strona jej nie woła, a `Origin` wskazuje starą stronę; „Kiedy wrócić”: gdy właściciel zamówi usunięcie funkcji albo nową listę zapisów.

**Contract**: Format wpisów D-001…D-004 (`- Co odłożone:`, `- Kiedy wrócić:`), bez `- Kategoria:` i bez `- Termin:`, więc nie blokuje bramki.

### Success Criteria:

#### Automated Verification:

- Każda z czterech części `przejscie.md` ma dokładnie jedną linię `- wynik: przeszło`: `bash -c 'for c in Bezpieczeństwo Dane "Kopia i powrót" "Odłożone sprawy"; do awk -v h="## $c" "\$0==h{f=1;next} /^## /{f=0} f&&/^- wynik:/{n++; if (\$0 !~ /^- wynik: przeszło/) z=1} END{exit (n!=1||z)}" context/changes/przejscie-20261202-2231/przejscie.md || { echo "brak wyniku: $c"; exit 1; }; done'`
- Rejestr nie ma otwartej sprawy bezpieczeństwa: `python3 /home/factory/fabryka/scripts/sprawy_bezpieczenstwa.py --repo .` (z katalogu repo; poprawione w plan-review F1: samo `--repo` kończy się kodem 2)
- Typy, budowa, testy `repo` i gitleaks przechodzą: `npm ci && npm run verify`
- Testy kroków scenariusza w przeglądarce przechodzą: `npm run test:e2e`

#### Manual Verification:

- Sesja główna dopisuje w `## Wdrożenie` w `CLAUDE.md` linie `- przeniesienie: brak` i `- porównanie: brak` za zgodą człowieka (reguła tej sekcji) i commituje je na gałęzi przejścia (plan-review F4: dopisanie po starcie autopilota zatrzyma `przygotowanie-wdrozenia` zatrzymaniem o zgodę (migawka `## Wdrożenie`); to zatrzymanie jest oczekiwane, a droga dalej to zgoda człowieka w linii zatrzymania i ponowne uruchomienie z `--przyjmij`)

## Plan Changes

> Append-only. One entry per departure from the plan, written in the same commit as the phase. See `references/progress-format.md`.

- **PC1 (Phase 1)**: Kryteria 1.1 i 1.2 biegną z `--project=repo` zamiast `--project repo`: `npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/przejscie-na-zywo.spec.ts` i to samo z `tests/repo/na-zywo.spec.ts`
  - **Why**: Playwright 1.65 bierze ścieżkę pliku po `--project repo` za drugą nazwę projektu i kończy się błędem `Project(s) "tests/repo/…spec.ts" not found` bez uruchomienia testu; `--project=repo` uruchamia ten sam projekt i ten sam plik
  - **Criteria**: P1, P4
  - **Files**: `tests/repo/przejscie-na-zywo.spec.ts`, `tests/repo/na-zywo.spec.ts`

## Progress

> Convention: `- [ ]` pending, `- [x]` done. Append ` — <commit sha>` when a step lands. Do not rename step titles. See `references/progress-format.md`.

### Phase 1: Sprawdzenia na żywo przejścia

#### Automated

- [x] 1.1 Testy skryptu przejścia przechodzą — 261351a
- [x] 1.2 Testy skryptu na żywo z atrapą Resend dalej przechodzą — 261351a
- [x] 1.3 Typy, budowa, testy `repo` i gitleaks przechodzą — 261351a

### Phase 2: Sprawdzenie zakresu i przejscie.md

#### Automated

- [x] 2.1 Każda z czterech części `przejscie.md` ma dokładnie jedną linię `- wynik: przeszło` — 5dd87e5
- [x] 2.2 Rejestr nie ma otwartej sprawy bezpieczeństwa — 5dd87e5
- [x] 2.3 Typy, budowa, testy `repo` i gitleaks przechodzą — 5dd87e5
- [x] 2.4 Testy kroków scenariusza w przeglądarce przechodzą — 5dd87e5

#### Manual

- [x] 2.5 Sesja główna dopisuje w `## Wdrożenie` linie `- przeniesienie: brak` i `- porównanie: brak` za zgodą człowieka — d65a559
