/*
 * Reglas de detección de escritura "automática" en español.
 * Funciona en el navegador (window.HumanRules) y en Node (module.exports).
 *
 * Es un revisor de estilo, no un detector de IA: marca frases y estructuras
 * que un redactor cuidadoso rara vez elige a propósito. Cada hallazgo debe
 * revisarse a mano.
 *
 * Severidad: 3 = actuar con una sola aparición, 2 = probable, 1 = débil
 * (solo importa si aparece junto a otras señales).
 *
 * En los patrones, « y » son marcadores de límite de palabra compatibles con
 * acentos. Cada patrón se envuelve en ellos salvo que la regla sea raw:true.
 */
(function (root) {
  var B0 = "(?<![\\p{L}\\p{N}])";
  var B1 = "(?![\\p{L}\\p{N}])";

  function compile(src, raw) {
    var s = raw ? src : "«" + src + "»";
    s = s.replace(/«/g, B0).replace(/»/g, B1);
    return new RegExp(s, "giu");
  }

  var R = String.raw;

  var RULES = [
    // ---- A. Puesta en escena -------------------------------------------
    {
      id: "no-sino", name: "Contraste «no X sino Y»", sev: 3,
      re: R`no\s+(?:solo|sólo|solamente|únicamente|se\s+trata\s+(?:solo|sólo|simplemente|únicamente)?\s*de|es\s+(?:solo|sólo|simplemente|meramente)|significa)[^.!?;\n]{0,140}?\s«sino»(?:\s+(?:que|también|además|de))?`,
      msg: "La mitad negativa nombra algo que nadie sostuvo y solo agrega peso.",
      fix: "Afirma directamente lo que sí es. Conserva el contraste solo si corrige una creencia real del lector."
    },
    {
      id: "no-es-es", name: "Contraste «no es X, es Y»", sev: 3,
      re: R`no\s+(?:es|son|fue|fueron|era|eran)\s+[^.,;:!?\n]{1,60}[,;]\s*(?:es|son|fue|fueron|era|eran)`,
      msg: "Mismo recurso de contraste en forma de coma.",
      fix: "Di solo lo que sí es."
    },
    {
      id: "no-significa", name: "Contraste en dos oraciones", sev: 3,
      re: R`(?:esto|eso|ello)\s+no\s+(?:significa|quiere\s+decir|implica)\s+[^.!?\n]{1,120}[.]\s*(?:significa|quiere\s+decir|implica)`,
      msg: "El contraste se reparte en dos oraciones.",
      fix: "Fúndelo en una afirmación."
    },
    {
      id: "cierre", name: "Cierre dramático o sentencioso", sev: 3,
      re: R`(?:esa\s+es\s+la\s+(?:verdadera|auténtica|gran)\s+\p{L}+|ahí\s+(?:está|radica|reside)\s+la\s+(?:clave|verdadera\s+\p{L}+)|y\s+eso\s+lo\s+cambia\s+todo|lee\s+eso\s+de\s+nuevo|déjalo\s+(?:calar|que\s+cale)|eso\s+(?:es\s+lo\s+que\s+)?(?:importa|marca\s+la\s+diferencia)|la\s+lección\s+(?:era|es)\s+clara|el\s+mensaje\s+(?:era|es)\s+claro|esa\s+distinción\s+importa|esto\s+(?:demuestra|muestra)\s+la\s+importancia\s+de|esto\s+(?:pone|deja)\s+de\s+manifiesto)`,
      msg: "Línea que repite o subraya lo anterior sin aportar un dato nuevo.",
      fix: "Elimínala o reemplázala por el hecho o la consecuencia concreta."
    },
    {
      id: "preambulo", name: "Preámbulo antes de decir la idea", sev: 3,
      re: R`(?:profundicemos|exploremos|sumérgete|sumerjámonos|vamos\s+a\s+(?:profundizar|explorar|desglosar|sumergirnos)|esto\s+es\s+lo\s+que\s+(?:necesitas|debes)\s+saber|sin\s+más\s+preámbulos?|(?:seamos|siendo)\s+(?:honestos|sinceros)|para\s+ser\s+(?:claros|honestos)|la\s+verdad\s+es\s+que|la\s+cosa\s+es\s+(?:que|esta)|no\s+me\s+malinterpret(?:es|en)|vamos\s+al\s+grano)`,
      msg: "Anuncia el punto o escenifica sinceridad en lugar de hacer el punto.",
      fix: "Empieza directamente por la afirmación."
    },
    {
      id: "chatbot", name: "Residuo de chatbot", sev: 3,
      re: R`(?:espero\s+que\s+(?:esto|esta\s+respuesta|te\s+sea|te\s+ayude|te\s+sirva)[^.!\n]*|¡?claro\s+que\s+sí!?|¡?por\s+supuesto!|¡?excelente\s+pregunta!?|¡?buena\s+pregunta!?|¡?tienes\s+toda\s+la\s+razón!?|avísame\s+si[^.!\n]*|házmelo\s+saber[^.!\n]*|si\s+(?:deseas|quieres|lo\s+deseas),?\s+(?:puedo|podría)[^.!\n]*|aquí\s+tienes\s+(?:un|una|el|la)\s[^.:\n]*)`,
      msg: "Saludo, elogio u oferta de un asistente que quedó dentro del texto.",
      fix: "Quita el envoltorio y deja solo el contenido."
    },
    {
      id: "limite", name: "Disculpa de conocimiento o suposición", sev: 3,
      re: R`(?:hasta\s+(?:mi\s+)?(?:última|ultima)\s+actualización|según\s+la\s+información\s+disponible|en\s+las\s+fuentes\s+disponibles|no\s+está\s+disponible\s+públicamente|mantiene\s+un\s+perfil\s+bajo|probablemente\s+(?:creció|estudió|comenzó)|se\s+cree\s+que)`,
      msg: "Admite que falta la fuente o rellena el hueco con una suposición.",
      fix: "Di qué no muestra la fuente, o elimina la frase."
    },

    // ---- A (cont.) y C. Sentencias, inflación, autoridad ---------------
    {
      id: "dicho", name: "Dicho que suena profundo", sev: 2,
      re: R`(?:la\s+(?:verdadera|auténtica|real)\s+(?:pregunta|cuestión|clave|diferencia|razón)|lo\s+que\s+(?:realmente|verdaderamente)\s+importa|en\s+(?:el\s+fondo|esencia|última\s+instancia)|en\s+el\s+corazón\s+de|se\s+convierte\s+en\s+una\s+trampa)`,
      msg: "Un punto ordinario se presenta como una verdad oculta.",
      fix: "Reemplaza la fórmula por la afirmación específica."
    },
    {
      id: "relleno", name: "Relleno formal", sev: 2,
      re: R`(?:es\s+(?:importante|fundamental|esencial|crucial|necesario)\s+(?:destacar|señalar|mencionar|resaltar|subrayar|tener\s+en\s+cuenta|recordar)\s+que|cabe\s+(?:destacar|señalar|mencionar|resaltar|subrayar)\s+que|vale\s+la\s+pena\s+(?:destacar|señalar|mencionar|resaltar)\s+que|no\s+hay\s+que\s+olvidar\s+que|en\s+el\s+mundo\s+(?:actual|de\s+hoy)|en\s+la\s+era\s+(?:digital|actual|moderna)|en\s+el\s+panorama\s+actual|en\s+un\s+mundo\s+(?:cada\s+vez\s+más\s+\p{L}+|en\s+constante\s+(?:cambio|evolución)))`,
      msg: "Fórmula de arranque que no agrega información.",
      fix: "Quita el arranque y empieza por el contenido."
    },
    {
      id: "inflacion", name: "Importancia inflada", sev: 2,
      re: R`(?:testimonio\s+(?:de|del|vivo)|(?:juega|juegan|desempeña|desempeñan)\s+un\s+papel\s+(?:clave|crucial|fundamental|vital|esencial|central|importante)|marca(?:ndo)?\s+un\s+(?:hito|antes\s+y\s+un\s+después|punto\s+de\s+inflexión|momento\s+(?:clave|crucial|decisivo))|un\s+antes\s+y\s+un\s+después|punto\s+de\s+inflexión|sin\s+lugar\s+a\s+dudas|panorama\s+(?:cambiante|en\s+constante\s+evolución)|tapiz\s+(?:de|rico)|(?:huella|legado)\s+(?:imborrable|duradero|perdurable)|sienta\s+las\s+bases|un\s+paso\s+en\s+la\s+dirección\s+correcta)`,
      msg: "Un hecho común se viste de hito o de legado.",
      fix: "Conserva el hecho y quita la importancia declarada."
    },
    {
      id: "futuro", name: "Despedida de futuro brillante", sev: 2,
      re: R`(?:el\s+futuro\s+(?:se\s+ve|luce|es)\s+(?:brillante|prometedor)|tiempos\s+emocionantes|a\s+pesar\s+de\s+(?:estos|los)\s+desafíos|sigue\s+(?:prosperando|floreciendo)|un\s+futuro\s+(?:lleno\s+de|prometedor)|hacia\s+la\s+excelencia)`,
      msg: "Sección o párrafo de «desafíos y perspectivas» genérico.",
      fix: "Termina en el último dato concreto; usa planes reales solo si la fuente los da."
    },
    {
      id: "venta", name: "Lenguaje de folleto", sev: 2,
      re: R`(?:enclavad[oa]s?|impresionante|inigualable|de\s+clase\s+mundial|de\s+primer\s+nivel|imperdible|cautivador(?:a|es|as)?|deslumbrante|rico\s+(?:patrimonio|legado|historial)|diversa\s+gama|amplia\s+gama)`,
      msg: "Suena a publicidad.",
      fix: "Di qué es la cosa, con datos."
    },
    {
      id: "autoridad", name: "Autoridad prestada", sev: 2,
      re: R`(?:los\s+expertos\s+(?:coinciden|señalan|afirman|creen|opinan|sostienen)|según\s+(?:algunos\s+)?(?:expertos|especialistas|analistas|críticos|observadores)|diversos\s+(?:estudios|informes|expertos)|numerosos\s+(?:estudios|expertos)|con\s+más\s+de\s+[\d.,]+\s+seguidores)`,
      msg: "Un nombre o grupo sin identificar sostiene la afirmación.",
      fix: "Nombra la fuente y lo que dijo, o elimina la afirmación."
    },
    {
      id: "adorno-gerundio", name: "Gerundio que adorna", sev: 2, raw: true,
      re: R`,\s*(?:destacando|subrayando|resaltando|enfatizando|asegurando|garantizando|reflejando|simbolizando|fomentando|promoviendo|contribuyendo|consolidando|evidenciando|demostrando|mostrando|cultivando|abarcando)\s+[^.;\n]{3,100}`,
      msg: "Gerundio añadido a un hecho sencillo para que suene más hondo.",
      fix: "Deja el hecho; conserva el gerundio solo si la fuente respalda lo que afirma."
    },
    {
      id: "guion", name: "Guion largo", sev: 2, raw: true,
      re: R`\s?[—–]\s?|\s--\s`,
      msg: "El guion permite no decidir cómo se relacionan dos cláusulas.",
      fix: "Usa punto, coma, dos puntos o paréntesis, o reescribe la oración."
    },
    {
      id: "autorreferencia", name: "El texto habla de sí mismo", sev: 2,
      re: R`(?:a\s+continuación\s+se\s+(?:presenta|detalla|muestra|describe)|el\s+presente\s+documento\s+(?:tiene|busca|pretende)|este\s+documento\s+(?:tiene|busca|pretende)|la\s+siguiente\s+tabla\s+(?:muestra|compara|resume))`,
      msg: "Describe el documento en lugar de su tema.",
      fix: "Ve directo al contenido."
    },
    {
      id: "hedge", name: "Reservas apiladas", sev: 2,
      re: R`(?:podría\s+(?:potencialmente|posiblemente|eventualmente)|posiblemente\s+podría|quizás\s+podría|tal\s+vez\s+podría|en\s+algunos\s+casos\s+podría|es\s+posible\s+que\s+(?:quizás|tal\s+vez|posiblemente))`,
      msg: "Varias reservas seguidas; casi siempre reparan una afirmación exagerada.",
      fix: "Deja una sola reserva, y solo si la fuente la justifica."
    },

    // ---- Señales débiles ------------------------------------------------
    {
      id: "palabra-ia", name: "Palabra frecuente en texto automático", sev: 1,
      re: R`(?:crucial(?:es)?|pivotal(?:es)?|robust[oa]s?|meticulos[oa]s?|meticulosamente|intrincad[oa]s?|vibrantes?|entramado|aprovechar\s+el\s+poder|desbloquear|valios[oa]s?|holístic[oa]s?|sinergia|paradigma|revolucionari[oa]s?)`,
      msg: "Palabra que los modelos usan más que las personas.",
      fix: "Úsala solo si es la más precisa; si no, busca una más concreta."
    },
    {
      id: "asociacion", name: "Conexión vaga", sev: 1,
      re: R`(?:asociad[oa]s?\s+(?:con|a)|vinculad[oa]s?\s+(?:con|a)|relacionad[oa]s?\s+con|en\s+relación\s+con|en\s+conexión\s+con)`,
      msg: "Dice que hay un vínculo sin decir cuál.",
      fix: "Nombra la relación que da la fuente."
    },
    {
      id: "evita-ser", name: "Rodeo para evitar «es» o «tiene»", sev: 1,
      re: R`(?:funge\s+como|se\s+erige\s+como|se\s+alza\s+como|constituy(?:e|en)\s+un[ao]?s?|representa(?:n)?\s+un[ao]?s?|cuenta(?:n)?\s+con|ostenta(?:n)?|se\s+configura\s+como)`,
      msg: "Verbo largo donde bastaba «es» o «tiene».",
      fix: "Prueba con «es», «son» o «tiene»."
    },
    {
      id: "conector", name: "Conector de apertura", sev: 1, raw: true,
      re: R`(?<=^|[.!?]\s+)(?:Además|Asimismo|Adicionalmente|Por\s+otro\s+lado|En\s+conclusión|En\s+resumen|En\s+definitiva),`,
      msg: "Conector al inicio de oración; molesta solo si se repite.",
      fix: "Comprueba si la oración funciona sin él."
    },
    {
      id: "triada", name: "Posible tríada forzada", sev: 1, raw: true,
      re: R`(?<![\p{L}\p{N}])\p{L}{4,},\s\p{L}{4,}\sy\s\p{L}{4,}(?![\p{L}\p{N}])`,
      msg: "Tres elementos de una palabra; a veces se agrupan de a tres por ritmo.",
      fix: "Comprueba que cada uno aporte una idea distinta."
    }
  ];

  var COMPILED = RULES.map(function (r) {
    return { id: r.id, name: r.name, sev: r.sev, msg: r.msg, fix: r.fix, re: compile(r.re, r.raw) };
  });

  var ARTICLES = { el: 1, la: 1, los: 1, las: 1, un: 1, una: 1, unos: 1, unas: 1 };

  function sentences(text) {
    var out = [], re = /[^.!?…\n]+[.!?…]*/g, m;
    while ((m = re.exec(text)) !== null) {
      var raw = m[0], lead = raw.length - raw.replace(/^\s+/, "").length;
      var t = raw.trim();
      if (t) out.push({ text: t, start: m.index + lead, end: m.index + lead + t.length });
    }
    return out;
  }

  function wordsOf(s) { return s.split(/\s+/).filter(Boolean); }

  function structural(text) {
    var found = [], s = sentences(text), i, j;

    // Tres o más oraciones seguidas que empiezan igual
    i = 0;
    while (i < s.length) {
      var w = (wordsOf(s[i].text)[0] || "").toLowerCase().replace(/[^\p{L}]/gu, "");
      j = i + 1;
      while (j < s.length && w &&
        (wordsOf(s[j].text)[0] || "").toLowerCase().replace(/[^\p{L}]/gu, "") === w) j++;
      if (w && !ARTICLES[w] && j - i >= 3) {
        found.push({
          ruleId: "inicio-repetido", name: "Oraciones que empiezan igual", sev: 2,
          start: s[i].start, end: s[j - 1].end,
          msg: "Tres o más oraciones seguidas comienzan con «" + w + "».",
          fix: "Fúndelas, cambia el sujeto o empieza por la acción."
        });
      }
      i = j > i ? j : i + 1;
    }

    // Tres o más fragmentos cortos seguidos
    i = 0;
    while (i < s.length) {
      j = i;
      while (j < s.length && wordsOf(s[j].text).length <= 4) j++;
      if (j - i >= 3) {
        found.push({
          ruleId: "fragmentos", name: "Fila de fragmentos cortos", sev: 2,
          start: s[i].start, end: s[j - 1].end,
          msg: "Varias oraciones de cuatro palabras o menos seguidas.",
          fix: "Únelas en una oración con una afirmación específica."
        });
      }
      i = j > i ? j : i + 1;
    }
    return found;
  }

  function analyzeParagraph(text) {
    var all = [];
    COMPILED.forEach(function (r) {
      r.re.lastIndex = 0;
      var m;
      while ((m = r.re.exec(text)) !== null) {
        if (m[0].length === 0) { r.re.lastIndex++; continue; }
        var raw = m[0], lead = raw.length - raw.replace(/^\s+/, "").length;
        var t = raw.trim();
        all.push({ ruleId: r.id, name: r.name, sev: r.sev, msg: r.msg, fix: r.fix,
          start: m.index + lead, end: m.index + lead + t.length });
      }
    });
    structural(text).forEach(function (f) { all.push(f); });

    // Sin solapes: manda la severidad, luego el orden de aparición
    all.sort(function (a, b) { return b.sev - a.sev || a.start - b.start; });
    var kept = [];
    all.forEach(function (f) {
      var clash = kept.some(function (k) { return f.start < k.end && k.start < f.end; });
      if (!clash) kept.push(f);
    });
    kept.sort(function (a, b) { return a.start - b.start; });

    kept.forEach(function (f) {
      var t = text.slice(f.start, f.end);
      f.text = t.length > 250 ? t.slice(0, 250) : t; // Word limita la búsqueda a 255
      var occ = 0, pos = text.indexOf(f.text);
      while (pos !== -1 && pos < f.start) { occ++; pos = text.indexOf(f.text, pos + 1); }
      f.occ = occ;
    });
    return kept;
  }

  var WEIGHT = { 3: 1, 2: 0.7, 1: 0.3 };

  function analyzeAll(paragraphs) {
    var findings = [], words = 0;
    paragraphs.forEach(function (p, idx) {
      words += wordsOf(p).length;
      analyzeParagraph(p).forEach(function (f) { f.para = idx; findings.push(f); });
    });
    var weighted = findings.reduce(function (a, f) { return a + WEIGHT[f.sev]; }, 0);
    var density = words ? (weighted / words) * 100 : 0;
    var level = density < 2 ? "Pocas señales" : density < 5 ? "Algunas señales" : "Muchas señales";
    return {
      findings: findings, words: words,
      counts: { 3: count(3), 2: count(2), 1: count(1) },
      density: Math.round(density * 10) / 10, level: level
    };
    function count(n) { return findings.filter(function (f) { return f.sev === n; }).length; }
  }

  var api = { analyzeAll: analyzeAll, analyzeParagraph: analyzeParagraph, RULES: RULES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.HumanRules = api;
})(typeof window !== "undefined" ? window : globalThis);
