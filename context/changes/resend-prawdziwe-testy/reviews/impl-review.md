<!-- IMPL-REVIEW-REPORT -->
# Implementation Review: Testy funkcji zapisu na prawdziwym Resend i atrapie z zapisu

- **Plan**: context/changes/resend-prawdziwe-testy/plan.md
- **Scope**: Phase 1 of 1 (zakres `de10e23^..HEAD`)
- **Date**: 2026-12-10
- **Verdict**: REJECTED
- **Findings**: 1 critical, 0 warnings, 2 observations

## Weryfikacja

- `npm run typecheck` → przyjęte z O1 (runs/2026-12-10-225654-goal-implement.md), commit 47021b5
- `npx playwright test -c playwright.bez-przegladarki.config.ts --project repo --grep "funkcja zapisu — (poprawny zapis|oba wywołania Resend)"` → przyjęte z O2 (ten sam raport), commit 47021b5
- `bash scripts/przebieg-na-atrapie.sh context/changes/resend-prawdziwe-testy/przebieg-na-atrapie.txt` → przyjęte z O3 (ten sam raport), commit 47021b5
- `npm ci && npm run verify` → przyjęte z O4 (ten sam raport), commit 47021b5
- Dodatkowe punkty przeglądu: (1) sekrety w CI — gałąź nie dodaje ani nie zmienia pliku w `.github/workflows/`, a folderu `chronione/` nie ma, więc przechodzi; (2) migracje bazy — gałąź nie dodaje migracji, więc przechodzi.

Kryteria: C1 niespełnione (F1). C2 — kod testów czeka na „delivered” i wypisuje identyfikator (`tests/repo/funkcja-zapisu.spec.ts:77-106`); zapis bramki przed scaleniem powstanie po przeglądzie. C3 spełnione (O4). C4 spełnione — `przebieg-na-atrapie.txt:6,38-49` (kod 0, dziennik atrapy, linia „niesprawdzone na żywo”). C5 — adres domyślny `https://api.resend.com` (`worker/index.ts:31,165-167`), nic w repo nie ustawia `RESEND_URL`; `gh run list --workflow pages.yml` nie uruchomione, bo na serwerze nie ma `gh` („gh: not found”), a gałąź nie wysyła niczego na `main`.

## Findings

### F1 — C1 niespełnione: zapis kształtu nie ma operacji „odczyt stanu e-maila”, a sprawdzenie klucza dostało odmowę

- **Severity**: ❌ CRITICAL
- **Location**: context/foundation/zapis-uslug.json:1-43, context/foundation/sprawdzenia-dostepow.json:47-55
- **Detail**: C1 wymaga zapisu kształtu (status, nazwy pól, typy) dla każdej operacji funkcji i testu, w tym „odczyt stanu e-maila”, oraz sprawdzenia klucza bez odmowy. Zapis kształtu ma tylko trzy operacje (dodanie kontaktu, odczyt kontaktu, wysłanie e-maila). Sprawdzenie klucza 10.12 dostało od Resend 422 na odczycie stanu e-maila (`change.md:97`), a agent postanowił nie robić drugiego sprawdzenia; człowiek tego nie zatwierdził. Przebieg C4 pokazuje tę lukę jako odmowę atrapy 501 (`przebieg-na-atrapie.txt:49`).
- **Example**: C1 oczekuje wpisu kształtu dla `GET /emails/{id}` i sprawdzenia klucza bez odmowy → kod: brak wpisu i jedna odmowa 422 w sprawdzeniu klucza.
- **Fix A ⭐ Recommended**: Uruchomić sprawdzenie klucza programem Factory tylko dla tej operacji kluczem testowym (bez nowej zgody na klucz produkcji), po poprawie przepisu tak, by odczytywał istniejący e-mail i oczekiwał 200 (F2), i dopisać kształt do `zapis-uslug.json`.
  - Intent: within
- **Fix B**: Zapytać człowieka o przyjęcie C1 bez tej operacji i przepisać kryterium C1.
  - Intent: changes C1
- **Decision**: AUTO-ESCALATE (poza polityką: poprawka wymaga nowego wywołania prawdziwego Resend i zmian, których plan i program Factory nie dopuszczają) (było: AUTO-FIX (normalne używanie): C1 jest złamane przy zwykłej ścieżce, bo zapis kształtu nie ma operacji „odczyt stanu e-maila”, a sprawdzenie klucza dało odmowę 422; Fix A mieści się w intencji, nie rusza klucza produkcji, a Fix B zmienia C1, czyli trafia na bramkę 1.)

### F2 — Atrapa nigdy nie użyje wpisu „odczyt kontaktu” ani przyszłego „odczyt stanu e-maila”

- **Severity**: 👁 OBSERVATION
- **Location**: context/foundation/zapis-uslug.json:20, context/foundation/sprawdzenia-dostepow.json:31,50
- **Detail**: Ścieżki `/contacts/maestro-test-{losowe}@example.com` i `/emails/00000000-0000-4000-8000-{losowe}` mają symbol zastępczy w środku segmentu, a `find()` atrapy (`/home/factory/fabryka/scripts/atrapa_uslug.py:102-110`) traktuje jako dowolny tylko cały segment `{…}`, więc żadne żądanie do nich nie pasuje. Obie operacje przepisu oczekują 404, więc zapisują tylko kształt błędu, bez pól, które czyta kod (`email` w `kontaktIstnieje`, `last_event` w `sprawdzEmaile`). Ponowny zapis na wspólnej atrapie dałby `GET /contacts/x` → 501 → funkcja 502; dziś przebieg tego nie dotyka, bo `POST /contacts` dostaje 201.
- **Fix**: W przepisie użyć całych segmentów zastępczych (`/contacts/{email}`, `/emails/{id}`) i odczytywać istniejący kontakt i wysłany e-mail z oczekiwanym 200.
- **Decision**: AUTO-ESCALATE (poza polityką: poprawka wymaga nowego wywołania prawdziwego Resend i zmian, których plan i program Factory nie dopuszczają) (było: AUTO-FIX (normalne używanie): razem z F1: poprawa przepisu ma te same miejsca i jest warunkiem Fix A z F1.)

### F3 — Filtr `GET /contacts/` działa też bez `RESEND_URL`

- **Severity**: 👁 OBSERVATION
- **Location**: tests/repo/funkcja-zapisu.spec.ts:186-188
- **Detail**: Plan mówi, że bez `RESEND_URL` testy biegną „jak dziś”. Dziś „poprawny zapis” sprawdza dokładną listę wywołań; teraz wywołania `GET …/contacts/…` są odfiltrowane także na atrapie projektu, więc regresja dodająca odczyt kontaktu na ścieżce sukcesu nie zawiedzie testu, a test „User-Agent” nie sprawdzi nagłówka tego wywołania.
- **Fix**: Odfiltrowywać `GET /contacts/` tylko przy `NA_USLUDZE`.
- **Decision**: AUTO-FIX (da się mniej): filtr `GET …/contacts/` jest potrzebny tylko przy `NA_USLUDZE`, a ograniczenie go do tego trybu przywraca dokładną listę wywołań na atrapie projektu „jak dziś” z planu.
