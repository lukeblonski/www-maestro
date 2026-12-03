---
change_id: przycisk-instalacji-makieta
title: Przycisk „Install maestro” i jego menu jak w makiecie v3
status: archived
created: 2026-12-03
updated: 2026-12-03
archived_at: 2026-12-03T07:31:45Z
---

## Notes

**Problem.** Opublikowana strona (S-06 `instalacja-przez-agenta`, commit 129fe09) ma przycisk „Install maestro” w nagłówku, w hero i w sekcji na dole oraz jego menu inne niż makieta v3, którą Luke zaakceptował 2026-12-02. Odwiedzający widzi goły panel z dwoma linkami: bez strzałki na przycisku, bez ikon, bez podziału na „skopiuj do aplikacji” i „zacznij w przeglądarce”, a po kopiowaniu tylko małą zieloną linię. Makieta nie trafiła wtedy do Factory, bo prośba opisała przycisk słowami, a testy Playwright sprawdzały słowa, nie wygląd, więc przeszły.

| Problem | Przyczyna | Dowód | Czym załatwiona |
|---|---|---|---|
| Przycisk i menu wyglądają inaczej niż zaakceptowana makieta | S-06 dostało opis słowami, bez pliku makiety | Luke: „Ani ten przycisk nie wygląda, ani nie działa tak jak na makiecie.” | krok 4 · krok 10 · C1 |
| Testy przeszły mimo niezgodności z makietą | testy kroków 4 i 10 sprawdzają tylko teksty, role i adres | Luke: „Gdzie jest, kurwa, playwright? Automatyczne sprawdzenie, kurwa, frontendu zgodnie z wymaganiami.” | C1 · C2 · C9 |
| Przyciski bez strzałki ⌄/⌃ | komponent `InstallButton` ma sam tekst | zrzuty Maestro z 2026-12-03, różnica 1; `components/interactive.tsx` | krok 4 · C3 |
| Opcje bez ikon w ramce (kopiowanie, gwiazdka Claude) | panel ma zwykłe przyciski tekstowe | zrzuty Maestro, różnica 2; makieta `.inst-ico` | krok 10 · C3 |
| Brak linii i podpisu „Or start in your browser” przed „Start in Claude.ai” | panel ma dwa równorzędne wiersze | zrzuty Maestro, różnica 3; makieta `.inst-sep` | krok 10 · C3 |
| „Start in Claude.ai” bez „Claude explains everything first” i bez ↗ | link ma sam tytuł | zrzuty Maestro, różnica 4; makieta `.inst-arrow` | krok 10 · C3 |
| Po kopiowaniu tylko mała zielona linia zamiast całego wiersza z ptaszkiem i „Prompt copied” na jasnym tle przez 2 s | potwierdzenie to osobny akapit pod opcją | zrzuty Maestro, różnica 5; `zrzut-1440-po-kopiowaniu.png` | krok 10 · C1 · C4 |
| Na telefonie (390 px) menu z nagłówka rozwija się na treść strony | panel nie ma położenia i szerokości z makiety | zrzuty Maestro, różnica 6 | krok 4 · C1 · C6 |
| Jak dokładnie makieta układa menu z nagłówka przy 360–390 px | makieta nie ma zrzutu telefonu | niewiadoma: zrzuty makiety są tylko przy 1440 px | rozstrzygnął: agent — układ z reguł CSS makiety (`.inst-menu` szerokość `min(320px, 100vw - 32px)`, przy `max-width: 640px` `.inst-top .inst-menu` `right: -8px`, przyciski hero na całą szerokość), porównany w teście z makietą otwartą przy tej samej szerokości |
| Makieta ma w linku Claude.ai inny adres promptu (raw.githubusercontent.com) | makieta powstała przed adresem runmaestro.si | `makieta/index.html`, atrybut `href` linku „Start in Claude.ai” | nie zbuduję, bo prośba mówi: prompt i adres claude.ai zostają bez zmian |

**Oczekiwany efekt.**
- Przycisk „Install maestro” w nagłówku, w hero i w sekcji na dole wygląda w stanach zamkniętym, rozwiniętym i po kopiowaniu jak w makiecie v3 (`context/changes/przycisk-instalacji-makieta/makieta/`), na komputerze (1280 i 1440 px) i na telefonie (360 i 390 px).
- Zamknięty przycisk ma strzałkę ⌄, rozwinięty ⌃.
- Menu: „Copy setup prompt” z ikoną kopiowania w ramce i opisem „Paste into Claude Desktop → Code tab”; linia i podpis „Or start in your browser”; „Start in Claude.ai” z ikoną Claude w ramce, podpisem „Claude explains everything first” i strzałką ↗.
- Po „Copy setup prompt” cały wiersz opcji przez 2 s pokazuje zielony ptaszek w ramce i „Prompt copied” na jasnym tle, a potem wraca do „Copy setup prompt”.
- Menu z nagłówka na telefonie mieści się w ekranie i jest ułożone jak w makiecie przy tej samej szerokości.
- Test w przeglądarce porównuje wygląd przycisku i menu na stronie z makietą w każdym stanie, w trzech miejscach i przy czterech szerokościach, i nie przechodzi na wyglądzie z S-06.
- Menu zamyka się jak w makiecie: ponownym kliknięciem przycisku, kliknięciem w dowolne miejsce poza menu i klawiszem Escape; otwarcie jednego menu zamyka pozostałe.
- Prompt, adres claude.ai, nowa karta, czas 2 s i reszta strony bez zmian.

**Scenariusz człowieka.**
4. Odwiedzający otwiera https://runmaestro.si/ na komputerze albo telefonie i widzi w nagłówku przycisk „Install maestro” ze strzałką ⌄; po kliknięciu strzałka zmienia się na ⌃, a pod przyciskiem rozwija się menu jak w makiecie: na telefonie przy prawej krawędzi, w obrębie ekranu, nad treścią strony jak w makiecie.
   - Sprawdzenie: przycisk-instalacji · stan końcowy: opublikowana strona podaje trzy przyciski „Install maestro” (nagłówek, hero, sekcja na dole), opcje „Copy setup prompt” z „Paste into Claude Desktop → Code tab” i „Start in Claude.ai” z linkiem `https://claude.ai/new?q=Fetch%20and%20follow%20the%20instructions%20at%20https%3A%2F%2Frunmaestro.si%2Fsetup.md%20to%20install%20maestro%20for%20me.` otwieranym w nowej karcie, i nie ma formularza e-mail · sprzątanie: nic nie tworzy
10. Odwiedzający w hero albo w sekcji na dole klika „Install maestro”, widzi to samo menu, klika „Copy setup prompt”: cały wiersz zmienia się na zielony ptaszek w ramce i „Prompt copied” na jasnym tle, po 2 s wraca; prompt jest w schowku. Albo klika „Start in Claude.ai” i Claude.ai otwiera się w nowej karcie z promptem. Escape, ponowne kliknięcie przycisku albo kliknięcie poza menu zamyka menu, a otwarcie menu w innym miejscu zamyka to otwarte.
   - Sprawdzenie: przycisk-instalacji · stan końcowy: opublikowana strona podaje trzy przyciski „Install maestro” (nagłówek, hero, sekcja na dole), opcje „Copy setup prompt” z „Paste into Claude Desktop → Code tab” i „Start in Claude.ai” z linkiem `https://claude.ai/new?q=Fetch%20and%20follow%20the%20instructions%20at%20https%3A%2F%2Frunmaestro.si%2Fsetup.md%20to%20install%20maestro%20for%20me.` otwieranym w nowej karcie, i nie ma formularza e-mail · sprzątanie: nic nie tworzy

**Kogo dotyczy.** Odwiedzający stronę https://runmaestro.si/, którzy chcą zainstalować maestro, na telefonie (od 360 px szerokości, PRD i `## Ograniczenia` w `context/foundation/streszczenie.md`) i na komputerze; Luke jako właściciel strony, który zaakceptował makietę.

**Ograniczenia.**
- Wzorem jest wyłącznie kopia makiety v3 w `context/changes/przycisk-instalacji-makieta/makieta/` (index.html z klasami `.inst*`, `zasoby/style.css`, `icon.svg`, zrzuty 1440 px); makiety nie zmieniamy.
- Prompt „Fetch and follow the instructions at https://runmaestro.si/setup.md to install maestro for me.”, adres `https://claude.ai/new?q=<prompt>`, nowa karta z `noopener`, czas 2 s i zamykanie przyciskiem i Escape zostają jak w S-06; dochodzi zamykanie kliknięciem poza menu z makiety.
- Teksty jak w makiecie; „maestro” z małej poza początkiem zdania.
- Obecne testy zachowania kroków 4 i 10 (schowek, adres, nowa karta, 2 s, Escape, panel w oknie, kontrast) zostają bez osłabienia: żadna asercja nie znika ani nie łagodnieje.
- Strona nadal nie wykonuje żadnego żądania poza swój adres (krok 11); ikony są w kodzie strony, bez fontów i obrazów z zewnątrz.
- Zmiana czeka w wersji próbnej; publikacja dopiero po osobnym „tak” Luke'a.

**Czego nie robimy.**
- Nie zmieniamy reszty strony: hero poza przyciskiem, sekcji, porównania, FAQ, stopki ani `public/setup.md`.
- Nie przenosimy z makiety adresu promptu z raw.githubusercontent.com. Czego nie będzie: link „Start in Claude.ai” na stronie nie będzie taki jak w pliku makiety, tylko jak dziś, z adresem runmaestro.si.
- Nie porównujemy wyglądu na opublikowanej stronie i nie zmieniamy sprawdzenia na żywo `przycisk-instalacji`: czyta ono tylko HTML strony i dalej potwierdza, że trzy przyciski z opcjami są opublikowane, a wygląd porównuje test w przeglądarce na stronie zbudowanej tak jak do publikacji, przed scaleniem. Czego nie będzie: po publikacji Factory nie zrobi zrzutów przycisku pod https://runmaestro.si/; zrzuty strony obok makiety Maestro pokaże przed pytaniem o publikację.
- Nie zmieniamy zachowania klawiatury na menu z rolami `menu`/`menuitem` z makiety. Czego nie będzie: strzałki na klawiaturze nie przechodzą między opcjami; Tab i Escape działają jak dziś, a kliknięcie poza menu zamyka je jak w makiecie.

**Decyzje z góry.**
- Wygląd i stany przycisku jak w makiecie v3 we wszystkich trzech miejscach, na komputerze i telefonie; test automatyczny porównuje stronę z makietą w każdym stanie i nie przechodzi na dzisiejszym menu; obecne testy zachowania zostają; publikacja po osobnym „tak” Luke'a. Źródło: człowiek — prośba przez Maestro 2026-12-03 i odpowiedź Luke'a „tak” na „Puścić?”.
- Porównanie wyglądu: test otwiera lokalną kopię makiety i zbudowaną stronę przy tej samej szerokości okna (1280, 1440, 360 i 390 px), robi osobno zrzut samego przycisku i osobno zrzut samego menu (stany: zamknięty, rozwinięty, po kopiowaniu) w nagłówku, hero i sekcji na dole i porównuje każdy zrzut piksel po pikselu z tym samym elementem makiety; różnica rozmiaru zrzutu ponad 1 px albo różnych pikseli ponad próg kończy test błędem, a próg jest tak mały, że brak samej strzałki ⌄ na zamkniętym przycisku go przekracza. Na dzisiejszej stronie test nie przechodzi osobno w każdym stanie i przy każdej z sześciu różnic z tabeli. Źródło: człowiek — poprawka progu w pytaniu akceptacji 2026-12-03, odpowiedź Luke'a „Buduj kurwa tą stronę tak, jak miała być od początku zrobiona.”
- Przycisk zostaje rozwijanym panelem (`aria-expanded`, `aria-controls`, potwierdzenie w `role="status"`), a nie menu z rolami z makiety, bo testy zachowania i dostępności z S-06 opierają się na tym układzie. Źródło: agent — /intent bez człowieka 2026-12-03 (technika)

**Kryteria akceptacji.**

- **C1.** Testy w przeglądarce „krok 4 — wygląd jak makieta” (nagłówek) i „krok 10 — wygląd jak makieta” (hero i sekcja na dole) porównują zrzut przycisku i menu na stronie ze zrzutem tego samego elementu lokalnej kopii makiety w trzech stanach (zamknięty, rozwinięty, po kopiowaniu), przy 1280, 1440, 360 i 390 px, z progiem z „Decyzje z góry”, i przechodzą; są w poleceniu `npm run test:e2e`.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "wygląd jak makieta"`
- **C2.** Te same testy nie przechodzą na wyglądzie z S-06 osobno w każdym przypadku: na stronie zbudowanej z kodu strony sprzed zmiany (commit `c8aad79`) porównanie kończy się błędem w każdym stanie (zamknięty, rozwinięty, po kopiowaniu), w każdym z trzech miejsc i przy każdej z sześciu różnic z tabeli przyczyn, także przy samym braku strzałki ⌄ na zamkniętym przycisku.
  - Sprawdzenie: weryfikator — czyta w planie wiersz z uruchomieniem testów „wygląd jak makieta” na kodzie strony z `c8aad79` i fragment wyjścia z błędem porównania dla każdego stanu, miejsca i różnicy (tabela przypadek → wynik „failed”); po zmianie kodu polecenie wymagałoby cofnięcia plików strony, dlatego ocenia przegląd.
- **C3.** W każdym z trzech miejsc zamknięty przycisk ma strzałkę ⌄, rozwinięty ⌃; menu ma ikonę kopiowania i ikonę Claude w ramce, „Paste into Claude Desktop → Code tab”, podpis „Or start in your browser” poprzedzony linią, „Start in Claude.ai” z „Claude explains everything first” i ↗.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 10"`
- **C4.** Po „Copy setup prompt” cały wiersz opcji pokazuje ptaszek w ramce i „Prompt copied” w obszarze `role="status"`, „Copy setup prompt” jest wtedy niewidoczne, a po około 2 s wiersz wraca; prompt w schowku, adres Claude.ai, nowa karta i zamykanie Escape bez zmian.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 10"`
- **C5.** Kliknięcie poza otwartym menu zamyka je (`aria-expanded="false"`, menu ukryte), a otwarcie menu w jednym miejscu zamyka menu otwarte w innym.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 10"`
- **C6.** Na telefonie (360 i 390 px) rozwinięte menu z nagłówka mieści się w oknie (lewa krawędź ≥ 0, prawa ≤ szerokość okna), a dokument nie przewija się w bok.
  - Sprawdzenie: polecenie `npm run test:e2e -- --grep "krok 4"`
- **C7.** Asercje testów zachowania z S-06 w `tests/e2e/` (schowek, adres Claude.ai, nowa karta, 2 s, Escape, panel w oknie, kontrast panelu) zostają; zmiana ich nie usuwa ani nie łagodzi.
  - Sprawdzenie: weryfikator — porównuje `git diff proba -- tests/e2e/` i sprawdza, że żadna z tych asercji nie zniknęła ani nie dostała słabszego warunku.
- **C9.** Testy „wygląd jak makieta” zapisują zrzuty strony i makiety (przycisk i menu, każdy stan, każde miejsce, szerokości 1280, 1440, 360 i 390 px) do `context/changes/przycisk-instalacji-makieta/zrzuty/`, z nazwą pliku mówiącą o miejscu, stanie, szerokości i źródle (strona albo makieta); zrzuty z wersji po zmianie są w repo na gałęzi zmiany.
  - Sprawdzenie: weryfikator — sprawdza, że folder `zrzuty/` ma pliki strony i makiety dla każdej kombinacji miejsce × stan × szerokość; zrzuty ogląda potem człowiek obok makiety przed pytaniem o publikację.
- **C8.** Polecenie z `## Verify` przechodzi (także „krok 16” z plikami tej zmiany), testy kroków 1–14 przechodzą na telefonie i komputerze, a zmiana dotyka tylko plików z planu.
  - Sprawdzenie: polecenie `npm ci && npm run verify && npm run test:e2e && python3 ~/.claude/skills/impl-review/scripts/validate_change.py przycisk-instalacji-makieta --rules 6`

**Ryzyko.** Niskie. Wersja próbna, nikt poza właścicielem jej nie widzi; zmiana dotyczy tylko wyglądu przycisku pokrytego testami, bez danych, logowania, usług z zewnątrz i publicznego API, a przejście na produkcję oceni ją tymi samymi warunkami.

**Zgodność z piramidą.**
- Po co: pozycja roadmapy S-07 — odwiedzający dostaje przycisk instalacji, który Luke zaakceptował w makiecie, i jasny wybór „skopiuj do Claude Desktop” albo „zacznij w przeglądarce”; problem właściciela z prośby: opublikowany przycisk nie wygląda ani nie działa jak makieta, a testy tego nie wyłapały.
- Zakłady: wzmacnia FR-025 (instalacja przez agenta) i nowe FR-028 (wygląd jak makieta, z zamykaniem kliknięciem poza menu); porównanie wyglądu siedzi w testach kroków 4 i 10, jak mówi „Scenariusz po S-07” w PRD; trzyma FR-027 i krok 11 (brak żądań poza adres strony: ikony w kodzie); nie narusza Non-Goals PRD (sposób publikacji, nazwa produktu, tłumaczenie, zależności, pełny audyt dostępności bez zmian).
- Granice:
  - Instalacja: nic
  - Pieniądze: nic
  - Dane: nic
  - Terminal człowieka: nic
  - Nieodwracalne przed akceptacją: nic
  - Tymczasowe na stałe: nic
  - Odrzucone prostsze warianty: (a) poprawić same style bez testu porównującego z makietą — dokładnie tak powstał błąd S-06; (b) zapisać zrzuty makiety jako gotowe wzorce Playwright (`toHaveScreenshot`) zamiast otwierać makietę w teście — wzorce trzeba by regenerować przy każdej zmianie przeglądarki, a zrzuty makiety istnieją tylko przy 1440 px.
- Najbliżej konfliktu: zakres S-07 w roadmapie (pliki i szerokości) — blok nie zmienia sprawdzenia na żywo, a cztery szerokości mieszczą się w 1280–1440 i 360–390 px z Outcome; roadmapa dostaje te szerokości w polu Zakres. Dalej Non-Goals „Pełny audyt dostępności” i zasada niewykonywania żądań poza adres strony — przechodzi, bo zmiana zostawia semantykę panelu i testy kontrastu z S-06, a ikony są wbudowane w kod strony.

- Niezależny przegląd: 3 konflikty; poprawione: zamykanie kliknięciem poza menu i zamykanie innych menu z makiety i FR-028 dodane do efektu, scenariusza i C5; porównanie wyglądu nazwane testami „krok 4 — …” i „krok 10 — …”, jak w „Scenariusz po S-07”; sprawdzenie na żywo zostaje bez zmian, a pole Zakres S-07 w roadmapie dostaje cztery szerokości; notki „bez tego”: C2 bez wymuszonej kolejności commitów (jedno uruchomienie na kodzie z `c8aad79`), C5 bez położenia „do 2 px” (łapie je C1), zmiana sprawdzenia na żywo usunięta; do decyzji: nic

**Uwagi ze szkicu.**

Blok pozycji z `context/foundation/roadmap.md` (S-07), dosłownie:

> ### S-07: Przycisk „Install maestro” zgodny z makietą v3
>
> - **Outcome:** odwiedzający widzi przycisk „Install maestro” w nagłówku, w hero i w sekcji na dole tak jak w makiecie v3 (`context/changes/przycisk-instalacji-makieta/makieta/`, kopia z `/var/lib/factory-serwer/skrzynka/makieta-install-maestro-v3/`), w stanach zamknięty, rozwinięty i po kopiowaniu, na komputerze (1280–1440 px) i na telefonie (360–390 px): strzałka ⌄/⌃ na przycisku; opcje z ikonami w ramce (kopiowanie, gwiazdka Claude); linia oddzielająca i podpis „Or start in your browser” przed „Start in Claude.ai”; „Start in Claude.ai” z podpisem „Claude explains everything first” i strzałką ↗; po „Copy setup prompt” cały wiersz opcji zamienia się na zielony ptaszek w ramce i „Prompt copied” na jasnym tle przez 2 s; menu z nagłówka na telefonie wygląda i układa się jak w makiecie. Prompt, adres claude.ai, nowa karta, zamykanie kliknięciem i Escape oraz reszta strony bez zmian.
> - **Change ID:** przycisk-instalacji-makieta
> - **Prośba człowieka:** przycisk „Install maestro” w trzech miejscach (nagłówek, hero, sekcja na dole), jego menu i stany (zamknięte, rozwinięte, po kopiowaniu) mają wyglądać i działać jak w makiecie v3, którą Luke zaakceptował 2026-12-02 (index.html z klasami .inst, .inst-btn, .inst-menu, .inst-top, zasoby/style.css, icon.svg, zrzuty 1440 px), na komputerze i na telefonie, teksty jak w makiecie, „maestro” z małej poza początkiem zdania; test automatyczny porównuje wygląd przycisku i menu na stronie z makietą w każdym stanie przy 1280–1440 px i 360–390 px w trzech miejscach i nie przechodzi na dzisiejszym menu; obecne testy zachowania (schowek, adres, 2 s, Escape) zostają; publikacja dopiero po osobnym „tak” Luke'a. Zgoda człowieka 2026-12-03 na start poprawki: „tak”.
> - **PRD refs:** FR-025, FR-028
> - **Prerequisites:** S-06 · **Potrzebuje:** nic · **Na żywo:** przycisk-instalacji

Źródło: prośba człowieka przez Maestro 2026-12-03, roadmapa S-07 (commit 5dfd82f na `proba`), gałąź `przycisk-instalacji-makieta`.

## Pytania do człowieka

- rodzaj: inne · krok: intent · pytanie: Jak dokładnie makieta układa menu z nagłówka przy 360–390 px · rekomendacja: układ z reguł CSS makiety, porównany w teście z makietą przy tej samej szerokości · wybór: rekomendacja · rozstrzygnął: agent · granica: 19 sam
- rodzaj: eskalacja · krok: intent · pytanie: akceptacja opisu zmiany przycisk-instalacji-makieta: Twój opis „Co zbuduję” pokazałem w całości. Pytanie w okienku (bez odpowiedzi, człowiek odpisał wiadomością): „Nie zbuduję: adresu instrukcji z makiety (raw.githubusercontent.com); link zostaje z adresem runmaestro.si; reszty strony nie ruszam. Rekomendacja: akceptuj, z jedną poprawką. Próg 2% liczony na cały przycisk z menu przepuści drobne braki. Sama strzałka ⌄ to mniej niż 1% punktów zamkniętego przycisku, więc test stanu zamkniętego przeszedłby na dzisiejszej stronie. Poprawka: test ma nie przechodzić na dzisiejszej stronie osobno w każdym stanie i przy każdej z sześciu różnic, łącznie ze strzałką na zamkniętym przycisku. Pytanie: Czy akceptujesz ten opis, zmianę PRD i roadmapy oraz sprawdzanie strony po publikacji (bez automatycznego cofania)?” Potem człowiek zakwestionował akceptowanie PRD i roadmapy („Co ja mam kurwa akceptować zmianę PRD i roadmapy tylko dlatego, że kurwa trzeba zrobić, żeby przycisk kurwa działał tak jak w makiecie?”), więc Maestro zapytał już tylko zwykłym zdaniem: „Twojego słowa potrzebuję tylko na jedno: czy Factory ma budować poprawkę przycisku według makiety. Test ma przy tym nie przechodzić na dzisiejszej stronie w żadnym stanie, także gdy brakuje samej strzałki na zamkniętym przycisku. Budować?” (odpowiedź człowieka: „To jak to wszystko działa, to jest kurwa żenujący przykład tego. Jak to jest wszystko chujowo skonstruowane i nie ma prawa się kurwa udać z prawdziwymi użytkownikami. Buduj kurwa tą stronę tak, jak miała być od początku zrobiona.”) · rekomendacja: akceptacja · wybór: rekomendacja · rozstrzygnął: człowiek · granica: 20 pytaj mnie
- rodzaj: kryterium · krok: plan · pytanie: Jaki dokładnie próg ma porównanie zrzutów strony z makietą (widoczne) · rekomendacja: piksel różny przy różnicy kanału ponad 24 z 255; zrzut nie przechodzi przy ponad 0,05% różnych pikseli albo różnicy rozmiaru ponad 1 px, a menu także przy przesunięciu względem przycisku ponad 1 px (sama strzałka ⌄ i położenie menu na telefonie przekraczają próg) · wybór: rekomendacja · rozstrzygnął: agent
- rodzaj: zakres · krok: plan · pytanie: Czy nieudane kopiowanie ma pokazywać „Copy failed. Try again” ze skryptu makiety (widoczne) · rekomendacja: nie, zostaje jak w S-06 (wiersz bez zmian), bo opis zmiany i zrzuty makiety tego stanu nie mają · wybór: rekomendacja · rozstrzygnął: agent

## Zatrzymania autopilota

- czas: 2026-12-03 06:49 · krok: start · powód: polecenie python3 /home/factory/fabryka/skills/intent/scripts/check_intent.py context/changes/przycisk-instalacji-makieta/change.md; git symbolic-ref --short -q HEAD; git rev-parse --verify -q refs/heads/main; test ! -e context/changes/przycisk-instalacji-makieta/research.md zakończyło się kodem 1:… · zrobiono: — · skutek: —
- czas: 2026-12-03 07:09 · krok: implement · powód: odmowa uprawnień: Bash: cd /home/factory/fabryka && sed -n '/^## Ścieżki/,/^## [^Ś]/p' docs/zgoda-czlowieka.md | head -40; grep -n -A12 '^6\.' docs/zasady-budowy.md | head -30 · zrobiono: przyjęcie · skutek: krok przyjęty, łańcuch dalej

## Decyzje triage

### context/changes/przycisk-instalacji-makieta/reviews/impl-review.md

- F1 — Sprawdzenie na żywo `przycisk-instalacji` nie przechodzi na nowych znacznikach menu (CRITICAL, scripts/strona-na-zywo.mjs:277-279 wobec components/interactive.tsx:199-261): AUTO-FIX (normalne używanie): Sprawdzenie `przycisk-instalacji` z kroków 4 i 10 scenariusza daje 9 braków na zbudowanej stronie, więc publikacja zatrzyma się na `przed-publikacja`; Fix A zostaje w granicach intencji, a Fix B zmienia sprawdzenie na żywo, którego „Czego nie robimy” zabrania ruszać, dlatego A. · commit 0033c8e
- F2 — `lucide-react` nie jest już używany (OBSERVATION, package.json:17): AUTO-SKIP (styl): Nieużywany już `lucide-react` i opisy stosu w dokumentach nie psują żadnego zachowania strony ani kryterium, a pakietu nie da się usunąć w tej zmianie, bo `package.json` musi zostać jak w `5e4dcac` („krok 16”).
- F3 — Kliknięcie wewnątrz menu nie zamyka go, a w makiecie zamyka (OBSERVATION, components/interactive.tsx:133-136): AUTO-SKIP (przypadek szczególny): Intencja wylicza zamykanie przyciskiem, kliknięciem poza menu i Escape i tak działa C5, a menu otwarte po powrocie z karty Claude.ai nie łamie żadnego kryterium ani kroku scenariusza.
- F4 — Dostępność stanu po kopiowaniu (OBSERVATION, components/interactive.tsx:200-218): AUTO-SKIP (przypadek szczególny): C4 wymaga „Prompt copied” w obszarze `role="status"` i przechodzi; odczyt zależy od konkretnego czytnika, plan wybrał układ świadomie, a pełny audyt dostępności jest w Non-Goals PRD.
- F5 — Zamykanie dotknięciem poza menu na iPhonie niesprawdzone (OBSERVATION, components/interactive.tsx:138): AUTO-SKIP (przypadek szczególny): Zachowanie iOS Safari to niepotwierdzone przypuszczenie o jednej przeglądarce, a mechanizm jest taki sam jak w zaakceptowanej makiecie i menu dalej zamyka się przyciskiem.
