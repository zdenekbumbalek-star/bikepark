/* Obsah bikeparku – úlohy pro jednotlivé traily.
   Nový trail = nový klíč (L, M, P, S, V, Z) se stejnou strukturou jako B.
   slova: t = 'v' vyjmenované (+ mean, fam), 'p' příbuzné (+ r = kořen), 'j' jiné slovo s i
          m = slovo s jednou mezerou "_" na místě i/y (bez m se slovo nepoužije v Pumptracku)
   vety:  s = věta s jednou mezerou "_", c = správné písmeno (i, í, y, ý), why = krátké vysvětlení
   chytaky: [dvojice, vysvětlení] */
window.OBSAH = {
  B: {
    nazev: 'Bukový trail',
    slova: [
      {w:'být',t:'v',mean:'existovat, nacházet se někde',fam:'byl, bytost, zbytek, zbytečný, dobýt, živobytí'},
      {w:'bydlit',m:'b_dlit',t:'v',mean:'mít někde svůj domov',fam:'bydliště, bydlení, obydlí'},
      {w:'obyvatel',m:'ob_vatel',t:'v',mean:'člověk, který někde bydlí',fam:'obyvatelstvo, obývat, obývák'},
      {w:'byt',t:'v',mean:'místo k bydlení v domě',fam:'bytový, bytovka'},
      {w:'příbytek',m:'příb_tek',t:'v',mean:'obydlí, kde někdo žije – i zvíře',fam:'přebývat'},
      {w:'nábytek',m:'náb_tek',t:'v',mean:'stoly, židle, skříně a postele',fam:'nábytkový, nábytkář'},
      {w:'dobytek',m:'dob_tek',t:'v',mean:'krávy, býci a další chovaná zvířata',fam:'dobytče, dobytčí'},
      {w:'obyčej',m:'ob_čej',t:'v',mean:'zvyk, tradice',fam:'obyčejný, obyčejně'},
      {w:'bystrý',m:'b_strý',t:'v',mean:'chytrý, rychle chápe; rychle tekoucí',fam:'bystrost, bystřina, bystře'},
      {w:'bylina',m:'b_lina',t:'v',mean:'léčivá nebo voňavá rostlina',fam:'bylinka, bylinkový, býlí'},
      {w:'kobyla',m:'kob_la',t:'v',mean:'samice koně',fam:'kobylka, kobylí'},
      {w:'býk',m:'b_k',t:'v',mean:'samec krávy',fam:'býček, býčí'},
      {w:'Přibyslav',m:'Přib_slav',t:'v',mean:'město na Vysočině',fam:'přibyslavský'},
      {w:'bydliště',m:'b_dliště',t:'p',r:'bydlit'},
      {w:'obydlí',m:'ob_dlí',t:'p',r:'bydlit'},
      {w:'obývák',m:'ob_vák',t:'p',r:'obyvatel'},
      {w:'zbytek',m:'zb_tek',t:'p',r:'být'},
      {w:'zbytečný',m:'zb_tečný',t:'p',r:'být'},
      {w:'bytost',m:'b_tost',t:'p',r:'být'},
      {w:'bytový',m:'b_tový',t:'p',r:'byt'},
      {w:'nábytkový',m:'náb_tkový',t:'p',r:'nábytek'},
      {w:'dobytčí',m:'dob_tčí',t:'p',r:'dobytek'},
      {w:'obyčejný',m:'ob_čejný',t:'p',r:'obyčej'},
      {w:'bystrost',m:'b_strost',t:'p',r:'bystrý'},
      {w:'bystřina',m:'b_střina',t:'p',r:'bystrý'},
      {w:'bylinkový',m:'b_linkový',t:'p',r:'bylina'},
      {w:'kobylka',m:'kob_lka',t:'p',r:'kobyla'},
      {w:'býčí',m:'b_čí',t:'p',r:'býk'},
      {w:'bílý',m:'b_lý',t:'j'},
      {w:'bitva',m:'b_tva',t:'j'},
      {w:'babička',m:'bab_čka',t:'j'},
      {w:'bič',m:'b_č',t:'j'},
      {w:'obilí',m:'ob_lí',t:'j'},
      {w:'bicykl',m:'b_cykl',t:'j'},
      {w:'bizon',m:'b_zon',t:'j'},
      {w:'bílek',m:'b_lek',t:'j'},
      {w:'bistro',m:'b_stro',t:'j'}
    ],
    vety: [
      {s:'Po skoku do louže jsem b_l celý od bahna.',c:'y',why:'byl – tvar slovesa být'},
      {s:'Můj kamarád Ondra b_dlí hned u bikeparku.',c:'y',why:'bydlí – vyjmenované slovo bydlit'},
      {s:'Na louce vedle trati se pásl dob_tek.',c:'y',why:'dobytek – vyjmenované slovo'},
      {s:'Kolem trailu voní léčivé b_linky.',c:'y',why:'bylinky – příbuzné se slovem bylina'},
      {s:'Můj nový dres je celý b_lý.',c:'í',why:'bílý – není vyjmenované ani příbuzné'},
      {s:'Větev mě na sjezdu švihla jako b_č.',c:'i',why:'bič – není vyjmenované slovo'},
      {s:'Po jízdě mi v láhvi zb_l jen kousek vody.',c:'y',why:'zbyl – příbuzné se slovem být'},
      {s:'U cesty se pásla kob_la s hříbětem.',c:'y',why:'kobyla – vyjmenované slovo'},
      {s:'Na trailu musíš být b_strý a rychle se rozhodnout.',c:'y',why:'bystrý – vyjmenované slovo'},
      {s:'V ohradě u trati stál mohutný b_k.',c:'ý',why:'býk – vyjmenované slovo'},
      {s:'Kluci se o místo na rampě b_li, ale trenér je zastavil.',c:'i',why:'bili – od slovesa bít (mlátit)'},
      {s:'V našem b_tě visí kolo na zdi.',c:'y',why:'bytě – vyjmenované slovo byt'},
      {s:'Je naším ob_čejem jezdit v neděli na trail.',c:'y',why:'obyčejem – vyjmenované slovo obyčej'},
      {s:'Ob_vatelé vesnice nám fandili u cíle.',c:'y',why:'obyvatelé – vyjmenované slovo obyvatel'},
      {s:'Přes pole s ob_lím se na kole nejezdí.',c:'i',why:'obilím – není vyjmenované slovo'},
      {s:'Dědův starý b_cykl stojí v garáži.',c:'i',why:'bicykl – slovo cizího původu, píše se i'},
      {s:'Do garáže jsme koupili nový náb_tek a stojan na kola.',c:'y',why:'nábytek – vyjmenované slovo'},
      {s:'V trávě u dropu cvrlikala kob_lka.',c:'y',why:'kobylka – příbuzné se slovem kobyla'},
      {s:'Na kole jsme dojeli až do Přib_slavi.',c:'y',why:'Přibyslavi – vyjmenované slovo Přibyslav'},
      {s:'Na konci trati mi už nezb_la žádná síla.',c:'y',why:'nezbyla – příbuzné se slovem být'}
    ],
    chytaky: [
      ['být × bít','Chci být rychlý. × Nesmíš bít psa (bít = mlátit).'],
      ['byli × bili','Byli jsme na trailu. × Kluci se bili.'],
      ['bystrý × bistro','Bystrý jezdec. × Svačina v bistru (cizí slovo).'],
      ['býlí × bílý','Býlí je plevel (od bylina). × Bílý dres.']
    ]
  }
};
