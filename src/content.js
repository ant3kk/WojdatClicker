/* Kolejność identyfikatorów jest częścią formatu zapisu. */
(function (W) {
    'use strict';
    // Wydanie jednoplikowe podmienia tę funkcję na odczyt osadzonych zasobów.
    W.url = W.url || ((path) => path);
    // nazwa, cena awansu, miejsce, tekst przy awansie
    W.forms = [
      ['Wojdat z ławki', 0, 'Sala 213', 'Telefon na 1%. Ambicje na 100%.'],
      ['Pełne skupienie', 15, 'Ostatnia ławka', 'Opaska sportowa założona. Rusza się wyłącznie kciuk.'],
      [
        'Mewing na przerwie',
        260,
        'Szafki',
        'Wojdat milczy od 7:55. Pani myśli, że przygotował się do odpowiedzi.',
      ],
      ['Rizz w autobusie', 4800, 'Linia 67', 'Skasował bilet. Kasownik poprosił o autograf.'],
      ['Prezes sklepiku', 75000, 'Sklepik szkolny', 'Kupił ostatnią drożdżówkę. Wraz z lokalem.'],
      ['Sigma na WF-ie', 640000, 'Sala gimnastyczna', 'Zrobił jedną pompkę. Szkoła przesunęła się o piętro.'],
      ['Wojdat.exe', 4000000, 'Informatyka', 'Podłączył się do Wi-Fi samą linią żuchwy. Ping ujemny.'],
      ['Król osiedla', 24000000, 'Między blokami', 'Wszystkie domofony mają teraz jeden przycisk. W.'],
      [
        'Złoty gigachad',
        114000000,
        'Świątynia aury',
        'Zbroja z czystego złota. W kieszeni nadal paragon za hot doga.',
      ],
      ['Władca aury', 450000000, 'Szczyt formy', 'Burza? Spokojnie, Wojdat zdjął bluzę przez głowę.'],
      [
        'Cyberżuchwa',
        1700000000,
        'Neonowe miasto',
        'Aktualizacja szczęki wymagała ponownego uruchomienia miasta.',
      ],
      ['Lodowate spojrzenie', 6000000000, 'Pałac lodu', 'Spojrzał na dziennik. Oceny zamrożone do czerwca.'],
      ['GigaWojdat', 21000000000, 'Poza skalą', 'Zabrał tyle aury, że zabrakło jej dla kolorów.'],
      ['Odlot na orbitę', 75000000000, 'Księżyc', 'Spóźnił się na autobus. Poleciał na skróty.'],
      [
        'Ognisty flex',
        240000000000,
        'Ponad chmurami',
        'Temperatura kciuka przekroczyła normę. Telefon piecze tosty.',
      ],
      [
        'Kosmiczny brainrot',
        800000000000,
        'Droga Mleczna',
        'Wysłał „kto na boisko?” na grupę lokalną. Odpisały trzy galaktyki.',
      ],
      [
        'Absolutny gigachad',
        2800000000000,
        'Znowu sala 213',
        'Wrócił do ławki z mocą wszechświata. Dzwonek był dwie minuty temu.',
      ],
    ].map(([name, cost, place, line], id) => ({ id, name, cost, place, line }));
  
    W.items = [
      [
        'Wojdat',
        15,
        0,
        'forma',
        'Każdy awans zmienia wygląd i wzmacnia kliki oraz dochód całej ekipy. Formy kupujesz pojedynczo.',
        'Zaraz, tylko skończę level.',
      ],
      [
        'Żeberko Gen',
        30,
        2,
        'idle',
        'Zbiera monety nawet z telefonem schowanym pod ławką.',
        'To nie ściąga, to synchronizacja w chmurze.',
      ],
      [
        'Antek',
        80,
        5,
        'tap',
        'Programista z trzeciej klasy ZST w Radomiu. W pracowni pisze kod, po lekcjach gra na basie. Każdy poziom wzmacnia kliki Wojdata.',
        'Cztery struny, trzy klasy, dwa błędy. U mnie działa.',
      ],
      [
        'Gołąb z rynku',
        120,
        8,
        'idle',
        'Wraca z drobnymi. Jako towarzysz zwiększa dochód na sekundę o 30%.',
        'Gruchu gruchu. Przelew poszedł.',
      ],
      [
        'Kot dyrektora',
        450,
        20,
        'tap',
        'Łapie monety w locie. Jako towarzysz wzmacnia kliknięcia o 25%.',
        'Na zebraniu rodziców śpi w pierwszym rzędzie.',
      ],
      [
        'Smok z plecaka',
        1500,
        100,
        'idle',
        'Wytapia monety z suwaków. Jako towarzysz podnosi mnożnik combo o 1.',
        'Zjadł pracę domową. Tym razem serio.',
      ],
      [
        'Pancerny ekran',
        300,
        25,
        'multTap',
        'Każdy poziom dodaje 25% bazowej mocy kliknięć.',
        'Pękła podłoga. Telefon cały.',
      ],
      [
        'Szkolne Wi-Fi',
        600,
        50,
        'multIdle',
        'Każdy poziom dodaje 50% bazowej produkcji na sekundę.',
        'Pełny zasięg nawet za salą od fizyki.',
      ],
      [
        'Długa przerwa',
        2000,
        2,
        'time',
        'Każdy poziom wydłuża kolejne combo o 2 sekundy. Maksymalnie 10 poziomów.',
        'Dzwonek sprawdził plan i poszedł do domu.',
      ],
      [
        'Ksawery',
        160,
        6,
        'ks',
        'Kserko z Południa. Kiedy śpi, ładuje ksero. Kiedy się budzi, wzmacnia kliki i robi kopie.',
        'Tylko mnie obudźcie na Południu. Albo za pięć minut.',
      ],
      [
        'Szymon',
        360,
        0.2,
        'combo',
        'Szynek zna wszystkie skróty po nocnym Radomiu. Każdy poziom zwiększa mnożnik combo o 0,2. Na 25. poziomie to dodatkowe 5 do mnożnika.',
        'Tędy jest szybciej. Też dojdziemy jutro, ale szybciej.',
      ],
    ].map(([name, price, effect, type, bio, line], id) => ({ id, name, price, effect, type, bio, line }));
  
    // Ksawery jest dziesiątą pozycją w zapisie. W sklepie należy do pierwszej zakładki.
    W.crew = [0, 1, 2, 9, 10];
    W.groups = [W.crew, [3, 4, 5], [6, 7, 8]];
    W.moods = ['Południowski Śpioszek', 'Południowski Gniewek'];
    W.trials = [
      [
        'Gorąca aura',
        'Sprint Wojdata',
        'Zdobądź formę 8 w czasie do 6 minut i 7 sekund. Czas biegnie od pierwszego kliku lub zakupu, również poza grą.',
      ],
      [
        'Terminal Gena',
        'Oszczędny kciuk',
        'Zdobądź formę 8 w najwyżej 67 kliknięciach Wojdata. Przydadzą się dochód Gena, minigry i dzwonki.',
      ],
      [
        'Nocna linia',
        'Tylko ekipa',
        'Zdobądź formę 8 bez kupowania petów i gadżetów. Możesz korzystać z talentów i mocy ekipy.',
      ],
    ];
    W.powers = [
      ['Mewing MAX', 'Potrójna moc klików przez 10 sekund. Łączy się z combo i krytykami.'],
      ['Kopia w chmurze', 'Od razu otrzymujesz 45 sekund dochodu automatycznego.'],
      ['Basowe solo', 'Następne 21 kliknięć to gwarantowane krytyki ×3. Bez limitu czasu.'],
      [
        'Turbo Ksero',
        'Włącz Gniewek i od razu ustaw zapas na 67 kopii. Każda kopia podwaja jeden klik, także w combo.',
      ],
      [
        'Nocny Radom',
        'Uruchom combo na 20 sekund albo przedłuż trwające o 20 sekund. Liczą się premie Szynka i smoka.',
      ],
    ];
    W.petPerks = ['+30% do zarobków na sekundę', '+25% do kliknięć', '+1 do mnożnika combo'];
    W.trips = [
      ['Ksero na parterze', 90, 1, 'printer'],
      ['Runda po mieście', 600, 2, 'bus'],
      ['Wycieczka klasowa', 3600, 4, 'bag'],
    ];
    W.stickers = [
      ['Przepustka do sklepiku', 'key'],
      ['Trójkątna drożdżówka', 'pizza'],
      ['Pad od informatyki', 'pad'],
      ['Głośnik z szatni', 'music'],
      ['Złoty kabel', 'bolt'],
      ['Korona dyżurnego', 'crown'],
      ['Zeszyt do wszystkiego', 'book'],
      ['Okulary +10 do rizzu', 'glasses'],
      ['Piątka z plusem', 'grade'],
      ['Ostatni autobus', 'bus'],
      ['Dzwonek bez pokrycia', 'bell'],
      ['Puchar osiedla', 'cup'],
    ];
    W.talents = [
      ['Kciuk ze stali', 'cursor', '+30% do kliknięć', 10],
      ['Etat u Gena', 'clock', '+40% do dochodu na sekundę', 10],
      ['Mniej spiny', 'fire', '−2 kliki do aktywacji combo', 5],
      ['Szczęśliwy numerek', 'star', '+2 p.p. szansy na krytyk', 8],
      ['Nocna zmiana', 'moon', '+2 godz. dochodu offline', 5],
      ['Zapas na start', 'coin', 'Darmowe monety na starcie semestru', 5],
    ];
    W.startMoney = [0, 250, 1500, 10000, 70000, 350000];
    W.games = [
      {
        name: 'Łap dzwonek',
        icon: 'bell',
        tag: 'Refleks',
        goal: 300,
        max: 500,
        rules:
          'Zatrzymaj znacznik w kolorowym polu. Złoty środek daje 100 pkt, strefa obok 60. Masz pięć prób.',
        caption: 'Kanapa należy do nas',
        line: 'Żeberko Gen: „Siedzimy tu od pierwszej lekcji”. Wojdat: „A która teraz?”. Antek: „Środa”.',
      },
      {
        name: 'Pary Gena',
        icon: 'copy',
        tag: 'Pamięć',
        goal: 850,
        max: 1200,
        rules:
          'Na starcie masz 4 sekundy na zapamiętanie układu. Znajdź sześć par. Każda pomyłka kosztuje 50 pkt. Spokojnie, nie ma limitu czasu.',
        caption: 'Kontrola biletów',
        line: 'Żeberko Gen znalazł parę identycznych biletów. Jeden wczorajszy. Drugi też.',
      },
      {
        name: 'Kurs po drobne',
        icon: 'bus',
        tag: 'Zręczność',
        goal: 350,
        max: 580,
        rules:
          'Steruj plecakiem strzałkami, przyciskami lub dotknij pasa. Moneta daje 20 pkt, gwiazdka 50, budzik zabiera 30. Złap 24 spadające przedmioty albo ich unikaj.',
        caption: 'Gołębia giełda',
        line: 'Szynek kupił bułkę. Gołąb przeliczył okruchy. Wojdat dostał pakiet większościowy.',
      },
      {
        name: 'Szyfr Wojtyły',
        icon: 'grid',
        tag: 'Logika',
        goal: 800,
        max: 1200,
        rules:
          'Zapal wszystkie pola. Każde dotknięcie przełącza wybrane pole i jego sąsiadów w pionie i poziomie. Masz dowolnie dużo czasu. Każdy ruch powyżej pięciu i każda podpowiedź kosztują 50 pkt.',
        caption: 'Noc na dachu',
        line: 'Na czacie padło „gg”. Nad osiedlem wystrzeliły fajerwerki. Nikt nie pamięta, kto wygrał.',
      },
      {
        name: 'Ekspres na Południe',
        icon: 'moon',
        tag: 'Sekwencje',
        goal: 600,
        max: 1000,
        rules:
          'Obserwuj Ksawerego. Powtórz jego nastroje w tej samej kolejności przyciskami lub klawiszami A i L. Masz pięć rund. Każda jest warta 200 pkt. Pomyłka lub powtórka pokazu kosztuje 50 pkt w tej rundzie.',
        caption: 'Jeszcze pięć minut',
        line: '„Obudźcie mnie na Południu”. Dojechali o 11:58, więc Wojdat pozwolił mu jeszcze dwie minuty pospać.',
      },
      {
        name: 'Kod Antka',
        icon: 'code',
        tag: 'JavaScript',
        goal: 800,
        max: 1200,
        rules:
          'Odczytaj wynik sześciu programów Antka. Kliknij odpowiedź albo naciśnij 1, 2 lub 3. Trafisz za pierwszym razem, masz 200 pkt. Za drugim 100. Po dwóch błędach poznasz rozwiązanie. Czytaj we własnym tempie.',
        caption: 'Bas po lekcjach',
        line: 'Kod wysłany. Antek podpiął bas do wzmacniacza. Ksawery otworzył jedno oko. Dawno nie było takiego bisu na Południu.',
      },
      {
        name: 'Nocny spacer',
        icon: 'moon',
        tag: 'Trasa Szynka',
        goal: 600,
        max: 900,
        rules:
          'Przejdź z Szynkiem przez trzy plansze. Zbierz wszystkie gwiazdki i dotrzyj do autobusu. Dotknij sąsiedniego pola albo użyj strzałek lub WASD. Masz po 300 pkt za trasę. Każdy ruch ponad najkrótszą trasę kosztuje 25 pkt, a podpowiedź 50.',
        caption: 'Radom po zmroku',
        line: 'Szynek mówił, że zna skrót na przystanek. Autobus zdążył zrobić pętlę i zabrał ich z miejsca, z którego wyszli.',
      },
    ];
    // Wojtyła wpada gościnnie. Dawny slot bonusu do klików obsługuje teraz Antek.
    W.visits = [
      [
        'Projekt z pierwszej klasy',
        'Siema, znalazłem nasz pierwszy projekt. Wy już w trzeciej, a on dalej się kompiluje.',
        'Spróbuj zamknąć nawias.',
      ],
      [
        'Dawne hasło',
        'Kto zmienił nazwę grupy z „1. klasa” na „3. klasa”? Nie zdążyłem nawet odpisać.',
        'Odpisujesz w czasie liniowym.',
      ],
      [
        'Zaginiony plik',
        'Macie jeszcze plik final_final_serio.zip? U mnie jest tylko projekt (67).',
        'Skąd masz najnowszą wersję?',
      ],
      [
        'Zjazd ekipy',
        'Przyjechałem na pięć minut. Kanapa przy schodach jeszcze stoi?',
        'Jasne. Ksawery pilnuje jej przez sen.',
      ],
    ];
    W.guestAvatar = (visits) => [2, 12, 13, 14][visits % 4];
    W.banter = [
      [
        'Nie przerywam mewingu nawet przy odpowiedzi ustnej.',
        'Kto mi wysłał pracę domową jako plik .exe?',
        'W telefonie 2%, w oczach sigma.',
        'Plus sto aury. Minus autobus.',
        'Czy w dzienniku jest już tryb ciemny?',
        'To mój ostatni klik. Serio.',
      ],
      [
        'Zrobiłem kopię zapasową kanapki.',
        'Ping mniejszy niż frekwencja.',
        'Odpisałem „XD” i projekt zaliczony.',
        'Znam skrót. Przez ustawienia.',
        'Dzisiaj grinduję usprawiedliwienia.',
      ],
      [
        'Gen, kto wrzucił 67 plików o nazwie final?',
        'Kserko przespał kompilację i całe zajęcia.',
        'Jak jest za cicho, podbijam bas.',
        'Radom. Trzecia klasa. Nadal witamy świat.',
        'U mnie działa. Wysyłam swój komputer.',
      ],
      [
        'Nie śpię. Kopiuję sen do schowka.',
        'Kto mi zmienił dzwonek na dźwięk drukarki?',
        'Jeszcze pięć minut. Takich kolejowych.',
        'Bilet kupiłem na Południe. Jest 11:59.',
        'Ksero nie ma tuszu, ale ma aurę.',
        'Gniewek ładuje się szybciej niż mój telefon.',
      ],
      [
        'Znam skrót. Zajmie nam tylko dwa razy dłużej.',
        'Antek, ten bas słychać na całym Żeromskiego.',
        'Na mapie to pięć minut. W realu dwa combo.',
        'Radom po zmroku ma włączony tryb RTX.',
        'Kserko przespał własny przystanek. Znów.',
      ],
    ];
    W.daily = [
      ['clicks', 120, 'Kliknij Wojdata 120 razy'],
      ['buys', 15, 'Kup 15 poziomów ulepszeń'],
      ['bells', 2, 'Złap 2 złote dzwonki'],
      ['games', 2, 'Ukończ 2 minigry'],
      ['trips', 1, 'Odbierz łup z wyprawy'],
      ['combos', 4, 'Rozkręć 4 combo'],
      ['crits', 6, 'Traf 6 krytyków'],
    ];
    W.missions = [
      ['clicks', 20, 'Kliknij Wojdata 20 razy', 25],
      ['best', 1, 'Zdobądź pierwszą formę', 30],
      ['buys', 3, 'Kup łącznie 3 poziomy', 50],
      ['clicks', 55, 'Kliknij Wojdata 55 razy', 90],
      ['best', 2, 'Odblokuj mewing', 150],
      ['earned', 1000, 'Zarób łącznie 1 tys. monet', 220],
      ['buys', 12, 'Kup łącznie 12 poziomów', 300],
      ['clicks', 125, 'Kliknij Wojdata 125 razy', 400],
      ['best', 4, 'Zostań prezesem sklepiku', 1200],
      ['buys', 30, 'Kup łącznie 30 poziomów', 3500],
      ['best', 5, 'Odblokuj formę z WF-u', 12000],
      ['earned', 500000, 'Zarób łącznie 500 tys. monet', 30000],
      ['best', 7, 'Zostań królem osiedla', 300000],
      ['buys', 100, 'Kup łącznie 100 poziomów', 500000],
      ['best', 8, 'Zdobądź złotą zbroję', 1500000],
    ];
    W.badges = [
      ['clicks', 1, 'Pierwszy klik', 'cursor'],
      ['clicks', 100, 'Kciuk w formie', 'cursor'],
      ['clicks', 1000, 'Tysiąc powodów', 'cursor'],
      ['clicks', 10000, 'Legenda dotyku', 'cursor'],
      ['earned', 1000, 'Pierwszy tysiąc', 'coin'],
      ['earned', 1e6, 'Milioner', 'coin'],
      ['earned', 1e9, 'Budżet szkoły', 'coin'],
      ['earned', 1e12, 'Wykupione miasto', 'coin'],
      ['buys', 25, 'Stały klient', 'bag'],
      ['buys', 200, 'Hurtownik', 'bag'],
      ['best', 2, 'Linia żuchwy', 'glasses'],
      ['best', 4, 'Prezes', 'glasses'],
      ['best', 8, 'Złoty okres', 'crown'],
      ['best', 12, 'Bez filtra', 'crown'],
      ['best', 16, 'Aura absolutna', 'crown'],
      ['combos', 1, 'Iskra', 'fire'],
      ['combos', 25, 'Długi weekend', 'fire'],
      ['combos', 100, 'Przegrzanie', 'fire'],
      ['crits', 67, 'Sześć siedem', 'bolt'],
      ['crits', 500, 'Trafione w punkt', 'bolt'],
      ['bells', 1, 'Przerwa!', 'bell'],
      ['bells', 25, 'Dzwonnik', 'bell'],
      ['pets', 3, 'Cała ferajna', 'paw'],
      ['trips', 5, 'Przewodnik', 'bus'],
      ['trips', 25, 'Wycieczkowicz', 'bus'],
      ['stickers', 12, 'Album kompletny', 'book'],
      ['games', 1, 'Gracz', 'pad'],
      ['games', 15, 'Salonowy wyjadacz', 'pad'],
      ['cards', 4, 'Pocztówki z przerwy', 'copy'],
      ['perfect', 1, 'Perfekcja', 'cup'],
      ['perfect', 4, 'Arcymistrz', 'cup'],
      ['days', 1, 'Plan wykonany', 'grade'],
      ['days', 7, 'Tydzień pracy', 'grade'],
      ['resets', 1, 'Nowy semestr', 'star'],
      ['resets', 5, 'Wieczny uczeń', 'star'],
      ['stars', 55, 'Gwiazda szkoły', 'star'],
    ];
    W.badges.push(
      ['casts', 1, 'Pierwsza aura', 'bolt'],
      ['casters', 3, 'Zgrane trio', 'people'],
      ['casts', 21, 'Pełna bateria', 'bolt'],
      ['casts', 67, 'Mózg na turbo', 'fire']
    );
    W.badges.push(
      ['ksBest', 1, 'Kserko z Południa', 'moon'],
      ['ksBest', 25, 'Karnet na drzemki', 'bus'],
      ['copied', 1, 'Kopia zapasowa', 'copy'],
      ['copied', 67, 'Południowski Gniewek', 'fire'],
      ['switches', 10, 'Pięć minutek', 'clock'],
      ['casters', 4, 'Zgrana czwórka', 'people']
    );
    W.badges.push(
      ['visits', 1, 'Wojtyła jest online', 'chat'],
      ['visits', 4, 'Zjazd po latach', 'people'],
      ['codeScore', 800, 'U mnie działa', 'code'],
      ['codeScore', 1200, 'Zero błędów', 'grade'],
      ['cards', 6, 'Sześć kartek', 'card']
    );
    W.badges.push(
      ['casters', 5, 'Komplet ekipy', 'people'],
      ['night', 1, 'Nocny Radom', 'moon'],
      ['night', 10, 'Nocny marek', 'star']
    );
    W.badges.push(['walkScore', 900, 'Znam skrót', 'bus'], ['cards', 7, 'Poczta radomska', 'card']);
    W.metrics = {
      walkScore: 'Punkty w Nocnym spacerze',
      night: 'Użycia mocy Szynka',
      visits: 'Spotkania z Wojtyłą',
      codeScore: 'Punkty w Kodzie Antka',
      ksBest: 'Najwyższy poziom Ksawerego',
      copied: 'Skopiowane kliki',
      switches: 'Zmiany nastroju',
      casts: 'Użycia mocy',
      casters: 'Użyte rodzaje mocy',
      clicks: 'Kliknięcia',
      earned: 'Zarobione monety',
      buys: 'Kupione poziomy',
      best: 'Najwyższa forma',
      combos: 'Combo',
      crits: 'Krytyki',
      bells: 'Dzwonki',
      pets: 'Odkryte pety',
      trips: 'Wyprawy',
      stickers: 'Naklejki',
      games: 'Ukończone minigry',
      cards: 'Pocztówki',
      perfect: 'Minigry z maks. wynikiem',
      days: 'Komplety zadań dnia',
      resets: 'Nowe semestry',
      stars: 'Zdobyte gwiazdki',
    };
  })((globalThis.WC = globalThis.WC || {}));
  