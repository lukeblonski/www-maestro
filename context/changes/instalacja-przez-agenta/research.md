# Research: instalacja-przez-agenta — co jest, a czego brakuje do Oczekiwanego efektu i I1–I12

## Detailed Findings

### Treść strony (I1, I2, I3)

- Cała treść jest w `lib/content.ts`; nazwa w `PRODUCT_NAME = "Maestro"` (`lib/content.ts:2`) jest wstawiana z dużej litery także w środku zdań (np. `:29`, `:33`, `:251`, `:255`, `:283`). Pisownia „maestro” z małej poza początkiem zdania wymaga dwóch form (np. `PRODUCT_NAME = "maestro"` i formy na początek zdania) albo wpisania nazwy w tekstach; logo już wypisuje `PRODUCT_NAME.toLowerCase()` (`components/brand.tsx:27`), stopka też (`app/page.tsx:135`).
- Zdania „Maestro takes everything AI does better off your plate” nie ma; w jego miejscu jest lead rozdziału `observer` „… offloads you from everything AI does better …” (`lib/content.ts:29`).
- Rozdział `deploy`: etykieta `label: "From build to deploy"` jest już dobra, ale spis bierze `indexLabel: "Build to deploy"` (`lib/content.ts:82`, render w `app/page.tsx:49-52`) — trzeba zmienić `indexLabel`.
- Porównanie: `builders: "How to prompt, maintain and grow"` (`lib/content.ts:159`) — brakuje „your app”.
- „Codex and others coming soon” (`lib/content.ts:140`) i „Codex and OpenCode coming soon” (`:145`): drugie `next` trzeba usunąć, żeby zapowiedź była na stronie raz.
- FAQ ma 11 pytań (`lib/content.ts:185-235`); stare odpowiedzi: „Do I need to know how to code?” (`:187`, terminal), „What do I need to start?” (`:191`), „When can I start?” (`:201`, „Join the waiting list…”), „What will it cost?” (`:195`, bez dopisku o cenie serwera; `emphasis` z „…for Maestro.” stoi w `<strong>`, `components/interactive.tsx:66-72`).
- Sekcja na dole: `waitlist.title` „What will your moonshot be?” i `description` z „Join the waiting list…” (`lib/content.ts:263-273`); brakuje „Start building with maestro” i „Ask Claude to install maestro and get it up and running in minutes.”.
- Hero i nagłówek: `hero.primary: "Join the first release"` (`lib/content.ts:246`), ten sam tekst ma `waitlist.button`.

### Przycisk „Install maestro” i formularz (I4, I5)

- Przycisku „Install maestro” nie ma. Nagłówek i hero mają linki `<a className="btn" href="#waitlist">` (`app/page.tsx:18`, `:32`), sekcja na dole ma `<WaitlistForm />` (`app/page.tsx:134`, komponent `components/interactive.tsx:81-150`), który woła `submitWaitlist` z `lib/waitlist.ts` (`fetch` pod `NEXT_PUBLIC_WAITLIST_URL`).
- Kotwice `#waitlist` (stopka `app/page.tsx:129`) i `#first-release` (`:130`) muszą zostać (Ograniczenia), więc stopka zostaje `<footer id="waitlist">`, zmienia się jej zawartość.
- Komponenty klienckie są w `components/interactive.tsx` (`"use client"`); nowy przycisk z rozwijaniem i schowkiem pasuje tam albo do nowego pliku w `components/`. Ikona ptaszka bez nowej zależności: `lucide-react` jest już w `package.json` (`dependencies`).
- Paleta w `app/globals.css:8-9` nie ma zieleni. Ptaszek i „Prompt copied” muszą mieć kontrast ≥ 4.5:1 (krok 13) na tle nagłówka/hero (`--bg: #ffffff`) i sekcji na dole (`.close { background: var(--sky) }` = `#c6d3df`, `app/globals.css:114`) — na `#c6d3df` potrzebna jest ciemna zieleń.
- Ograniczony ruch: reguła `@media (prefers-reduced-motion: reduce)` wyłącza wszystkie przejścia i animacje (`app/globals.css:137`); rozwijanie przycisku z animacją będzie nią objęte, ale krok 12 sprawdza tylko spis i przewijanie — warto, żeby test kroku 12 objął też rozwinięcie.
- Schowek: `navigator.clipboard.writeText` wymaga bezpiecznego kontekstu; `http://127.0.0.1` w testach i `https://runmaestro.si/` (po „Enforce HTTPS”) nim są. W Playwright odczyt schowka w Chromium wymaga `context.grantPermissions(["clipboard-read", "clipboard-write"])`.

### Testy przeglądarki do przepisania (I1–I6, I8)

- `tests/e2e/pomoc.ts:6-7`: `PREFIKS = "/www-maestro"`, `ADRES_STRONY = "/www-maestro/"`; `poHydracji` (`:51-56`) czeka na `#waitlist button[type="submit"]`, którego nie będzie — trzeba czekać na hydrację przycisku „Install maestro”. `ADRES_FUNKCJI` i `atrapaFunkcji` (`:89-137`) przestają być potrzebne.
- Krok 1 (`tests/e2e/sekcje-i-uklad.spec.ts:98`): h2 końca strony porównany z `c.waitlist.title` (`:132`); `USUNIETE_TEKSTY` (`:21-30`) nie ma „Join the first release” ani „Join the waiting list”. `PUNKTY_SEKCJI` (`:31-96`) mają teksty z „Maestro” w środku zdań — do zmiany na „maestro”.
- Krok 2 (`sekcje-i-uklad.spec.ts:185-221`): oczekuje dwóch linków `c.hero.primary` do `#waitlist` i kliknięcia, które przewija do formularza — do przepisania (przycisk zamiast linku).
- Krok 4 (`sekcje-i-uklad.spec.ts:283-310`): oczekuje dokładnie 2 linków i **0 przycisków** w nagłówku oraz braku ról `menu`/`menubar` na stronie — przycisk „Install maestro” w nagłówku łamie test; rozwijane opcje nie powinny używać roli `menu` (wzorzec disclosure: `button` z `aria-expanded`/`aria-controls`), chyba że test się zmienia.
- Krok 5 (`tests/e2e/motyw-siec-dostepnosc.spec.ts:11-77`): wysyła formularz do atrapy (`:54-57`, `:76`) — do zamiany na kliknięcie „Install maestro”/„Copy setup prompt”.
- Krok 7 (`tests/e2e/interakcje.spec.ts:125-178`): oczekuje kolumny „Maestro”, etykiety „Why Maestro” i `WIERSZE_POROWNANIA` (`:15-46`) ze starym „How to prompt, maintain and grow”.
- Krok 8 (`interakcje.spec.ts:180-208`): oczekuje obu zapowiedzi Codex (`:183-184`) — do zmiany na „dokładnie raz”.
- Krok 9 (`interakcje.spec.ts:210-244`): `PYTANIA_FAQ` (`:48-60`) z „Maestro” w środku pytań, `NOWE_ODPOWIEDZI` (`:62-68`), `ZDANIE_O_KOSZCIE` (`:69`) „…for Maestro.”.
- Krok 10 (`interakcje.spec.ts:246-326`): cały test formularza — do zastąpienia testem przycisku (rozwinięcie, schowek, ptaszek ~2 s, link `claude.ai/new?q=` z `target="_blank"` i `rel` z `noopener`, brak `form` i `input[type=email]`). Ptaszek „po około 2 s” najprościej sprawdzić `expect(...).toBeHidden({ timeout })` po widoczności, bez sztywnego `waitForTimeout`.
- Krok 11 (`motyw-siec-dostepnosc.spec.ts:79-94`): już sprawdza, że żądania przy otwarciu i przewinięciu idą pod origin strony — po zmianie ścieżki w `pomoc.ts` działa bez zmian logiki; nie może klikać „Start in Claude.ai” (kontener ma `--network none`).
- Krok 13 (`motyw-siec-dostepnosc.spec.ts:209-264`): mierzy placeholder i komunikaty formularza (`:236-261`) — do zamiany na opcje przycisku i „Prompt copied”.
- Krok 14 (`tests/e2e/zasoby.spec.ts:6-40`): wymaga ścieżek zasobów zaczynających się od `/www-maestro/` (`:26`, `:34`) i 404 pod `/` (`:38-39`) — do odwrócenia (zasoby pod `/_next/`, ikona `/icon.svg`) i do dopisania `/setup.md` równego `public/setup.md` (odczyt pliku w teście; kontener montuje repo w `/work`, `scripts/test-e2e.sh:76-80`).

### Budowa bez prefiksu (I6, I11)

- `next.config.ts:4` bierze `basePath` z `NEXT_PUBLIC_BASE_PATH || ""`, ikona w `app/layout.tsx:8` też — przy pustej zmiennej wszystko jest pod `/`; kod strony nie wymaga zmian dla prefiksu.
- Prefiks `/www-maestro` jest w: `package.json:11` (`verify`), `scripts/test-e2e.sh:4`, `:36`, `:38`, `playwright.config.ts:4`, `:35` (`webServer.url`), `scripts/serwer-statyczny.mjs:1`, `:7`, `:13`, `:52-60` (podaje tylko pod prefiksem, reszta 404), `scripts/strona-na-zywo.mjs:8-9`, `:26`, `:280`, `:293`, `tests/e2e/pomoc.ts:6`, `tests/e2e/zasoby.spec.ts:6`, README (`README.md:42`), `VERIFICATION.md:3`, `:18`, `CLAUDE.md:6`, `:22`, `:41`. `scripts/serwer-statyczny.mjs` nie jest wymieniony w I6, ale musi podawać `out/` od `/`.
- `scripts/serwer-statyczny.mjs:19-34` nie ma typu dla `.md` — `/setup.md` wyjdzie jako `application/octet-stream`.
- `.github/workflows/pages.yml:47`: `NEXT_PUBLIC_BASE_PATH: /www-maestro`. I11 wymaga różnicy dokładnie 2 linii (`grep -c '^[<>]'` = 2), więc linię trzeba **zamienić** (np. `NEXT_PUBLIC_BASE_PATH: ""`), a nie usunąć — usunięcie daje 1 linię różnicy i I11 nie przechodzi. Ścieżka `.github/workflows/**` jest chroniona (`.claude/guardrails.json`), stąd kopia w `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` (folderu jeszcze nie ma).
- Publikacja idzie przez `actions/upload-pages-artifact` i `actions/deploy-pages` (`pages.yml:72-91`), bez Jekylla, więc `public/setup.md` trafia do `out/setup.md` i jest podawany jako plik, a `/_next/` działa jak dziś.

### `public/setup.md` (I7)

- Pliku nie ma (`public/` ma `fonts/`, `hero-lines.webp`, `icon.svg`). Plik laboratorium istnieje: `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md | sha256sum` = `aaedaee2d53f85e6126687d73fc4634d9d5278de6e8bb2a7c9c1f48b4fdb4493`, równe sumie z Ograniczeń. Kopiować przekierowaniem wyjścia `git show` (bajt w bajt), bez edytora.

### Testy `repo` w `npm run verify` (I12)

- „krok 16” (`tests/repo/zakres-przejecia.spec.ts:12-46`): ścieżki `public`, `app`, `components`, `lib`, `.github/workflows/pages.yml` muszą być jak w `5e4dcac` poza `PLIKI_ZMIAN` (`:24-30`: `components/interactive.tsx`, `lib/waitlist.ts`, `lib/content.ts`, `app/globals.css`, `.github/workflows/pages.yml`) i `PLIKI_PRZEBUDOWY` (`:33-40`: m.in. `app/page.tsx`, `app/layout.tsx`). Brakuje wyjątku dla `public/setup.md` i dla każdego nowego pliku komponentu (np. `components/<nowy>.tsx`); test sprawdza też nieśledzone pliki (`:61-62`). `package.json` może się różnić tylko kluczami `scripts.test`, `test:e2e`, `verify` (`:41-44`) — zmiana `verify` jest dozwolona.
- „zbudowana strona” (`tests/repo/zbudowana-strona.spec.ts:20-36`) wymaga, by co najmniej jeden plik `out/` zawierał adres atrapy `https://zapis.atrapa.invalid/` (`:35`). Gdy strona przestanie wołać `submitWaitlist`, bundler usunie ten adres z `out/` i test **nie przejdzie** — trzeba zmienić test (np. zostawić tylko brak `api.resend.com`/`RESEND_API_KEY`, ewentualnie dodać brak adresu funkcji) i opis w `CLAUDE.md` `## Verify` oraz README.
- „funkcja zapisu — …” (`tests/repo/funkcja-zapisu.spec.ts`) i „skrypt na żywo — …” (`tests/repo/na-zywo.spec.ts`) testują `worker/` i `scripts/na-zywo.mjs` — zostają bez zmian (Ograniczenia). Testów `scripts/strona-na-zywo.mjs` w repo nie ma.

### Sprawdzenie na żywo (I9)

- `scripts/strona-na-zywo.mjs` zna tylko 4 sprawdzenia (`SPRAWDZENIA`, `:248-253`), z `STANY` (`:33-42`) i tekstami (`:45-87`) poprzedniej zmiany `poprawki-tresci-strony` („Maestro” w środku zdań, „How to prompt, maintain and grow”, „We don’t charge you anything for Maestro.”). Komentarz `:33` mówi, że `STANY` są „znak w znak” z pól `stan końcowy:` scenariusza — trzeba je wziąć z `change.md` tej zmiany (kroki 1, 4/10, 7, 8, 9, 14).
- Brakuje sprawdzeń `przycisk-instalacji` (trzy przyciski, opcje, link z `target="_blank"`, brak `<form>`/`type="email"`) i `setup-md` (pobranie `<adres>/setup.md`, porównanie z `public/setup.md` z commitu, a HTML strony z `/_next/` bez `/www-maestro`). Rozwinięcie przycisku to stan Reacta: skrypt czyta zwykły HTML, więc opcje muszą być w HTML od razu (ukryte, np. `hidden`), a nie montowane dopiero po kliknięciu — inaczej `przycisk-instalacji` ich nie zobaczy.
- Przed publikacją skrypt buduje z `NEXT_PUBLIC_BASE_PATH: PREFIKS` (`:280`) i czyta `${adres}${PREFIKS}/` (`:293`) — do zmiany na budowę bez prefiksu i `${adres}/`. Po publikacji czyta `NA_ZYWO_ADRES` (`:313`); dla `setup-md` potrzebny drugi adres (`new URL("setup.md", adres)`).
- `CLAUDE.md` `## Sprawdzenie na żywo` (`:30-41`) ma linie 4 sprawdzeń strony i `zapis-na-liste`; brakuje `przycisk-instalacji` i `setup-md`, a opis skryptu (`:41`) mówi o prefiksie. `## Wdrożenie` ma już `adres: https://runmaestro.si/` (sesja główna wpisała go ze zgodą z `## Zgody`), pozostałe pola bez zmian — ta część I9 jest spełniona.

### Dokumentacja (I6)

- README: `## Testy` opisuje budowę z prefiksem i formularz (`README.md:41-42`), `## Gdzie wprowadzać zmiany` wymienia `WaitlistForm` i `lib/waitlist.ts` (`:60-61`), cała sekcja `## Lista oczekujących` (`:67-83`) opisuje formularz na stronie. „krok 15” (`tests/readme/readme.spec.ts:38-58`) wymaga tylko polecenia z `## Uruchomienie lokalne` i bloku `## Testy` — przechodzi po zmianach tekstu.
- `VERIFICATION.md:3-19` opisuje kroki 2, 4, 5, 9 („8 questions” — już nieaktualne), 10, 13, 14 w wersji z formularzem i prefiksem.

## Code References

- `lib/content.ts:2` — `PRODUCT_NAME = "Maestro"`
- `lib/content.ts:29` — lead rozdziału `observer` (miejsce na „Maestro takes everything AI does better off your plate”)
- `lib/content.ts:82` — `indexLabel: "Build to deploy"`
- `lib/content.ts:140`, `:145` — dwie zapowiedzi Codex
- `lib/content.ts:159` — „How to prompt, maintain and grow”
- `lib/content.ts:185-235` — FAQ
- `lib/content.ts:246`, `:263-273` — „Join the first release”, teksty sekcji na dole i formularza
- `app/page.tsx:18`, `:32`, `:129-134` — przyciski do `#waitlist`, stopka z `WaitlistForm`
- `components/interactive.tsx:81-150` — `WaitlistForm`
- `lib/waitlist.ts` — `submitWaitlist` (jedyne żądanie poza origin strony)
- `app/globals.css:8-9`, `:114`, `:137` — paleta, tło sekcji na dole, ograniczony ruch
- `next.config.ts:4`, `app/layout.tsx:8` — `basePath` i ikona z `NEXT_PUBLIC_BASE_PATH`
- `.github/workflows/pages.yml:47` — prefiks w publikacji
- `package.json:11`, `scripts/test-e2e.sh:36-38`, `playwright.config.ts:35`, `scripts/serwer-statyczny.mjs:7`, `:52-60` — prefiks w budowie i testach
- `scripts/strona-na-zywo.mjs:26`, `:33-87`, `:248-253`, `:280-293` — prefiks, stany i teksty sprawdzeń, lista sprawdzeń
- `tests/e2e/pomoc.ts:6-7`, `:51-56` — adres strony i czekanie na hydrację formularza
- `tests/e2e/sekcje-i-uklad.spec.ts:185`, `:283` — kroki 2 i 4 (linki do `#waitlist`, 0 przycisków w nagłówku)
- `tests/e2e/interakcje.spec.ts:180`, `:210`, `:246` — kroki 8, 9, 10
- `tests/e2e/motyw-siec-dostepnosc.spec.ts:11`, `:209` — kroki 5 i 13 z formularzem
- `tests/e2e/zasoby.spec.ts:6-40` — krok 14 z prefiksem
- `tests/repo/zakres-przejecia.spec.ts:24-40` — wyjątki kroku 16
- `tests/repo/zbudowana-strona.spec.ts:35` — wymóg adresu atrapy w `out/`
- `CLAUDE.md:6`, `:22`, `:30-41`, `:51-61` — Verify, testy, sprawdzenie na żywo, Wdrożenie

## Architecture Insights

- Jedno źródło tekstów: `lib/content.ts`; testy e2e importują `content` i porównują z nim, ale teksty z Oczekiwanego efektu wpisują dosłownie (np. `PUNKTY_SEKCJI`, `PYTANIA_FAQ`) — nowe teksty też wpisać dosłownie w testach, nie odczytywać z `content`.
- Strona jest eksportem statycznym (`output: "export"`); interakcje tylko w komponentach `"use client"`. Opcje przycisku powinny być w statycznym HTML (ukryte do kliknięcia), bo sprawdzenie na żywo czyta HTML bez przeglądarki.
- Trzy przyciski „Install maestro” na jednej stronie: identyfikatory (`aria-controls`) muszą być unikalne (np. `useId` albo prop z miejscem), a dostępna nazwa każdego przycisku to „Install maestro”.
- Testy przeglądarki biegną w kontenerze bez sieci; link do `claude.ai` sprawdzać po atrybutach (`href`, `target`, `rel`), a nie klikać.
- Testy kroków nazywają się „krok N — …”, kryteria wybierają je `--grep "krok (4|10)\b"`; nowe testy muszą zachować te numery w nazwach.
- Pliki chronione (`.github/workflows/**`) zmienia autopilot z kopii w `context/changes/instalacja-przez-agenta/chronione/`; `.claude/locked-tests` zapisuje autopilot.

## Open Questions

- Dokładne brzmienie dopisku do „What will it cost?” (Oczekiwany efekt podaje tylko treść: cenę serwera teraz i po pierwszym okresie Claude pokazuje przed płatnością); nie ma go ani tu, ani w `change.md` laboratorium — plan musi ustalić zdanie, a test i `strona-na-zywo.mjs` wpisać je dosłownie. Pogrubione „We don’t charge you anything for maestro.” zostaje.
- Pisownia w miejscach, które nie są zdaniami: nagłówek kolumny porównania (`columns.maestro`), etykieta „Why …” (`lib/content.ts:251`), `aria-label` porównania i logo (`:254`, `:283`), tytuł karty (`meta.title`, „Maestro — …”). Reguła „z dużej tylko na początku zdania” daje „Why maestro” i kolumnę „maestro”; tytuł karty zaczyna się od nazwy, więc „Maestro — …”. Plan powinien to rozstrzygnąć jawnie i przenieść do testów kroku 7 i sprawdzenia `teksty-porownania`.
- Czy usunąć `WaitlistForm` i `lib/waitlist.ts` (martwy kod) czy zostawić nieużywane; krok 16 dopuszcza oba. Usunięcie wymaga poprawki README `## Lista oczekujących` i `## Gdzie wprowadzać zmiany`; `worker/` zostaje w obu wariantach.
- Typ treści `/setup.md` na GitHub Pages nie jest sprawdzony w źródle; sprawdzenie `setup-md` powinno porównywać bajty odpowiedzi, a nie nagłówek `content-type`.
