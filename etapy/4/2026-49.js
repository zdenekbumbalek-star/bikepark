/* Etapa 30. 11.–6. 12. 2026, 4. třída. Vlastní úlohy podle týdenního učiva (ne kopie pracovního listu). */
(function(){
  // obrázek kola a přímky / dvou přímek pro geometrické otázky
  const wheel = (cx,cy,r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f6f1e3" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="${r-6}" fill="none" stroke="#555" stroke-width="2"/>`+
    [0,30,60,90,120,150].map(a=>{const t=a*Math.PI/180,dx=Math.cos(t)*(r-6),dy=Math.sin(t)*(r-6);return `<line x1="${cx-dx}" y1="${cy-dy}" x2="${cx+dx}" y2="${cy+dy}" stroke="#888" stroke-width="1"/>`}).join('')+
    `<circle cx="${cx}" cy="${cy}" r="4" fill="#ffd23f"/><text x="${cx+7}" y="${cy-6}" fill="#ffd23f" font-size="14" font-weight="700">S</text>`;
  const svg = inner => `<svg viewBox="0 0 300 180" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="180" rx="14" fill="#1e3b27"/>${inner}</svg>`;
  const line = (x1,y1,x2,y2,name,col) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col||'#ff6b5b'}" stroke-width="4" stroke-linecap="round"/><text x="${x2-14}" y="${y2-8}" fill="${col||'#ff6b5b'}" font-size="16" font-weight="800">${name}</text>`;
  const POL = ['Protíná kolo ve dvou bodech (sečna)','Dotýká se kola v jednom bodě (tečna)','Nemá s kolem žádný společný bod'];
  const POS = ['rovnoběžné (p ∥ q)','kolmé (p ⟂ q)','různoběžné, ale ne kolmé'];

  window.ETAPA = window.ETAPA || {};
  window.ETAPA['2026-49@4'] = {
    bonus: {etapa:10, list:5},
    topics: [
      { id:'cj', subj:'Čeština', name:'Vyjmenovaná slova po B s předponami',
        tip:'Najdi kořen slova! Je to BÝT (existovat, bydlet, zbýt, pobyt) → píšeš y/ý. Je to BÍT (tlouct, rozbít, nabít baterku) → píšeš i/í. BRÁT (sbírat, odbírat) → i/í. BÍLÝ (barva) → í.',
        challenges: [
          { id:'koren', type:'koren', name:'Kořen slova', sub:'Nejdřív najdi kořen, pak doplň i/y',
            roots:['být','bít','brát','bílý','jiné'],
            items:[
              {m:'pob_t na horách',c:'y',root:'být',why:'pobyt – od být (pobývat)'},
              {m:'dob_t hrad',c:'ý',root:'být',why:'dobýt – příbuzné s být'},
              {m:'rozb_t okno',c:'í',root:'bít',why:'rozbít – od bít (tlouct)'},
              {m:'vyb_t baterku',c:'í',root:'bít',why:'vybít – od bít (nabít, vybít baterku)'},
              {m:'přeb_vat u babičky',c:'ý',root:'být',why:'přebývat – od být (bydlet)'},
              {m:'sb_rka známek',c:'í',root:'brát',why:'sbírka – od brát (sebrat, sbírat)'},
              {m:'odb_t si úkol',c:'ý',root:'být',why:'odbýt – příbuzné s být'},
              {m:'ub_tovna u trati',c:'y',root:'být',why:'ubytovna – od být (bydlet)'},
              {m:'zb_tky jídla',c:'y',root:'být',why:'zbytky – od zbýt: to, co ještě JE, co zůstalo → být'},
              {m:'pouliční b_tka',c:'i',root:'bít',why:'bitka – od bít (tlouct se)'},
              {m:'b_lá čepice',c:'í',root:'bílý',why:'bílá – od bílý (barva)'},
              {m:'odb_rat časopis',c:'í',root:'brát',why:'odbírat – od brát'},
              {m:'nab_tá baterka',c:'i',root:'bít',why:'nabitá – od bít (nabít)'},
              {m:'nab_dnout pomoc',c:'í',root:'jiné',why:'nabídnout – jiný kořen (nabídka), píšeme í'},
              {m:'hb_tý jezdec',c:'i',root:'jiné',why:'hbitý – není vyjmenované ani příbuzné'},
              {m:'ob_vák',c:'ý',root:'být',why:'obývák – od obývat, příbuzné s být (bydlet)'}
            ] },
          { id:'vety', type:'gap', name:'Věty s předponami', sub:'Doplň i/y ve větě',
            items:[
              {s:'Baterku do světla jsem nab_l přes noc.',c:'i',why:'nabil – od nabít (bít)'},
              {s:'Po závodě zb_lo trochu času na svačinu.',c:'y',why:'zbylo – od zbýt: čas ještě BYL, zůstal → být'},
              {s:'Kamarád si při pádu rozb_l koleno.',c:'i',why:'rozbil – od rozbít (bít)'},
              {s:'Na horách jsme b_vali celý týden.',c:'y',why:'bývali – od být'},
              {s:'Trenér sb_ral kužely po trati.',c:'í',why:'sbíral – od brát (sebrat)'},
              {s:'Hrad na kopci nikdy nikdo nedob_l.',c:'y',why:'nedobyl – od dobýt (být)'},
              {s:'Hodiny na věži odb_ly poledne.',c:'i',why:'odbily – od bít (hodiny bijí)'},
              {s:'Po jízdě jsme se ub_tovali v chatě.',c:'y',why:'ubytovali – od být (bydlet)'},
              {s:'Rám kola jsem natřel na b_lo.',c:'í',why:'bílo – od bílý (barva)'},
              {s:'Na rampu jsme přib_li nová prkna.',c:'i',why:'přibili – od bít (tlouct hřebíky)'},
              {s:'Za týden nám přib_lo sto kilometrů.',c:'y',why:'přibylo – od přibýt (být)'},
              {s:'Kamarádka mi nab_dla svačinu.',c:'í',why:'nabídla – jiný kořen (nabídka), píšeme í'}
            ] }
        ] },
      { id:'mat', subj:'Matematika', name:'Kružnice: poloměr, průměr, přímky',
        tip:'Poloměr r = vzdálenost od středu ke kružnici. Průměr d = dva poloměry: d = 2 · r. Převody: 1 cm = 10 mm. Zápis k (S; 3 cm) = kružnice k se středem S a poloměrem 3 cm.',
        challenges: [
          { id:'rd', type:'quiz', name:'Poloměr a průměr kola', sub:'Počítej s poloměrem, průměrem a jednotkami',
            items:[
              {q:'Kolo má poloměr 30 cm. Jaký má průměr?',opts:['60 cm','15 cm','30 cm','90 cm'],a:0,why:'d = 2 · r = 2 · 30 cm = 60 cm'},
              {q:'Kolo má průměr 70 cm. Jaký má poloměr?',opts:['35 cm','140 cm','70 cm','17 cm'],a:0,why:'r = d : 2 = 70 : 2 = 35 cm'},
              {q:'Kolik milimetrů jsou 4 cm?',opts:['40 mm','4 mm','400 mm','14 mm'],a:0,why:'1 cm = 10 mm, tedy 4 cm = 40 mm'},
              {q:'Kolik centimetrů je 50 mm?',opts:['5 cm','50 cm','500 cm','0,5 cm'],a:0,why:'10 mm = 1 cm, tedy 50 mm = 5 cm'},
              {q:'Kružnice má poloměr 3 cm. Jaký má průměr v milimetrech?',opts:['60 mm','30 mm','6 mm','600 mm'],a:0,why:'průměr = 6 cm = 60 mm'},
              {q:'Co je průměr kružnice?',opts:['úsečka přes střed, která spojuje dva body kružnice','vzdálenost středu od kružnice','přímka, která se kružnice dotýká','celá délka kružnice dokola'],a:0,why:'Průměr vede přes střed z jedné strany kružnice na druhou.'},
              {q:'Co znamená zápis k (S; 2 cm)?',opts:['kružnice k se středem S a poloměrem 2 cm','kružnice k s průměrem 2 cm','úsečka SK dlouhá 2 cm','přímka k prochází bodem S'],a:0,why:'V závorce je nejdřív střed, potom poloměr.'},
              {q:'Kolečko odrážedla má průměr 24 cm. Jaký má poloměr?',opts:['12 cm','48 cm','24 cm','6 cm'],a:0,why:'r = 24 : 2 = 12 cm'},
              {q:'Co je delší: poloměr 3 cm, nebo průměr 50 mm?',opts:['průměr 50 mm','poloměr 3 cm','jsou stejně dlouhé'],a:0,why:'3 cm = 30 mm, a 50 mm je víc.'},
              {q:'Bod A leží na kružnici k (S; 4 cm). Jak daleko je bod A od středu S?',opts:['4 cm','8 cm','2 cm','nedá se to zjistit'],a:0,why:'Každý bod kružnice je od středu vzdálený přesně o poloměr.'}
            ] },
          { id:'primky', type:'quiz', name:'Přímka a kolo', sub:'Jak leží přímka vůči kolu? A dvě přímky vůči sobě?',
            items:[
              {q:'Jak leží přímka p vůči kolu?',svg:svg(wheel(150,95,55)+line(30,40,270,150,'p')),opts:POL,a:0,why:'Přímka prochází kolem a kružnici protne ve dvou bodech.'},
              {q:'Jak leží přímka p vůči kolu?',svg:svg(wheel(150,90,55)+line(20,145,280,145,'p')),opts:POL,a:1,why:'Přímka se kola jen dotkne v jednom bodě – je to tečna.'},
              {q:'Jak leží přímka p vůči kolu?',svg:svg(wheel(110,95,55)+line(220,20,285,170,'p')),opts:POL,a:2,why:'Přímka jde mimo kolo, nemá s kružnicí společný bod.'},
              {q:'Jak leží přímka p vůči kolu?',svg:svg(wheel(150,90,55)+line(95,10,95,170,'p')),opts:POL,a:1,why:'Svislá přímka se kola dotýká v jednom bodě.'},
              {q:'Jak leží přímka p vůči kolu?',svg:svg(wheel(150,90,55)+line(40,90,270,90,'p')),opts:POL,a:0,why:'Přímka prochází přes střed – protíná kružnici ve dvou bodech.'},
              {q:'Jak leží přímky p a q?',svg:svg(line(30,50,270,50,'p','#ffd23f')+line(30,130,270,130,'q')),opts:POS,a:0,why:'Přímky vedou vedle sebe a nikdy se neprotnou – jsou rovnoběžné.'},
              {q:'Jak leží přímky p a q?',svg:svg(line(40,90,260,90,'p','#ffd23f')+line(150,20,150,170,'q')),opts:POS,a:1,why:'Přímky svírají pravý úhel – jsou kolmé.'},
              {q:'Jak leží přímky p a q?',svg:svg(line(30,40,270,140,'p','#ffd23f')+line(30,150,250,30,'q')),opts:POS,a:2,why:'Přímky se protnou, ale úhel není pravý – jsou různoběžné.'}
            ] }
        ] },
      { id:'cteni', subj:'Čtení', name:'Příběh: kdo co řekl a jak se cítil',
        tip:'Při čtení si všímej, kdo mluví (přímá řeč je v uvozovkách) a jak se postava cítí – napoví slova jako „netrpělivě“, „váhala“, „překvapeně“. Synonymum je slovo s podobným významem.',
        challenges: [
          { id:'pribeh', type:'quiz', name:'Kouzelná stezka', sub:'Přečti si příběh a odpověz',
            story:'Ondra a jeho sestra Bára jeli lesem. U staré chaloupky stál dědeček se šedivým vousem. „Kam tak spěcháte?“ zeptal se. „Hledáme cestu na vrchol,“ odpověděl Ondra netrpělivě. Bára váhala: „Možná bychom se měli vrátit. Je pozdě.“ Dědeček se usmál a ukázal na úzkou stezku mezi buky. „Ta vás dovede nahoru. Ale jeďte pomalu a dávejte pozor na kořeny.“ Ondra se rozjel první. Na kořenech mu kolo poskočilo, ale udržel se. Bára jela opatrně za ním. Když dorazili na vrchol, zapadalo slunce a celé údolí zářilo zlatou barvou. „To byl nejkrásnější výlet,“ vydechla Bára překvapeně. Ondra se otočil, aby dědečkovi poděkoval, ale chaloupka v údolí už nebyla vidět.',
            items:[
              {q:'Kdo řekl: „Kam tak spěcháte?“',opts:['dědeček','Ondra','Bára'],a:0,why:'Na děti se ptal dědeček u chaloupky.'},
              {q:'Kdo řekl: „Možná bychom se měli vrátit. Je pozdě.“',opts:['Bára','Ondra','dědeček'],a:0,why:'Bára váhala, jestli pokračovat.'},
              {q:'Jak se cítil Ondra, když odpovídal dědečkovi?',opts:['netrpělivě','smutně','vystrašeně','znuděně'],a:0,why:'V textu stojí: odpověděl Ondra netrpělivě.'},
              {q:'Jak se cítila Bára na vrcholu?',opts:['překvapeně','naštvaně','nerozhodně','netrpělivě'],a:0,why:'Vydechla překvapeně.'},
              {q:'Co se stalo jako první?',opts:['Děti potkaly dědečka u chaloupky.','Ondrovi poskočilo kolo na kořenech.','Děti dojely na vrchol.','Chaloupka zmizela.'],a:0,why:'Příběh začíná setkáním u chaloupky.'},
              {q:'Co se stalo jako poslední?',opts:['Chaloupka už nebyla vidět.','Dědeček ukázal stezku.','Bára váhala.','Ondra se rozjel první.'],a:0,why:'Na konci se Ondra otočil a chaloupka zmizela.'},
              {q:'Které slovo má podobný význam jako „stezka“?',opts:['pěšina','vrchol','chaloupka','kořen'],a:0,why:'Stezka a pěšina jsou synonyma.'},
              {q:'Proč měly děti jet pomalu?',opts:['Na stezce byly kořeny.','Byla úplná tma.','Bára měla rozbité kolo.','Dědeček jel s nimi.'],a:0,why:'Dědeček je varoval před kořeny.'},
              {q:'Jaká byla Bára?',opts:['opatrná','zbrklá','zlá','líná'],a:0,why:'Váhala a jela opatrně.'}
            ] }
        ] }
    ]
  };
})();
