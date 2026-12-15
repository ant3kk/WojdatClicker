Wojdat Clicker – Żeberko Gen, Szynek, Wojdat, Antek i Kserko na szkolnej kanapie

# Wojdat Clicker · Era sigmy · Beta 1.0

**ZST w Radomiu, trzecia klasa programistów.** Telefon Wojdata ma 1% baterii. Zanim zadzwoni dzwonek, zrób z niego absolutnego gigachada, złap autobus z Szynkiem i oddaj z ekipą projekt na zaliczenie. Jeśli Wojtyła odpisze na grupie, to już naprawdę będzie cud.

**[Jak grać](docs/poradnik.md) · [GitHub Pages](#github-pages) · [Zapis i przenoszenie gry](#zapis) · [Kod i testy](docs/techniczne.md)**

Wojdat w autobusie linii 67, sklep z całą piątką i misja

## Pierwsze kliknięcia

1. Rozpakuj ZIP do jednego katalogu. Otwórz **`index.html`** w aktualnej przeglądarce z włączonym JavaScriptem. Zostaw katalogi `assets` i `src` obok pliku.
2. Kliknij Wojdata 15 razy. Kup pierwszą przemianę w zakładce **Ekipa**. Przy 20 kliknięciach odbierz nagrodę za misję.
3. Kliknij portret dowolnej osoby w sklepie, żeby zobaczyć jej możliwości. Wybierz **ZST Radom · Klasa 3** pod grą, żeby otworzyć stronę paczki.
4. Odpisz na czacie na obrazku Wojdata. Przy 67 kliknięciach użyj pierwszej mocy. Po 113 kliknięciach zajrzyj do wiadomości od Wojtyły.

Jeżeli masz jednoplikowe wydanie `Wojdat-Clicker-Beta-1.0.html`, wystarczy je otworzyć. Folder projektu może wymagać lokalnego serwera do eksportowania memów. W takim przypadku uruchom w katalogu gry poniższe polecenie i wejdź na [127.0.0.1:4173](http://127.0.0.1:4173/).

```bash
python -m http.server 4173 --bind 127.0.0.1
```

Na niektórych systemach zamiast `python` użyj `python3` lub `py`.

## Ekipa z trzeciej klasy

| Postać | Rola w grze |
| --- | --- |
| **Wojdat** | Każdy z 16 awansów ma nową ilustrację i mnoży moc całej ekipy przez 1,7. Po ostatnim możesz wydrukować dyplom gigachada. |
| **Żeberko Gen** | Od 30 monet. Daje stały dochód. Jego moc wypłaca od razu zarobki za 45 sekund. |
| **Antek** | Od 80 monet. Wzmacnia kliknięcia. W pracowni pisze kod, po lekcjach gra na czterostrunowym basie. |
| **Ksawery „Kserko z Południa”** | Od 160 monet. Południowski Śpioszek zarabia i ładuje kopie. Południowski Gniewek wzmacnia kliki i zużywa kopie, żeby podwoić ich wartość. |
| **Szymon „Szynek”** | Od 360 monet. Z każdym poziomem zwiększa mnożnik combo o 0,2. Jego moc daje dodatkowe 20 sekund combo. |
| **Wojtyła** | Gościnnie odzywa się znajomy z pierwszej klasy. Wybierasz jednorazową wypłatę albo 33 podwójne kliki. Kolejne odwiedziny po 267–467 kliknięciach. |

## Co jeszcze jest w becie

- **Projekt klasy** ma sześć części. Wybierz **Misje → Wszystkie → Projekt klasy** albo zajrzyj do zakładki klasy. Połącz wyniki z minigier, nagraj riff, wykorzystaj pomoc ekipy i odblokuj strój **Wojdat.dev**.
- **Osiem minigier** obejmuje siedem gier o pocztówki i pojedynek na refleks. Graj solo, rzuć znajomemu wyzwanie kodem lub linkiem albo ścigajcie się na jednym urządzeniu.
- **Studio basowe Antka** pozwala ułożyć dwa takty na strunach E, A, D, G, zmienić tempo, włączyć perkusję, ustawić podkład i pobrać pętlę WAV. Wymień riff z ekipą przez krótki kod lub link.
- **Album** mieści 17 podstawowych wyglądów z postacią startową, pięć sekretnych strojów, 60 odznak, 12 naklejek i siedem pocztówek. W studiu memów zrobisz własny obrazek PNG.
- **Czat** to 17 rozmów z dwiema odpowiedziami do wyboru. Ksawery dopisuje swoje trzy grosze zależnie od nastroju.
- **Pety** zarabiają również podczas wypraw. Wybierz ulubionego spośród gołębia, kota i smoka, żeby dostać dodatkową premię.
- **Prestiż** jest dostępny od ósmej formy. Gwiazdki wzmacniają kolejne semestry. Odblokuj sześć talentów i trzy motywy w Próbach ekipy.

Gra na telefonie, czat i lokalny pojedynek

## Sterowanie

| Klawisz lub gest | Akcja |
| --- | --- |
| Kliknięcie albo dotyk | Zarabiasz na Wojdacie. Na telefonie podczas przewijania pomaga mały pasek z portretem. |
| Tab, Enter, spacja | Tab wybiera element. Enter i spacja aktywują go jeden raz. **Przytrzymanie nie nabija kolejnych kliknięć.** |
| 1–5 | Przy pełnej aurze wybierasz moc Wojdata, Gena, Antka, Ksawerego lub Szynka. |
| K | Przełączasz Śpioszka i Gniewka. |
| W | Sprawdzasz odwiedziny Wojtyły. |
| D | Łapiesz złoty dzwonek, gdy jest widoczny. |
| A i L | Gracze w pojedynku na aurę albo dwa nastroje w Ekspresie na Południe. |
| 1–3 | Pas w Kursie po drobne albo odpowiedź w Kodzie Antka. |
| Strzałki | Plecak, trasa Szynka lub wybór nuty w studiu. Na nocnej trasie działają też WASD. |
| Esc | Zamyka okno. Wyjście z minigry przerywa rundę. |

W ustawieniach są osobne przełączniki muzyki, efektów, animacji, tekstów ekipy i większego kontrastu.

<a id="github-pages"></a>

## GitHub Pages

To statyczna strona. Zawiera grafiki, fonty, dźwięk i logikę gry. Do publikacji wystarczy repozytorium i usługa Pages.

1. Załóż repozytorium, np. `wojdat-clicker`. W planie GitHub Free wybierz repozytorium publiczne. Przed upublicznieniem imion, pseudonimów i ilustracji uzgodnij to z ekipą.
2. Wybierz **Add file → Upload files**. Przeciągnij **zawartość rozpakowanego ZIP-a**, tak aby `index.html` był w głównym katalogu repozytorium. Zachowaj strukturę folderów, `.nojekyll` i `.gitignore`. Zatwierdź przez **Commit changes** na gałęzi `main`.
3. Otwórz **Settings → Pages**. W sekcji **Build and deployment** ustaw **Source → Deploy from a branch**.
4. Wskaż **main** i **/ (root)**, wybierz **Save**.
5. Użyj **Visit site**, gdy publikacja się zakończy. Przykładowy adres to `https://TWOJ-LOGIN.github.io/wojdat-clicker/`.

Po własnych zmianach odśwież wykaz plików offline. Oryginalne wydanie ma już gotowy wykaz.

<a id="zapis"></a>

## Zapis i gra bez internetu

- Postęp zostaje w tej przeglądarce. Po powrocie otrzymasz dochód za maksymalnie 2 godziny. Talent może podnieść ten limit do 12 godzin.
- Przed zmianą urządzenia, przeglądarki, pliku lub adresu wybierz **Ustawienia → Eksportuj zapis**. Na miejscu użyj **Wczytaj plik**, wybierz JSON i zatwierdź. Trzymaj kopie poza publicznym repozytorium.
- Starsze zapisy `wojdat.v1` i `wojdat.v2` z tej samej przeglądarki i witryny są przenoszone automatycznie. [Zobacz, co zostaje](docs/techniczne.md#zapis).
- Trwałość zapisu w trybie prywatnym i dla plików otwieranych z dysku zależy od przeglądarki. Gra ostrzeże, jeśli lokalna pamięć jest zablokowana.
- Na stronie przez HTTPS wybierz **Ustawienia → Pobierz do gry offline**. Po pobraniu około 6 MB możesz wracać pod ten adres bez internetu.
- Gra działa lokalnie, bez reklam i analityki. Zapisy, wyniki, pseudonim z dyplomu i muzyka pozostają u gracza. W ZIP-ie znajdują się ilustracje stworzone do gry. Oryginalne zdjęcia pozostały poza projektem.

To prywatna, humorystyczna gra paczki. Scenki i dialogi są fikcyjne. Projekt nie jest oficjalnym wydawnictwem szkoły.

## Dla autorów zmian

[Dokumentacja techniczna](docs/techniczne.md) opisuje pliki, zapis, zmianę balansu, testy i generowanie przenośnego HTML oraz ZIP. [Poradnik](docs/poradnik.md) zawiera dokładne zasady, punktację i premie.

Fonty Bungee, Nunito i Pixelify Sans są dołączone na licencjach SIL Open Font License 1.1. Teksty licencji znajdziesz w `assets/fonts`.
