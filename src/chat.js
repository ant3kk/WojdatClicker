/*
 * Rozmowy po awansach. Wiersz = nagłówek, Gen, Antek, dwie odpowiedzi Wojdata,
 * reakcja na odpowiedź A (Gen) i reakcja na odpowiedź B (Antek).
 */
(function (W) {
    'use strict';
    W.chats = [
      [
        'Ostatnia ławka',
        'Wojdat, czemu siedzisz w ostatniej ławce z telefonem na wierzchu?',
        'Trzecia klasa programistów w ZST, a on dalej klika ręcznie.',
        'Jeszcze 15 klików.',
        'Farmienie aury, nie przeszkadzać.',
        'Wpisałem w kalkulator. Wychodzi, że potrzebujesz opaski.',
        'Wrzucam to na grupę jako projekt z informatyki.',
      ],
      [
        'Opaska mocy',
        'Po co ci opaska na WF, jak mamy polski?',
        'Ja tak rozgrzewam kciuk przed graniem na basie.',
        'Trzy serie po 67.',
        'To chłodzenie procesora.',
        'Na koniec rozciąganie. Lewy kciuk też zasługuje na szansę.',
        'Chłodzenie pasywne. Tak jak mój udział w rozgrzewce.',
      ],
      [
        'Cisza na korytarzu',
        'Dzwonię piąty raz. Odbierz.',
        'Nie może gadać. Trzyma mewing od szatni.',
        '🤫',
        'Odpiszę żuchwą.',
        'Dobra, prześlę ci notatki alfabetem Morse’a.',
        'Wiadomość odczytana. Ekran pęknięty.',
      ],
      [
        'Linia 67',
        'Wojdat, masz bilet? Czy idziemy moim skrótem przez Radom?',
        'Założył okulary w autobusie. Kontroler pomyśli, że to kierowca.',
        'Jadę na rizzie.',
        'Skasowałem dwa, na wszelki wypadek.',
        'Rizz jest ważny tylko do następnego przystanku.',
        'Jeden dla ciebie, drugi dla fryzury?',
      ],
      [
        'Biznesplan',
        'Potrzebuję drożdżówki na kredyt do jutra.',
        'To już trzecia. Prezesie, ratuj budżet.',
        'Biorę w zastaw kalkulator.',
        'Zrobimy abonament na kruszonkę.',
        'Wynik finansowy policzę na palcach.',
        'Właśnie dostałem powiadomienie „Kruszonka Premium”.',
      ],
      [
        'Zwolnienie z WF-u',
        'Ile pompek zrobiłeś?',
        'Zrobił jedną i tablica sama przeszła w tryb pionowy.',
        'Teraz kolej na was.',
        'Koniec treningu, dawajcie kanapki.',
        'Podeślę w załączniku. pompka_final_v4.',
        'Kanapki są. Tylko czemu wisi na nich kłódka od szafki?',
      ],
      [
        'Pracownia nr 6',
        'ZST w Radomiu. Pracownia programistów. Kto podpiął mikrofalówkę pod komputer?',
        'Wojdat instaluje sterowniki do zapiekanki.',
        'Pobieram dodatkowy ser.',
        'Ustawcie tryb samolotowy.',
        'Ser jest płatny, za to keczup ma otwarte źródła.',
        'Za późno. Odleciała razem z talerzem.',
      ],
      [
        'Koronacja na ławce',
        'W wyborach na króla osiedla zagłosowały trzy osoby.',
        'Jedna z nich to gołąb. Nie pytaj.',
        'Ogłaszam darmowe bułki.',
        'Budujemy drugą kanapę przy schodach.',
        'Gołąb właśnie zagłosował jeszcze raz.',
        'Nareszcie polityka, która coś zmienia.',
      ],
      [
        'Złoty semestr',
        'Jak się w tej zbroi siedzi w ławce?',
        'Nie siedzi. Ławka się dostosowuje.',
        'To mój strój galowy.',
        'Dobra, kiedy prestiż?',
        'Na zakończenie roku przychodzę w pelerynie od deszczu.',
        'Zakładka z koroną. Ale jak poczekasz, wpadnie więcej gwiazdek.',
      ],
      [
        'Zwarcie',
        'Serio, trzymałeś palec przy dzwonku i uderzył piorun?',
        'On tylko spojrzał na plan lekcji.',
        'To była reakcja na ósmą lekcję.',
        'Potrzebował ktoś ładowarki?',
        'Możesz jeszcze spojrzeć na sprawdzian?',
        'Tylko bez szybkiego ładowania. Ostatnio stopiłeś mi etui.',
      ],
      [
        'Aktualizacja dostępna',
        'Czemu widzę na tablicy „instalacja żuchwy 99%”?',
        'Przez to od godziny nie da się wyświetlić kartkówki.',
        'Kliknij „przypomnij jutro”.',
        'Odpal tryb turbo.',
        'Gotowe. Termin kolejnej aktualizacji w wakacje.',
        'Chyba zadziałało, teraz karta pracy ma 144 klatki na sekundę.',
      ],
      [
        'Lodowisko',
        'Wojdat, po sali można jeździć na łyżwach.',
        'Dzięki. W końcu jest powód, żeby nosić zmienne buty.',
        'Chłodzę atmosferę.',
        'Zakładam drużynę curlingu.',
        'To odsuń się od mojego kakao.',
        'Mam szczotkę i kanapkę w folii. Lecimy.',
      ],
      [
        'Filtr sigma',
        'Sprawdziłem ustawienia. Wszyscy widzą kolory oprócz ciebie.',
        'Nie ruszaj nic. Teraz pasuje do zdjęcia w legitymacji.',
        'Czerń, biel i aura.',
        'Skończył się kolorowy tusz.',
        'Dopisuję do listy lektur. Kto jest autorem?',
        'Mam zakreślacz. Zaraz coś wykombinujemy.',
      ],
      [
        'Wycieczka klasowa',
        'Pinezka pokazuje, że jesteś na Księżycu.',
        'Zgoda na wycieczkę była tylko do muzeum.',
        'Pomyliłem perony.',
        'Zbieram próbki na geografię.',
        'Powrót jest o 13:15. Z przesiadką na Marsie.',
        'Weź też magnes na lodówkę.',
      ],
      [
        'Przegrzanie',
        'Nic ci nie jest? Na zdjęciu cały płoniesz.',
        'To opiekacz w sklepiku. Wojdat wszedł na jego miejsce.',
        'Grzeję ser na dwie klasy.',
        'Rozpuszczam lód z formy jedenastej.',
        'W końcu DLC do zapiekanki jest gotowe.',
        'O nie. Dopiero co kupiłem łyżwy.',
      ],
      [
        'Kosmiczne opóźnienie',
        'Wiadomość pokonała osiem lat świetlnych.',
        'A i tak Wojdat przeczytał i zostawił na wyświetlonym.',
        'Sory, byłem AFK.',
        'Kto dziś na boisko?',
        'Od jak dawna? Od podstawówki?',
        'Za osiem lat będę pod bramką. Zaklep mi miejsce.',
      ],
      [
        'Koniec lekcji',
        'Żuchwa odblokowana. Kosmos zaliczony. Co dalej?',
        'Wojdat, zostało ci jeszcze jedno zadanie.',
        'Czyjeś zadanie domowe?',
        'Wiem. Wstać z ławki.',
        'Zadanie domowe było z wczoraj. Gratulacje, absolutny gigachadzie.',
        'Dokładnie. Idziemy na kanapę. Bas już spakowany, Wojtyła napisał, że może wpadnie.',
      ],
    ];
    // Dopiski Kserka pojawiają się w rozmowach po odpowiedzi Wojdata.
    W.ksChat = [
      ['Śpię pod ostatnią ławką. Dajcie znać, czy wyszło.', 'Ktoś odwołuje matmę beze mnie?!'],
      ['Opaska na oczy jest lepsza. Testuję od rana.', 'Kciuk rozgrzany. Włączam ksero.'],
      ['🤫 Jestem w połowie bardzo ważnej drzemki.', 'Wojdat, czy ty właśnie wysłałeś głosówkę w ciszy?'],
      [
        'Jak będzie Południe, szturchnijcie mnie. Tylko lekko.',
        'Autobus już pojechał? To ja go dogonię na peronie.',
      ],
      ['Wpisz mnie na nocną zmianę. Umiem spać za ladą.', 'Skopiowałem kupon na bułkę. Czemu dostałem papier?'],
      [
        'Ja dzisiaj ćwiczę leżenie. Czwarta seria.',
        'Skoro przesunąłeś szkołę, kto mi zwróci za strefę biletową?',
      ],
      ['Ustawcie też tryb uśpienia. Pozdrawiam z niego.', 'Skończył się toner. Poproszę sos czosnkowy.'],
      ['Zarezerwujcie mi ławkę w cieniu.', 'Wojdat, zostałem ministrem ksera czy dalej staż?'],
      ['Złota zbroja szeleści. Wycisz ją.', 'Uwaga, odbiłem słońce w okularach.'],
      ['U mnie też burza. To chyba słuchawki.', 'Nawet moje ksero dostało piorunującego przyspieszenia.'],
      ['Zostawcie mnie na ładowarce do jutra.', 'Kto zaznaczył 67 kopii całego miasta?'],
      ['Chłodna strona poduszki. Wreszcie.', 'Włączyłem odmrażanie. Nazywam to Gniewkiem.'],
      ['Przywróćcie kolory po mojej drzemce.', 'Wydrukowałem was. Cały toner poszedł.'],
      ['Czy na Księżycu jest wagon sypialny?', 'Peron drugi, tor kosmiczny. Drużyna, ruszamy!'],
      ['Ciepło jak w pociągu w lipcu. Dobranoc.', 'Ej. Tak wygląda mój południowski gniewek przed śniadaniem.'],
      ['Odpiszę za osiem lat. Zaraz wstaję.', 'Ustawiłem ksero na cały wszechświat. Zacięło się na Saturnie.'],
      ['Zajmuję prawy koniec kanapy. Jak zwykle.', 'Zrobiłem kopię dyplomu. Jedną dla Wojdata, 67 na lodówkę.'],
    ];
    // Szynek prowadzi część rozmów, a w pozostałych odzywa się Gen albo Antek.
    W.speakers = [
      [1, 2],
      [10, 2],
      [1, 10],
      [10, 2],
      [1, 10],
      [1, 2],
      [1, 2],
      [10, 1],
      [10, 2],
      [1, 10],
      [1, 2],
      [10, 1],
      [1, 2],
      [10, 2],
      [10, 1],
      [1, 10],
      [1, 2],
    ];
    // Wszystkie warunki dotyczą trwałych osiągnięć. Nie ma dodatkowej flagi, którą mógłby zgubić zapis.
    const goal = (i) => [
      W.games[i].name + ' · ' + W.games[i].goal + ' pkt',
      (s) => s.records[i] >= W.games[i].goal,
      'rules',
      i,
    ];
    W.project = [
      [0, 'Testy na przerwie', goal(0), goal(2), 'Wojdat sprawdził interfejs. Kciuk przetrwał.'],
      [
        1,
        'Kopia projektu',
        goal(1),
        ['Użyj mocy Gena', (s) => s.aura.uses[1] > 0, 'aura', 0],
        'Gen zapisał kopię w chmurze. Teraz czeka na deszcz.',
      ],
      [
        2,
        'Kod i bas',
        goal(5),
        ['Zapisz riff w studiu', (s) => s.riff.saved, 'studio', 0],
        'Antek podbił bas. Po raz pierwszy słychać, że kod działa.',
      ],
      [
        9,
        'Dokumentacja',
        goal(4),
        ['Skopiuj 10 klików', (s) => s.ks.copied >= 10, 'item', 9],
        'Ksawery oddał 10 kopii dokumentacji. Wszystkie na jednej stronie.',
      ],
      [
        10,
        'Droga na premierę',
        goal(6),
        ['Użyj Nocnego Radomia', (s) => s.aura.uses[4] > 0, 'aura', 0],
        'Szynek znalazł skrót. Tym razem klawiszowy.',
      ],
      [
        -1,
        'Kod z pierwszej klasy',
        goal(3),
        ['Odbierz prezent Wojtyły', (s) => s.guest.visits > 0, 'visit', 0],
        'Po dwóch latach Wojtyła wreszcie dopisał ostatni nawias.',
      ],
    ];
    W.projectCount = (s) => W.project.reduce((n, [, , a, b]) => n + Number(a[1](s) && b[1](s)), 0);
    W.secrets = [
      [
        'Mistrz czatu',
        'Odpowiedz w 17 rozmowach',
        'Na wiadomość odpisuje szybciej, niż Gen zdąży ją wysłać.',
        (s) => s.replies.filter(Boolean).length === 17,
      ],
      [
        'Arcadowy as',
        'Zdobądź 4 pocztówki',
        'Steruje kciukiem. Drugi kciuk rozdaje autografy.',
        (s) => W.games.filter((g, i) => s.records[i] >= g.goal).length >= 4,
      ],
      [
        'Gołębi drip',
        'Zbierz 12 naklejek',
        'Gołębie uznały go za swojego. Zażądały zaległego pieczywa.',
        (s) => s.stickers.length === 12,
      ],
      [
        'Absolwent aury',
        'Osiągnij formę 16 i rozpocznij przynajmniej jeden nowy semestr',
        'Ukończył szkołę z wyróżnieniem. Za frekwencję na czacie.',
        (s) => s.best >= 16 && s.resets > 0,
      ],
      [
        'Wojdat.dev',
        'Ukończ 6 części Projektu klasy',
        'Trzecia klasa, pierwsza premiera. 67 ostrzeżeń, zero błędów. Ksawery przespał napisy końcowe.',
        (s) => W.projectCount(s) === W.project.length,
      ],
    ].map(([name, place, line, open], i) => ({ id: W.forms.length + i, name, place, line, open }));
    W.costume = (id) => W.forms[id] || W.secrets[id - W.forms.length];
    W.wearable = (s, id) =>
      Number.isInteger(id) && id >= 0 && (id <= s.best || !!W.secrets[id - W.forms.length]?.open(s));
    W.avatar = (i, l = 0, mood = 0) => {
      if (i === 9) return 18 + mood;
      if (i === 10) return l >= 10 ? 27 : 26;
      const stage = l >= 50 ? 3 : l >= 25 ? 2 : l >= 10 ? 1 : 0;
      if (i === 1) return [1, 9, 10, 11][stage];
      if (i === 2) return [24, 25, 22, 23][stage];
      return i;
    };
    W.metrics.chats = 'Odpowiedzi na czacie';
    W.metrics.skins = 'Sekretne stroje';
    W.badges.push(
      ['chats', 1, 'Jestem online', 'chat'],
      ['chats', 17, 'Zawsze odpisuje', 'chat'],
      ['skins', 1, 'Własny styl', 'glasses'],
      ['skins', 4, 'Cztery oblicza', 'crown']
    );
  })(globalThis.WC);
  