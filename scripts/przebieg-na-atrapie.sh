#!/usr/bin/env bash
# Jeden przebieg testów funkcji zapisu (tests/repo/funkcja-zapisu.spec.ts) na wspólnej atrapie usług Factory
# (scripts/atrapa_uslug.py laboratorium, ścieżka ze zmiennej FABRYKA) z zapisu kształtu
# context/foundation/zapis-uslug.json, bez prawdziwego Resend i bez klucza: atrapa słucha na losowym porcie
# 127.0.0.1, a testy dostają jej adres w RESEND_URL, tak jak bramka przed scaleniem bez klucza testowego.
# Wypisuje wynik testów, dziennik wywołań atrapy i linię „niesprawdzone na żywo: … bo brak zapisu” dla każdego
# wywołania bez zapisu (albo „wszystkie wywołania mają zapis”); z argumentem zapisuje to samo w tym pliku.
# Kod wyjścia to kod testów (2, gdy atrapa nie ruszyła).
set -uo pipefail

KORZEN="$(cd "$(dirname "$0")/.." && pwd)"
cd "$KORZEN"
FABRYKA="${FABRYKA:-/home/factory/fabryka}"
MODULY="$FABRYKA/scripts"
ZAPIS="context/foundation/zapis-uslug.json"
# Nazwa dostępu z context/foundation/sprawdzenia-dostepow.json, zakodowana jak w adresie atrapy.
USLUGA="klucz%20API%20Resend"
WYNIK="${1:-}"

if [ ! -f "$MODULY/atrapa_uslug.py" ]; then
  echo "brak atrapy usług Factory: $MODULY/atrapa_uslug.py (ustaw FABRYKA)" >&2
  exit 2
fi

KATALOG="$(mktemp -d)"
PID=""
sprzatanie() {
  [ -n "$PID" ] && kill "$PID" 2>/dev/null
  rm -rf "$KATALOG"
}
trap sprzatanie EXIT
DZIENNIK="$KATALOG/dziennik.jsonl"

python3 -I -c '
import sys
sys.path.insert(0, sys.argv[1])
import atrapa_uslug
serwer = atrapa_uslug.make_server(sys.argv[2], sys.argv[3], port=0, host="127.0.0.1")
print(serwer.server_address[1], flush=True)
serwer.serve_forever()
' "$MODULY" "$ZAPIS" "$DZIENNIK" > "$KATALOG/port" 2> "$KATALOG/atrapa.err" &
PID=$!

for _ in $(seq 100); do
  [ -s "$KATALOG/port" ] && break
  sleep 0.1
done
PORT="$(head -n 1 "$KATALOG/port")"
if [ -z "$PORT" ]; then
  echo "atrapa usług nie ruszyła:" >&2
  cat "$KATALOG/atrapa.err" >&2
  exit 2
fi
ADRES="http://127.0.0.1:$PORT/$USLUGA"

env -u RESEND_KLUCZ_TESTOWY_PLIK RESEND_URL="$ADRES" \
  npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/funkcja-zapisu.spec.ts \
  > "$KATALOG/testy.txt" 2>&1
KOD=$?

python3 -I -c '
import json, sys
sys.path.insert(0, sys.argv[1])
import atrapa_uslug as a
zapis, dziennik, adres, kod, testy = sys.argv[2:7]
wpisy = [json.loads(linia) for linia in open(dziennik, encoding="utf-8") if linia.strip()]
wywolania = a.load(zapis)
print("# Przebieg testów funkcji zapisu na wspólnej atrapie usług Factory")
print()
print(f"- zapis kształtu: {zapis}")
print(f"- RESEND_URL: {adres}")
print("- polecenie: npx playwright test -c playwright.bez-przegladarki.config.ts --project=repo tests/repo/funkcja-zapisu.spec.ts")
print(f"- kod wyjścia testów: {kod}")
print()
print("## Wynik testów")
print()
print("```")
print(open(testy, encoding="utf-8").read().rstrip())
print("```")
print()
print("## Dziennik wywołań atrapy")
print()
linie = []
for wpis in wpisy:
    usluga, metoda, sciezka = wpis.get("usluga"), str(wpis.get("metoda")), str(wpis.get("sciezka"))
    znany = a.find(wywolania, usluga, metoda, sciezka)
    odpowiedz = f"{znany.get(a.STATUS)} z zapisu" if znany else f"{a.REFUSED} odmowa atrapy"
    print(f"- {metoda} {sciezka} ({usluga}): {odpowiedz}")
    linia = a.NO_RECORD.format(usluga, f"{metoda} {sciezka}")
    if znany is None and linia not in linie:
        linie.append(linia)
if not wpisy:
    print("- brak wywołań")
print()
print("## Niesprawdzone na żywo")
print()
for linia in linie or ["wszystkie wywołania mają zapis"]:
    print(f"- {linia}")
' "$MODULY" "$ZAPIS" "$DZIENNIK" "$ADRES" "$KOD" "$KATALOG/testy.txt" > "$KATALOG/wynik.md"

cat "$KATALOG/wynik.md"
if [ -n "$WYNIK" ]; then
  mkdir -p "$(dirname "$WYNIK")"
  cp "$KATALOG/wynik.md" "$WYNIK"
fi
exit "$KOD"
