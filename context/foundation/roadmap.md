---
project: "Maestro — strona www"
version: 4
status: draft
created: 2026-11-18
updated: 2026-12-03
prd_version: 5
main_goal: quality
top_blocker: none
---

# Roadmap: Maestro — strona www (przejęcie)

> Derived from `context/foundation/prd.md` (v2) + auto-researched codebase baseline.
> Edit-in-place; archive when superseded.
> Slices below are listed in dependency order. The "At a glance" table is the index.

## Vision recap

Maestro ma jednostronicową, angielską stronę zapowiedzi, publikowaną automatycznie po każdym wypchnięciu na `main`. Przejęcie do Factory ma sprawić, że kolejne zmiany strony idą zwykłą drogą zmiany (intencja, plan, przegląd, testy), a nie ręcznymi poprawkami. Strona nie ma dziś żadnych testów automatycznych, więc każda zmiana treści albo interakcji może po cichu zepsuć demo rozmowy, przykład w 8 krokach, motyw, formularz-demo albo układ na telefonie. Przejęcie nie zmienia tego, co strona robi i pokazuje; zmiany, których chce człowiek, idą po przejęciu zwykłą drogą zmiany i nie wchodzą do tej roadmapy.

## North star

**S-01: właściciel i Factory uruchamiają jednym poleceniem testy, które potwierdzają dzisiejsze zachowanie strony na telefonie i komputerze, a README opisuje uruchomienie strony i testów** — to jedyna rzecz, którą przejęcie dokłada, i warunek każdej następnej zmiany strony (cel `quality`: zachowanie strony ma być chronione, zanim ktokolwiek ją zmieni).

> Gwiazda przewodnia to najmniejszy kawałek od początku do końca, którego dostarczenie dowodzi głównego założenia — tu: że przejęta strona jest chroniona testami; stoi na początku, bo wszystko inne ma sens dopiero, gdy on działa.

## At a glance

| ID   | Change ID                | Outcome (user can …) | Prerequisites | PRD refs | Status |
| ---- | ------------------------ | -------------------- | ------------- | -------- | ------ |
| S-01 | testy-zachowania-strony  | właściciel i Factory uruchamiają jednym poleceniem testy dzisiejszego zachowania strony (360 px i 1280 px, strona zbudowana z `/www-maestro`), a README opisuje uruchomienie strony i testów | obraz przeglądarki testów i program kontenerów bez roota na komputerze fabryki (są) | US-01, FR-011, FR-012, FR-013, FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010 | done |
| S-02 | lista-oczekujacych       | odwiedzający zapisuje się na listę oczekujących, a właściciel dostaje e-mail z każdym nowym adresem i ma je zebrane w jednej liście | S-01 | FR-014, FR-015, FR-016 | done |
| S-03 | naprawa-listy-oczekujacych | zapis na opublikowanej stronie naprawdę przechodzi: odwiedzający widzi potwierdzenie, właściciel dostaje e-mail, a adres jest w kontaktach Resend | S-02 | FR-014, FR-015, FR-016 | done |
| S-04 | przebudowa-strony | odwiedzający w kilka minut rozumie wartość Maestro na lekkiej stronie według makiety przyjętej przez człowieka (hero „You bring the idea. Maestro builds it.”, pięć sekcji ze spisem po lewej, porównanie z kreatorami aplikacji z promptu, FAQ) i zapisuje się na listę na końcu strony | S-03 | FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-023, FR-024, FR-009, FR-014 | done |
| S-05 | poprawki-tresci-strony | odwiedzający czyta poprawione zdania sekcji, porównania i FAQ (zabezpieczenia Maestro, sprawdzanie zmian, powiadomienia, 3 nowe pytania FAQ, „We don’t charge you anything for Maestro.”) | S-04 | FR-009, FR-017, FR-022, FR-023 | done |
| S-06 | instalacja-przez-agenta | odwiedzający na https://runmaestro.si/ klika „Install maestro” i kopiuje prompt instalacji albo otwiera go w Claude.ai, a Claude czyta instrukcję z https://runmaestro.si/setup.md; strona bez prefiksu `/www-maestro`, bez formularza zapisu, z nowymi tekstami | S-05 | FR-009, FR-017, FR-018, FR-021, FR-025, FR-026, FR-027 | done |
| S-07 | przycisk-instalacji-makieta | odwiedzający widzi i używa przycisku „Install maestro” w nagłówku, w hero i w sekcji na dole tak jak w makiecie v3 przyjętej przez Luke'a 2026-12-02: strzałka ⌄/⌃, opcje z ikonami w ramce, linia i podpis „Or start in your browser”, „Start in Claude.ai” z podpisem i ↗, po kopiowaniu cały wiersz z ptaszkiem i „Prompt copied” przez 2 s, na komputerze i na telefonie | S-06 | FR-025, FR-028 | todo |
| S-08 | setup-aktualizacja-zawsze | Claude odwiedzającego, który drugi raz wkleja prompt na serwerze z maestro, uruchamia instalator także przy najnowszej wersji, bo `/setup.md` tak mówi | S-06 | FR-026 | todo |

## Baseline

What's already in place in the codebase as of `2026-11-18` (auto-researched + user-confirmed — w przejęciu potwierdzone pytaniem przejęcia i krokiem sprawdzenia zdrowia projektu, `context/foundation/health-check.md`).
Foundations below assume these are present and do NOT re-scaffold them.

- **Frontend:** present — jednostronicowa strona: układ sekcji `app/page.tsx`, interakcje `components/interactive.tsx`, treść `lib/content.ts`, style `app/globals.css`; eksport statyczny (`next.config.ts`, `output: "export"`), budowa z `/www-maestro` przechodzi.
- **Backend / API:** absent — z założenia (same pliki statyczne, bez zaplecza; PRD ## Constraints & Compatibility).
- **Data:** absent — z założenia (brak danych odwiedzających; jedyny zapis to `maestro-theme` w przeglądarce).
- **Auth:** absent — z założenia (strona publiczna, bez kont; PRD ## Access Control Changes).
- **Deploy / infra:** present — `.github/workflows/pages.yml` publikuje na GitHub Pages przy każdym pushu na `main`; zostaje bez zmian.
- **Observability:** absent — z założenia (brak analityki i usług zewnętrznych to wymaganie strony).
- **Testy:** absent — brak narzędzia testów, skryptu `test` i plików testów; polecenie z `## Verify` w `CLAUDE.md` kończy się komunikatem o braku testów.
- **Pliki fabryki (FR-013):** present — `.fabryka`, `context/`, `mise.toml`, `.claude/`, linie na końcu `CLAUDE.md` i `.gitignore` dopisały kroki startu.

## Foundations

Brak. Narzędzie testów, ustawienia ekranów 360 px i 1280 px oraz podawanie zbudowanej strony pod `/www-maestro` powstają w S-01, pierwszym i jedynym kawałku, który ich używa; osobny fundament niczego by nie odblokował.

## Slices

### S-01: Testy dzisiejszego zachowania strony, opis uruchomienia w README i polecenie testów projektu

- **Outcome:** właściciel i Factory uruchamiają jednym poleceniem testy, które na stronie zbudowanej tak jak do publikacji (prefiks `/www-maestro`), na ekranie telefonu (360 px) i komputera (1280 px), potwierdzają dzisiejsze zachowanie strony — kroki 1–16 scenariusza pierwszej wersji z PRD; README opisuje uruchomienie strony i testów, a polecenie z `## Verify` w `CLAUDE.md` przestaje kończyć się komunikatem o braku testów i uruchamia testy projektu.
- **Change ID:** testy-zachowania-strony
- **PRD refs:** US-01, FR-011, FR-012, FR-013, FR-001, FR-002, FR-003, FR-004, FR-005, FR-006, FR-007, FR-008, FR-009, FR-010
- **Cytowane zachowanie do zachowania (PRD [preserved] i ## Constraints & Compatibility):**
  - FR-001 sekcje w dzisiejszej kolejności i treści; FR-002 linki wewnętrzne do istniejących sekcji; FR-003 brak poziomego przewijania od 360 px, tabela porównania z własnym przewijaniem; FR-004 nagłówek z logo, przełącznikiem motywu i przyciskiem CTA powyżej progu mobilnego, bez nawigacji.
  - FR-005 motyw według systemu i zapamiętany wybór; FR-006 demo rozmowy z zatwierdzeniem i powtórką; FR-007 8 kroków przykładu z granicami poprzedni/następny; FR-008 podgląd aplikacji obiadowej z resetem; FR-009 FAQ otwiera się i zamyka; FR-010 formularz-demo z dostępnym komunikatem błędu albo komunikatem podglądu.
  - „Kotwice sekcji (`#top`, `#main`, `#why`, `#how-it-works`, `#observer`, `#ownership`, `#first-release`, `#faq`, `#waitlist`) zostają”; „Klucz preferencji motywu `maestro-theme` w pamięci przeglądarki zostaje”; „Adres publikacji i prefiks ścieżki `/www-maestro` zostają”.
  - „Formularz listy oczekujących zostaje demonstracją bez wysyłki i bez zapisu danych”; „Brak analityki i usług zewnętrznych; fonty podawane z tego samego adresu co strona”; „Dostępność: komunikaty formularza ogłaszane czytnikom ekranu, kontrast tekstu co najmniej 4.5:1 (WCAG AA) w obu motywach, ustawienie ograniczonego ruchu wyłącza animacje i płynne przewijanie”; „Responsywność: brak poziomego przewijania dokumentu od 360 px w górę”.
  - „Kod strony (katalogi strony, komponentów, treści, plików publicznych i style) zostaje bez zmian w przejęciu”; workflow publikacji bez zmian — sprawdza krok 16 scenariusza (porównanie z commitem `5e4dcac`).
- **Zakres:** testy w przeglądarce dla kroków 1–14 scenariusza (oba ekrany, strona zbudowana z `/www-maestro`), testy bez przeglądarki dla kroków 15–16; skrypt testów i zależności testów w pliku zależności projektu i pliku zablokowanych wersji (dokładne wersje, instalacja przez plik zablokowanych wersji); dopisany w `README.md` opis uruchomienia strony i testów; polecenie testów projektu w `## Verify` w `CLAUDE.md`. Nic poza listą z PRD ## Constraints & Compatibility („Co przejęcie dokłada do repo bez pytania”).
- **Prerequisites:** obraz przeglądarki testów i program kontenerów bez roota na komputerze fabryki (są)
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:**
  - Czy krok 16 scenariusza („pliki konfiguracji budowy” bez różnic względem `5e4dcac`) obejmuje plik zależności projektu, który ten kawałek zmienia o skrypt i zależności testów dozwolone przez przejęcie? — Owner: team (ustala `/10x-plan`: porównanie obejmuje pliki budowy strony, a plik zależności tylko poza wpisem skryptu i zależności testów). Block: no.
- **Potrzebuje:** nic
- **Na żywo:** nic
- **Risk:** stoi pierwszy, bo bez testów żadna następna zmiana strony nie jest sprawdzana; ryzyko to testy zależne od dokładnych tekstów i czasów animacji (kruche) oraz scalenie na `main`, które od razu uruchamia publikację (strona się nie zmienia, bo kod strony zostaje); kawałek kończy roadmapę przejęcia (koniec PRD) — kolejne zmiany człowieka idą zwykłą drogą zmiany.
- **Status:** done

### S-02: Prawdziwa lista oczekujących z powiadomieniem właściciela

- **Outcome:** odwiedzający wpisuje e-mail w formularz na stronie i jest zapisany na listę oczekujących; właściciel dostaje e-mail z każdym nowym adresem na adres swojego konta w usłudze wysyłki, a adresy są zebrane w liście kontaktów tej usługi.
- **Change ID:** lista-oczekujacych
- **Prośba człowieka:** podłączyć formularz listy oczekujących tak, żeby adresy trafiały na e-mail właściciela, wysyłka przez Resend (chyba że fabryka zdecyduje inaczej), bez informacji o prywatności na razie.
- **PRD refs:** FR-014, FR-015, FR-016 (PRD v2, „Zmiana po przejęciu: prawdziwa lista oczekujących”)
- **Zakres:** mała funkcja w Cloudflare Workers z kluczem Resend jako sekretem (dodaje adres do listy kontaktów Resend i wysyła właścicielowi powiadomienie; przyjmuje tylko żądania z adresu strony, pole-pułapka na boty, limit zapisów z jednego IP); `lib/waitlist.ts` wysyła adres do tej funkcji; komunikaty sukcesu i błędu zapisu w `lib/content.ts`; zniknięcie zdania „Form preview only…” i obu znaczników TODO (drugi ukryty decyzją człowieka „Ukryć (Recommended)”, sprawa prywatności zostaje w D-001); testy S-01 dla kroków 10 i 11 scenariusza zmienione na nowe zachowanie (jedno żądanie do punktu zapisu, w testach podstawionego); wdrożenie funkcji opisane w README. Bez informacji o prywatności.
- **Prerequisites:** S-01
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:**
  - Jak publikować funkcję: z komputera fabryki poleceniem narzędzia Cloudflare czy krokiem w workflow publikacji? — Owner: team (ustala `/10x-plan`; workflow publikacji bez zmian, jeśli się da, D-004). Block: no.
- **Pytania do człowieka (przenieść do `## Pytania do człowieka` w change.md przy `/intent`):**
  - rodzaj: zakres · krok: akceptacja-prd · pytanie: Strona www-maestro, plan pierwszej zmiany (lista oczekujących). Factory zapisała prośbę jako plan; nic nie jest zbudowane ani zacommitowane. Kolejność: najpierw A (S-47 w laboratorium), potem B (S-01, testy obecnego zachowania strony), potem nowa pozycja S-02 lista-oczekujacych (S-02 wymaga S-01). Zmiany w plikach (PRD w wersji 2, nowa pozycja S-02): formularz zapisuje adres na listę i pokazuje „jesteś zapisany”, a gdy zapis się nie uda — komunikat, że można spróbować jeszcze raz; właściciel dostaje e-mail z każdym nowym adresem, a wszystkie adresy są też w jednej liście w Resend; ze strony znika „[TODO: Connect the waiting list…]” i zdanie „Form preview only… nothing is sent or saved”; informacji o prywatności nie robimy; adresu e-mail właściciela nie ma w plikach (repo jest publiczne), tylko w ustawieniach usługi. Decyzja fabryki co do techniki: zostajemy przy Resend, ale strona na GitHub Pages nie może trzymać klucza Resend (każdy mógłby go podejrzeć). Formularz wysyła adres do małej funkcji na Cloudflare (plan darmowy), która trzyma klucz i wysyła maile. Resend bez własnej domeny wysyła maile tylko na adres właściciela konta, a tu więcej nie trzeba. Funkcja przyjmuje zapisy tylko z adresu strony, ma pułapkę na boty i limit zapisów z jednego adresu IP. Na później, przed budową S-02: konto Resend na Twój e-mail z kluczem API i konto Cloudflare z tokenem; oba klucze zapiszesz jednym poleceniem w terminalu, nie przez rozmowę. Rekomendacja Factory: akceptować — działająca lista przed premierą 30.11; ryzyko: Cloudflare to drugie konto do założenia. Alternatywa: gotowy serwis formularzy bez własnej funkcji — prostszy, ale darmowy plan ma około 50 zapisów miesięcznie. Pytanie 1: Czy akceptujesz zmieniony plan: S-02 po S-01, zapis przez funkcję Cloudflare i Resend, bez informacji o prywatności? Odpowiedzi: „Akceptuję (Recommended)”, „Zmień technikę”. (odpowiedź człowieka: „Akceptuję (Recommended)”) · rekomendacja: akceptować PRD v2 i S-02 (funkcja Cloudflare i Resend) · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie (akceptacja zmienionego opisu produktu i roadmapy)
  - rodzaj: zakres · krok: akceptacja-prd · pytanie: Strona www-maestro, drugi znacznik TODO. Czy „[TODO: Add the privacy notice and data controller details before collecting email addresses.]” ma zostać widoczny, kiedy formularz już naprawdę zbiera adresy? Rekomendacja Factory: ukryć go ze strony i zostawić sprawę jako zapisane ograniczenie — odwiedzający nie zobaczy notatki dla autora, która przeczy temu, co robi formularz. Ryzyko się nie zmienia: zbieranie adresów bez informacji o prywatności narusza RODO, a w roadmapie zostaje to zapisane jako ryzyko. Druga droga: zostawić go widocznym — uczciwe wobec odwiedzających, ale wygląda na niedokończoną stronę. Odpowiedzi: „Ukryć (Recommended)”, „Zostawić widoczny”. (odpowiedź człowieka: „Ukryć (Recommended)”) · rekomendacja: ukryć drugi znacznik TODO ze strony · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie (rozstrzygnięcie widoczne w aplikacji)
- **Potrzebuje:** konto Resend założone na adres e-mail właściciela, z kluczem API (plik klucza w `/home/factory/.secrets/www-maestro/`); konto Cloudflare z tokenem API do publikacji funkcji (plik klucza w tym samym folderze).
- **Na żywo:** nic
- **Risk:** strona zaczyna zbierać adresy e-mail bez informacji o prywatności i administratorze danych (decyzja człowieka „tego na razie nie robimy”; RODO wymaga tej informacji przy zbieraniu, rejestr ograniczeń D-001); pierwsza usługa zewnętrzna i pierwsze dane odwiedzających; scalenie na `main` od razu publikuje stronę z działającym formularzem.
- **Status:** done

### S-03: Naprawa listy oczekujących na opublikowanej stronie

- **Outcome:** odwiedzający, który zapisze się formularzem na opublikowanej stronie, widzi potwierdzenie zapisu; właściciel dostaje e-mail „New sign-up on the Maestro waiting list” z tym adresem, a adres jest na liście kontaktów Resend. Przyczyna dzisiejszego błędu jest ustalona z prawdziwej odpowiedzi Resend, a funkcja zapisu zostawia w logach Cloudflare powód każdej odmowy Resend (bez klucza).
- **Change ID:** naprawa-listy-oczekujacych
- **Prośba człowieka:** naprawić listę oczekujących po S-02: prawdziwy zapis adresem właściciela 2026-11-18 13:47:40 UTC na opublikowanej funkcji dał HTTP 502 `{"ok":false}` i brak e-maila u właściciela; przyczyna z prawdziwych danych (logi funkcji, odpowiedź Resend), poprawka i przed oddaniem prawdziwy zapis z wynikiem (e-mail u właściciela i kontakt w Resend), nie na atrapach.
- **PRD refs:** FR-014, FR-015, FR-016
- **Zakres:** funkcja zapisu (`worker/index.ts`) zapisuje w logu funkcji status i nazwę błędu z odpowiedzi Resend dla `/contacts` i `/emails` (bez klucza i bez adresu odwiedzającego), a `worker/wrangler.toml` włącza przechowywanie logów Cloudflare (Workers Logs); poprawka przyczyny ustalonej z prawdziwej odpowiedzi Resend; ścieżka na żywo `zapis-na-liste` z poleceniem w `## Sprawdzenie na żywo` w `CLAUDE.md` (lokalna instancja funkcji z prawdziwym Resend, bez atrapy); testy funkcji na atrapie Resend dla nowego zachowania. Gdy przyczyną jest ustawienie konta (np. klucz Resend tylko do wysyłki), poprawka idzie przez człowieka w panelu Resend, pytaniem przez obserwatora.
- **Prerequisites:** S-02
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:**
  - Która odpowiedź Resend daje 502: `/contacts` czy `/emails`, i z jakim błędem? — Owner: team (ustala pierwsza faza kawałka z prawdziwej odpowiedzi Resend). Block: no.
- **Potrzebuje:** klucz API Resend i adres e-mail właściciela (pliki z `## Dostępy` w `CLAUDE.md`, są) do sprawdzenia na żywo; token API Cloudflare (jest) do publikacji funkcji.
- **Na żywo:** zapis-na-liste
- **Risk:** prawdziwy zapis przed scaleniem dodaje adres właściciela do kontaktów Resend i wysyła mu e-mail (zgoda człowieka); gdy przyczyną jest klucz Resend tylko do wysyłki, naprawa czeka na nowy klucz od człowieka; scalenie na `main` od razu publikuje funkcję i stronę.
- **Status:** done

### S-04: Przebudowa treści i układu strony

- **Outcome:** odwiedzający w kilka minut rozumie wartość Maestro i zapisuje się na listę oczekujących na lekkiej stronie według makiety przyjętej przez człowieka (`context/changes/przebudowa-strony/makieta/makieta.html`): hero na cały ekran z „You bring the idea. Maestro builds it.” i przyciskami do zapisu i porównania; pięć sekcji ze spisem po lewej („Your partner”, „You decide”, „From build to deploy”, „After launch” z „Coming soon”, „On your terms”); porównanie z kreatorami aplikacji z promptu bez nazw produktów; FAQ z 8 pytaniami; koniec strony „What will your moonshot be?” z jedynym formularzem. Tylko jasny motyw, bez daty wydania i wizji 2027.
- **Change ID:** przebudowa-strony
- **Prośba człowieka:** przebudować treść i układ całej strony: mniej treści, nowe hasło, usunięte sekcje bez wartości (problem, przykład w 8 krokach, pierwsze wydanie, roadmapa, dla kogo, data wydania i wizja 2027), układ według rozpiski człowieka i makiety Maestro, którą człowiek przyjął 2026-11-18 („jest ok. mozesz to wpisac jako "do zrobienia" na roadmape?”); budowa dopiero na słowo człowieka „buduj”. Akceptacja intencji, opisu strony w PRD i makiety: człowiek 2026-11-18, „Akceptuję tak, jak jest”.
- **PRD refs:** FR-017, FR-018, FR-019, FR-020, FR-021, FR-022, FR-023, FR-024, FR-009, FR-014 (PRD v3, „Zmiana po przejęciu: nowa treść i układ strony”)
- **Zakres:** `lib/content.ts` (nowa treść, ta sama stała nazwy produktu), `app/page.tsx` i `app/layout.tsx` (nowy układ, tytuł, bez przełącznika motywu), `components/interactive.tsx` (spis sekcji, jeden formularz na tej samej funkcji zapisu), `app/globals.css` (wygląd z makiety), fonty Host Grotesk i JetBrains Mono oraz obraz hero jako pliki w `public/`; testy kroków scenariusza zmienione na nowe zachowanie (kroki 1–10, 12, 13, 16). Funkcja zapisu (`worker/`) i workflow publikacji bez zmian.
- **Prerequisites:** S-03
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Potrzebuje:** nic
- **Na żywo:** nic
- **Risk:** zmiana wszystkiego, co widzi odwiedzający, na publicznej stronie zapowiedzi; scalenie na `main` od razu publikuje nową stronę; zdania o kreatorach aplikacji z promptu muszą być prawdziwe dla typowych produktów tej kategorii, a zapowiedzi „Coming soon” i „Codex and others coming soon” to decyzje człowieka o kierunku.
- **Status:** done

### S-05: Poprawki treści strony

- **Outcome:** odwiedzający czyta na stronie poprawione zdania z prośby człowieka: w „Your partner” „nothing gets lost between sessions”; w „You decide” punkt o zabezpieczeniach Maestro z dopiskiem, że ich ustawianie będzie wkrótce możliwe; w „From build to deploy” punkt o tym, że każda zmiana jest sprawdzana, czy nie psuje tego, co już działa; w „After launch” zdanie o powiadomieniu po każdej naprawie i o małym zaangażowaniu właściciela; w „On your terms” „Maestro is always on.” i zdanie o braku dodatkowych opłat za AI; porównanie z etykietą „Why Maestro” i nowymi zdaniami w wierszach; FAQ z 11 pytaniami i pogrubionym „We don’t charge you anything for Maestro.”
- **Change ID:** poprawki-tresci-strony
- **Prośba człowieka:** poprawić i dopisać zdania w sekcjach „Your partner”, „You decide”, „From build to deploy”, „After launch”, „On your terms”, w porównaniu i w FAQ według listy człowieka z 2026-11-22, bez żargonu technicznego; budowa dopiero na słowo człowieka „buduj”.
- **PRD refs:** FR-009, FR-017, FR-022, FR-023 (PRD v4, „Zmiana po przejęciu: poprawki treści strony”)
- **Akceptacja tekstów (przenieść do `## Pytania do człowieka` w change.md przy `/intent`):**
  - rodzaj: zakres · krok: akceptacja-prd · pytanie: akceptacja zmienionego PRD (wersja 4, FAQ z 11 pytaniami) i nowej pozycji S-05 po S-04, z proponowanymi tekstami i poprawkami z punktów 1 (sprawdzanie zmian zamiast „never breaks”), 4 („No extra AI fees” zamiast „żadnych dodatkowych kosztów”), 5 („The installer guides you” zamiast pomocy Claude przy serwerze) i 6 (w porównaniu zostaje „on some plans”, a „deploy” po stronie kreatorów tylko, gdy sprawdzenie typowych kreatorów przy budowie to potwierdzi); punkt 7 („We don’t charge you anything for Maestro.”, publiczna obietnica cenowa) przyjęty tą samą odpowiedzią po przeczytaniu ryzyka (odpowiedź człowieka: „Akceptuję (Recommended)”) · rekomendacja: akceptować PRD v4 i S-05 z poprawkami 1, 4, 5 i 6 · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie (akceptacja opisu produktu i pozycji roadmapy z prośby człowieka)
- **Zakres:** `lib/content.ts` (nowe i zmienione zdania); pogrubienie jednego zdania w odpowiedzi FAQ (pole treści i jego wyświetlenie w `app/page.tsx` albo `components/interactive.tsx`); usunięta czarna linia nad nagłówkiem tabeli porównania (`app/globals.css`, uwaga człowieka w makiecie); testy kroków 1, 7, 8, 9 i 16 zmienione na nową treść; cztery sprawdzenia na żywo opublikowanej strony (`teksty-sekcji`, `teksty-porownania`, `coming-soon`, `faq-strony`) z poleceniem w `## Sprawdzenie na żywo` w `CLAUDE.md`, bez usług zewnętrznych. Układ, wygląd, funkcja zapisu (`worker/`) i workflow publikacji bez zmian.
- **Prerequisites:** S-04
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Potrzebuje:** nic
- **Na żywo:** teksty-sekcji, teksty-porownania, coming-soon, faq-strony (czytają tylko opublikowaną stronę)
- **Risk:** publiczne zdania o tym, co Maestro robi, i o cenie („We don’t charge you anything for Maestro.”); zdania o kreatorach aplikacji z promptu muszą być prawdziwe dla typowych produktów tej kategorii; scalenie na `main` od razu publikuje stronę.
- **Status:** done

### S-06: Instalacja maestro przez agenta: przycisk „Install maestro”, setup.md i domena runmaestro.si

- **Outcome:** odwiedzający na https://runmaestro.si/ (strona pod adresem głównym domeny, bez prefiksu `/www-maestro`) klika „Install maestro” w nagłówku, na górze albo w sekcji na dole „Start building with maestro”; przycisk rozwija dwie opcje: „Copy setup prompt — Paste into Claude Desktop → Code tab” kopiuje prompt „Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.” i pokazuje zielony ptaszek z „Prompt copied” przez 2 s, a „Start in Claude.ai” otwiera w nowej karcie https://claude.ai/new?q=<prompt>. Pod https://runmaestro.si/setup.md leży instrukcja dla agenta, dosłownie z pliku laboratorium. Formularz zapisu na listę i przyciski „Join the first release” znikają; teksty z prośby (maestro z małej litery, FAQ, „From build to deploy”, „Codex and others coming soon” raz).
- **Change ID:** instalacja-przez-agenta
- **Prośba człowieka:** strona pod https://runmaestro.si/ bez prefiksu /www-maestro (budowa, testy, sprawdzenie na żywo, zdanie PRD), public/setup.md dosłownie z pliku laboratorium (`git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md`), przycisk „Install maestro” z dwiema opcjami zamiast „Join the first release” i formularza e-mail, teksty z listy człowieka, adres https://runmaestro.si/ w ## Wdrożenie w CLAUDE.md, domena runmaestro.si w GitHub Pages z certyfikatem i „Enforce HTTPS”, scalenie i publikacja dopiero po osobnym „tak” Luke'a (pozycja laboratorium S-90 `instalacja-przez-agenta`, wiersz 3.3 jej planu). Akceptacja człowieka 2026-12-02: „Akceptuję i buduj, razem ze zmianą strony w www-maestro (zmiana adresu w sekcji wdrożenia na https://runmaestro.si/). Publikację strony z przyciskiem zatwierdzę osobnym „tak”, także jeśli pomiar i przegląd bezpieczeństwa nie będą jeszcze gotowe.”
- **PRD refs:** FR-009, FR-017, FR-018, FR-021, FR-025, FR-026, FR-027 (PRD v5, „Zmiana po przejęciu: instalacja maestro przez agenta”)
- **Zakres:** konfiguracja budowy bez prefiksu `/www-maestro` (workflow publikacji, `package.json`, `playwright.config.ts`, `scripts/strona-na-zywo.mjs`, README, `VERIFICATION.md`, `CLAUDE.md`); `public/setup.md`; przycisk „Install maestro” z dwiema opcjami w nagłówku, w hero i w sekcji na dole (`components/interactive.tsx`, `app/page.tsx`, `app/globals.css`); nowe teksty w `lib/content.ts`; usunięty formularz zapisu ze strony; testy kroków scenariusza zmienione na nowe zachowanie; adres w `## Wdrożenie` w `CLAUDE.md`. Funkcja zapisu (`worker/`) zostaje w repo i w workflow bez zmian, strona jej już nie wywołuje.
- **Prerequisites:** S-05
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** czy `https://claude.ai/new?q=` wypełnia prompt w przeglądarce (sprawdzi przebieg na żywo pozycji laboratorium S-90)
- **Potrzebuje:** nic
- **Na żywo:** teksty-sekcji, teksty-porownania, coming-soon, faq-strony (teksty zmienione na nowe), przycisk-instalacji, setup-md (nowe, bo każdy krok scenariusza ma sprawdzenie na opublikowanej stronie); wszystkie czytają tylko stronę
- **Risk:** przycisk otwiera instalację obcym przed etapem „Pierwsi obcy” strategii; do wdrożenia stara wersja strony pod domeną wyświetla się bez stylów; scalenie na `main` od razu publikuje stronę, więc scalenie czeka na osobne „tak” Luke'a.
- **Status:** done

### S-07: Przycisk „Install maestro” zgodny z makietą v3

- **Outcome:** odwiedzający widzi przycisk „Install maestro” w nagłówku, w hero i w sekcji na dole tak jak w makiecie v3 (`context/changes/przycisk-instalacji-makieta/makieta/`, kopia z `/var/lib/factory-serwer/skrzynka/makieta-install-maestro-v3/`), w stanach zamknięty, rozwinięty i po kopiowaniu, na komputerze (1280–1440 px) i na telefonie (360–390 px): strzałka ⌄/⌃ na przycisku; opcje z ikonami w ramce (kopiowanie, gwiazdka Claude); linia oddzielająca i podpis „Or start in your browser” przed „Start in Claude.ai”; „Start in Claude.ai” z podpisem „Claude explains everything first” i strzałką ↗; po „Copy setup prompt” cały wiersz opcji zamienia się na zielony ptaszek w ramce i „Prompt copied” na jasnym tle przez 2 s; menu z nagłówka na telefonie wygląda i układa się jak w makiecie. Prompt, adres claude.ai, nowa karta, zamykanie kliknięciem i Escape oraz reszta strony bez zmian.
- **Change ID:** przycisk-instalacji-makieta
- **Prośba człowieka:** przycisk „Install maestro” w trzech miejscach (nagłówek, hero, sekcja na dole), jego menu i stany (zamknięte, rozwinięte, po kopiowaniu) mają wyglądać i działać jak w makiecie v3, którą Luke zaakceptował 2026-12-02 (index.html z klasami .inst, .inst-btn, .inst-menu, .inst-top, zasoby/style.css, icon.svg, zrzuty 1440 px), na komputerze i na telefonie, teksty jak w makiecie, „maestro” z małej poza początkiem zdania; test automatyczny porównuje wygląd przycisku i menu na stronie z makietą w każdym stanie przy 1280–1440 px i 360–390 px w trzech miejscach i nie przechodzi na dzisiejszym menu; obecne testy zachowania (schowek, adres, 2 s, Escape) zostają; publikacja dopiero po osobnym „tak” Luke'a. Zgoda człowieka 2026-12-03 na start poprawki: „tak”.
- **PRD refs:** FR-025, FR-028 (PRD, „Zmiana po przejęciu: przycisk „Install maestro” zgodny z makietą (S-07)”)
- **Zakres:** przycisk i menu „Install maestro” (`components/interactive.tsx`, `app/globals.css`, ikony przycisku, teksty przycisku w `lib/content.ts`); kopia makiety v3 w `context/changes/przycisk-instalacji-makieta/makieta/`; testy w przeglądarce kroków 4 i 10 porównujące wygląd przycisku i menu z makietą w trzech stanach, trzech miejscach i przy 1280, 1440, 360 i 390 px; zamykanie kliknięciem poza menu jak w makiecie; obecne testy zachowania bez osłabienia.
- **Prerequisites:** S-06
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** jak makieta układa menu z nagłówka przy 360–390 px (do odczytania z `index.html` makiety)
- **Potrzebuje:** nic
- **Na żywo:** przycisk-instalacji (czyta tylko stronę)
- **Risk:** porównanie wyglądu zbyt luźne przepuści dzisiejsze menu, zbyt ścisłe zablokuje drobne różnice fontu; test musi nie przejść na dzisiejszym menu. Publikacja czeka na osobne „tak” Luke'a.
- **Status:** todo

### S-08: setup.md uruchamia instalator także przy najnowszej wersji

- **Outcome:** pod https://runmaestro.si/setup.md leży instrukcja równa szkicowi laboratorium z nową linią: na serwerze z maestro agent uruchamia instalator także wtedy, gdy serwer ma najnowsze wydanie, bo instalator aktualizuje i naprawia maestro. Reszta strony bez zmian.
- **Change ID:** setup-aktualizacja-zawsze
- **Prośba człowieka:** poprawka setup.md na runmaestro.si po przebiegu B pozycji laboratorium S-90 (agent przy tej samej wersji nie uruchomił instalatora): `public/setup.md` dosłownie z `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md` (commit 13c9c9b6), publikacja na runmaestro.si. Zgoda człowieka 2026-12-03 na publikację: „Tak, publikuj (Recommended)” („Tak, publikuj poprawkę setup.md na runmaestro.si.”).
- **PRD refs:** FR-026 (PRD, „Zmiana po przejęciu: instalacja maestro przez agenta”)
- **Zakres:** `public/setup.md` (kopia pliku laboratorium z commitu 13c9c9b6); test bez przeglądarki w `tests/repo/` sprawdza zdanie o uruchomieniu instalatora; test kroku 14 porównuje `/setup.md` z `public/setup.md` jak dotąd.
- **Prerequisites:** S-06
- **Parallel with:** —
- **Blockers:** —
- **Unknowns:** —
- **Potrzebuje:** nic
- **Na żywo:** setup-md (czyta tylko stronę)
- **Risk:** zmienia publiczną instrukcję, którą czytają obcy; publikacja po „tak” Luke'a z 2026-12-03.
- **Status:** todo

## Backlog Handoff

| Roadmap ID | Change ID               | Suggested issue title                                                        | Ready for `/10x-plan` | Notes |
| ---------- | ----------------------- | ---------------------------------------------------------------------------- | --------------------- | ----- |
| S-01       | testy-zachowania-strony | Testy dzisiejszego zachowania strony (360/1280 px, `/www-maestro`), README i polecenie testów | yes                   | Run `/10x-plan testy-zachowania-strony` |
| S-02       | lista-oczekujacych      | Prawdziwa lista oczekujących: zapis przez funkcję Cloudflare i Resend, powiadomienie właściciela | no (po S-01)          | Intencja przez `/intent` z człowiekiem |
| S-03       | naprawa-listy-oczekujacych | Naprawa listy oczekujących: przyczyna 502 z odpowiedzi Resend, poprawka, prawdziwy zapis | yes | Intencja przez `/intent` z człowiekiem |
| S-04       | przebudowa-strony       | Przebudowa treści i układu strony według makiety przyjętej przez człowieka | yes (intencja i makieta zaakceptowane) | Budowa dopiero na słowo człowieka „buduj” |
| S-05       | poprawki-tresci-strony  | Poprawki treści strony: zabezpieczenia, sprawdzanie zmian, porównanie i 3 nowe pytania FAQ | no (intencja do akceptacji) | Budowa dopiero na słowo człowieka „buduj” |
| S-06       | instalacja-przez-agenta | Przycisk „Install maestro”, setup.md i strona pod runmaestro.si | yes (akceptacja 2026-12-02) | Scalenie dopiero po osobnym „tak” Luke'a |
| S-07       | przycisk-instalacji-makieta | Przycisk „Install maestro” zgodny z makietą v3 (wygląd i stany, komputer i telefon) | yes (prośba człowieka 2026-12-03) | Publikacja dopiero po osobnym „tak” Luke'a |
| S-08       | setup-aktualizacja-zawsze | setup.md uruchamia instalator także przy najnowszej wersji | yes (prośba człowieka 2026-12-03) | Publikacja po „tak” Luke'a z 2026-12-03 |

## Open Roadmap Questions

1. **Czy plik konfiguracji hostingu innego narzędzia (`.openai/hosting.json`) jest dziś używany jako drugie miejsce publikacji?** — Owner: właściciel. Block: no (przejęcie zostawia plik bez zmian).
2. ~~Czy strona ma docelowo własną domenę zamiast dzisiejszego adresu publikacji?~~ — rozstrzygnięte 2026-12-02: https://runmaestro.si/ (S-06).
3. ~~Jaką zmianę strony człowiek chce zrobić „dzisiaj”?~~ — rozstrzygnięte 2026-11-18: S-02 lista-oczekujacych.

## Parked

- **Informacja o prywatności i administratorze danych** — Why parked: człowiek 2026-11-18: „tego na razie nie robimy”; rejestr ograniczeń D-001 (podłączenie listy przeszło do S-02).
- **Zmiana nazwy produktu i tłumaczenie strony** — Why parked: PRD ## Non-Goals; zmiana treści i układu przeszła do S-04 (prośba człowieka 2026-11-18).
- **Zmiana sposobu publikacji (miejsce zmienia S-06 na prośbę człowieka), testy i skan zależności w workflow publikacji** — Why parked: PRD ## Non-Goals, krok 16 scenariusza; rejestr ograniczeń D-004.
- **Przypięcie wersji zależności i aktualizacje frameworka** — Why parked: PRD ## Non-Goals; rejestr ograniczeń D-002.
- **Linter, formatowanie i wspólne ustawienia edytora** — Why parked: przejęcie ich nie zapowiadało; rejestr ograniczeń D-003.
- **Pełny audyt dostępności, czytników ekranu i przeglądarek** — Why parked: PRD ## Non-Goals; scenariusz sprawdza tylko to, co sprawdzono ręcznie przed przejęciem.

## Done

- **S-01: właściciel i Factory uruchamiają jednym poleceniem testy, które na stronie zbudowanej tak jak do publikacji (prefiks `/www-maestro`), na ekranie telefonu (360 px) i komputera (1280 px), potwierdzają dzisiejsze zachowanie strony — kroki 1–16 scenariusza pierwszej wersji z PRD; README opisuje uruchomienie strony i testów, a polecenie z `## Verify` w `CLAUDE.md` przestaje kończyć się komunikatem o braku testów i uruchamia testy projektu.** — Archived 2026-11-18 → `context/archive/2026-11-18-testy-zachowania-strony/`. Lesson: —.
- **S-02: odwiedzający wpisuje e-mail w formularz na stronie i jest zapisany na listę oczekujących; właściciel dostaje e-mail z każdym nowym adresem na adres swojego konta w usłudze wysyłki, a adresy są zebrane w liście kontaktów tej usługi.** — Archived 2026-11-18 → `context/archive/2026-11-18-lista-oczekujacych/`. Lesson: —.
- **S-03: odwiedzający, który zapisze się formularzem na opublikowanej stronie, widzi potwierdzenie zapisu; właściciel dostaje e-mail „New sign-up on the Maestro waiting list” z tym adresem, a adres jest na liście kontaktów Resend. Przyczyna dzisiejszego błędu jest ustalona z prawdziwej odpowiedzi Resend, a funkcja zapisu zostawia w logach Cloudflare powód każdej odmowy Resend (bez klucza).** — Archived 2026-11-18 → `context/archive/2026-11-18-naprawa-listy-oczekujacych/`. Lesson: —.
- **S-04: odwiedzający w kilka minut rozumie wartość Maestro i zapisuje się na listę oczekujących na lekkiej stronie według makiety przyjętej przez człowieka (`context/changes/przebudowa-strony/makieta/makieta.html`): hero na cały ekran z „You bring the idea. Maestro builds it.” i przyciskami do zapisu i porównania; pięć sekcji ze spisem po lewej („Your partner”, „You decide”, „From build to deploy”, „After launch” z „Coming soon”, „On your terms”); porównanie z kreatorami aplikacji z promptu bez nazw produktów; FAQ z 8 pytaniami; koniec strony „What will your moonshot be?” z jedynym formularzem. Tylko jasny motyw, bez daty wydania i wizji 2027.** — Archived 2026-11-19 → `context/archive/2026-11-18-przebudowa-strony/`. Lesson: —.
- **S-05: odwiedzający czyta na stronie poprawione zdania z prośby człowieka: w „Your partner” „nothing gets lost between sessions”; w „You decide” punkt o zabezpieczeniach Maestro z dopiskiem, że ich ustawianie będzie wkrótce możliwe; w „From build to deploy” punkt o tym, że każda zmiana jest sprawdzana, czy nie psuje tego, co już działa; w „After launch” zdanie o powiadomieniu po każdej naprawie i o małym zaangażowaniu właściciela; w „On your terms” „Maestro is always on.” i zdanie o braku dodatkowych opłat za AI; porównanie z etykietą „Why Maestro” i nowymi zdaniami w wierszach; FAQ z 11 pytaniami i pogrubionym „We don’t charge you anything for Maestro.”** — Archived 2026-11-24 → `context/archive/2026-11-22-poprawki-tresci-strony/`. Lesson: —.
- **S-06: odwiedzający na https://runmaestro.si/ (strona pod adresem głównym domeny, bez prefiksu `/www-maestro`) klika „Install maestro” w nagłówku, na górze albo w sekcji na dole „Start building with maestro”; przycisk rozwija dwie opcje: „Copy setup prompt — Paste into Claude Desktop → Code tab” kopiuje prompt „Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.” i pokazuje zielony ptaszek z „Prompt copied” przez 2 s, a „Start in Claude.ai” otwiera w nowej karcie https://claude.ai/new?q=<prompt>. Pod https://runmaestro.si/setup.md leży instrukcja dla agenta, dosłownie z pliku laboratorium. Formularz zapisu na listę i przyciski „Join the first release” znikają; teksty z prośby (maestro z małej litery, FAQ, „From build to deploy”, „Codex and others coming soon” raz).** — Archived 2026-12-02 → `context/archive/2026-12-02-instalacja-przez-agenta/`. Lesson: —.
- **S-07: odwiedzający widzi przycisk „Install maestro” w nagłówku, w hero i w sekcji na dole tak jak w makiecie v3 (`context/changes/przycisk-instalacji-makieta/makieta/`, kopia z `/var/lib/factory-serwer/skrzynka/makieta-install-maestro-v3/`), w stanach zamknięty, rozwinięty i po kopiowaniu, na komputerze (1280–1440 px) i na telefonie (360–390 px): strzałka ⌄/⌃ na przycisku; opcje z ikonami w ramce (kopiowanie, gwiazdka Claude); linia oddzielająca i podpis „Or start in your browser” przed „Start in Claude.ai”; „Start in Claude.ai” z podpisem „Claude explains everything first” i strzałką ↗; po „Copy setup prompt” cały wiersz opcji zamienia się na zielony ptaszek w ramce i „Prompt copied” na jasnym tle przez 2 s; menu z nagłówka na telefonie wygląda i układa się jak w makiecie. Prompt, adres claude.ai, nowa karta, zamykanie kliknięciem i Escape oraz reszta strony bez zmian.** — Archived 2026-12-03 → `context/archive/2026-12-03-przycisk-instalacji-makieta/`. Lesson: —.
- **S-08: pod https://runmaestro.si/setup.md leży instrukcja równa szkicowi laboratorium z nową linią: na serwerze z maestro agent uruchamia instalator także wtedy, gdy serwer ma najnowsze wydanie, bo instalator aktualizuje i naprawia maestro. Reszta strony bez zmian.** — Archived 2026-12-03 → `context/archive/2026-12-03-setup-aktualizacja-zawsze/`. Lesson: —.
