# Research: instalacja-przez-agenta — co jest na gałęzi, a czego brakuje do Oczekiwanego efektu i I1–I12

Ten research powtarza pytanie po zmianie stanu końcowego kroków 4 i 10 (jeden wspólny stan `przycisk-instalacji`). Gałąź ma już fazy 1–4 planu (`401599e`, `f570787`, `2c6da68`, `a4b2ec4`), przegląd implementacji (`d860bf6`) i wpisaną przez autopilota kopię workflow (`222c363`). Wcześniejszy research przed implementacją: `research-przed-obietnicami.md`.

## Detailed Findings

### Budowa bez prefiksu i workflow (Oczekiwany efekt 1, I6, I11)

- `.github/workflows/pages.yml:47` ma już `NEXT_PUBLIC_BASE_PATH: ""`; `git diff main -- .github/workflows/pages.yml` to jedna zamieniona linia (`/www-maestro` → `""`), job `cloudflare/wrangler-action` i krok „Deploy to GitHub Pages” bez zmian.
- Kopia `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` jest identyczna z `.github/workflows/pages.yml` (autopilot wpisał ją w `222c363`). Polecenie z I11 (`diff … | grep -c '^[<>]' | grep -qx 2`) liczy teraz 0 linii różnicy i kończy się kodem 1 — zob. `## Ryzyka do decyzji przed planem`.
- Prefiksu `/www-maestro` jako prefiksu budowy nie ma w `package.json`, `playwright.config.ts`, `scripts/serwer-statyczny.mjs`, `scripts/test-e2e.sh`, README, `VERIFICATION.md` ani `CLAUDE.md`; jedyne wystąpienia w `CLAUDE.md` to ścieżki sekretów `## Dostępy` (`CLAUDE.md:25-27`). W `scripts/strona-na-zywo.mjs:47`, `:387` prefiks występuje tylko jako tekst stanu i jako wzorzec, którego sprawdzenie `setup-md` szuka w HTML.
- Krok 14 (`tests/e2e/zasoby.spec.ts`) sprawdza zasoby pod adresem głównym, `/setup.md` równy `public/setup.md` i — po poprawce F2 przeglądu planu — brak prefiksu w plikach projektu wzorcami z `tests/e2e/zasoby.spec.ts:18-36`, z wyjątkiem ścieżek `.secrets/www-maestro/`.

### `public/setup.md` (Oczekiwany efekt 2, I7)

- `sha256sum public/setup.md` = `aaedaee2…4493`, równe `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md | sha256sum` (sprawdzone 2026-12-02). I7 jest spełnione, dopóki gałąź `instalacja-przez-agenta` laboratorium ma ten plik.

### Przycisk „Install maestro” (Oczekiwany efekt 3–4, I4, I5)

- Prompt i link: `lib/content.ts:9` (`INSTALL_PROMPT` dosłownie z Oczekiwanego efektu), `lib/content.ts:261` (`https://claude.ai/new?q=${encodeURIComponent(INSTALL_PROMPT)}`).
- Komponent w `components/interactive.tsx:82-150`: wzorzec disclosure bez ról `menu` (`aria-expanded` `:124`), panel w HTML od początku z `hidden` (`:130`), Escape zamyka (`:98`), ptaszek z „Prompt copied” przez 2 s (`setTimeout` `:107`, ikona `Check` z `lucide-react` `:141`), link z `target="_blank" rel="noopener noreferrer"` (`:148`).
- `app/page.tsx` nie ma formularza; `lib/waitlist.ts` usunięty; stopka zostaje `<footer id="waitlist">` z `<span id="first-release">` (`app/page.tsx:125-126`), więc kotwice z Ograniczeń są.
- `worker/` bez zmian (nie ma go w `git diff --stat main...HEAD`).

### Teksty (Oczekiwany efekt 5–7, I1, I2, I3)

- `PRODUCT_NAME = "maestro"` (`lib/content.ts:4`), forma na początek zdania `NAME_START` (np. `lib/content.ts:36`: „Maestro takes everything AI does better off your plate, so you can focus on what only humans do best.”).
- „From build to deploy” dwa razy (spis i nagłówek), „How to prompt, maintain and grow your app” i „Codex and others coming soon” po razie, „Join the” zero razy w `lib/content.ts`.
- FAQ: `lib/content.ts:194` („No. Claude installs maestro for you…”), „A paid Claude plan and the Claude Desktop app…”, „Now. Click Install maestro.”, dopisek „…Claude shows you its price…” w „What will it cost?”.
- Sekcja na dole: `lib/content.ts:278-279` („Start building with maestro”, „Ask Claude to install maestro and get it up and running in minutes.”).

### Testy przeglądarki (I1–I6, I8)

- Testy kroków 1–14 mają nazwy „krok N — …”, które wybierają `--grep` z kryteriów: `tests/e2e/sekcje-i-uklad.spec.ts` (1–4, krok 4 „nagłówek z logo i przyciskiem Install maestro”), `tests/e2e/interakcje.spec.ts` (6–10, krok 10 „trzy przyciski „Install maestro” z dwiema opcjami”), `tests/e2e/motyw-siec-dostepnosc.spec.ts` (5, 11–13), `tests/e2e/zasoby.spec.ts` (14).
- `npm run test:e2e` nie był uruchomiony w tym kroku (potrzebuje Dockera); plan zaznacza 4.1 jako przechodzące na `a4b2ec4`, a od tego commitu kod strony i testów się nie zmienił (późniejsze commity dotyczą tylko `context/` i `.github/workflows/pages.yml`, który testy e2e sprawdzają tylko wzorcami prefiksu).

### Polecenie sprawdzające (I12)

- `npm ci && npm run verify` przechodzi na `9c9af08`: 21 testów `repo`, `gitleaks` „no leaks found” (uruchomione 2026-12-02). „krok 16” dopuszcza pliki tej zmiany (`tests/repo/zakres-przejecia.spec.ts`), „zbudowana strona” sprawdza brak adresu atrapy w `out/` (`tests/repo/zbudowana-strona.spec.ts`), zgodnie z opisem w `CLAUDE.md` `## Verify`.
- Druga część I12 (`validate_change.py … --rules 6`) nie była uruchomiona w tym kroku.

### Sprawdzenie na żywo i `CLAUDE.md` (I9)

- `CLAUDE.md` `## Sprawdzenie na żywo` ma sześć linii stron z `node scripts/strona-na-zywo.mjs` i opis budowy bez prefiksu; `## Wdrożenie` ma `adres: https://runmaestro.si/`, pozostałe pola jak w zgodzie z `## Zgody`.
- `scripts/strona-na-zywo.mjs:35-48` (`STANY`) — każdy z sześciu stanów jest znak w znak równy polu `stan końcowy:` z `change.md`; kroki 4 i 10 mają w `change.md` jeden wspólny tekst, a skrypt jeden stan `przycisk-instalacji` (`:38`). Lista sprawdzeń `:393-398`.

### Scalenie (I10)

- `plan.md:305-308`: `#### Manual` z 4.3 („tak” Luke'a na publikację) i 4.4 (domena runmaestro.si w GitHub Pages z certyfikatem i „Enforce HTTPS” przez sesję główną), oba niezaznaczone — tak ma być do „tak” Luke'a.

## Code References

- `.github/workflows/pages.yml:47` — `NEXT_PUBLIC_BASE_PATH: ""` (już wpisane przez autopilota)
- `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` — kopia, dziś identyczna z workflow
- `public/setup.md` — plik laboratorium, sha256 `aaedaee2…4493`
- `lib/content.ts:4`, `:9`, `:36`, `:194`, `:261`, `:278-279` — nazwa, prompt, zdanie „Maestro takes…”, FAQ, link claude.ai, sekcja na dole
- `components/interactive.tsx:82-150` — przycisk „Install maestro”
- `app/page.tsx:125-126` — kotwice `#waitlist` i `#first-release`
- `scripts/strona-na-zywo.mjs:35-48`, `:387`, `:393-398` — stany, sprawdzenie prefiksu, lista sprawdzeń
- `tests/e2e/zasoby.spec.ts:18-36` — wzorce prefiksu kroku 14
- `context/changes/instalacja-przez-agenta/plan.md:305-308` — `#### Manual`

## Architecture Insights

- Kod strony, testy i skrypt sprawdzenia na żywo już spełniają Oczekiwany efekt; zmiana obietnic kroków 4 i 10 nie wymaga zmian w kodzie, bo `STANY["przycisk-instalacji"]` jest już wspólnym tekstem z `change.md`. Plan po tym researchu nie ma czego budować w kodzie strony.
- Stany w `scripts/strona-na-zywo.mjs` muszą zostać znak w znak z `change.md`; każda zmiana pól `stan końcowy:` wymaga zmiany `STANY`.
- `.github/workflows/**` zmienia tylko autopilot z kopii w `chronione/`; po wpisaniu kopia i workflow są równe, więc porównanie „kopia kontra obecny plik” przestaje mierzyć zakres zmiany — mierzy go porównanie z `main`.
- `.claude/locked-tests` zapisuje autopilot.

## Ryzyka do decyzji przed planem

- I11: polecenie `diff .github/workflows/pages.yml context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml | grep -c '^[<>]' | grep -qx 2` kończy się dziś kodem 1, bo autopilot wpisał kopię do workflow (`222c363`) i różnica wynosi 0 linii; sens kryterium (workflow różni się tylko prefiksem) dalej jest spełniony względem `main` (`git diff main -- .github/workflows/pages.yml | grep -c '^[-+][^-+]'` = 2). Zmiana polecenia sprawdzenia to zmiana kryterium akceptacji, więc potrzebna jest decyzja człowieka — np. porównanie z `git show main:.github/workflows/pages.yml` zamiast z obecnym plikiem.

## Open Questions

- Czy `npm run test:e2e` przechodzi na `9c9af08` — nie uruchomione w tym kroku (Docker); od `a4b2ec4`, na którym plan zaznacza przejście, kod strony i testów się nie zmienił.
- Czy claude.ai wstawia prompt z parametru `q` — poza zakresem zmiany (sprawdzi pozycja laboratorium S-90 po publikacji), tabela Problemu.
