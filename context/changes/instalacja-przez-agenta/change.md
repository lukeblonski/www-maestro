---
change_id: instalacja-przez-agenta
title: Strona pod runmaestro.si z przyciskiem Install maestro i setup.md
status: implemented
created: 2026-12-02
updated: 2026-12-02
archived_at: null
---

## Notes

**Problem.** Osoba nietechniczna, która trafia na stronę maestro, nie może dziś zacząć: strona daje tylko zapis na listę oczekujących („Join the first release” i formularz e-mail), a instalacja maestro zaczyna się od terminala. Strona jest pod adresem GitHuba z prefiksem `/www-maestro`, więc instrukcja dla agenta nie ma własnego, krótkiego adresu, a teksty FAQ obiecują listę oczekujących zamiast instalacji.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Odwiedzający nie może zacząć instalacji ze strony | strona ma tylko formularz zapisu i przyciski „Join the first release” | `lib/content.ts` (`primary`, `waitlist.button`: „Join the first release”); człowiek: „Przycisk „Install maestro” w nagłówku, na górze i w sekcji na dole zamiast „Join the first release” i formularza e-mail.” | krok 10 |
| Agent użytkownika nie ma skąd wziąć instrukcji instalacji | strona nie podaje pliku dla agenta | człowiek: „public/setup.md dosłownie z pliku laboratorium” | krok 14 |
| Strona nie ma własnego adresu | budowa i publikacja z prefiksem `/www-maestro` pod adresem GitHuba | `.github/workflows/pages.yml` (`NEXT_PUBLIC_BASE_PATH: /www-maestro`); człowiek: „Strona pod https://runmaestro.si/ bez prefiksu /www-maestro: w budowie, w testach, w sprawdzeniu na żywo i w zdaniu PRD.” | krok 14 |
| Teksty obiecują listę oczekujących i instalację przez terminal | FAQ i sekcja na dole są z czasu listy oczekujących | `lib/content.ts:202` („Join the waiting list…”); człowiek: „FAQ „Do I need to know how to code?” → „No. Claude installs maestro for you…”” | krok 9 |
| Nazwa i teksty niespójne | „Maestro” z dużej litery wszędzie, dwie nazwy rozdziału, „Codex … coming soon” dwa razy | `lib/content.ts:2`, `:140`, `:145`; człowiek: „„maestro” z małej litery poza początkiem zdania […] jedna nazwa rozdziału „From build to deploy” w menu i w nagłówku […] „Codex and others coming soon” tylko raz.” | krok 1 · krok 7 · krok 8 |
| Strona pod domeną przed wdrożeniem wyświetla się bez stylów | samo wpisanie domeny w GitHub Pages przenosi starą budowę z prefiksem pod adres główny | człowiek: „Pytanie o publikację mówi, że […] do wdrożenia stara wersja pod domeną wyświetla się bez stylów.” | nie zbuduję, bo domenę w Pages ustawia sesja główna po „tak” Luke'a, tuż przed scaleniem, a nie kroki tej zmiany |
| Przycisk otwiera instalację obcym przed etapem strategii | publikacja daje każdemu odwiedzającemu drogę do instalacji | człowiek: „Scalenie i publikacja dopiero po osobnym „tak” Luke'a.” | I10 |
| Czy `https://claude.ai/new?q=` wypełnia prompt w przeglądarce | dokumentacja Anthropic opisuje tylko `claude://` | niewiadoma: czy claude.ai wstawia prompt z parametru `q` | nie zbuduję, bo sprawdzi to przebieg na żywo pozycji laboratorium S-90 po publikacji; ta zmiana sprawdza adres linku |

**Oczekiwany efekt.**
- Strona jest budowana i publikowana bez prefiksu adresu, pod https://runmaestro.si/; fonty, style, skrypty i obrazy ładują się spod adresu głównego.
- Pod `/setup.md` strona podaje plik instrukcji dla agenta bajt w bajt równy plikowi `context/changes/instalacja-przez-agenta/setup.md` z gałęzi `instalacja-przez-agenta` laboratorium.
- W nagłówku, w hero i w sekcji na dole jest przycisk „Install maestro”. Każdy rozwija dwie opcje: „Copy setup prompt” z opisem „Paste into Claude Desktop → Code tab” kopiuje do schowka prompt „Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.” i pokazuje zielony ptaszek z „Prompt copied” przez 2 s, potem wraca; „Start in Claude.ai” otwiera w nowej karcie `https://claude.ai/new?q=<prompt zakodowany w adresie>`.
- Na stronie nie ma „Join the first release” ani formularza e-mail. Czego nie będzie: odwiedzający nie zapisze się już na listę oczekujących; strona nie wywołuje funkcji zapisu.
- Sekcja na dole ma nagłówek „Start building with maestro” i akapit „Ask Claude to install maestro and get it up and running in minutes.”.
- Nazwa w tekście to „maestro” z małej litery, z dużej tylko na początku zdania; jest zdanie „Maestro takes everything AI does better off your plate”; rozdział nazywa się „From build to deploy” w spisie i w nagłówku sekcji; w porównaniu „How to prompt, maintain and grow your app”; „Codex and others coming soon” jest na stronie dokładnie raz.
- FAQ: „Do I need to know how to code?” → „No. Claude installs maestro for you and walks you through the few steps only you can do: paying for the server and signing in to your accounts.”; „What do I need to start?” → „A paid Claude plan and the Claude Desktop app. Claude gives you a link to pay for the server on Hostinger, then sets it up for you.”; „When can I start?” → „Now. Click Install maestro.”; „What will it cost?” dostaje dopisek, że cenę serwera teraz i po pierwszym okresie Claude pokazuje przed płatnością.
- Sekcja `## Wdrożenie` w `CLAUDE.md` ma adres `https://runmaestro.si/`.

**Scenariusz człowieka.**
1. Osoba z pomysłem otwiera https://runmaestro.si/ na telefonie albo komputerze i przewija sekcje; czyta o „maestro” z małej litery, „Maestro takes everything AI does better off your plate” i rozdział „From build to deploy” w spisie i w nagłówku.
   - Sprawdzenie: teksty-sekcji · stan końcowy: opublikowana strona pod adresem z ## Wdrożenie podaje teksty sekcji z Oczekiwanego efektu, w tym „Maestro takes everything AI does better off your plate” i „From build to deploy”, i nie podaje „Join the first release” · sprzątanie: nic nie tworzy
4. W nagłówku widzi logo i przycisk „Install maestro”.
   - Sprawdzenie: przycisk-instalacji · stan końcowy: opublikowana strona podaje trzy przyciski „Install maestro” (nagłówek, hero, sekcja na dole), opcje „Copy setup prompt” z „Paste into Claude Desktop → Code tab” i „Start in Claude.ai” z linkiem `https://claude.ai/new?q=Fetch%20and%20follow%20the%20instructions%20at%20https%3A%2F%2Frunmaestro.si%2Fsetup.md%20to%20install%20maestro%20for%20me.` otwieranym w nowej karcie, i nie ma formularza e-mail · sprzątanie: nic nie tworzy
7. W porównaniu czyta „How to prompt, maintain and grow your app”.
   - Sprawdzenie: teksty-porownania · stan końcowy: opublikowana strona podaje wiersze porównania z „How to prompt, maintain and grow your app” · sprzątanie: nic nie tworzy
8. Przy „After launch” widzi „Coming soon”, a „Codex and others coming soon” czyta tylko raz.
   - Sprawdzenie: coming-soon · stan końcowy: opublikowana strona podaje „Coming soon” przy „After launch” i w FAQ o utrzymanie, a „Codex and others coming soon” dokładnie raz · sprzątanie: nic nie tworzy
9. Otwiera FAQ: czy trzeba umieć programować, co trzeba mieć na start, kiedy można zacząć, ile to kosztuje; każde pytanie otwiera się i zamyka.
   - Sprawdzenie: faq-strony · stan końcowy: opublikowana strona podaje 11 pytań FAQ z nowymi odpowiedziami z Oczekiwanego efektu i bez „Join the waiting list” · sprzątanie: nic nie tworzy
10. Klika „Install maestro” w hero albo w sekcji na dole „Start building with maestro”; przycisk rozwija dwie opcje. Klika „Copy setup prompt” i widzi zielony ptaszek z „Prompt copied”, który po 2 s znika; wkleja prompt w Claude Desktop → Code. Albo klika „Start in Claude.ai” i w nowej karcie otwiera się claude.ai z promptem.
   - Sprawdzenie: przycisk-instalacji · stan końcowy: opublikowana strona podaje trzy przyciski „Install maestro” (nagłówek, hero, sekcja na dole), opcje „Copy setup prompt” z „Paste into Claude Desktop → Code tab” i „Start in Claude.ai” z linkiem `https://claude.ai/new?q=Fetch%20and%20follow%20the%20instructions%20at%20https%3A%2F%2Frunmaestro.si%2Fsetup.md%20to%20install%20maestro%20for%20me.` otwieranym w nowej karcie, i nie ma formularza e-mail · sprzątanie: nic nie tworzy
14. Claude użytkownika pobiera https://runmaestro.si/setup.md; strona ładuje się pod adresem głównym ze stylami i fontami.
   - Sprawdzenie: setup-md · stan końcowy: opublikowana strona podaje pod `/setup.md` treść równą `public/setup.md` z commitu, a jej HTML odwołuje się do stylów i skryptów spod `/_next/`, bez prefiksu `/www-maestro` · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Odwiedzający stronę maestro (osoby nietechniczne z pomysłem, na telefonie i komputerze, w zwykłej przeglądarce), ich Claude, który czyta `setup.md`, i właściciel strony, którego słowa i adres strona publicznie podaje.

**Ograniczenia.**
- `public/setup.md` bajt w bajt równy plikowi laboratorium (`git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md`, sha256 `aaedaee2d53f85e6126687d73fc4634d9d5278de6e8bb2a7c9c1f48b4fdb4493` w dniu intencji); zmiana go nie redaguje.
- Plik chroniony `.github/workflows/pages.yml` zmienia się tylko o prefiks (`NEXT_PUBLIC_BASE_PATH` bez `/www-maestro`); zmiana przygotowuje go w `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml`, wpisuje go autopilot. Job funkcji zapisu (`cloudflare/wrangler-action`) i krok „Deploy to GitHub Pages” zostają.
- Funkcja zapisu `worker/` i jej testy zostają bez zmian.
- Sekcję `## Wdrożenie` w `CLAUDE.md` zmienia tylko pole `adres` (na `https://runmaestro.si/`), zgodą człowieka z akceptacji.
- Kotwice `#top`, `#main`, `#why`, `#how-it-works`, `#observer`, `#control`, `#deploy`, `#after-launch`, `#ownership`, `#faq`, `#waitlist`, `#first-release` zostają.
- Bez nowych zależności i bez usług zewnętrznych na stronie; strona nie wykonuje żadnego żądania poza swój adres (link do claude.ai to zwykły link, otwierany kliknięciem).
- Scalenie czeka na osobne „tak” Luke'a na publikację: wiersz `#### Manual` planu.

**Czego nie robimy.**
- Ustawienia domeny w GitHub Pages, certyfikatu i „Enforce HTTPS” — robi to sesja główna po „tak” Luke'a, przed scaleniem.
- Rekordów DNS — już ustawione.
- Sprawdzenia przekierowania starego adresu `lukeblonski.github.io/www-maestro/` — robi je GitHub Pages po ustawieniu domeny; ta zmiana go nie buduje ani nie sprawdza.
- Usunięcia funkcji zapisu z repo i workflow.
- Redakcji `setup.md` — treść pochodzi z laboratorium.
- Rozpoznawania, czy odwiedzający ma Claude Desktop; opcji dla innych agentów.

**Decyzje z góry.**
- Prośba i jej zakres, w tym teksty, prompt, adres https://runmaestro.si/ w `## Wdrożenie` i scalenie dopiero po osobnym „tak” Luke'a. Źródło: człowiek — akceptacja 2026-12-02: „Akceptuję i buduj, razem ze zmianą strony w www-maestro (zmiana adresu w sekcji wdrożenia na https://runmaestro.si/). Publikację strony z przyciskiem zatwierdzę osobnym „tak”, także jeśli pomiar i przegląd bezpieczeństwa nie będą jeszcze gotowe.”
- Domenę w GitHub Pages sesja główna ustawia po „tak” Luke'a, tuż przed scaleniem, bo samo jej wpisanie przenosi starą budowę pod domenę bez stylów. Źródło: agent — plan pozycji laboratorium S-90, „Kolejność domeny i przycisku”.
- Funkcja zapisu zostaje w repo i workflow, strona jej nie wywołuje. Czego nie będzie: zapis na listę oczekujących znika ze strony. Źródło: agent — sesja główna, najmniejsza zmiana workflow (technika)
- Dwa nowe sprawdzenia na żywo (`przycisk-instalacji`, `setup-md`) tym samym skryptem `scripts/strona-na-zywo.mjs`, który czyta zwykły HTML, bo każdy krok scenariusza ma sprawdzenie na opublikowanej stronie; pole „Na żywo” S-06 w roadmapie je wymienia. Źródło: agent — sesja główna (technika)

**Kryteria akceptacji.**

- **I1.** Zbudowana strona ma teksty sekcji i porównania z Oczekiwanego efektu („Maestro takes everything AI does better off your plate”, „From build to deploy” w spisie i w nagłówku sekcji, „How to prompt, maintain and grow your app”, „Start building with maestro”, „Ask Claude to install maestro and get it up and running in minutes.”), nazwa „maestro” jest z małej litery poza początkiem zdania, a „Join the first release” i „Join the waiting list” zniknęły.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok (1|7)\b"`
- **I2.** FAQ ma 11 pytań, każde otwiera się i zamyka na 360 px i 1280 px, z nowymi odpowiedziami na „Do I need to know how to code?”, „What do I need to start?”, „When can I start?” i dopiskiem o cenie serwera w „What will it cost?”.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 9\b"`
- **I3.** „Codex and others coming soon” występuje na stronie dokładnie raz, a „Coming soon” zostaje przy „After launch” i w FAQ o utrzymanie.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 8\b"`
- **I4.** W nagłówku, w hero i w sekcji na dole jest przycisk „Install maestro”; każdy rozwija dwie opcje; „Copy setup prompt” zapisuje w schowku dokładnie „Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.” i pokazuje ptaszek z „Prompt copied”, który znika po około 2 s; „Start in Claude.ai” ma adres `https://claude.ai/new?q=` z tym promptem zakodowanym w adresie i otwiera się w nowej karcie (`target="_blank"`, `rel` z `noopener`). Na 360 px i 1280 px.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok (4|10)\b"`
- **I5.** Na stronie nie ma formularza e-mail, a przy otwarciu i przewinięciu strony przeglądarka nie wykonuje żadnego żądania poza adres strony.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok (10|11)\b"`
- **I6.** Strona zbudowana bez prefiksu (tak jak w publikacji) otwiera się pod adresem głównym razem z fontami, ikoną, stylami, skryptami i obrazem hero, a `/setup.md` odpowiada treścią `public/setup.md`; w `package.json`, `playwright.config.ts`, `scripts/strona-na-zywo.mjs`, README, `VERIFICATION.md` i `CLAUDE.md` nie ma już prefiksu `/www-maestro` jako prefiksu budowy.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 14\b"`
- **I7.** `public/setup.md` jest bajt w bajt równy plikowi laboratorium.
  - Sprawdzenie: weryfikator — porównuje `sha256sum public/setup.md` z `git -C /home/factory/fabryka show instalacja-przez-agenta:context/changes/instalacja-przez-agenta/setup.md | sha256sum`; plik pochodzi z innego repo, więc test projektu nie ma go z czym porównać.
- **I8.** Pozostałe kroki scenariusza strony przechodzą (układ, linki bez „Join the first release”, brak przewijania w bok, jeden motyw, spis, ograniczony ruch, kontrast, README).
  - Sprawdzenie: polecenie `npm run test:e2e`
- **I9.** `## Sprawdzenie na żywo` w `CLAUDE.md` ma linie `teksty-sekcji`, `teksty-porownania`, `coming-soon`, `faq-strony`, `przycisk-instalacji` i `setup-md` z poleceniem `node scripts/strona-na-zywo.mjs`, które przed publikacją buduje stronę bez prefiksu i czyta `$NA_ZYWO_ADRES/`, a po publikacji czyta `$NA_ZYWO_ADRES`, i zapisuje plik wyniku z pustą listą usług; `## Wdrożenie` ma `adres: https://runmaestro.si/`, a pozostałe pola bez zmian.
  - Sprawdzenie: weryfikator — czyta `CLAUDE.md` i skrypt; wynik na stronie ocenia skrypt autopilota przed scaleniem i po publikacji, kroki agenta go nie uruchamiają.
- **I10.** Plan ma wiersz `#### Manual` „tak” Luke'a na publikację, a po nim ustawienie domeny runmaestro.si w GitHub Pages z certyfikatem i „Enforce HTTPS” przez sesję główną; dopóki wiersz nie jest potwierdzony, gałąź się nie scala.
  - Sprawdzenie: weryfikator — czyta `plan.md` zmiany i sprawdza wiersz `#### Manual` przed scaleniem.
- **I11.** `context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml` różni się od `.github/workflows/pages.yml` tylko prefiksem budowy (bez `/www-maestro`), z tym samym workflow, krokiem „Deploy to GitHub Pages” i narzędziem `cloudflare/wrangler-action`.
  - Sprawdzenie: polecenie `diff .github/workflows/pages.yml context/changes/instalacja-przez-agenta/chronione/.github/workflows/pages.yml | grep -c '^[<>]' | grep -qx 2`
- **I12.** Polecenie sprawdzające przechodzi, test „krok 16” dopuszcza pliki tej zmiany, a zmiana dotyka tylko plików z planu.
  - Sprawdzenie: polecenie `npm ci && npm run verify && python3 ~/.claude/skills/impl-review/scripts/validate_change.py instalacja-przez-agenta --rules 6`

**Ryzyko.** Wysokie. Zmiana zmienia publiczny adres strony i workflow publikacji (warunek 4: adres, pod którym ludzie i agenci wołają stronę i `setup.md`) i daje odwiedzającym drogę do instalacji, o której publikacji decyduje osobne „tak” Luke'a.

**Zgodność z piramidą.**
- Po co: S-06 roadmapy i pozycja laboratorium S-90 `instalacja-przez-agenta` — osoba nietechniczna zaczyna instalację maestro jednym kliknięciem na stronie, a jej Claude ma instrukcję pod stałym adresem; bez tego pozycja laboratorium nie działa (człowiek: „Bez przycisku na stronie to nie działa”).
- Zakłady: wzmacnia prostotę dla osoby nietechnicznej (brak terminala na starcie) i jedno źródło instrukcji (`setup.md` z laboratorium); może złamać etap „Pierwsi obcy” strategii, bo przycisk otwiera instalację każdemu — dlatego publikacja czeka na osobne „tak” Luke'a; wykluczenia PRD (bez analityki, bez usług zewnętrznych na stronie) zostają.
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic — strona przestaje wysyłać adresy e-mail
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic — domena w Pages i publikacja dopiero po „tak” Luke'a
  - Tymczasowe na stałe: funkcja zapisu zostaje w workflow, choć strona jej nie wywołuje
  - Odrzucone prostsze warianty: (a) sam link do `setup.md` bez przycisku z opcjami — człowiek prosił o dwie opcje; (b) zostawić prefiks `/www-maestro` i adres GitHuba — prompt i `setup.md` mają mieć adres runmaestro.si
- Najbliżej konfliktu: etap „Pierwsi obcy” strategii — przechodzi, bo zmiana scala się i publikuje dopiero po osobnym „tak” Luke'a, które zna to ryzyko z pytania o publikację.
- Niezależny przegląd: 3 konflikty; poprawione: wykluczenie „miejsce publikacji” w PRD i roadmapie zawężone do sposobu publikacji, bo miejsce zmienia prośba człowieka; zdanie PRD o przekierowaniu starego adresu zmienione na „S-06 go nie sprawdza” i dopisane do Czego nie robimy; pole „Na żywo” S-06 w roadmapie wymienia dwa nowe sprawdzenia; usunięta część I5 o żądaniach przy kliknięciach (nota „bez tego”); do decyzji: nic

Źródło: prośba człowieka przez Maestro 2026-12-02, pozycja laboratorium S-90 `instalacja-przez-agenta`, wiersz 3.3 planu.

## Pytania do człowieka

- rodzaj: eskalacja · krok: intent · pytanie: akceptacja opisu zmiany instalacja-przez-agenta: akceptacja pozycji laboratorium S-90 `instalacja-przez-agenta` (szkic v7 z sekcją „Co się zmieni” dla strony www-maestro: domena runmaestro.si bez prefiksu w budowie, testach i sprawdzeniu na żywo, setup.md, przycisk „Install maestro” z dwiema opcjami zamiast listy oczekujących, teksty, adres w ## Wdrożenie; publikacja po osobnym „tak”), przekazana przez Maestro 2026-12-02 razem z prośbą o tę zmianę (odpowiedź człowieka: «Akceptuję i buduj, razem ze zmianą strony w www-maestro (zmiana adresu w sekcji wdrożenia na https://runmaestro.si/). Publikację strony z przyciskiem zatwierdzę osobnym „tak”, także jeśli pomiar i przegląd bezpieczeństwa nie będą jeszcze gotowe.») · rekomendacja: akceptacja · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie (akceptacja opisu produktu i pozycji roadmapy z prośby człowieka)
- rodzaj: inne · krok: plan · pytanie: jakie zdanie dopisać do odpowiedzi FAQ „What will it cost?” o cenie serwera (widoczne) · rekomendacja: na końcu odpowiedzi „Before you pay for the server, Claude shows you its price now and after the first billing period.”, a pogrubione „We don’t charge you anything for maestro.” zostaje ostatnie · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: jak pisać nazwę poza zdaniami: kolumna porównania, etykieta „Why …”, etykiety dostępności, tytuł karty (widoczne) · rekomendacja: z małej „maestro” w kolumnie, w „Why maestro”, w logo i nazwie aplikacji; z dużej tylko na początku zdania, nagłówka, tytułu karty i etykiety („Maestro — You bring the idea. Maestro builds it.”, „Maestro compared with prompt-to-app builders”) · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: gdzie stoi zdanie „Maestro takes everything AI does better off your plate” (widoczne) · rekomendacja: zastępuje początek leadu rozdziału „Your partner”: „Maestro takes everything AI does better off your plate, so you can focus on what only humans do best.” · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: jak zamyka się rozwinięty przycisk „Install maestro” (widoczne) · rekomendacja: ponownym kliknięciem przycisku albo klawiszem Escape, bez zamykania kliknięciem obok · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: zakres · krok: plan · pytanie: czy usunąć nieużywany formularz zapisu WaitlistForm i lib/waitlist.ts (technika) · rekomendacja: usunąć oba; worker/, jego testy i job w workflow zostają · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: czy sprawdzenie setup-md i krok 14 patrzą na typ treści /setup.md (technika) · rekomendacja: porównują treść odpowiedzi z public/setup.md, nie nagłówek content-type, bo typu na GitHub Pages nie sprawdzono w źródle · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: zakres · krok: plan-review · pytanie: Opis: Po zbudowaniu Factory sprawdza stronę osobno dla każdego kroku scenariusza. Wynik sprawdzenia porównuje z opisem wyniku zapisanym przy tym kroku. Krok 4 (przycisk „Install maestro” w nagłówku) i krok 10 (przycisk z dwiema opcjami i linkiem do claude.ai) używają tego samego sprawdzenia przycisku. Mają jednak dwa różne opisy wyniku, a sprawdzenie zawsze zwraca jeden. Dlatego jeden z tych kroków zawsze wyszedłby jako „nie przeszło”, nawet przy dobrze działającej stronie, i zmiana nie doszłaby do scalenia. To mój błąd w opisie zmiany. Sama strona i przycisk działają tak, jak prosiłeś. Rekomendacja: jeden wspólny opis wyniku dla kroków 4 i 10. Strona podaje trzy przyciski „Install maestro” (nagłówek, hero, sekcja na dole) i obie opcje. Link „Start in Claude.ai” ma pełny adres claude.ai z promptem i otwiera się w nowej karcie, a formularza e-mail nie ma. Nic z tego, co strona robi, się nie zmienia. Sprawdzane jest to samo, tylko jednym opisem. Ryzyko jest żadne. Druga możliwość to osobne, trzecie sprawdzenie dla nagłówka: więcej pracy, a na stronie nic więcej nie zyskasz. Pytanie: Czy kroki 4 i 10 mają mieć jeden wspólny opis wyniku sprawdzenia przycisku? (odpowiedź człowieka: „Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.”) · rekomendacja: jeden wspólny opis wyniku dla kroków 4 i 10 · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 3 pytaj mnie (zmiana kryteriów akceptacji; wpis przeglądu planu, który zatrzymał krok: 4 pytaj mnie (wpis, który zatrzymał krok))
- rodzaj: eskalacja · krok: intent · pytanie: akceptacja opisu zmiany instalacja-przez-agenta: opis zmiany przyjęty 2.12 (linia akceptacji wyżej) różni się od obecnego tylko stanem końcowym sprawdzenia przycisk-instalacji w krokach 4 i 10 (jeden wspólny opis wyniku); o tę różnicę człowiek był pytany w kroku plan-review: „Czy kroki 4 i 10 mają mieć jeden wspólny opis wyniku sprawdzenia przycisku?” (odpowiedź człowieka: „Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.”) · rekomendacja: akceptacja · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 3 pytaj mnie (zmiana kryteriów akceptacji)

- rodzaj: kryterium · krok: plan · pytanie: czy zmienić polecenie I11, które po wpisaniu workflow przez autopilota (222c363) daje 0 linii różnicy zamiast 2 (technika) · rekomendacja: polecenie I11 bez zmian, bo kryterium dowiedzione na 401599e przed wpisaniem pliku chronionego, a workflow różni się od main jedną linią prefiksu; zmiana polecenia byłaby zmianą kryterium · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: inne · krok: plan · pytanie: czy uruchomić ponownie npm run test:e2e na obecnym commicie (technika) · rekomendacja: nie, wiersz 4.1 zostaje na a4b2ec4, bo od niego kod strony, testy i skrypty się nie zmieniły · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: zakres · krok: plan · pytanie: czy ta zmiana sprawdza, że claude.ai wstawia prompt z parametru q (technika) · rekomendacja: nie, sprawdzi to przebieg na żywo pozycji laboratorium S-90 po publikacji; zmiana sprawdza adres linku · wybór: rekomendacja · rozstrzygnął: agent

## Zgody

- czas: 2026-12-02 21:06 · kto: człowiek · zgoda: wdrożenie · czego dotyczy: kawałek: instalacja-przez-agenta, sekcja ## Wdrożenie w CLAUDE.md z adresem https://runmaestro.si/ zamiast https://lukeblonski.github.io/www-maestro/; pozostałe pola bez zmian (workflow pages.yml, krok Deploy to GitHub Pages, cloudflare/wrangler-action, cofnięcie: brak) · odpowiedź: «Akceptuję i buduj, razem ze zmianą strony w www-maestro (zmiana adresu w sekcji wdrożenia na https://runmaestro.si/). Publikację strony z przyciskiem zatwierdzę osobnym „tak”, także jeśli pomiar i przegląd bezpieczeństwa nie będą jeszcze gotowe.»
- czas: 2026-12-02 21:06 · kto: człowiek · zgoda: plik .github/workflows/pages.yml · czego dotyczy: kawałek: instalacja-przez-agenta, budowa strony bez prefiksu /www-maestro (NEXT_PUBLIC_BASE_PATH), żeby strona działała pod https://runmaestro.si/; job funkcji zapisu i krok wdrożenia bez zmian · odpowiedź: «Akceptuję i buduj, razem ze zmianą strony w www-maestro (zmiana adresu w sekcji wdrożenia na https://runmaestro.si/). Publikację strony z przyciskiem zatwierdzę osobnym „tak”, także jeśli pomiar i przegląd bezpieczeństwa nie będą jeszcze gotowe.»

## Zatrzymania autopilota

- czas: 2026-12-02 21:06 · krok: start · powód: polecenie python3 /home/factory/fabryka/skills/intent/scripts/check_intent.py context/changes/instalacja-przez-agenta/change.md; git symbolic-ref --short -q HEAD; git rev-parse --verify -q refs/heads/main; test ! -e context/changes/instalacja-przez-agenta/research.md zakończyło się kodem 1: / Warun… · zrobiono: samonaprawa: cytat akceptacji Luke'a w cudzysłowie «» (wewnętrzne „tak” przerywało odczyt) · skutek: krok idzie od nowa
- czas: 2026-12-02 21:22 · krok: plan-review · powód: w ## Wymaga Twojej decyzji przybyły wpisy: - **context/changes/instalacja-przez-agenta/reviews/plan-review.md F1 — Steps 4 and 10 share `przycisk-instalacji` with two different final states**; Reguła: bramka 1 · zrobiono: decyzja człowieka: jeden wspólny opis wyniku dla kroków 4 i 10 („Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.”) · skutek: wznowienie kroku z odpowiedzią
- czas: 2026-12-02 22:00 · krok: przygotowanie-wdrozenia · powód: obietnice kroków scenariusza: change.md zmiany na commicie 222c363 ma inne obietnice niż zapis z kroku start (kroki 4, 10), a autopilot sprawdza tylko obietnice, które przeszły start; przywróć w change.md na gałęzi instalacja-przez-agenta podpunkty Sprawdzenie i Wyjątek z zapisu startu i zacommituj… · zrobiono: decyzja człowieka: nowa obietnica kroków 4 i 10 przyjęta przez Luke'a w kroku plan-review („Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.”); research.md przeniesiony do research-przed-obietnicami.md, bo krok start wymaga braku research.md · skutek: łańcuch od kroku start
- czas: 2026-12-02 22:01 · krok: start · powód: polecenie python3 /home/factory/fabryka/skills/intent/scripts/check_intent.py context/changes/instalacja-przez-agenta/change.md; git symbolic-ref --short -q HEAD; git rev-parse --verify -q refs/heads/main; test ! -e context/changes/instalacja-przez-agenta/research.md zakończyło się kodem 1: / Warun… · zrobiono: decyzja człowieka: akceptacja opisu ze wspólnym wynikiem kroków 4 i 10 („Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.”) · skutek: krok idzie od nowa
- czas: 2026-12-02 22:08 · krok: przygotowanie-wdrozenia · powód: sprawdzenie na żywo w wersji próbnej nie ruszyło: ## Uruchomienie lokalne w CLAUDE.md nie ma linii „- dane testowe: <plik w repo albo nazwa dostępu>; zmienna: <NAZWA>”, a projekt jest przejęty, więc nie wiadomo, skąd wersja próbna ma dane testowe, i nie rusza, żeby nie dotknąć prawdziwych danych; d… · zrobiono: samonaprawa: linia „- dane testowe: context/foundation/dane-testowe.json · zmienna: DANE_TESTOWE” w ## Uruchomienie lokalne (strona nie ma danych) i plik context/foundation/dane-testowe.json; autopilot bierze CLAUDE.md z zapisu startu, więc research.md przeniesiony do research-2.md i łańcuch od startu · skutek: łańcuch od kroku start
- czas: 2026-12-02 22:12 · krok: plan · powód: odmowa uprawnień: Bash: sed -n '/punkt 6\|^6\./,+12p' /home/factory/fabryka/docs/zasady-budowy.md | head -30 · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej
- czas: 2026-12-02 22:16 · krok: archiwum · powód: zmiana nie jest gotowa do archiwum (validate_change.py --rules 1,2,3,4,6,7, kod 1): / R7: context/changes/instalacja-przez-agenta/plan.md:312: Manual step 4.3 is not done / R7: context/changes/instalacja-przez-agenta/plan.md:313: Manual step 4.4 is not done / 2 problem(s) / popraw to, co wymieniają… · zrobiono: — · skutek: —

## Decyzje triage

### context/changes/instalacja-przez-agenta/reviews/plan-review.md

- F1 — Steps 4 and 10 share `przycisk-instalacji` with two different final states (CRITICAL, Phase 4 — 1. Skrypt sprawdzenia na żywo; Scenariusz człowieka, kroki 4 i 10): AUTO-ESCALATE (bramka 1): Obie opcje zmieniają „stan końcowy” sprawdzenia `przycisk-instalacji` w Scenariuszu człowieka w `change.md` (A łączy teksty kroków 4 i 10, B daje krokowi 4 nowe sprawdzenie), a skrypt dostaje tylko nazwę sprawdzenia, więc samym planem nie da się sprawić, żeby kroki 4 i 10 oba przeszły na żywo. → FIXED (Fix A), triage ręczny: człowiek „Tak, jeden wspólny opis wyniku dla kroków 4 i 10, jak w rekomendacji.”
- F2 — The second half of I6 (no prefix in project files) is not checked by „krok 14” (WARNING, Phase 1 — 3. Testy kroku 14; Phase 4): AUTO-FIX (normalne używanie): Kryterium I6 obiecuje, że `npm run test:e2e -- --grep "krok 14\b"` sprawdza też brak prefiksu `/www-maestro` jako prefiksu budowy w sześciu plikach projektu, a krok 14 z planu ich nie czyta, więc przy zwykłej budowie to kryterium przechodzi niesprawdzone. · commit fae01d5
- F3 — Krok 4 counts hidden elements, and the panel in the header has a link and a button (WARNING, Phase 2 — 4. Testy, krok 4): AUTO-FIX (normalne używanie): Obecny test kroku 4 liczy przyciski i linki w nagłówku z `includeHidden: true`, a plan wstawia do HTML panel ukryty atrybutem `hidden`, więc test z „jednym przyciskiem” policzy dwa przyciski i dwa linki i nie przejdzie, jeśli plan nie powie, jak liczyć. · commit fae01d5
- F4 — `poHydracji` does not say which of the three buttons it waits for (OBSERVATION, Phase 2 — 4. Testy): AUTO-SKIP (styl): To uwaga o dokładności opisu `poHydracji`: React hydratuje całą stronę naraz (brak granic Suspense), więc czekanie na którykolwiek z trzech przycisków „Install maestro” działa tak samo, a uwaga nie wskazuje błędu.
- F5 — `setup-md` looks for `/www-maestro` in HTML with the scripts removed (OBSERVATION, Phase 4 — 1. Skrypt sprawdzenia na żywo): AUTO-SKIP (przypadek szczególny): `oczysc` usuwa tylko elementy `<script>`, `<style>` i komentarze, a zostawia `<link href>`, więc zwykła budowa z prefiksem i tak pokaże `/www-maestro/_next/` w linkach do stylów i sprawdzenie `setup-md` ją wykryje; prefiks tylko w `<script src>` to przypadek wymyślony spoza „Chroni przed” (zmiana nie opisuje modelu zagrożenia, przyjęto „przypadkowy błąd agenta, nie celowe obejście”).

### context/changes/instalacja-przez-agenta/reviews/impl-review.md

- F1 — Komentarz w test-e2e.sh o przechwytywaniu adresu atrapy (OBSERVATION, scripts/test-e2e.sh:37): AUTO-SKIP (styl): Komentarz w `scripts/test-e2e.sh:37` wskazuje usunięte `ADRES_FUNKCJI` i nie zmienia ani budowy, ani testów, więc to nieaktualny opis, a nie błąd przy normalnym używaniu (zmiana nie opisuje modelu zagrożenia, przyjęto „przypadkowy błąd agenta, nie celowe obejście”).
- F2 — Nieużywany CSS usuniętego formularza (OBSERVATION, app/globals.css:39, 117–125, 134, 174–175): AUTO-SKIP (styl): Reguły CSS formularza nie mają już użytkownika i nic nie robią na stronie, a nie są kodem dodanym przez zmianę (plan, kontrakt P2.3, celowo zostawił „bez zmian innych reguł”), więc to sprzątanie martwego kodu bez skutku dla odwiedzającego.
- F3 — DESIGN.md opisuje stary nagłówek i formularz (OBSERVATION, DESIGN.md:105, 107, 156, 162): AUTO-SKIP (styl): `DESIGN.md` opisuje stary nagłówek i formularz, a nie wpływa na zbudowaną stronę ani na żadne kryterium I1–I12, więc to nieaktualny opis.
- F4 — PRD i plan testów opisują tryb `/www-maestro` i formularz (OBSERVATION, context/foundation/prd.md:104 i in.): AUTO-SKIP (styl): Zdanie PRD o kroku 14 („do S-05 z prefiksem… od S-06 bez prefiksu”, linia 103) jest już zaktualizowane, a linia 104, test-plan i stack-assessment to opisy testów i stosu bez skutku dla budowy, testów ani publikacji.
- F5 — Wpisy ograniczeń i README wskazują usunięty formularz (OBSERVATION, context/foundation/limitations.md D-001, D-015, D-020; README.md:84): AUTO-SKIP (styl): Wpisy D-001, D-015 i D-020 oraz README:84 opisują lukę formularza, którego już nie ma, więc są nieaktualnym opisem bez błędu przy normalnym używaniu, a strona nie zbiera już danych.
- F6 — Komentarz funkcji zapisu cytuje usunięty plik (OBSERVATION, worker/index.ts:19): AUTO-SKIP (styl): Komentarz w `worker/index.ts:19` cytuje usunięty plik i nie zmienia działania funkcji zapisu, a Ograniczenia zmiany zamrażają `worker/`.
- F7 — Brak reakcji, gdy kopiowanie promptu się nie uda (OBSERVATION, components/interactive.tsx:113–120): AUTO-SKIP (przypadek szczególny): Opcja „Copy setup prompt” służy do wklejenia w Claude Desktop, więc w zwykłej przeglądarce na komputerze, pod HTTPS i po kliknięciu, `navigator.clipboard.writeText` się udaje; odmowa zdarza się tylko przy zablokowanym uprawnieniu albo w przeglądarce wbudowanej w inną aplikację, czego nie opisuje ani scenariusz, ani „Chroni przed” (zmiana nie ma tej sekcji).
- F8 — Drugie kliknięcie „Copy setup prompt” nie restartuje 2 s (OBSERVATION, components/interactive.tsx:107–111): AUTO-SKIP (przypadek szczególny): Scenariusz i I4 opisują jedno kliknięcie z ptaszkiem na „około 2 s”, a zwykły podwójny klik (odstęp ułamka sekundy) dalej daje około 2 s; widoczne skrócenie zdarza się tylko przy drugim kliknięciu w odstępie 1–2 s.

## Interwencje

- **I-1 (instalacja-przez-agenta, manual triage of context/changes/instalacja-przez-agenta/reviews/plan-review.md):** F1 z AUTO-ESCALATE (bramka 1) na FIXED (Fix A): kroki 4 i 10 Scenariusza człowieka mają jeden wspólny stan końcowy sprawdzenia `przycisk-instalacji`.
  - **Dlaczego:** nie podano (człowiek przyjął rekomendację).
  - **Bez interwencji Factory:** F1 zostałby AUTO-ESCALATE, a sprawdzenie na żywo jednego z kroków 4 i 10 zawsze kończyłoby się „nie przeszło”.
  - **Możliwa reguła:** /intent nie przyjmuje dwóch kroków z tym samym sprawdzeniem i różnym stanem końcowym, bo skrypt dostaje tylko nazwę sprawdzenia.
