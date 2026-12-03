/* Etapa 30. 11.–6. 12. 2026, 3. třída. Vlastní úlohy podle týdenního učiva (ne kopie pracovního listu). */
(function(){
  // písemné sčítání pod sebou
  const col = (nums) => { const w=Math.max(...nums.map(n=>String(n).length)), h=40+nums.length*34+40;
    const t=nums.map((n,i)=>`<text x="190" y="${48+i*34}" text-anchor="end" fill="#fff4f8" font-size="30" font-family="monospace" font-weight="700">${i===nums.length-1&&nums.length>1?'+ ':''}${n}</text>`).join('');
    return `<svg viewBox="0 0 300 ${h}" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="${h}" rx="14" fill="#3a2342"/>${t}<line x1="80" y1="${36+nums.length*34-18}" x2="200" y2="${36+nums.length*34-18}" stroke="#ffd23f" stroke-width="4"/><text x="190" y="${48+nums.length*34+4}" text-anchor="end" fill="#ffd23f" font-size="30" font-family="monospace" font-weight="800">?</text></svg>` };

  window.ETAPA = window.ETAPA || {};
  window.ETAPA['2026-49@3'] = {
    bonus: {etapa:10, list:5},
    topics: [
      { id:'cj', subj:'Čeština', name:'Být, nebo bít? (první slova po B)',
        tip:'BÝT znamená existovat, někde se nacházet nebo bydlet (byl jsem doma, bývá zima, bydlím) → píšeš y/ý. BÍT znamená tlouct, udeřit (bít do bubnu, hodiny bijí, srdce bije) → píšeš i/í. Zkus si říct: dá se místo toho říct „tlouct“? Pak je to BÍT. Pozor: zbýt, zbývat, zbytek patří k BÝT – zbytek je to, co ještě JE (zůstalo).',
        challenges: [
          { id:'koren', type:'koren', name:'Být, nebo bít?', sub:'Nejdřív urči, jestli jde o být, nebo bít, pak doplň i/y',
            roots:['být','bít'],
            items:[
              {m:'b_t nemocný',c:'ý',root:'být',why:'být – nacházet se v nějakém stavu'},
              {m:'b_t do bubnu',c:'í',root:'bít',why:'bít – tlouct do bubnu'},
              {m:'b_l jsem ve škole',c:'y',root:'být',why:'byl – od být (nacházet se)'},
              {m:'zvon b_l poledne',c:'i',root:'bít',why:'bil – od bít (zvon bije)'},
              {m:'b_dlíme v Praze',c:'y',root:'být',why:'bydlíme – bydlet, příbuzné s být'},
              {m:'srdce mi b_je',c:'i',root:'bít',why:'bije – od bít (srdce tluče)'},
              {m:'v zimě b_vá sníh',c:'ý',root:'být',why:'bývá – od být'},
              {m:'hodiny b_jí osm',c:'i',root:'bít',why:'bijí – od bít'},
              {m:'b_valý kamarád',c:'ý',root:'být',why:'bývalý – od být (kdo býval)'},
              {m:'kluci se b_li',c:'i',root:'bít',why:'bili se – od bít (prát se)'},
              {m:'nab_t baterku',c:'í',root:'bít',why:'nabít – od bít'},
              {m:'zb_tek dortu',c:'y',root:'být',why:'zbytek – od zbýt: zbytek je to, co ještě JE, co zůstalo → být'}
            ] },
          { id:'vety', type:'gap', name:'Věty s být a bít', sub:'Doplň i/y ve větě',
            items:[
              {s:'Na vystoupení jsem b_la moc nervózní.',c:'y',why:'byla – od být'},
              {s:'Bubeník b_l do bubnu do rytmu.',c:'i',why:'bil – od bít (tloukl)'},
              {s:'Moje kamarádka b_dlí blízko tanečního sálu.',c:'y',why:'bydlí – bydlet, příbuzné s být'},
              {s:'Nesmíme se b_t, jsme kamarádi.',c:'í',why:'bít se – prát se'},
              {s:'Na Mikuláše b_vá u nás veselo.',c:'ý',why:'bývá – od být'},
              {s:'Hodiny na věži b_ly šest.',c:'i',why:'bily – od bít (hodiny bijí)'},
              {s:'Srdce mi b_lo, když jsem šla na pódium.',c:'i',why:'bilo – od bít (srdce tluče)'},
              {s:'Zítra budeme b_t na zkoušce celý den.',c:'ý',why:'být – nacházet se'},
              {s:'Čert b_l metlou do podlahy.',c:'i',why:'bil – od bít (tloukl)'},
              {s:'Kdo b_l celý rok hodný, dostane dárek.',c:'y',why:'byl – od být'},
              {s:'Dědeček b_val tanečníkem v divadle.',c:'ý',why:'býval – od být'},
              {s:'Kovář b_je kladivem do podkovy.',c:'i',why:'bije – od bít (tluče)'}
            ] },
          { id:'chyba', type:'quiz', name:'Najdi chybu', sub:'Ve které větě je chyba?',
            items:[
              {q:'Ve které větě je chyba?',opts:['Bubeník byl do bubnu.','Včera jsem byla u babičky.','Kovář bil kladivem.','Na zahradě bylo bláto.'],a:0,why:'Bubeník BIL do bubnu – tloukl, tedy bít.'},
              {q:'Ve které větě je chyba?',opts:['Bidlíme v novém domě.','Zvony bijí na věži.','Kdo se bije, nemá kamarády.','V prosinci bývá zima.'],a:0,why:'BYDLÍME – bydlet je příbuzné s být, píšeme y.'},
              {q:'Ve které větě je chyba?',opts:['Hodiny bily dvanáct.','Mikuláš byl moc hodný.','Ve škole býval klid.','Čert bil celý černý.'],a:3,why:'Čert BYL celý černý – je to být (jaký byl).'},
              {q:'Ve které větě je chyba?',opts:['Srdce mi bylo radostí.','Byla jsem na tréninku.','Bratr bil do bubínku.','Bývalý trenér nás pozdravil.'],a:0,why:'Srdce BILO – tlouklo, tedy bít.'},
              {q:'Ve které větě je chyba?',opts:['Dneska bude bít krásně.','Tatínek bil hřebík do prkna.','Na koncertě byli všichni.','Bydlím u lesa.'],a:0,why:'Bude BÝT krásně – být, píšeme ý.'}
            ] }
        ] },
      { id:'mat', subj:'Matematika', name:'Písemné sčítání, násobilka a slovní úlohy',
        tip:'Písemně sčítáš odzadu: nejdřív jednotky, pak desítky. Když je součet 10 a víc, napíšeš jen jednotky a 1 si „pamatuješ“ do dalšího sloupce. U slovní úlohy si napiš, co víš, a co máš zjistit.',
        challenges: [
          { id:'scitani', type:'quiz', name:'Písemné sčítání', sub:'Sečti pod sebou (čísla do 100) – nezapomeň na přechod přes desítku',
            items:[
              {q:'Kolik je výsledek?',svg:col([34, 52]),opts:["86", "76", "96", "87"],a:0,why:'jednotky: 4+2=6; desítky: 3+5=8 → 86'},
              {q:'Kolik je výsledek?',svg:col([47, 26]),opts:["73", "63", "83", "74"],a:0,why:'jednotky: 7+6=13 → píšu 3, 1 si pamatuju; desítky: 4+2+1=7 → 73'},
              {q:'Kolik je výsledek?',svg:col([58, 37]),opts:["95", "85", "94", "96"],a:0,why:'jednotky: 8+7=15 → píšu 5, 1 si pamatuju; desítky: 5+3+1=9 → 95'},
              {q:'Kolik je výsledek?',svg:col([29, 46]),opts:["75", "65", "85", "76"],a:0,why:'jednotky: 9+6=15 → píšu 5, 1 si pamatuju; desítky: 2+4+1=7 → 75'},
              {q:'Kolik je výsledek?',svg:col([63, 28]),opts:["91", "81", "89", "92"],a:0,why:'jednotky: 3+8=11 → píšu 1, 1 si pamatuju; desítky: 6+2+1=9 → 91'},
              {q:'Kolik je výsledek?',svg:col([45, 55]),opts:["100", "90", "99", "95"],a:0,why:'jednotky: 5+5=10 → píšu 0, 1 si pamatuju; desítky: 4+5+1=10 → 100'},
              {q:'Kolik je výsledek?',svg:col([38, 19]),opts:["57", "47", "67", "58"],a:0,why:'jednotky: 8+9=17 → píšu 7, 1 si pamatuju; desítky: 3+1+1=5 → 57'},
              {q:'Kolik je výsledek?',svg:col([16, 23, 41]),opts:["80", "70", "90", "81"],a:0,why:'jednotky: 6+3+1=10 → píšu 0, 1 si pamatuju; desítky: 1+2+4+1=8 → 80'}
            ] },
          { id:'nasobilka', type:'quiz', name:'Násobilka', sub:'Rychle a přesně',
            items:[
              {q:'6 · 7 = ?',opts:['42','36','48','49'],a:0,why:'6 · 7 = 42'},
              {q:'8 · 4 = ?',opts:['32','28','36','24'],a:0,why:'8 · 4 = 32'},
              {q:'9 · 6 = ?',opts:['54','56','45','63'],a:0,why:'9 · 6 = 54'},
              {q:'7 · 7 = ?',opts:['49','42','56','47'],a:0,why:'7 · 7 = 49'},
              {q:'3 · 9 = ?',opts:['27','24','29','36'],a:0,why:'3 · 9 = 27'},
              {q:'8 · 8 = ?',opts:['64','56','72','68'],a:0,why:'8 · 8 = 64'},
              {q:'6 · 8 = ?',opts:['48','42','54','46'],a:0,why:'6 · 8 = 48'},
              {q:'9 · 4 = ?',opts:['36','32','27','45'],a:0,why:'9 · 4 = 36'},
              {q:'7 · 8 = ?',opts:['56','54','64','48'],a:0,why:'7 · 8 = 56'},
              {q:'5 · 9 = ?',opts:['45','40','54','35'],a:0,why:'5 · 9 = 45'}
            ] },
          { id:'slovni', type:'quiz', name:'Slovní úlohy', sub:'Přečti pozorně a spočítej',
            items:[
              {q:'Na adventním věnci jsou 4 svíčky. Kolik svíček je na 3 věncích?',opts:['12','7','16','10'],a:0,why:'3 · 4 = 12 svíček'},
              {q:'Taneční kroužek je 2× týdně, pokaždé 45 minut. Kolik minut se tancuje za týden?',opts:['90 minut','47 minut','80 minut','100 minut'],a:0,why:'45 + 45 = 90 minut'},
              {q:'V sále je 6 řad, v každé řadě 8 židlí. Kolik je tam židlí?',opts:['48','14','42','56'],a:0,why:'6 · 8 = 48 židlí'},
              {q:'Na jarmark jsme upekli 45 perníčků a babička přinesla dalších 38. Kolik perníčků máme?',opts:['83','73','93','7'],a:0,why:'45 + 38 = 83 perníčků'},
              {q:'Mikuláš rozdělil 36 balíčků rovným dílem mezi 4 třídy. Kolik balíčků dostala každá třída?',opts:['9','8','32','40'],a:0,why:'36 : 4 = 9 balíčků'},
              {q:'Tanečnice mají 7 sukýnek a na každé jsou 5 mašlí. Kolik je to mašlí?',opts:['35','12','30','40'],a:0,why:'7 · 5 = 35 mašlí'},
              {q:'Na vánoční slavnost přišlo 28 dětí a 37 rodičů. Kolik lidí přišlo celkem?',opts:['65','55','75','9'],a:0,why:'28 + 37 = 65 lidí'},
              {q:'Adventní kalendář má 24 okýnek. Tři už jsou otevřená. Kolik okýnek zbývá?',opts:['21','27','20','23'],a:0,why:'24 − 3 = 21 okýnek'}
            ] }
        ] },
      { id:'cs', subj:'Člověk a svět', name:'Advent a všímavost ke druhým',
        tip:'Advent jsou čtyři týdny před Vánocemi. Slovo advent znamená „příchod“. Advent ale není jen o dárcích – je to čas, kdy si víc všímáme druhých a děláme jim radost.',
        challenges: [
          { id:'advent', type:'quiz', name:'Co víš o adventu?', sub:'Zvyky a svátky v prosinci',
            items:[
              {q:'Kolik svíček bývá na adventním věnci?',opts:['4','3','7','24'],a:0,why:'Čtyři – jednu zapalujeme každou adventní neděli.'},
              {q:'Kolik adventních nedělí je před Vánocemi?',opts:['4','2','6','10'],a:0,why:'Advent má čtyři neděle.'},
              {q:'Co znamená slovo advent?',opts:['příchod','dárek','sníh','svíčka'],a:0,why:'Advent je z latiny a znamená příchod.'},
              {q:'Kdy chodí Mikuláš s čertem a andělem?',opts:['večer 5. prosince','na Štědrý den','na Silvestra','4. prosince ráno'],a:0,why:'Mikuláš chodí večer 5. prosince, jeho svátek je 6. prosince.'},
              {q:'Co se podle tradice řeže 4. prosince na svátek Barbory?',opts:['větvička třešně','vánoční stromek','jmelí','kapr'],a:0,why:'Barborka – větvička třešně, která má do Vánoc rozkvést.'},
              {q:'Kolik okýnek má obvykle adventní kalendář?',opts:['24','12','31','4'],a:0,why:'Od 1. do 24. prosince – do Štědrého dne.'},
              {q:'Kdy je Štědrý den?',opts:['24. prosince','25. prosince','6. prosince','31. prosince'],a:0,why:'Štědrý den je 24. prosince.'},
              {q:'Co nosí Mikuláš hodným dětem?',opts:['nadílku – sladkosti a ovoce','uhlí a brambory','vánoční stromek','nic'],a:0,why:'Hodné děti dostávají nadílku, čert hrozí uhlím a bramborami.'}
            ] },
          { id:'vsimavost', type:'quiz', name:'Všímavost ke druhým', sub:'Co je nejlepší udělat?',
            items:[
              {q:'Spolužačka sedí o přestávce sama a je smutná. Co uděláš?',opts:['Zeptám se jí, co se stalo, a pozvu ji ke hře','Nevšímám si jí','Řeknu ostatním, ať se k ní nepřidávají','Smějeme se jí'],a:0,why:'Všímavý člověk si všimne smutku a nabídne pomoc nebo společnost.'},
              {q:'Babička nese z obchodu těžkou tašku. Co uděláš?',opts:['Nabídnu se, že jí pomůžu','Rychle ji předběhnu','Počkám, až to unese sama','Jdu si hrát'],a:0,why:'Pomoc s taškou je malý skutek, který udělá velkou radost.'},
              {q:'Kamarádovi spadly ve třídě pastelky na zem. Co uděláš?',opts:['Pomůžu mu je posbírat','Kopnu do nich','Řeknu, že je nešikovný','Dělám, že nevidím'],a:0,why:'Pomoct posbírat trvá chvilku a kamarádovi to pomůže.'},
              {q:'Nová spolužačka ještě nikoho nezná. Co je všímavé?',opts:['Představím se a ukážu jí školu','Počkám, až si někoho najde sama','Šeptám si o ní s kamarádkou','Sednu si od ní co nejdál'],a:0,why:'Nováček se cítí lépe, když ho někdo přivítá.'},
              {q:'Jak můžeš v adventu udělat radost sousedce, která žije sama?',opts:['Přinesu jí přáníčko nebo perníček','Zazvoním a uteču','Nic, to mě nezajímá','Budu pod oknem hlučet'],a:0,why:'Malá pozornost potěší, hlavně toho, kdo je často sám.'},
              {q:'Spolužák se spletl při čtení nahlas. Co uděláš?',opts:['Nesměju se a počkám, až to opraví','Hlasitě se směju','Ukazuju na něj prstem','Řeknu, že neumí číst'],a:0,why:'Chybovat může každý – ohleduplnost znamená nezesměšňovat.'},
              {q:'Co znamená být všímavý ke druhým?',opts:['Vnímat, jak se ostatní cítí, a pomoct, když je potřeba','Dívat se, co mají ostatní za hračky','Hlídat, kdo dělá chyby','Myslet hlavně na sebe'],a:0,why:'Všímavost = vidět druhé a jejich potřeby a umět pomoct.'}
            ] }
        ] }
    ]
  };
})();
