// ═══════════════ MODE DEMO (sejusedu.com/demo) ═══════════════
// Nomes es carrega a la ruta /demo (app/demo/page.jsx), ABANS de quadern.js.
// En aquest mode:
//   - no hi ha client de Supabase ni cap crida a /api/generar-comentaris (Anthropic)
//   - les dades son ficticies i es creen aqui, sempre iguals
//   - els canvis del visitant viuen nomes en memoria: en recarregar, tot torna a l'inici
//   - els comentaris IA de l'informe venen de /demo/comentaris-ia.json, generats abans
//     (scripts/generate-demo-comments.mjs) a partir d'aquestes mateixes dades
// quadern.js detecta el mode amb window.__QUADERN_DEMO__ i crida carregar() i comentarisIA().
(function(){
  var CURS = '3r A';
  var TRIM_IA = '2n Trimestre';
  var ASSIGNATURES = ['Català', 'Medi', 'Anglès'];

  // Mateixos noms i ordre que public/demo-informe/*.json (Matemàtiques i Ed. Física
  // d'"altres professors"), perque l'informe conjunt aparelli per número de llista.
  // base: nivell habitual · tendencia: canvi del 1r al 2n trimestre
  // forts / fluixos: competencies on destaca o li costa (son les que citen els comentaris IA)
  var PERFILS = [
    {nom:'Marc Roca Bosch',      base:5.8, tendencia:0.6,  forts:['medi-ce1','medi-ce3','lleng-ce3'],  fluixos:['lleng-ce5','lleng-ce9','angl-ce5']},
    {nom:'Sofia Vila Torrent',   base:7.0, tendencia:0.3,  forts:['angl-ce3','angl-ce2','lleng-ce2'],  fluixos:['lleng-ce4','medi-ce9','lleng-ce6']},
    {nom:'Laia Esteve Mas',      base:8.6, tendencia:0,    forts:['lleng-ce7','lleng-ce5','medi-ce10'], fluixos:['angl-ce3','medi-ce2','lleng-ce3']},
    {nom:'Joan Puig Serra',      base:6.3, tendencia:-0.4, forts:['medi-ce4','medi-ce7','angl-ce2'],   fluixos:['lleng-ce3','medi-ce10','lleng-ce5']},
    {nom:'Arnau Oms Ferrer',     base:7.4, tendencia:0.2,  forts:['medi-ce2','medi-ce6','lleng-ce6'],  fluixos:['angl-ce4','angl-ce5','lleng-ce7']},
    {nom:'Marta Font Giro',      base:4.9, tendencia:1.1,  forts:['lleng-ce7','angl-ce2','medi-ce4'],  fluixos:['lleng-ce5','medi-ce3','angl-ce3']},
    {nom:'Pol Llopis Camps',     base:8.0, tendencia:0.2,  forts:['angl-ce2','angl-ce3','angl-ce4'],   fluixos:['lleng-ce9','medi-ce8','lleng-ce5']},
    {nom:'Neus Carbonell Costa', base:5.6, tendencia:0.4,  forts:['medi-ce5','lleng-ce2','medi-ce6'],  fluixos:['lleng-ce4','angl-ce4','medi-ce2']},
    {nom:'Jordi Badia Valls',    base:8.3, tendencia:-0.2, forts:['medi-ce2','medi-ce1','lleng-ce6'],  fluixos:['angl-ce5','lleng-ce5','angl-ce3']},
    {nom:'Alba Trias Nadal',     base:6.1, tendencia:0.5,  forts:['lleng-ce3','medi-ce10','angl-ce3'], fluixos:['lleng-ce9','angl-ce5','medi-ce9']},
    {nom:'Roger Torres Vila',    base:7.0, tendencia:0,    forts:['medi-ce9','medi-ce8','lleng-ce4'],  fluixos:['angl-ce2','angl-ce3','lleng-ce3']},
    {nom:'Irene Comas Prat',     base:8.8, tendencia:0.1,  forts:['lleng-ce5','angl-ce3','medi-ce3'],  fluixos:['medi-ce9','medi-ce2','lleng-ce6']}
  ];

  // Observacions del professor a les activitats del 2n trimestre (s'envien a la IA tal qual:
  // mai cap nom). Els alumnes 4 i 8 tenen el mateix comportament anotat en dues assignatures.
  var OBSERVACIONS = {
    'Català': {1:'Ha millorat molt la presentació dels treballs.', 4:'Li costa respectar el torn de paraula.', 6:'Llegeix amb molta més seguretat que a l\'inici de curs.', 8:'Es distreu amb facilitat durant el treball individual.'},
    'Medi':   {1:'Molta motivació en els experiments.', 4:'Interromp sovint les explicacions.', 5:'Lidera molt bé el projecte del reciclatge.', 8:'Es distreu quan treballa en grup.', 9:'Molta autonomia en els projectes.'},
    'Anglès': {2:'Participa amb ganes en les activitats orals.', 3:'Li fa vergonya parlar en veu alta.', 6:'Encara té vergonya de parlar en veu alta.', 12:'Molt bona pronunciació.'}
  };
  var COMENTARIS_GENERALS = {
    'Català': {3:'Llegeix molt i ho demostra en els seus escrits.', 10:'Treballa amb constància.'},
    'Medi':   {11:'S\'orienta molt bé amb els mapes.'}
  };

  var NOMS_ACTIVITAT = {
    'lleng-ce1':'Les llengües de la classe', 'lleng-ce2':'Escolta: el conte', 'lleng-ce3':'Exposició oral', 'lleng-ce4':'Comprensió lectora',
    'lleng-ce5':'Redacció', 'lleng-ce6':'Recerca a la biblioteca', 'lleng-ce7':'Lectura en veu alta', 'lleng-ce8':'Explica-ho a un company',
    'lleng-ce9':'Dictat', 'lleng-ce10':'Debat de classe',
    'medi-ce1':'Experiment: la germinació', 'medi-ce2':'Repte: construïm un filtre', 'medi-ce3':'Els éssers vius', 'medi-ce4':'Alimentació saludable',
    'medi-ce5':'El cicle de l\'aigua', 'medi-ce6':'Projecte: reciclatge', 'medi-ce7':'El nostre municipi', 'medi-ce8':'Línia del temps',
    'medi-ce9':'Mapa de la comarca', 'medi-ce10':'Assemblea de classe',
    'angl-ce1':'Languages around us', 'angl-ce2':'Listening: daily routines', 'angl-ce3':'Oral presentation', 'angl-ce4':'Reading: animals',
    'angl-ce5':'Writing: my family', 'angl-ce6':'Mini research', 'angl-ce7':'Storytelling', 'angl-ce8':'Words in many languages', 'angl-ce9':'Grammar quiz'
  };
  var DATES = {'1r Trimestre':['14/10/2025','18/11/2025','09/12/2025'], '2n Trimestre':['20/01/2026','17/02/2026','10/03/2026']};
  var COLORS = ['sky','moss','honey','plum','clay'];

  // Pseudoaleatori amb llavor fixa: cada visita veu exactament les mateixes notes.
  function generador(llavor){
    return function(){
      llavor |= 0; llavor = llavor + 0x6D2B79F5 | 0;
      var t = Math.imul(llavor ^ llavor >>> 15, 1 | llavor);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function arrodonir(n){ return Math.round(Math.min(10, Math.max(1, n)) * 10) / 10; }

  // Omple l'estat global de quadern.js (prof, mesCursos, alumnes, activitats...).
  function carregar(){
    var rnd = generador(20260115);
    prof = {nom:'Anna Demo', centre:'Escola Demo', any:'2025-2026'};
    mesCursos = [{curs:CURS, assigns:ASSIGNATURES.slice()}];
    estat = {cursIdx:0, trimIdx:1, subjIdx:0};
    alumnes = PERFILS.map(function(p, i){
      var al = {id:'', ini:ini2(p.nom), nom:p.nom, color:COLORS[i % COLORS.length], comentaris:{}, actiu:true};
      ASSIGNATURES.forEach(function(subj){
        var c = COMENTARIS_GENERALS[subj] && COMENTARIS_GENERALS[subj][i + 1];
        if(c) setComentariAlumne(al, subj, c);
      });
      return al;
    });
    activitats = {};
    ['1r Trimestre', '2n Trimestre'].forEach(function(trim, ti){
      var nActs = ti === 0 ? 1 : 2;
      ASSIGNATURES.forEach(function(subj){
        getCompetenciesForSubject(subj).forEach(function(comp, ci){
          var k = CURS + '_' + trim + '_' + subj + '_' + comp.id;
          activitats[k] = [];
          for(var a = 0; a < nActs; a++){
            var act = {id:'demo_' + ti + '_' + a + '_' + comp.id, nom:(NOMS_ACTIVITAT[comp.id] || comp.nom) + (nActs > 1 ? ' ' + (a + 1) : ''),
              data:DATES[trim][(ci + a) % 3], notes:{}, altres:{}, notaAltres:{}};
            PERFILS.forEach(function(p, pi){
              var ini = alumnes[pi].ini;
              var nivell = p.base + p.tendencia * ti
                + (p.forts.indexOf(comp.id) !== -1 ? 1.1 : 0)
                + (p.fluixos.indexOf(comp.id) !== -1 ? -1.5 : 0);
              act.notes[ini] = {};
              comp.criteris.forEach(function(crit){ act.notes[ini][crit] = arrodonir(nivell + (rnd() - 0.5) * 0.9); });
              var obs = OBSERVACIONS[subj] && OBSERVACIONS[subj][pi + 1];
              act.altres[ini] = (obs && ti === 1 && ci === 0 && a === 0) ? obs : '';
              act.notaAltres[ini] = null;
            });
            activitats[k].push(act);
          }
        });
      });
    });
  }

  // Comentaris IA pregenerats, en lloc de cridar /api/generar-comentaris. Es retornen amb la
  // mateixa forma i el mateix emparellament per número de llista que la resposta real.
  var comentarisPromise = null;
  function comentarisIA(d){
    // Els comentaris es van generar per a aquestes tres assignatures: si el visitant n'afegeix
    // d'altres (p. ex. els fitxers de mostra de Matemàtiques), no quadrarien amb l'informe.
    var mateixesAssignatures = d.totsSubjs.length === ASSIGNATURES.length && ASSIGNATURES.every(function(s){ return d.totsSubjs.indexOf(s) !== -1; });
    if(d.curs !== CURS || d.etapa !== 'trimestre' || d.etapaText !== TRIM_IA || !mateixesAssignatures){
      toast('In the demo, AI comments are pre-generated for ' + CURS + ' · ' + TRIM_IA + ' with its 3 subjects (' + ASSIGNATURES.join(', ') + '). The report will be created without them.');
      return Promise.resolve(null);
    }
    if(!comentarisPromise){
      comentarisPromise = fetch('/demo/comentaris-ia.json').then(function(r){ if(!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
    }
    return Promise.all([comentarisPromise, new Promise(function(res){ setTimeout(res, 900); })]).then(function(resultats){
      var json = resultats[0];
      var comentaris = {};
      d.ordres.forEach(function(uid){ comentaris[uid] = (json.alumnes || {})[String(d.alumnesMap[uid].ordre)] || ''; });
      return {comentariClasse:json.classe || '', comentaris:comentaris};
    }).catch(function(err){
      comentarisPromise = null;
      console.warn('[demo] Could not load the pre-generated comments:', err.message);
      return null;
    });
  }

  // id -> nom de cada competencia. Es calcula a demanda: quadern-demo.js es carrega ABANS
  // de quadern.js, i getCompetenciesForSubject() encara no existeix en aquest moment.
  function nomsCompetencia(){
    var noms = {};
    ASSIGNATURES.forEach(function(subj){ getCompetenciesForSubject(subj).forEach(function(c){ noms[c.id] = c.nom; }); });
    return noms;
  }

  window.__QUADERN_DEMO__ = {curs:CURS, trimestre:TRIM_IA, assignatures:ASSIGNATURES, perfils:PERFILS, nomsCompetencia:nomsCompetencia, carregar:carregar, comentarisIA:comentarisIA};
})();
