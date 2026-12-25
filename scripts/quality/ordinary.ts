/** Ordinary chat sentences, all made up, that a variant must leave alone. Thirty each, written close to what it looks for. */

const lines = (text: string): string[] => text.trim().split('\n').map((line) => line.trim());

export const ORDINARY: Record<string, string[]> = {
  'phonetic-english': lines(`
    he finally found the key behind the door
    we watched the final yesterday and it was great
    I am trying to beat this boss since this morning
    she is about to win the whole tournament
    what are you doing with that sword
    this is probably the best round of the day
    we visited Wat Arun during our holiday in Bangkok
    the wat was full of people this morning
    I cooked a chicken wat with my mother yesterday
    Imma is my favorite singer in that band
    I really love Imma because her voice is so calm
    the old temple is called Wat Pho and it is huge
    that finale was better than the last season
    the water in this game looks amazing
    how many watts does your new power supply have
    you should watch the replay before the next match
    the immature kid keeps shouting in the microphone
    I will try the new weapon after this round
    we are going to need more healing potions here
    she tried to explain the rules but nobody listened
    my sister works at a hospital near the river
    the boat was about to leave when we arrived
    this trailer is polished but the story is weak
    he promised a new video for the end of the week
    can you turn the music down a little please
    there is a problem with the sound of the stream
    I bought the same keyboard last year and it still works
    Imma teaches the new players every single week
    thank you for the stream and have a good night
    my favorite part was the jump over the bridge`),
  'abbreviations-es': lines(`
    no puedo jugar hoy porque tengo que trabajar
    también me gusta mucho la música de este juego
    por qué no pones la otra canción que te pedí
    el porqué de su derrota es muy sencillo
    mañana vamos a la playa con mis hermanos
    el equipo azul ganó la partida en el último minuto
    esa espada es mejor que la que tenías antes
    el autobús de TMB llega siempre tarde a la playa
    cuando termines la misión vuelve a la ciudad
    me duele la cabeza desde esta mañana
    la esquina del mapa está llena de enemigos
    esquiva el golpe y ataca por la espalda
    mi perro se durmió encima del teclado
    qué bonita quedó la nueva pantalla de inicio
    el tambor de la canción suena muy fuerte
    nadie esperaba ese final tan triste
    tenemos que comprar más pociones para el jefe
    la próxima semana empieza el torneo de verano
    gracias por el directo, nos vemos mañana
    el micrófono se escucha muy bajo hoy
    ese personaje siempre me ha parecido aburrido
    quiero aprender a cocinar como mi abuela
    está lloviendo mucho y no puedo salir de casa
    el árbitro se equivocó en la primera jugada
    tu hermana juega mejor que nosotros dos
    la batería del mando se terminó otra vez
    no entiendo las reglas de este minijuego
    subí la foto a mi cuenta @tmb y al grupo #xq
    vimos el video xq-tmb.com y nos gustó mucho a todos
    xq no juegas con el equipo azul esta noche hermano`),
  'abbreviations-pt': lines(`
    também quero jogar com vocês amanhã à noite
    hoje não vou conseguir terminar a missão
    agora ele precisa voltar para a cidade
    quando começar o campeonato me avisa por favor
    a verdade é que ninguém esperava esse final
    quem ganhou a partida de ontem à noite
    recebi uma mensagem do meu irmão ontem
    essa música é muito bonita, qual é o nome
    minha mãe fez um bolo de chocolate hoje
    o microfone está muito baixo, não consigo ouvir
    ele jogou muito bem, mas não ganhou a partida
    amanhã tenho prova de matemática e não estudei
    esse chefe é mais difícil do que o anterior
    a chuva não para desde ontem aqui na cidade
    vocês já viram o novo filme que saiu no cinema
    preciso comprar um teclado novo para trabalhar
    o meu cachorro dormiu em cima da cadeira
    a segunda fase é mais fácil do que a primeira
    obrigado pela transmissão, até amanhã pessoal
    não entendi as regras desse jogo de cartas
    a equipe azul está com muita vantagem hoje
    coloca aquela canção que você tocou ontem
    o juiz errou feio na primeira jogada do jogo
    a minha irmã joga melhor do que nós dois
    vou fazer café e já volto para assistir
    essa espada é melhor do que a outra que você tinha
    o agricultor vendeu o cavalo para o vizinho
    segue lá a página @hj e usa a tag #vdd pessoal
    ele não conseguiu abrir o site agr.com ontem à noite
    a loja vai fechar mais cedo por causa do feriado`),
  'abbreviations-fr': lines(`
    j'ai beaucoup aimé la fin de cette partie
    maintenant il faut retourner au village
    du coup on recommence la mission depuis le début
    ne t'inquiète pas, on va gagner la prochaine
    il est resté tranquille pendant tout le match
    j'ai reçu un message de mon frère hier soir
    je ne comprends pas les règles de ce jeu
    la musique est trop forte, baisse un peu le son
    demain je travaille tôt donc je vais dormir
    cette épée est meilleure que celle que tu avais
    le deuxième boss est plus difficile que le premier
    mon chien dort sur le clavier depuis ce matin
    il pleut depuis hier et je ne peux pas sortir
    merci pour le live, à demain tout le monde
    ma sœur joue mieux que nous deux réunis
    l'arbitre s'est trompé sur la première action
    on a perdu à cause de la dernière manche
    tu devrais changer de casque, on entend mal ta voix
    le tournoi commence la semaine prochaine
    je vais faire un café et je reviens regarder
    personne ne s'attendait à une fin aussi triste
    l'équipe bleue a pris une belle avance ce soir
    remets la chanson que tu as passée hier
    il a acheté une nouvelle manette pour jouer
    mon forfait MTN ne marche plus depuis ce soir
    la montagne est magnifique avec cette lumière
    le train de ce matin avait une heure de retard
    va voir la page @bcp et le mot clé #mtn si tu veux
    je n'arrive pas à ouvrir le site dcp.com depuis hier soir
    elle a préparé un gâteau au chocolat pour ce soir`),
  'abbreviations-pl': lines(`
    nie wiem kto wygrał wczorajszy mecz
    dzisiaj nie mogę grać, bo muszę pracować
    ta muzyka jest bardzo ładna, jaki to tytuł
    wczoraj oglądałem mecz razem z moim ojcem
    drugi boss jest trudniejszy niż pierwszy
    mój pies zasnął na klawiaturze dziś rano
    ten miecz jest lepszy niż poprzedni
    nikt się nie spodziewał takiego zakończenia
    musimy kupić więcej mikstur przed walką
    turniej zaczyna się w przyszłym tygodniu
    dziękuję za transmisję, do zobaczenia jutro
    mikrofon jest dzisiaj bardzo cichy
    nie rozumiem zasad tej gry karcianej
    od wczoraj pada deszcz i nie mogę wyjść z domu
    sędzia pomylił się w pierwszej akcji
    moja siostra gra lepiej niż my obaj
    idę zrobić kawę i zaraz wracam oglądać
    niebieska drużyna ma dzisiaj dużą przewagę
    włącz jeszcze raz tę piosenkę z wczoraj
    muszę kupić nową klawiaturę do pracy
    mama upiekła dziś ciasto czekoladowe
    przegraliśmy przez ostatnią rundę
    ten film był dłuższy, niż się spodziewałem
    zdobyliśmy tylko pięć punktów w tej rundzie
    bateria w padzie znowu się rozładowała
    jutro mam egzamin z matematyki i nic nie umiem
    ta postać zawsze wydawała mi się nudna
    zajrzyj na stronę @nwm i pod hasło #nwm jeszcze dzisiaj
    nie mogę otworzyć strony nwm.pl od wczoraj wieczorem
    sklep będzie dzisiaj zamknięty z powodu święta`),
  'abbreviations-tr': lines(`
    bugün oynayamam çünkü çalışmam gerekiyor
    bir şey sormak istiyorum ama kimse cevap vermiyor
    kardeşim geliyor ve birlikte oynayacağız
    annem diyor ki yemek hazır olmuş
    burada çok güzel şeyler oluyor bugün
    kankam yarın akşam bize gelecek
    dün akşam maçı babamla birlikte izledim
    bu kılıç öncekinden daha iyi görünüyor
    ikinci düşman birinciden daha zor
    köpeğim bu sabah klavyenin üstünde uyudu
    kimse böyle üzücü bir son beklemiyordu
    savaştan önce daha fazla iksir almalıyız
    turnuva gelecek hafta başlıyor arkadaşlar
    yayın için teşekkür ederim, yarın görüşürüz
    mikrofonun sesi bugün çok az geliyor
    bu kart oyununun kurallarını anlamıyorum
    dünden beri yağmur yağıyor, evden çıkamıyorum
    hakem ilk pozisyonda büyük bir hata yaptı
    kız kardeşim ikimizden de iyi oynuyor
    kahve yapıp hemen izlemeye döneceğim
    mavi takım bugün çok önde görünüyor
    dün çaldığın şarkıyı tekrar açar mısın
    iş için yeni bir klavye almam lazım
    annem bugün çikolatalı kek yaptı
    son tur yüzünden maçı kaybettik
    bu film beklediğimden daha uzun sürdü
    yarın matematik sınavım var ve hiç çalışmadım
    @knk sayfasına ve #amk etiketine bugün bakmayın arkadaşlar
    dünden beri knk.com sitesini açamıyorum arkadaşlar
    mağaza bayram yüzünden bugün erken kapanacak`),
  'abbreviations-nl': lines(`
    ik kan vandaag niet spelen omdat ik moet werken
    gewoon rustig blijven en de volgende ronde winnen
    waarom heb je die andere muziek niet aangezet
    volgens mij is de tweede baas moeilijker dan de eerste
    inderdaad, dat was een heel mooie wedstrijd
    ik ga sowieso morgen weer kijken naar de uitzending
    zijn nieuwe auto staat voor het huis van zijn ouders
    gisteren heb ik de wedstrijd met mijn vader gekeken
    mijn hond is op het toetsenbord in slaap gevallen
    niemand had zo'n verdrietig einde verwacht
    we moeten meer drankjes kopen voor het gevecht
    het toernooi begint volgende week al
    bedankt voor de uitzending en tot morgen allemaal
    het geluid van je microfoon is vandaag erg zacht
    ik begrijp de regels van dit kaartspel niet
    het regent al sinds gisteren en ik kan niet naar buiten
    de scheidsrechter maakte een fout in de eerste helft
    mijn zus speelt beter dan wij allebei
    ik ga even koffie zetten en kom zo terug
    het blauwe team staat vandaag ver voor
    speel dat liedje van gisteren nog een keer
    ik moet een nieuw toetsenbord kopen voor mijn werk
    de VGM van dit spel is echt heel mooi gemaakt
    we hebben verloren door de laatste ronde
    die film duurde langer dan ik had verwacht
    het water is veel te warm om in te zwemmen
    morgen heb ik een toets en ik heb niets geleerd
    kijk eens op de pagina @gwn en bij het woord #idd vandaag
    ik kan de website sws.nl sinds gisteren niet openen
    de winkel gaat vandaag eerder dicht door de feestdag`),
  'abbreviations-de': lines(`
    ich kann heute nicht spielen, weil ich arbeiten muss
    eigentlich wollte ich gestern früher schlafen gehen
    vielleicht gewinnen wir die nächste Runde
    eventuell komme ich morgen etwas später nach Hause
    gestern habe ich das Spiel mit meinem Vater gesehen
    der zweite Gegner ist schwerer als der erste
    mein Hund ist heute Morgen auf der Tastatur eingeschlafen
    niemand hat mit so einem traurigen Ende gerechnet
    wir müssen vor dem Kampf mehr Tränke kaufen
    das Turnier beginnt schon nächste Woche
    danke für den Stream und bis morgen zusammen
    dein Mikrofon ist heute wirklich sehr leise
    ich verstehe die Regeln von diesem Kartenspiel nicht
    es regnet seit gestern und ich kann nicht raus
    der Schiedsrichter hat sich beim ersten Tor geirrt
    meine Schwester spielt besser als wir beide
    ich mache kurz Kaffee und komme gleich wieder
    die blaue Mannschaft liegt heute weit vorne
    spiel bitte noch einmal das Lied von gestern
    ich brauche eine neue Tastatur für die Arbeit
    meine Mutter hat heute einen Kuchen gebacken
    wir haben wegen der letzten Runde verloren
    der Film war länger, als ich erwartet hatte
    die Musik ist zu laut, mach sie bitte leiser
    sein Eigentum liegt noch immer im alten Haus
    morgen schreibe ich eine Prüfung und kann nichts
    das Wetter soll am Wochenende besser werden
    schau mal auf der Seite @eig und unter #usw nach
    ich kann die Seite bzw.de seit gestern nicht öffnen
    der Laden schließt heute wegen des Feiertags früher`),
  'abbreviations-hu': lines(`
    ma nem tudok játszani, mert dolgoznom kell
    szerintem a második ellenfél nehezebb, mint az első
    tegnap apámmal együtt néztem meg a meccset
    a kutyám ma reggel elaludt a billentyűzeten
    senki sem számított ilyen szomorú befejezésre
    több italt kell vennünk a harc előtt
    a verseny már a jövő héten elkezdődik
    köszönöm az adást, holnap találkozunk
    ma nagyon halk a mikrofonod
    nem értem, hogyan működik ez a kártyajáték
    tegnap óta esik az eső, és nem tudok kimenni
    a bíró hibázott az első jelenetnél
    a nővérem jobban játszik, mint mi ketten
    főzök egy kávét, és mindjárt jövök vissza nézni
    a kék csapat ma nagyon vezet
    játszd le még egyszer a tegnapi dalt
    új billentyűzetet kell vennem a munkához
    anyám ma csokoládés süteményt sütött
    az utolsó kör miatt veszítettük el a játékot
    ez a film hosszabb volt, mint amire számítottam
    túl hangos a zene, halkítsd le egy kicsit
    holnap nehéz vizsgám lesz, és még nem tanultam
    ez a kard jobb, mint amit korábban használtál
    ez a szereplő mindig unalmasnak tűnt nekem
    a hétvégén végre szép idő lesz nálunk
    a szemem fáj, mert egész nap a képernyőt néztem
    a barátom új autót vett a múlt héten
    nézd meg még ma a @sztem oldalt és a #sztem szót
    tegnap este óta nem tudom megnyitni az sztem.hu oldalt
    a bolt ma korábban zár az ünnep miatt`),
  // Lines too short for anybody to name their language: the only ones it looks at.
  'abbreviations-own-word': lines(`
    NWM radar
    BCP plan ok
    GWN hockey
    KNK motor
    DNV report
    gwen main
    gwen top
    nwn server
    bcc me
    usw 2024
    usw server
    bwz cup
    #bcp top frag
    gg #bcp
    gwn.com link
    nwm-900 jet
    bcp_ gg
    full combo
    top frag
    mega combo
    fps drop
    solo queue
    dnd stream
    dmg meta
    akm spray
    no lag
    afk bot
    usb mic
    slc combo
    main acc`),
  // Lines too short for anybody to name their language: the only ones it looks at.
  'abbreviations-channel-word': lines(`
    TMB bus
    TBM jet
    AMK bus
    tmb.com bus
    #tmb gg
    tbm-900 jet
    qnd_ gg
    tmnt combo
    qna stream
    mts pls
    tbh gg
    tbd gg
    vdo clip
    akm meta
    atm lol
    amp combo
    gl hf
    sus lobby
    obs lag
    cam lag
    dlc pack
    rtx on
    elo boost
    smurf acc
    360 no scope
    one tap
    perma ban
    loot box
    mini boss
    hype train`),
  'mixed-capitals': lines(`
    the new GTA is better than the last one
    he works for NASA and lives near the river
    I bought an RTX card and an SSD for my PC
    we play CS2 and LOL with the EU team tonight
    the FBI and the CIA are both in this movie
    this PC has 32 GB of RAM and two HDMI ports
    she said NO WAY and left the room
    that was a VERY good round my friend
    the USA and the UK play the final tomorrow
    my GTA RP server is down again tonight
    we need an MVP like him in our team
    the game runs at 60 FPS on my old laptop
    he plays on PS5 and I play on PC
    the UEFA final starts at nine tonight
    I think the NBA season starts next week
    mi hermano juega GTA RP todas las noches con amigos
    la NASA publicó una foto nueva de la luna ayer
    mi PC tiene 16 GB de RAM y funciona muy bien
    el partido de la NBA empieza muy tarde esta noche
    ese jugador es el MVP de la temporada, sin duda
    mon PC a 16 GO de RAM et il marche très bien
    la SNCF a encore annulé mon train de ce matin
    il joue à GTA RP tous les soirs avec ses amis
    le match de la NBA commence très tard ce soir
    mein PC hat 16 GB RAM und läuft noch sehr gut
    er arbeitet bei der NASA und wohnt am Fluss
    das Spiel läuft mit 60 FPS auf meinem alten Rechner
    meu PC tem 16 GB de RAM e funciona muito bem
    o jogo da NBA começa muito tarde hoje à noite
    ele joga GTA RP todas as noites com os amigos`),
  'stretched-words': lines(`
    good evening everyone, the stream looks great tonight
    this door is too loose and we will lose the round
    oh my goood that was a terrible idea
    thank goood you are finally here with us
    look at www.good.com before you buy anything
    nooo se me ha cortado el wifi otra vez esta noche
    pero nadie quiere jugar con nosotros esta noche
    la llave está en la mesa de la cocina
    ese carro es muy caro para nosotros dos
    creer en ti mismo es leer tu propia historia
    esse carro é muito caro para nós dois
    a nossa casa fica perto do mar e da praia
    o voo para o Rio sai amanhã de manhã
    ele não quer mais jogar com a gente hoje
    os meus pais creem que vai chover amanhã
    ma belle-mère arrive demain matin par le train
    elle a mangé une bonne pomme dans la cuisine
    nous allons tous à la plage cette semaine
    il a créée cette chanson pour sa meilleure amie
    cette année je travaille avec mon frère
    der See liegt nicht weit von unserem Haus
    die Schifffahrt auf dem Fluss beginnt im Sommer
    mein Bruder kann schon sehr gut schwimmen
    das Boot fährt heute Abend über den See
    der Kaffee ist leer, ich gehe schnell einkaufen
    saat kaçta başlıyor bu akşamki maç acaba
    hakkını vermek lazım, çok iyi oynadı bugün
    bu dikkat isteyen bir oyun, acele etmeyin
    şiir okumayı ve müzik dinlemeyi çok seviyorum
    maalesef bugün yayına katılamıyorum arkadaşlar`),
};
