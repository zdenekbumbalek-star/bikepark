/* Etapa 7.–13. 12. 2026, 4. třída: opakování vyjmenovaných slov po B, L, M. Vlastní úlohy. */
(function(){
  window.ETAPA = window.ETAPA || {};
  window.ETAPA['2026-50@4'] = {
    bonus: {etapa:10, list:5},
    topics: [
      { id:'cj', subj:'Čeština', name:'Opakování: vyjmenovaná slova po B, L, M',
        tip:'B: být, bydlit, obyvatel, byt, příbytek, nábytek, dobytek, obyvatelstvo, bystrý, bylina, kobyla, býk, Přibyslav.\nL: slyšet, mlýn, blýskat se, polykat, plynout, plýtvat, vzlykat, lysý, lýko, lýtko, lyže, pelyněk, plyš.\nM: my, mýt, myslit, mýlit se, hmyz, myš, hlemýžď, mýtit, zamykat, smýkat, dmýchat, chmýří, nachomýtnout se, Litomyšl.\nPozor na chytáky: mít × mýt, bít × být, mlít × mlýn, milý × mýlit se, lísat se × lysý.',
        challenges: [
          { id:'koren', type:'koren', name:'Z jakého slova?', skill:'Vyjmenovaná slova B, L, M – příbuzná slova', sub:'Nejdřív najdi vyjmenované slovo, ze kterého to pochází, pak doplň i/y',
            roots:['být / bydlit','bylina','slyšet','mlýn','myslit','mýt','není vyjmenované'],
            items:[
              {m:'ob_vatel Prahy',c:'y',root:'být / bydlit',why:'obyvatel – příbuzné s být, bydlit'},
              {m:'b_dliště',c:'y',root:'být / bydlit',why:'bydliště – od bydlit'},
              {m:'zab_dlet se v kempu',c:'y',root:'být / bydlit',why:'zabydlet se – od bydlit'},
              {m:'b_linkový čaj',c:'y',root:'bylina',why:'bylinkový – od bylina'},
              {m:'b_ložravec',c:'ý',root:'bylina',why:'býložravec – žere byliny'},
              {m:'sl_šet zvonek',c:'y',root:'slyšet',why:'slyšet – vyjmenované slovo'},
              {m:'nesl_chaný skok',c:'ý',root:'slyšet',why:'neslýchaný – takový, o jakém nikdo neslyšel'},
              {m:'ml_nář',c:'y',root:'mlýn',why:'mlynář – pracuje ve mlýně'},
              {m:'ml_nek na kávu',c:'ý',root:'mlýn',why:'mlýnek – malý mlýn'},
              {m:'ml_t mák',c:'í',root:'není vyjmenované',why:'mlít – chyták! Sloveso mlít píšeme s í, i když mlýn má ý'},
              {m:'vym_slet trik',c:'y',root:'myslit',why:'vymyslet – od myslit'},
              {m:'přem_šlet o skoku',c:'ý',root:'myslit',why:'přemýšlet – od myslit'},
              {m:'um_vadlo',c:'y',root:'mýt',why:'umyvadlo – v něm se myjeme'},
              {m:'m_dlo',c:'ý',root:'mýt',why:'mýdlo – s ním se myjeme'},
              {m:'m_lý kamarád',c:'i',root:'není vyjmenované',why:'milý – není příbuzné s mýlit se, píšeme i'}
            ] },
          { id:'vety', type:'gap', name:'Bikepark ve větách', skill:'Vyjmenovaná slova B, L, M – ve větách', sub:'Doplň i/y ve větě',
            items:[
              {s:'U trati se pase stádo dob_tka.',c:'y',why:'dobytek – vyjmenované slovo po B'},
              {s:'Kluci se na startu b_li o první místo.',c:'i',why:'bili se – prali se, od bít'},
              {s:'Po dešti se cesta bl_skala jako zrcadlo.',c:'ý',why:'blýskala se – blýskat se'},
              {s:'Na kopci se točí lopatky starého ml_na.',c:'ý',why:'mlýna – od mlýn'},
              {s:'Spletl jsem trasu, m_lil jsem se.',c:'ý',why:'mýlil se – vyjmenované slovo po M'},
              {s:'Na řídítka mi sedl malý hm_z.',c:'y',why:'hmyz – vyjmenované slovo po M'},
              {s:'Po jízdě si musím um_t ruce.',c:'ý',why:'umýt – od mýt'},
              {s:'Zítra budeme m_t závod.',c:'í',why:'mít – chyták! mít (vlastnit, čekat nás) píšeme s í'},
              {s:'V zimě jezdíme na l_žích.',c:'y',why:'lyže – vyjmenované slovo po L'},
              {s:'Potok pomalu pl_ne údolím.',c:'y',why:'plyne – od plynout'},
              {s:'Nepl_tvej vodou z láhve.',c:'ý',why:'plýtvat – vyjmenované slovo po L'},
              {s:'Před cestou zam_káme garáž.',c:'y',why:'zamykáme – od zamykat'},
              {s:'Na závodě jsem sl_šel fandit celou rodinu.',c:'y',why:'slyšel – od slyšet'},
              {s:'Kamarád po pádu chvíli vzl_kal.',c:'y',why:'vzlykal – od vzlykat'},
              {s:'Dědeček b_dlí hned u bikeparku.',c:'y',why:'bydlí – od bydlit'}
            ] },
          { id:'chytaky', type:'quiz', name:'Chytáky', skill:'Chytáky (mít × mýt, bít × být, mlít × mlýn)', sub:'Vyber správně napsané slovo',
            items:[
              {q:'Po jízdě si musím … ruce.',opts:['umýt','umít'],a:0,why:'umýt = očistit vodou → mýt, ý'},
              {q:'Na trailu musím … helmu.',opts:['mít','mýt'],a:0,why:'mít = mít na sobě → í'},
              {q:'Babička chce … mák.',opts:['umlít','umlýt'],a:0,why:'mlít píšeme s í – i když mlýn má ý'},
              {q:'Kovář … kladivem do železa.',opts:['bije','byje'],a:0,why:'bít = tlouct → i'},
              {q:'Na závodě … hodně lidí.',opts:['bylo','bilo'],a:0,why:'bylo – od být'},
              {q:'Náš trenér je moc …',opts:['milý','mýlý'],a:0,why:'milý není vyjmenované slovo → i'},
              {q:'Spletl jsem se, …',opts:['mýlil jsem se','mílil jsem se'],a:0,why:'mýlit se – vyjmenované slovo po M'},
              {q:'Kočka se … u nohou.',opts:['lísá','lýsá'],a:0,why:'lísat se není vyjmenované → í. Lysý (bez vlasů) je vyjmenované.'}
            ] },
          { id:'chyba', type:'quiz', name:'Najdi chybu', skill:'Hledání chyb – vyjmenovaná slova', sub:'Ve které větě je chyba?',
            items:[
              {q:'Ve které větě je chyba?',opts:['Před jízdou si umiju ruce.','Na trailu jsme slyšeli datla.','V lese rostou byliny.','Na kopci stojí starý mlýn.'],a:0,why:'UMYJU – od mýt, píšeme y.'},
              {q:'Ve které větě je chyba?',opts:['Kluci se o místo byli.','Obyvatelé vesnice fandili.','Ten skok byl neslýchaný.','Pod mostem plyne potok.'],a:0,why:'Kluci se BILI – prali se, od bít.'},
              {q:'Ve které větě je chyba?',opts:['Na řídítkách sedí hmiz.','V zimě jezdíme na lyžích.','Mlynář mele mouku.','Bydlíme blízko lesa.'],a:0,why:'HMYZ – vyjmenované slovo po M.'},
              {q:'Ve které větě je chyba?',opts:['Musíme mýt čas na trénink.','Nesmíš plýtvat vodou.','Trenér má lysou hlavu.','Myslím na nový trik.'],a:0,why:'MÍT čas – mít, píšeme í.'},
              {q:'Ve které větě je chyba?',opts:['Brácha vzlikal po pádu.','Na kole se blýská rám.','Zamykáme garáž.','Býk se pase na louce.'],a:0,why:'VZLYKAL – od vzlykat, vyjmenované slovo po L.'},
              {q:'Ve které větě je chyba?',opts:['Dobitek se pase u trati.','Babička mele mák v mlýnku.','Myš utekla do díry.','Můj kamarád je milý.'],a:0,why:'DOBYTEK – vyjmenované slovo po B.'}
            ] }
        ] }
    ]
  };
})();
