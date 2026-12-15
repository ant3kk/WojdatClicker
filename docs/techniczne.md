# Kod, pliki i testy

Gra używa zwykłego HTML, CSS i JavaScriptu. Skrypty są ładowane z atrybutem defer w kolejności określonej w index.html. Łączy je przestrzeń nazw globalThis.WC. Dzięki temu folder działa także bez serwera modułów. W produkcji nie ma zależności npm ani odwołań do CDN.

## Gdzie co zmienić

  ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  Plik                                                Zakres
  --------------------------------------------------- -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
  `index.html`, `style.css`                           Główny ekran, układ mobilny, kolory, style wydruku i animacje.

  `src/content.js`                                    Nazwy, ceny, formy, moce, pety, wyprawy, talenty, zadania i żarty.

  `src/chat.js`                                       Rozmowy z dwoma zakończeniami, Projekt klasy, stroje i awanse portretów.

  `src/engine.js`                                     Stan gry, obliczenia, nagrody i upływ czasu. Silnik przyjmuje czas w milisekundach i funkcję losującą, dzięki czemu da się go testować bez przeglądarki.

  `src/save.js`                                       Sprawdzanie pól, migracja, kopie zapasowe, wykrywanie zapisu z drugiej karty.

  `src/arcade.js`, `src/duel.js`                      Siedem minigier punktowanych i pojedynek.

  `src/challenge.js`                                  Odtwarzanie planszy, kody i linki do wyzwań oraz wymiany riffów.

  `src/studio.js`                                     Edytor basu, synteza próbek i eksport WAV.

  `src/memes.js`                                      Podpisy scen i dodatkowe żarty, podgląd na żywo oraz eksport PNG.

  `src/views.js`, `src/ui.js`                         Okna, przyciski, klawiatura, zapis, synchronizacja i aktualizacja widoku.

  `src/icons.js`, `src/effects.js`                    Ikony SVG, efekty na canvas, dźwięk i muzyka generowane przez Web Audio.

  `assets`                                            forms/0.webp do 16.webp to kolejne etapy. Numery 17--21 to sekretne stroje. W objects/ są portrety i przedmioty, w album/ pierwszych pięć pocztówek. Dwie kolejne używają ilustracji Antka i Szynka z objects/.

  `src/offline.js`, `sw.js`, `manifest.webmanifest`   Dobrowolne pobranie kopii offline, jej wyłączenie i metadane aplikacji.
  ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

Przykład zmiany ceny --- druga wartość w każdym wierszu tablicy W.forms ustala koszt danej przemiany. Zmiana 15 na 20 podniesie próg pierwszego awansu. Zaktualizuj także oczekiwania testów i treść instrukcji. Zmiana tekstu lub grafiki przy zachowaniu tego samego numeru nie wymaga migracji.

Kolejność tablic ma znaczenie dla zapisów. W s.l indeks 0 oznacza formę, 1 Gena, 2 Antka, 3--5 pety, 6--8 gadżety, 9 Ksawerego, a 10 Szynka. Kolejność na ekranie ustalają tablice W.groups i W.crew. Nową wersję formatu rozpoznawaj jawnie w decode(). Po zmianie losowania albo zasad minigier zmień też numer wersji kodu wyzwania, jeśli stare kody miałyby odtwarzać inne plansze.

`<a id="budowanie">`{=html}`</a>`{=html}

## Paczki do wydania

Z katalogu głównego projektu wykonaj poniższe polecenie. Wystarczy Python 3.9 lub nowszy i jego biblioteka standardowa.

``` bash
python tools/build.py
```

Skrypt oblicza wersję zasobów z treści plików, odświeża precache.js, pakuje źródła i sprawdza poprawność archiwum. Sprawdza też listę skryptów, osadzenie zasobów w przenośnym HTML i odnośniki do lokalnych plików w dokumentacji. Tworzy dwa pliki.

-   dist/Wojdat-Clicker-Beta-1.0.zip zawiera projekt z plikiem index.html bezpośrednio w katalogu głównym. Ten wariant służy do publikacji.
-   dist/Wojdat-Clicker-Beta-1.0.html zawiera w jednym pliku style, skrypty, ilustracje, fonty i ich licencje. Możesz go wysłać znajomym. Nie potrzebuje dodatkowej instalacji kopii offline. Uruchamiaj skrypt po każdej zmianie plików gry, przed publikacją. Do repozytorium dołącz odświeżony precache.js. Jeśli zmieniasz konstrukcję znaczników script, odwołania do fontów lub format ilustracji, sprawdź reguły osadzania w tools/build.py.

Kopia offline jest włączana przez gracza na HTTPS lub localhost. Service worker pobiera komplet plików aktualnej wersji, obsługuje tylko zasoby gry w swoim zakresie i usuwa tylko starsze wersje swojej pamięci podręcznej. Po opublikowaniu aktualizacji otwórz stronę online, zamknij wszystkie karty gry i wejdź ponownie. W razie problemu wyłącz kopię offline w ustawieniach, otwórz stronę ponownie online i pobierz nową kopię.

`<a id="zapis">`{=html}`</a>`{=html}

## Zapis

Wydanie Beta 1.0 używa wersji 2 formatu danych. Odczyt wcześniejszych zapisów v2 zachowuje poziomy, wyniki, liczniki i stroje. Antek przejmuje stałą premię kliku i trzecią moc z miejsca zajmowanego wcześniej przez Wojtyłę. Wojtyła wraca teraz jako gość. Stare zapisy z co najmniej 113 klikami dostają pierwszą wizytę od razu. Brakujące ulepszenia, moce i wyniki minigier są uzupełniane zerami.

  -----------------------------------------------------------------------------------------------------------------------------------------------------------------
  Pole                                Co zawiera
  ----------------------------------- -----------------------------------------------------------------------------------------------------------------------------
  `ks`                                Nastrój Ksawerego, kopie, niepełny czas ładowania i statystyki.

  `guest`                             Liczba klików do wizyty, odebrane prezenty i zapas podwójnych kliknięć.

  `term`                              Aktywne próby po prestiżu, rekordy i zdobyte motywy.

  `riff`                              Tempo, perkusja, ustawienia muzyki i 16 nut. Zero to pauza. Liczby 1--52 kodują cztery struny i 13 progów z zerem włącznie.

  `records`, `wins`                   Rekordy i liczba zakończonych rozgrywek w każdej minigrze punktowanej.
  -----------------------------------------------------------------------------------------------------------------------------------------------------------------

Projekt klasy oblicza postęp na podstawie zachowanych statystyk. Kody W1 porównują wyniki graczy na tej samej planszy. Suma kontrolna wychwytuje pomyłki podczas przepisywania. Wyniki i zapisy są lokalne. Gra nie ma publicznego rankingu ani serwera do potwierdzania wyniku.

-   Klucz wojdat.v2 w localStorage zawiera główny stan. Gra zapisuje zmiany co około 4 sekundy oraz po ważnych akcjach i przy ukryciu karty. Wstrzymuje zapisy po wykryciu konfliktu z inną kartą.
-   Przed importem lub wyzerowaniem, przy dostępnej pamięci, bieżący stan trafia do wojdat.v2.poprzedni. W ustawieniach dostępna jest opcja Przywróć kopię sprzed zmiany. wojdat.v2.auto przechowuje okresową kopię na wypadek problemu z odczytem.
-   Import przyjmuje plik JSON do 64 KiB. Po sprawdzeniu pól pojawia się podgląd i prośba o zatwierdzenie. Zamknięcie okna anuluje import.
-   Przy pierwszym uruchomieniu wersji 2 gra szuka też wojdat.v1. Dawne poziomy Wojdata stają się stałym dodatkiem do bazowej mocy kliku. Nowe przemiany zaczynasz od formy 0. Zostają kliknięcia, całe monety, poziomy pozostałych ulepszeń w granicach nowych limitów i ustawienie dźwięku. Liczba starych misji trafia do statystyk. Klucz wersji 1 zostaje na miejscu.
-   Pamięć witryny zależy od protokołu, hosta i portu. Dwa projekty pod tym samym hostem GitHub Pages w różnych ścieżkach mogą współdzielić zapis. Przy przenosinach najpierw eksportuj plik. Jeśli prowadzisz niezależną kopię gry, nadaj jej własne klucze w src/save.js.
-   Kody wyzwań zawierają numer gry, 32-bitową liczbę startową, wynik i dwie cyfry kontrolne. Dane w linku są za znakiem #. To zabawa na zaufanie. Cały stan i wyniki powstają lokalnie, bez internetowego rankingu ani weryfikacji serwerowej.
-   Kody basu z prefiksem B1 zawierają tempo, znak P z perkusją lub B z samym basem, 16 wartości w czterech grupach oraz dwie cyfry kontrolne. Link przekazuje kod po #riff=. Odbiorca może odsłuchać i edytować utwór. Muzyka w tle i głośność zależą od jego własnych ustawień.

## Testy

Do logiki wystarczy Node.js 18 lub nowszy. Symulacja balansu używa stałego ciągu liczb i uproszczonej strategii. Wynik może odbiegać od prawdziwego tempa gry.

``` bash
node tests/engine.test.js
node tools/balance.js 3 mix
node tools/balance.js 2 casual
node tools/balance.js 4 bulk
node tools/balance.js 3 trials
```

Tryb trials przechodzi pierwszy semestr, rozpoczyna następny i próbuje zdobyć każdy motyw na osobnej kopii tego samego stanu. mix kupuje pojedyncze poziomy, bulk używa pakietów, casual wybiera zakupy bez zaawansowanej strategii, a solo rozwija tylko Wojdata.

Testy w przeglądarce są opcjonalne. Wymagają Pythona i aktualnego pakietu Playwright z wybranymi przeglądarkami. Używają tymczasowych profili oraz lokalnego serwera na losowym porcie.

``` bash
python -m pip install playwright
python -m playwright install chromium
python tools/build.py
python tests/browser.py
python tests/browser.py dist
python tests/offline.py
python tests/preview.py
```

browser.py sprawdza m.in. blokadę powtarzanych klawiszy, wszystkie przemiany, awanse, zapis, pojedynki, wyzwania, wyniki minigier, Projekt klasy, edycję riffu, eksport PNG i WAV oraz dotyk. Z argumentem dist sprawdza wersję jednoplikową. offline.py rozpakowuje ZIP do podkatalogu, instaluje kopię gry, odcina sieć, sprawdza przeładowanie i wyłączenie kopii. Oddzielnie sprawdza przenośny HTML otwarty z dysku oraz działanie z zablokowaną pamięcią. preview.py tworzy zrzuty widoków od 320 do 1440 px. Miejsce zrzutów można zmienić przez WC_SCREENSHOTS.

Dodatkowe testy w powłoce Bash po zainstalowaniu silników i wymaganych przez nie bibliotek systemowych.

``` bash
python -m playwright install firefox webkit
WC_BROWSER=firefox python tests/browser.py
WC_BROWSER=webkit python tests/browser.py
WC_FILE_BROWSER=firefox python tests/offline.py
```

W ostatnim poleceniu Chromium sprawdza instalację i działanie w podkatalogu, a Firefox otwiera plik HTML bez serwera. Ten wariant przydaje się na komputerze, na którym Chromium nie dopuszcza adresów file://. Aby przyspieszyć długie testy interfejsu, ustaw WC_SHOTS=0 przed python tests/browser.py. Zrzuty przy błędzie nadal będą zapisywane.

## Zasoby

Fonty w formacie WOFF2 pochodzą z pakietów Fontsource. Dołączone pliki zawierają pełne licencje Bungee, Nunito i Pixelify Sans. Własne pliki z postępem, tymczasowe zrzuty i gotowe paczki trzymaj poza kodem witryny.
