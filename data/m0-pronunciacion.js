/* Módulo 0: método y guía de pronunciación (inglés americano, adaptada al español de Perú) */
(function () {
  var EP = (window.EP = window.EP || {});

  EP.method = {
    intro:
      "El libro propone atacar las tres dificultades del idioma por separado y en este orden: primero vocabulario, luego pronunciación y al final la gramática. Esta app sigue ese mismo orden.",
    steps: [
      { t: "Vocabulario primero", d: "Aprende palabras antes que reglas. Con solo el verbo en infinitivo ya puedes comunicarte (hablar como Tarzán).", e: "🧱" },
      { t: "Asociación inverosímil", d: "Une la palabra en español con una palabra española que suene como la inglesa, en una escena absurda. Cuanto más ridícula y vívida, mejor.", e: "🎭" },
      { t: "Visualiza 4 segundos", d: "Cierra los ojos y ve la escena, siéntela. Esos pocos segundos son los que graban la palabra.", e: "👁️" },
      { t: "Pronuncia en voz alta", d: "Di la palabra antes de ver su pronunciación y vuelve a decirla después de leerla. Hablar no se aprende solo leyendo.", e: "🗣️" },
      { t: "Repasa cada día", d: "Mejor 15 minutos diarios que dos horas a la semana. La app te dice qué toca repasar hoy.", e: "🔁" },
      { t: "Gramática al final", d: "Los verbos irregulares, la escritura fina y las frases hechas llegan cuando ya tienes vocabulario y oído.", e: "🏁" }
    ],
    code: [
      { k: "bold", t: "Negrita", d: "La palabra en español que quieres aprender a decir en inglés." },
      { k: "under", t: "Subrayado", d: "La palabra en español que suena parecida a la inglesa y te ayuda a recordarla." }
    ]
  };

  EP.pron = {
    legend: [
      { s: "á é í ó ú", d: "La tilde marca la sílaba que se pronuncia con más fuerza." },
      { s: ":", d: "Dos puntos después de una vocal: se alarga (i: = i larga)." },
      { s: "ae", d: "Sonido entre a y e, con la boca bien abierta." },
      { s: "th", d: "Punta de la lengua entre los dientes, soplando suave." },
      { s: "dh", d: "Igual que th, pero haciendo vibrar la garganta." },
      { s: "z", d: "Una s que vibra, como un zumbido. En Perú la z normal suena s; aquí no." },
      { s: "sh / zh", d: "sh como en «show»; zh es el mismo sonido con voz." },
      { s: "ch / dy", d: "ch como en español; dy es una d con y fuerte (como la y de «yo» argentino)." },
      { s: "j", d: "Soplo suave de aire, más suave que la j peruana (inglés «h»)." },
      { s: "u / i antes de vocal", d: "Son semivocales: «uá» = wa, «iu» = yu." }
    ],
    groups: [
      {
        id: "vocales", title: "Vocales", emoji: "🅰️", color: "#ff6b57",
        items: [
          { sym: "/i/", pe: "i:", title: "La i larga", tip: "Sonríe y alarga la i. Es más tensa que la i española.",
            words: [["see","/si/","si:","ver"],["need","/nid/","ni:d","necesitar"],["eat","/it/","i:t","comer"]] },
          { sym: "/ɪ/", pe: "i", title: "La i corta", tip: "Relaja la boca: suena entre i y e, rápida.", warn: "«ship» (barco) no es «sheep» (oveja).",
            words: [["live","/lɪv/","liv","vivir"],["wish","/wɪʃ/","uish","desear"],["build","/bɪld/","bild","construir"]] },
          { sym: "/ɛ/", pe: "e", title: "La e abierta", tip: "Como la e de «perro», rápida y abierta.",
            words: [["help","/hɛlp/","jelp","ayudar"],["send","/sɛnd/","send","enviar"],["rest","/rɛst/","rest","descansar"]] },
          { sym: "/æ/", pe: "ae", title: "Entre a y e", tip: "Abre la boca como para decir «a» pero di «e». Es el sonido que más cuesta a los hispanohablantes.", warn: "«can» no es «can» español ni «quen»: es una mezcla.",
            words: [["can","/kæn/","kaen","poder"],["add","/æd/","aed","añadir"],["last","/læst/","laest","durar"]] },
          { sym: "/ɑ/", pe: "a:", title: "La a abierta", tip: "Boca muy abierta, a larga y relajada.", warn: "En inglés americano «stop» y «want» llevan a, no o.",
            words: [["stop","/stɑp/","sta:p","parar"],["want","/wɑnt/","uánt","querer"],["solve","/sɑlv/","sa:lv","solucionar"]] },
          { sym: "/ʌ/", pe: "a", title: "La a corta", tip: "Una a corta y descuidada, con la boca a medio abrir.", warn: "«love» no se dice «lov»; «come» no es «com».",
            words: [["run","/rʌn/","ran","correr"],["love","/lʌv/","lav","amar"],["come","/kʌm/","kam","venir"]] },
          { sym: "/ɔ/", pe: "o:", title: "La o redonda", tip: "Labios redondeados, o larga.",
            words: [["call","/kɔl/","ko:l","llamar"],["walk","/wɔk/","uo:k","caminar"],["fall","/fɔl/","fo:l","caer"]] },
          { sym: "/ʊ/", pe: "u", title: "La u corta", tip: "Una u relajada y breve.",
            words: [["look","/lʊk/","luk","mirar"],["put","/pʊt/","put","poner"],["good","/gʊd/","gud","bueno"]] },
          { sym: "/u/", pe: "u:", title: "La u larga", tip: "Labios en círculo y u larga.",
            words: [["do","/du/","du:","hacer"],["lose","/luz/","lu:z","perder"],["food","/fud/","fu:d","comida"]] },
          { sym: "/ɝ/", pe: "er", title: "Vocal con r", tip: "Curva la punta de la lengua hacia atrás sin tocar el paladar mientras dices la vocal.",
            words: [["work","/wɝk/","uerk","trabajar"],["learn","/lɝn/","lern","aprender"],["hurt","/hɝt/","jert","doler"]] },
          { sym: "/ə/", pe: "e", title: "La e débil (schwa)", tip: "Es la vocal más frecuente del inglés. Las sílabas sin acento se debilitan hasta una «e» casi muda.",
            words: [["arrive","/əˈraɪv/","eráiv","llegar"],["allow","/əˈlaʊ/","eláu","permitir"],["about","/əˈbaʊt/","ebáut","sobre"]] }
        ]
      },
      {
        id: "diptongos", title: "Diptongos", emoji: "🌀", color: "#ffb020",
        items: [
          { sym: "/eɪ/", pe: "ei", title: "Sonido ei", tip: "Como «ey». La letra «a» en inglés suele sonar así.",
            words: [["say","/seɪ/","sei","decir"],["wait","/weɪt/","ueit","esperar"],["break","/breɪk/","breik","romper"]] },
          { sym: "/aɪ/", pe: "ai", title: "Sonido ai", tip: "Como «ay». La letra «i» en inglés suele sonar así.",
            words: [["try","/traɪ/","trai","intentar"],["like","/laɪk/","laik","gustar"],["buy","/baɪ/","bai","comprar"]] },
          { sym: "/oʊ/", pe: "ou", title: "Sonido ou", tip: "Empieza en o y termina en u suave. La «o» inglesa suele sonar así.",
            words: [["go","/goʊ/","gou","ir"],["know","/noʊ/","nou","saber"],["show","/ʃoʊ/","shou","mostrar"]] },
          { sym: "/aʊ/", pe: "au", title: "Sonido au", tip: "Como «au» de «auto».",
            words: [["count","/kaʊnt/","káunt","contar"],["down","/daʊn/","daun","abajo"],["out","/aʊt/","aut","afuera"]] },
          { sym: "/ɔɪ/", pe: "oi", title: "Sonido oi", tip: "Como «oy».",
            words: [["join","/dʒɔɪn/","dyoin","unir"],["destroy","/dɪˈstrɔɪ/","distróy","destruir"],["boy","/bɔɪ/","boi","niño"]] }
        ]
      },
      {
        id: "consonantes", title: "Consonantes difíciles", emoji: "🔤", color: "#2ec4b6",
        items: [
          { sym: "/θ/", pe: "th", title: "La th sorda", tip: "Saca la punta de la lengua entre los dientes y sopla aire suave, sin vibrar.", warn: "En Perú la «z» suena «s»: si escribieras «zink» dirías «sink». Por eso aquí usamos th.",
            words: [["think","/θɪŋk/","thíngk","pensar"],["throw","/θroʊ/","throu","tirar"],["three","/θri/","thri:","tres"]] },
          { sym: "/ð/", pe: "dh", title: "La th sonora", tip: "Misma posición que th, pero haciendo vibrar la garganta.",
            words: [["this","/ðɪs/","dhis","esto"],["that","/ðæt/","dhaet","eso"],["bother","/ˈbɑðɚ/","bá:dher","molestar"]] },
          { sym: "/r/", pe: "r", title: "La r inglesa", tip: "Curva la lengua sin tocar el paladar. No hay vibración.", warn: "No la vibres como en «perro» ni al inicio de palabra.",
            words: [["run","/rʌn/","ran","correr"],["write","/raɪt/","rait","escribir"],["red","/rɛd/","red","rojo"]] },
          { sym: "/h/", pe: "j", title: "La h aspirada", tip: "Un soplo de aire suave desde la garganta.", warn: "Más suave que la j peruana; y nunca es muda como en español.",
            words: [["have","/hæv/","jaev","tener"],["help","/hɛlp/","jelp","ayudar"],["hear","/hɪr/","ji:r","oír"]] },
          { sym: "/dʒ/", pe: "dy", title: "La j inglesa", tip: "Una d seguida de una y fuerte.",
            words: [["jump","/dʒʌmp/","dyamp","saltar"],["change","/tʃeɪndʒ/","chéindy","cambiar"],["join","/dʒɔɪn/","dyoin","unir"]] },
          { sym: "/tʃ/", pe: "ch", title: "La ch", tip: "Igual que en español.",
            words: [["teach","/titʃ/","ti:ch","enseñar"],["lunch","/lʌntʃ/","lanch","almuerzo"],["touch","/tʌtʃ/","tach","tocar"]] },
          { sym: "/ʃ/", pe: "sh", title: "La sh", tip: "Como pedir silencio: «shhh».",
            words: [["show","/ʃoʊ/","shou","mostrar"],["wash","/wɑʃ/","ua:sh","lavar"],["wish","/wɪʃ/","uish","desear"]] },
          { sym: "/ʒ/", pe: "zh", title: "La zh", tip: "Es la sh pero haciendo vibrar la garganta. Aparece en pocas palabras.",
            words: [["measure","/ˈmɛʒɚ/","mézher","medir"],["vision","/ˈvɪʒən/","vízhon","visión"],["usual","/ˈjuʒuəl/","iúzhual","habitual"]] },
          { sym: "/z/", pe: "z", title: "La z inglesa", tip: "Una s que vibra, como el zumbido de una abeja. Toca tu garganta para sentirlo.", warn: "En Perú la z escrita suena s. Aquí «z» significa s con vibración.",
            words: [["lose","/luz/","lu:z","perder"],["close","/kloʊz/","klouz","cerrar"],["zoo","/zu/","zu:","zoológico"]] },
          { sym: "/v/", pe: "v", title: "La v labiodental", tip: "El labio inferior toca los dientes de arriba y vibra.", warn: "No es una b. «very» y «berry» son palabras distintas.",
            words: [["live","/lɪv/","liv","vivir"],["give","/gɪv/","guiv","dar"],["arrive","/əˈraɪv/","eráiv","llegar"]] },
          { sym: "/w/", pe: "u", title: "La w", tip: "Una u rápida que se une a la vocal: «uá», «uei».",
            words: [["want","/wɑnt/","uánt","querer"],["wait","/weɪt/","ueit","esperar"],["work","/wɝk/","uerk","trabajar"]] },
          { sym: "/j/", pe: "y / iu", title: "La y inglesa", tip: "Como la i rápida de «hielo». En «use» suena «iu».",
            words: [["yes","/jɛs/","yes","sí"],["use","/juz/","iu:z","usar"],["you","/ju/","iu:","tú"]] },
          { sym: "/ŋ/", pe: "ng", title: "La ng final", tip: "Sonido nasal con la parte de atrás de la lengua. No pronuncies una g fuerte.",
            words: [["bring","/brɪŋ/","bring","traer"],["drink","/drɪŋk/","dríngk","beber"],["think","/θɪŋk/","thíngk","pensar"]] }
        ]
      },
      {
        id: "reglas", title: "Reglas prácticas", emoji: "📏", color: "#7c5cff",
        items: [
          { sym: "s + C", pe: "sp, st, sk", title: "No agregues la e inicial", tip: "En español decimos «estudiar», «espacio». En inglés se pronuncia directo.", warn: "Di «stop», no «estop»; «speak», no «espik».",
            words: [["stop","/stɑp/","sta:p","parar"],["speak","/spik/","spi:k","hablar"],["study","/ˈstʌdi/","stádi","estudiar"]] },
          { sym: "–t –d –k", pe: "final", title: "Las consonantes finales suenan", tip: "En español solemos «comernos» el final. En inglés se oye la d, la t, la k.",
            words: [["need","/nid/","ni:d","necesitar"],["want","/wɑnt/","uánt","querer"],["walk","/wɔk/","uo:k","caminar"]] },
          { sym: "A E I O U", pe: "nombres", title: "Nombres de las vocales", tip: "Las letras se llaman: A = ei, E = i, I = ai, O = ou, U = iu. Sirve para entender muchas palabras escritas.",
            words: [["name","/neɪm/","neim","nombre"],["time","/taɪm/","taim","tiempo"],["use","/juz/","iu:z","usar"]] },
          { sym: "´", pe: "acento", title: "La sílaba fuerte manda", tip: "El inglés es una lengua de ritmo: las sílabas fuertes se alargan y las débiles se reducen. Imita la melodía, no solo las palabras.",
            words: [["remember","/rɪˈmɛmbɚ/","rimémber","recordar"],["understand","/ˌʌndɚˈstænd/","anderstáend","entender"],["travel","/ˈtrævəl/","tráevel","viajar"]] }
        ]
      }
    ]
  };
})();
