/* ============================================================================
 * CONTENT GATE — run:  node tools/validate-content.js
 *
 * Machine-verifies EVERY piece of authored content so that generated content
 * (e.g. from a cheaper model) either passes or bounces — no trust required:
 *
 *   lessons   : syllabus ids resolve, unique ids, recall items well-formed
 *   passages  : question shapes, MCQ answer indices, translate lines appear in
 *               the text, and NO verb form above the passage's level
 *   apply     : cloze refs exist (verb/tense/person), engine computes the
 *               answer, item level covers the tense's syllabus level
 *   writing   : constraint specs valid, model answers satisfy their OWN
 *               constraints, task level covers every constrained tense
 *   vocab/idioms : well-formed, no duplicates
 *
 * Exit code 1 on any failure (CI-friendly).
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
global.window = {};
function load(rel) { (0, eval)(fs.readFileSync(path.join(__dirname, '..', rel), 'utf8')); }
['data/taxonomy.js', 'data/connectors.js', 'data/rubrics.js', 'data/strand-lessons.js', 'data/course.js',
 'data/verbs.js', 'data/vocab.js', 'data/idioms.js', 'data/grammar-docs.js', 'data/grammar.js',
 'data/passages.js', 'data/apply.js', 'data/writing.js', 'data/topics.js', 'data/resources.js',
 'js/engine.js', 'js/lessons.js', 'js/checker.js'].forEach(load);

const E = window.ENGINE, C = window.Checker;
let errors = 0, checks = 0;
function ok(cond, msg) { checks++; if (!cond) { errors++; console.error('  ✗ ' + msg); } }

/* ---------- tense scanning -------------------------------------------------
 * Which tenses a text requires — and the noun/verb homograph exemption that
 * makes the answer trustworthy — live in tools/lib/tense-scan.js, because
 * three tools now need the same answer: this gate, tools/tense-index.js
 * (which precomputes the `tenses` array every passage carries) and
 * tools/audit-tenses.js. Two copies of that logic would mean the app filters
 * on a field this file believes is wrong. See that file for the reasoning on
 * the generous reading and on why the homograph exemption needs BOTH of its
 * conditions. */
// tense key -> syllabus level (concept lessons don't gate tenses)
const TENSE_LEVEL = {};
(window.SEED_SYLLABUS || window.SYLLABUS || []).forEach(s => { if (E.TENSES.some(t => t.key === s.id)) TENSE_LEVEL[s.id] = s.level; });
const VALID_TENSES = new Set(E.TENSES.map(t => t.key));
/* SEED order breaks a tie between two tenses of the same level, so the
 * generated `tenses` field is deterministic. */
const SEED_ORDER = {};
(window.SEED_SYLLABUS || []).forEach((s2, i) => { SEED_ORDER[s2.id] = i; });
const SCAN = require('./lib/tense-scan.js')(E, TENSE_LEVEL, SEED_ORDER);
const isNounHere = SCAN.isNounHere;
const strip = h => String(h).replace(/<[^>]+>/g, '');

/* ---------- taxonomy: every tag must resolve ------------------------------
 * Content is located by level + strand + theme + the PCIC id it teaches
 * (see data/taxonomy.js). A typo'd theme or a stale spec id must fail the
 * build, not silently produce content that no track or lesson can find.
 *
 * MAX_LEVEL is 10, not 5: A1-B1 keeps gates 1-5, B2 takes 6-7, C1 takes 8-10.
 *
 * Tags are OPTIONAL while the corpus is migrated from the pre-syllabus
 * content, and validated whenever present. Coverage is reported at the end;
 * set STRICT_TAGS=1 once generation has caught up, and missing tags become
 * errors. */
const MAX_LEVEL = 10;
const STRICT_TAGS = process.env.STRICT_TAGS === '1';
const CEFR = new Set((window.LEVELS || []).map(l => l.code));
const THEME_IDS = new Set((window.THEMES || []).map(t => t.id));
const STRAND_IDS = new Set((window.STRANDS || []).map(t => t.id));
const REGISTER_IDS = new Set((window.REGISTERS || []).map(r => r.id));
const CONNECTOR_IDS = new Set((window.CONNECTORS || []).map(c => c.id));
const RUBRIC_IDS = new Set((window.RUBRICS || []).map(r => r.id));
const tagStats = { seen: 0, cefr: 0, theme: 0, pcic: 0, strand: 0 };

function checkTags(o, tag) {
  tagStats.seen++;
  if (o.cefr !== undefined) { ok(CEFR.has(o.cefr), `${tag}: unknown cefr "${o.cefr}"`); tagStats.cefr++; }
  else ok(!STRICT_TAGS, `${tag}: missing cefr`);
  if (o.theme !== undefined && o.theme !== null) { ok(THEME_IDS.has(o.theme), `${tag}: unknown theme "${o.theme}"`); tagStats.theme++; }
  if (o.strand !== undefined) { ok(STRAND_IDS.has(o.strand), `${tag}: unknown strand "${o.strand}"`); tagStats.strand++; }
  if (o.pcic !== undefined) {
    ok(Array.isArray(o.pcic) && o.pcic.length >= 1 && o.pcic.every(x => typeof x === 'string' && x.includes(':')),
       `${tag}: pcic must be a non-empty array of spec ids`);
    tagStats.pcic++;
  } else ok(!STRICT_TAGS, `${tag}: missing pcic`);
  // a level gate and a CEFR band must not contradict each other
  if (o.cefr && Number.isInteger(o.level)) {
    const band = (window.LEVELS || []).filter(l => l.code === o.cefr)[0];
    ok(!band || band.levels.indexOf(o.level) !== -1,
       `${tag}: level ${o.level} is not one of ${o.cefr}'s gates [${band ? band.levels : ''}]`);
  }
}

/* Strand-specific lesson blocks. A function lesson carries `exponents` (the
 * ways to perform the act, differentiated by REGISTER — without that axis a
 * function lesson collapses into a vocabulary list); a genre lesson carries
 * the rhetorical `moves` of the text and a `model` of it. data/taxonomy.js
 * declares which blocks each strand may use, and anything else is rejected so
 * a generator cannot invent a shape the renderer will not draw. */
function checkStrandBlocks(l) {
  const tag = `lesson "${l.id}"`;
  const strand = (window.STRANDS || []).filter(x => x.id === l.strand)[0];
  if (!strand) return;                                  // unknown strand already reported
  const ALL = ['keywords', 'sections', 'contrasts', 'pitfalls', 'examples', 'exponents', 'moves', 'model', 'checklist', 'words', 'collocations'];
  ALL.forEach(b => {
    if (l[b] === undefined) return;
    ok(strand.blocks.indexOf(b) !== -1, `${tag}: block "${b}" is not valid for strand "${l.strand}"`);
  });

  if (strand.blocks.indexOf('exponents') !== -1) {
    /* PERMITTED is not the same as REQUIRED, and only the grammar strand needs
     * the distinction. Grammar lessons were barred from carrying exponents at
     * all (data/taxonomy.js), which is why they were the thinnest in usable
     * Spanish in every band; opening the block up must not retroactively
     * invalidate ~100 existing lessons that do not carry one yet. A grammar
     * lesson that DOES carry exponents is still held to every rule below.
     *
     * Every other strand keeps the hard floor: a function lesson without
     * exponents is not a function lesson. */
    if (strand.exponentsOptional && l.exponents === undefined) return;
    ok(Array.isArray(l.exponents) && l.exponents.length >= 3, `${tag}: needs >=3 exponents`);
    const regs = new Set();
    (l.exponents || []).forEach((e, i) => {
      const et = `${tag} exponent[${i}]`;
      ok(!!e.es, `${et}: missing es`);
      ok(!!e.en, `${et}: missing en`);
      ok(REGISTER_IDS.has(e.register), `${et}: unknown register "${e.register}"`);
      regs.add(e.register);
    });
    // For function and discourse the teaching point IS the register contrast,
    // so one register is not a lesson. A notion lesson's exponents are
    // grammatical means, not social choices, and carry no such requirement.
    if (strand.registerContrast) {
      ok(regs.size >= 2, `${tag}: exponents span only one register (${[...regs]}) — a ${l.strand} lesson must contrast at least two`);
    }
  }
  if (l.moves !== undefined) {
    ok(Array.isArray(l.moves) && l.moves.length >= 2, `${tag}: genre needs >=2 moves`);
    (l.moves || []).forEach((m, i) => ok(m.h && m.html, `${tag} move[${i}]: needs h + html`));
  }
  if (l.model !== undefined) ok(l.model && l.model.text && l.model.text.length > 40, `${tag}: model text too short`);
  if (l.checklist !== undefined) ok(Array.isArray(l.checklist) && l.checklist.length >= 2, `${tag}: checklist needs >=2 items`);
  if (l.exponents) checkRegisterCoherence(l);
  // address consistency across every piece of connected prose in the lesson
  const proseBits = [];
  if (l.model && l.model.text) proseBits.push(['model', l.model.text]);
  (l.examples || []).forEach((e, i) => proseBits.push([`example[${i}]`, e.es]));
  (l.exponents || []).forEach((e, i) => proseBits.push([`exponent[${i}]`, e.es]));
  proseBits.forEach(([where, txt]) => {
    const m = addressMix(txt);
    ok(!m, `${tag} ${where}: mixes tú (${m ? m.tu.join(', ') : ''}) and vosotros (${m ? m.vos.join(', ') : ''}) address`);
  });
  /* A keyword table is the first thing a learner reads, so a row missing its
   * English is worse than no table: it looks like a translation and is not. */
  if (l.keywords !== undefined) {
    ok(Array.isArray(l.keywords) && l.keywords.length >= 2, `${tag}: keywords must be an array of 2+ rows`);
    (l.keywords || []).forEach((k, i) => {
      ok(!!k.es, `${tag} keyword[${i}]: missing es`);
      ok(!!k.en, `${tag} keyword[${i}]: missing en`);
    });
  }
  if (l.words !== undefined) ok(Array.isArray(l.words) && l.words.length >= 1, `${tag}: words must be a non-empty array`);
  if (l.collocations !== undefined) ok(Array.isArray(l.collocations), `${tag}: collocations must be an array`);
}

/* ---------- address consistency -------------------------------------------
 * A text that addresses one reader as "tú" must not slip into "vosotros". The
 * A2 horoscope model read "si tienes pareja, dedicadle más tiempo" — a
 * vosotros imperative among tú forms — and no gate could see it: dedicadle is
 * a perfectly good Spanish word, so the accent linter passed it, and nothing
 * else looked at person agreement ACROSS a text.
 *
 * Only tú vs vosotros is checked. Usted takes third-person forms that are
 * identical to "he/she", so a mixture with usted cannot be told from ordinary
 * narration and would only produce noise.
 *
 * Proper nouns are skipped: "París" happens to spell a vosotros form. */
function addressMix(text) {
  if (!text) return null;
  const raw = String(text);
  // a token capitalised anywhere in the text is treated as a name, not a verb
  const caps = new Set((raw.match(/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñü]+/g) || []).map(w => w.toLowerCase()));
  const only = (tok, person) => {
    if (caps.has(tok)) return false;
    const a = E.analyzeToken(tok);
    return a.length > 0 && a.every(x => x.person === person);
  };
  const toks = E.tokenize(raw);
  const tu = [...new Set(toks.filter(t => only(t, 'tú')))];
  const vos = [...new Set(toks.filter(t => only(t, 'vosotros')))];
  return (tu.length && vos.length) ? { tu, vos } : null;
}

/* ---------- register coherence -------------------------------------------
 * The register label on an exponent is the whole teaching point of a function
 * lesson, and the PCIC does not supply it (only 38 of 19,770 spec items carry
 * an explicit register annotation). So it is authored — which means it must be
 * FALSIFIABLE rather than merely reviewed, because a reviewer who reads the
 * label and the Spanish together will simply believe it.
 *
 * Spanish makes part of this mechanical: the form of address is a hard signal.
 * An exponent that calls its listener "tú" is not formal, whatever it claims,
 * and one that says "usted" is not colloquial. These rules do not certify that
 * a label is right; they catch the labels that are provably wrong, which is
 * the class of error that actually matters.
 *
 * The second check is consistency: the same exponent tagged two ways in two
 * lessons means at least one is wrong, and finding that needs no judgement. */
const TU_MARKERS = /\b(tú|te|ti|tu|tus|contigo|vosotros|os|vuestro|vuestra)\b/i;
/* Markers that PROVE usted address. "su", "le" and "les" are deliberately
 * absent: they are third-person far more often than they are usted, so
 * including them flagged "nadie le obligó a firmar" (nobody forced HIM) and
 * "se quedaba en su casa" (at HER place) as formal. A check that fires on
 * correct content is worse than no check. */
const USTED_MARKERS = /\b(usted|ustedes|sírvase|agradecería|quisiera)\b/i;
const COLLOQUIAL_TELLS = /\b(tío|tía|vale|o sea|hombre|mujer|venga|joder|guay|pues sí|qué va|ni de coña)\b/i;
const FORMAL_TELLS = /\b(estimado|atentamente|le ruego|me dirijo|expuesto|cordialmente|sírvase|no obstante|por cuanto)\b/i;
const exponentRegister = new Map();

function checkRegisterCoherence(l) {
  const tag = `lesson "${l.id}"`;
  (l.exponents || []).forEach((e, i) => {
    const et = `${tag} exponent[${i}] “${(e.es || '').slice(0, 40)}”`;
    const es = e.es || '';

    if (e.register === 'formal' || e.register === 'escrito') {
      ok(!TU_MARKERS.test(es), `${et}: labelled ${e.register} but addresses the listener as tú/vosotros`);
      ok(!COLLOQUIAL_TELLS.test(es), `${et}: labelled ${e.register} but uses a colloquial marker`);
    }
    if (e.register === 'coloquial') {
      ok(!USTED_MARKERS.test(es) || TU_MARKERS.test(es),
         `${et}: labelled coloquial but uses usted/su forms`);
      ok(!FORMAL_TELLS.test(es), `${et}: labelled coloquial but uses a formal formula`);
    }
    // an exponent offering both address forms should be split into two
    ok(!(TU_MARKERS.test(es) && USTED_MARKERS.test(es) && e.register !== 'neutral'),
       `${et}: mixes tú and usted forms — split it into one exponent per register`);

    // cross-lesson consistency: the same wording cannot be two registers
    const key = es.toLowerCase().replace(/[^a-záéíóúñü ]/g, '').trim();
    if (key) {
      const prev = exponentRegister.get(key);
      ok(!prev || prev.reg === e.register,
         `${et}: register "${e.register}" contradicts "${prev && prev.reg}" for the same exponent in ${prev && prev.where}`);
      if (!prev) exponentRegister.set(key, { reg: e.register, where: l.id });
    }
  });
}

/* probes — 3-5 items testing exactly what a lesson teaches. One artefact doing
 * three jobs: placement, the pre-lesson skip check, and the mastery gate. */
const probeIds = new Set(), probedLessons = new Set();
function checkProbes(l, tag) {
  // strand lessons are reachable twice (directly, and via GRAMMAR_LESSONS once
  // js/lessons.js merges them) — check each lesson's probes once only
  if (probedLessons.has(l.id)) return;
  probedLessons.add(l.id);
  // A lesson absorbed by an A1 merge keeps its own entry in STRAND_LESSONS, but
  // its probes now live on the merged lesson and were checked there. Checking
  // the source too would flag every one of them as a duplicate id.
  if ((window.LESSON_MERGED_INTO || {})[l.id]) return;
  if (l.probes === undefined) { ok(!STRICT_TAGS, `${tag}: missing probes`); return; }
  /* A merged lesson carries every source lesson's probes — placement and the
   * skip check need them all — so its budget scales with how many it merged.
   * Only the parts that AUTHOR probes count: the generated tense lessons never
   * had any, by design, because their checks are engine-computed recall items
   * (the endings, the haber forms). Pairing one with a strand lesson would
   * otherwise demand six more hand-written probes for a table the engine
   * already owns. */
  const authors = new Set((window.STRAND_LESSONS || []).map(s => s.id));
  const parts = Math.max(1, (l.mergedFrom || [l.id]).filter(id => authors.has(id)).length);
  ok(Array.isArray(l.probes) && l.probes.length >= 3 * parts && l.probes.length <= 6 * parts,
     `${tag}: needs ${3 * parts}-${6 * parts} probes, got ${(l.probes || []).length}`);
  (l.probes || []).forEach((pr, i) => {
    const pt = `${tag} probe[${i}]`;
    ok(/^p:/.test(pr.id || ''), `${pt}: id must start with "p:"`);
    ok(!probeIds.has(pr.id), `${pt}: duplicate probe id "${pr.id}"`); probeIds.add(pr.id);
    if (pr.kind === 'recall') ok(pr.front && pr.back, `${pt}: recall needs front/back`);
    else if (pr.kind === 'mcq') {
      ok(pr.q && Array.isArray(pr.options) && pr.options.length >= 2 && pr.options.length <= 4, `${pt}: bad options`);
      ok(Number.isInteger(pr.answer) && pr.answer >= 0 && pr.answer < (pr.options || []).length, `${pt}: bad answer index`);
    } else if (pr.kind === 'cloze') {
      ok(pr.text && pr.text.indexOf('___') !== -1, `${pt}: cloze needs ___ in text`);
      ok(Array.isArray(pr.accept) && pr.accept.length >= 1, `${pt}: cloze needs accept list`);
    } else ok(false, `${pt}: unknown probe kind "${pr.kind}"`);
  });
}

// ---------- lessons & syllabus ----------------------------------------------
{
  const lessons = window.GRAMMAR_LESSONS || [];
  ok(lessons.length >= (window.SEED_SYLLABUS || []).length, 'syllabus ids missing lessons: got ' + lessons.length);
  const ids = new Set(), recallIds = new Set();
  lessons.forEach(l => {
    ok(!ids.has(l.id), `lesson duplicate id "${l.id}"`); ids.add(l.id);
    ok(l.title && l.summary, `lesson "${l.id}": missing title/summary`);
    ok(l.level >= 1 && l.level <= MAX_LEVEL, `lesson "${l.id}": bad level ${l.level}`);
    checkTags(l, `lesson "${l.id}"`);
    checkProbes(l, `lesson "${l.id}"`);
    if (l.strand && l.strand !== 'grammar') checkStrandBlocks(l);
    ok((l.sections || []).length >= 1, `lesson "${l.id}": no sections`);
    ok((l.examples || []).length >= 1, `lesson "${l.id}": no examples`);
    (l.recall || []).forEach(r => {
      // "g:" = a grammar lesson's own recall point; "p:" = derived from a
      // strand lesson's probes (js/lessons.js withRecall). Both enrol into SRS.
      ok(/^[gp]:/.test(r.id), `recall "${r.id}" (lesson ${l.id}): id must start with "g:" or "p:"`);
      ok(!recallIds.has(r.id), `recall duplicate id "${r.id}"`); recallIds.add(r.id);
      ok(r.front && r.back, `recall "${r.id}": missing front/back`);

      /* WHAT REACHES THE REVIEW DECK. js/lessons.js grades every card with
       * seven predicates and sets r.srs; a card with srs false is still
       * asked at the end of its own lesson, where the table is on the page
       * above it and Reveal is one tap away, and simply never becomes a
       * flashcard. The predicates are the interesting part and nothing was
       * checking them, so the two below are the failure modes that had
       * actually leaked, pinned so they cannot leak again.
       *
       * Review TYPES the answer (js/views/review.js resolves `fixed` to
       * mode 'type'), which is what makes both of these unanswerable
       * rather than merely hard. */
      if (r.srs) {
        // Three items is not one answer: two of three right is a miss, and
        // the card lapses on a day the learner remembered most of it.
        ok(String(r.back).split(/\s*,\s*/).filter(Boolean).length < 3,
           `recall "${r.id}" (lesson ${l.id}) is in the review deck with a list for an answer ` +
           `("${r.back}") — typing three items in order is not recall`);
        // A gap opening a sentence, with no bracketed hint, has nothing
        // before it to pin it down: "Nací en Sevilla. ___ pasé toda mi
        // infancia." is Allí, and equally Ahí or Allá.
        if (!/\([^)]*\)/.test(r.front)) {
          ok(!/(^|[.!?]\s+)[«"“\s]*(_{2,}|＿+)/.test(String(r.front).replace(/^[^\wáéíóúñ¿¡_＿]*/, '')),
             `recall "${r.id}" (lesson ${l.id}) is in the review deck with an unhinted gap opening ` +
             `a sentence ("${r.front}") — more than one word fits`);
        }

        /* AN ANSWER WRITTEN OUT FOR A READER IS NOT AN ANSWER FOR A TEXT BOX.
         * A slash or a bracket is the signal: it says "either of these" to a
         * person and "type this exactly" to the checker. "quizá(s)" sat in
         * the review deck demanding the brackets back, which nobody types,
         * so the card could only ever be failed or revealed.
         *
         * The response is NOT to drop the card. js/checker.js answerForms
         * derives the forms a person would type — quizá and quizás, either
         * side of a spaced slash, the answer without its bracketed aside —
         * and review passes them to checkExact. What has to hold is that a
         * reasonable response EXISTS: if the derivation yields nothing but
         * the raw string back, the punctuation is load-bearing prose rather
         * than an "either of these", and the card is unanswerable. Six were,
         * and the fix for each was in the content — three answers rewritten,
         * three prose explanations vetoed out of the deck with srs:false. */
        if (/\/|\([^)]*\)/.test(r.back) && C && C.answerForms) {
          ok(C.answerForms(r.back).length > 1,
             `recall "${r.id}" (lesson ${l.id}) is in the review deck demanding its own ` +
             `punctuation back ("${r.back}") — no reasonable typed answer passes it. ` +
             `Rewrite the answer, or set srs:false on the probe`);
        }
      }
    });
  });

  /* …and the other direction, because the rule above has eaten good cards
   * twice now. A gap that opens a Spanish question or exclamation IS pinned,
   * by the rest of the sentence: nothing but "qué" opens "¿___ hora es?".
   * Both times the fix was a sharper rule rather than a looser one, and this
   * is what stops the next widening from being a blunter one. */
  {
    const pinned = ['¿___ hora es?', '¡___ cumpleaños!', '¿___ tal estás?'];
    const byFront = {};
    lessons.forEach(l => (l.recall || []).forEach(r => { byFront[String(r.front).trim()] = r; }));
    pinned.forEach(f => {
      const r = byFront[f];
      if (!r) return;                    // the card may legitimately be rewritten
      ok(r.srs === true,
         `recall "${r.id}" ("${f}") was dropped from the review deck — a gap opening a ¿…? ` +
         `or ¡…! is fixed by the rest of the sentence and belongs in review`);
    });
  }
  /* A seed id still has to resolve to something teachable — but "something"
   * now includes the lesson that absorbed it. Six tenses were being formed
   * twice (once by the generated ladder lesson, once by a PCIC strand lesson
   * that also formed them), so the pairs are merged; the ladder half keeps its
   * seed entry and its level, and LESSON_MERGED_INTO says where it went. */
  const mergedInto = window.LESSON_MERGED_INTO || {};
  (window.SEED_SYLLABUS || []).forEach(s =>
    ok(ids.has(s.id) || ids.has(mergedInto[s.id]),
       `syllabus id "${s.id}" has no lesson (and was not merged into one)`));

  /* ---- the course (data/course.js) ---------------------------------------
   * The teaching order used to be a sort, which guaranteed by construction
   * that every lesson appeared once and none was unreachable. Writing the
   * order down trades that guarantee for a readable one, so it has to be
   * checked here instead: a lesson missing from COURSE is invisible to the
   * session forever, and a lesson listed twice is taught twice. */
  /* COURSE is authored as units that own their days, plus bare day entries for
   * the stretches not yet organised into units. COURSE_DAYS is that flattened
   * (data/course.js derives it), and it is what "day N of the course" means. */
  const authored = window.COURSE || [];
  const course = window.COURSE_DAYS || [];
  ok(authored.length > 0, 'course: data/course.js defines no COURSE');
  ok(course.length > 0, 'course: COURSE_DAYS is empty — the flattening failed');

  // ---- units --------------------------------------------------------------
  const unitIds = new Set();
  authored.forEach((e, i) => {
    if (!e.unit) {
      // a bare band marker, or a day not yet in a unit
      const kinds = ['lesson', 'verbs', 'practice', 'band'].filter(k => e[k] !== undefined);
      ok(kinds.length === 1, `course[${i}]: needs exactly one of lesson/verbs/practice/band, has [${kinds}]`);
      if (e.band) ok(CEFR.has(e.band), `course[${i}]: band marker names unknown band "${e.band}"`);
      return;
    }
    const tag = `unit "${e.unit}"`;
    ok(!unitIds.has(e.unit), `${tag}: duplicate unit id`); unitIds.add(e.unit);
    ok(!!e.title, `${tag}: missing title`);
    ok(!!e.goal, `${tag}: missing goal — a unit is named for what the learner can do after it`);
    ok(Array.isArray(e.canDo) && e.canDo.length >= 1, `${tag}: needs at least one canDo`);
    ok(!e.band || CEFR.has(e.band), `${tag}: unknown band "${e.band}"`);
    ok(Array.isArray(e.days) && e.days.length >= 2, `${tag}: needs at least 2 days`);
    /* A unit ends with something the learner produces. That is the whole point
     * of the unit being a unit rather than a run of lessons, so it is checked
     * rather than left to discipline. */
    /* Core units only. An optional unit is depth on a topic the learner came
     * looking for — it ends when the explaining is done, and demanding a task
     * would make every deep dive cost a piece of homework nobody asked for. */
    if (!e.optional) {
      /* Two ways to end. The first two units (a1-u01, a1-u02: week one) end on their task lesson. Every week after
       * them ends on the review check, { practice, review, check }, the mixed review that closes the unit; the week
       * before it holds the Output (the unit's task lesson) where the course has one. Either way the unit must hold
       * a lesson day, and a unit that ends on a review must not be only practice days. */
      const lastDay = (e.days || [])[(e.days || []).length - 1] || {};
      const lastId = lastDay.lesson || '';
      const lastLesson = (window.ALL_LESSONS || []).find(l => l.id === lastId);
      const endsOnTask = !!(lastLesson && lastLesson.strand === 'task');
      const endsOnReview = !!(lastDay.practice && lastDay.review && lastDay.check);
      ok(endsOnTask || endsOnReview,
         `${tag}: last day is ${lastId ? `"${lastId}", which is not a task lesson` : 'not a task lesson or a review check day'}`);
      if (e.unit === 'a1-u01' || e.unit === 'a1-u02') {
        ok(endsOnTask, `${tag}: week one keeps its shape and ends on its task lesson`);
      } else {
        ok((e.days || []).some(d => d.lesson), `${tag}: a unit needs at least one lesson day`);
        const task = (e.days || []).some(d => d.lesson && ((window.ALL_LESSONS || []).find(l => l.id === d.lesson) || {}).strand === 'task');
        ok(task || endsOnReview, `${tag}: a unit needs a task lesson, an output day or a closing review check`);
      }
    }
  });
  /* The loader can resolve every course day's lesson for a learner of that day's band. A learner has the bands up to
   * their own on the page (js/bands-boot.js); a lesson that lives in a higher band's file (ten A1 days carry -a2 ids)
   * is fetched by Lessons.ensureLesson before the day is built (js/session.js withLesson). So the id must be in the
   * index map, name a real band, and that band's file must exist; a lesson in a lower or equal band is already there. */
  (function () {
    const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
    try { load('data/lessons/index.js'); } catch (e) { ok(false, 'course loader: data/lessons/index.js does not load'); return; }
    const ids = (window.LESSONS_INDEX && window.LESSONS_INDEX.ids) || {};
    const coreIds = new Set((window.ALL_LESSONS || lessons).map(l => l.id));
    const L = window.Lessons;
    let viaLoader = 0;
    course.forEach((d, i) => {
      if (!d.lesson) return;
      const b = L && L.bandOf ? L.bandOf(d.lesson) : ids[d.lesson];
      if (!b && coreIds.has(d.lesson)) return;      // a core tense lesson: on the page for every learner, in no band file
      const dayBand = BANDS.indexOf(d.band);
      ok(b && BANDS.indexOf(b) !== -1, `course day ${i} (${d.band}): lesson "${d.lesson}" is in no band file, so the loader cannot resolve it`);
      if (!b || BANDS.indexOf(b) === -1) return;
      ok(fs.existsSync(path.join(__dirname, '..', 'data', 'lessons', b.toLowerCase() + '.js')),
         `course day ${i}: lesson "${d.lesson}" lives in data/lessons/${b.toLowerCase()}.js, which does not exist`);
      if (BANDS.indexOf(b) > dayBand) viaLoader++;
    });
    console.log(`  course loader: ${viaLoader} course days reach a lesson in a higher band's file through Lessons.ensureLesson`);
  })();
  // Every day COURSE_DAYS produced must know which band it is in.
  course.forEach((d, i) => ok(!!d.band, `course day ${i}: no band — is there a band marker before it?`));
  /* Check against every lesson that EXISTS, not against GRAMMAR_LESSONS —
   * GRAMMAR_LESSONS *is* the course, so a lesson dropped from COURSE would
   * simply be absent from it and the omission would check out clean. */
  const allLessons = window.ALL_LESSONS || lessons;
  const allIds = new Set(allLessons.map(l => l.id));
  const placed = new Map();
  course.forEach((e, i) => {
    const kinds = ['lesson', 'verbs', 'practice'].filter(k => e[k] !== undefined);
    ok(kinds.length === 1, `course[${i}]: needs exactly one of lesson/verbs/practice, has [${kinds}]`);
    if (e.lesson) {
      ok(allIds.has(e.lesson), `course[${i}]: no such lesson "${e.lesson}"`);
      ok(!placed.has(e.lesson), `course[${i}]: "${e.lesson}" is already placed at ${placed.get(e.lesson)}`);
      placed.set(e.lesson, i);
    }
    if (e.verbs) {
      ok(Array.isArray(e.verbs) && e.verbs.length >= 1, `course[${i}]: empty verb day`);
      (e.verbs || []).forEach(inf =>
        ok(!!E.verbByInf(inf), `course[${i}]: verb day names "${inf}", which is not in data/verbs.js`));
    }
    /* A day may NAME its reading (data/course.js `passage`). Two things can go
     * wrong with a hand-written id and both are silent at runtime, because
     * js/session.js falls back to choosing for itself: a typo serves an
     * unrelated passage, and a legal id whose tenses the learner has not
     * reached by that day is withheld and never seen. Check both here so the
     * authored choice either holds or fails loudly. */
    if (e.passage !== undefined) {
      const p = (window.PASSAGES || []).find(x => x.id === e.passage);
      ok(!!p, `course[${i}]: names passage "${e.passage}", which does not exist`);
      if (p) {
        const band = (window.LEVELS || []).find(l => l.code === e.band);
        const gate = band ? band.levels[band.levels.length - 1] : 99;
        ok((p.level || 1) <= gate,
           `course[${i}]: passage "${e.passage}" is level ${p.level}, above ${e.band}'s gate ${gate}`);
        /* The tense must be taught by this day, not merely somewhere on the
         * course: `presente` is the floor, anything else has to have been
         * reached. Read the course itself for where each tense lands. */
        (p.tenses || []).forEach(tk => {
          if (tk === 'presente') return;
          const at = course.findIndex(d => d.lesson && (d.lesson === tk ||
            ((window.ALL_LESSONS || []).find(l => l.id === d.lesson) || {}).tense === tk));
          ok(at !== -1 && at <= i,
             `course[${i}]: passage "${e.passage}" needs ${tk}, taught on day ${at + 1} — it would be withheld`);
        });
      }
    }
  });
  /* A lesson has to be REACHABLE, which is not the same as being on the course.
   * Requiring every lesson in COURSE forced the whole 700-lesson knowledge base
   * onto one path, so a lesson could not be authored as reference without also
   * costing a learner a day. Two ways to be reachable now:
   *   - placed in COURSE                        (the core path)
   *   - status:'reference' AND linked from at   (the shelf underneath it)
   *     least one core lesson's `deeper`
   * The guarantee is unchanged — nothing is unreachable — just widened by one
   * case. A reference lesson nothing links to is still an error, because it is
   * exactly as invisible as one missing from COURSE. */
  const deepLinked = new Set();
  allLessons.forEach(l => (l.deeper || []).forEach(id => deepLinked.add(id)));
  // A lesson inside an OPTIONAL unit is reachable through that unit, which is a
  // better route than a `deeper` link from one core lesson: the unit gives it
  // a goal, an order and neighbours, where a deeper link gives it a doorway.
  const inOptionalUnit = new Set();
  Object.values(window.COURSE_UNITS || {}).forEach(u => {
    if (u.optional) (u.lessons || []).forEach(id => inOptionalUnit.add(id));
  });
  allLessons.forEach(l => {
    if (placed.has(l.id)) {
      ok(l.status !== 'reference',
         `lesson "${l.id}" is status:'reference' but is also placed in COURSE at ${placed.get(l.id)}`);
      ok(!inOptionalUnit.has(l.id),
         `lesson "${l.id}" is on the core path AND in an optional unit — it would be taught twice`);
      return;
    }
    ok(l.status === 'reference',
       `lesson "${l.id}" is in no course entry — mark it status:'reference' or place it`);
    ok(deepLinked.has(l.id) || inOptionalUnit.has(l.id),
       `reference lesson "${l.id}" is in no optional unit and linked from no lesson's \`deeper\` — nothing could reach it`);
  });
  // An optional unit is held to the same discipline as a core one, minus the
  // task: it must say what the learner will be able to do at the end.
  authored.filter(e => e.unit && e.optional).forEach(e => {
    const tag = `optional unit "${e.unit}"`;
    ok(!!e.goal, `${tag}: missing goal`);
    ok(Array.isArray(e.canDo) && e.canDo.length >= 1, `${tag}: needs at least one canDo`);
    ok(Array.isArray(e.days) && e.days.length >= 2, `${tag}: needs at least 2 lessons`);
    (e.days || []).forEach(d => ok(!!d.lesson,
      `${tag}: every entry must be a lesson — no verb or practice days in an optional unit`));
  });
  // Every `deeper` target must exist, and must actually be reference material:
  // pointing a deep-dive at a lesson the learner is walking anyway is a no-op.
  allLessons.forEach(l => (l.deeper || []).forEach(id => {
    ok(allIds.has(id), `lesson "${l.id}": \`deeper\` names "${id}", which is not a lesson`);
    const t = allLessons.find(x => x.id === id);
    if (t) ok(t.status === 'reference',
       `lesson "${l.id}": \`deeper\` names "${id}", which is not status:'reference'`);
  }));
  // An upgrade must point BACKWARDS — a lesson cannot upgrade one taught later.
  allLessons.forEach(l => {
    if (!l.upgrades) return;
    ok(allIds.has(l.upgrades), `lesson "${l.id}": \`upgrades\` names "${l.upgrades}", which is not a lesson`);
    if (placed.has(l.id) && placed.has(l.upgrades)) {
      ok(placed.get(l.upgrades) < placed.get(l.id),
         `lesson "${l.id}" upgrades "${l.upgrades}", which the course teaches later (${placed.get(l.upgrades)} > ${placed.get(l.id)})`);
    }
  });

  // Bands are slices of the one course, so their starts must ascend and land
  // on a real entry; anything else silently truncates or overlaps a band.
  const starts = window.COURSE_BANDS || {};
  const codes = Object.keys(starts).sort((a, b) => starts[a] - starts[b]);
  ok(codes.length === (window.LEVELS || []).length,
     `course: COURSE_BANDS names ${codes.length} bands, taxonomy defines ${(window.LEVELS || []).length}`);
  codes.forEach((c, i) => {
    ok(CEFR.has(c), `course: COURSE_BANDS has unknown band "${c}"`);
    ok(Number.isInteger(starts[c]) && starts[c] >= 0 && starts[c] < course.length,
       `course: band "${c}" starts at ${starts[c]}, outside the course`);
    if (i > 0) ok(starts[c] > starts[codes[i - 1]],
       `course: band "${c}" does not start after "${codes[i - 1]}"`);
  });
}

// ---------- passages ---------------------------------------------------------
{
  const seen = new Set();
  (window.PASSAGES || []).forEach(p => {
    const tag = `passage "${p.id}"`;
    ok(!seen.has(p.id), `${tag}: duplicate id`); seen.add(p.id);
    ok(p.level >= 1 && p.level <= MAX_LEVEL, `${tag}: bad level ${p.level}`);
    checkTags(p, tag);
    ok(p.title && p.text && E.tokenize(p.text).length >= 25, `${tag}: text too short/missing`);
    (p.gloss || []).forEach(g => ok(g.es && g.en, `${tag}: bad gloss entry`));
    ok((p.questions || []).length >= 2, `${tag}: needs >=2 questions`);
    (p.questions || []).forEach((q, i) => {
      const qt = `${tag} q[${i}]`;
      if (q.type === 'mcq') {
        ok(q.q && Array.isArray(q.options) && q.options.length >= 2 && q.options.length <= 4, `${qt}: bad options`);
        ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < (q.options || []).length, `${qt}: bad answer index`);
      } else if (q.type === 'short') {
        ok(q.q && Array.isArray(q.accept) && q.accept.length >= 1 && q.accept.every(a => a && typeof a === 'string'), `${qt}: bad accept list`);
      } else if (q.type === 'translate') {
        ok(q.line && p.text.indexOf(q.line) !== -1, `${qt}: line not found verbatim in text`);
        ok(q.model, `${qt}: missing model`);
      } else ok(false, `${qt}: unknown type "${q.type}"`);
    });
    { const m = addressMix(p.text);
      ok(!m, `${tag}: mixes tú (${m ? m.tu.join(', ') : ''}) and vosotros (${m ? m.vos.join(', ') : ''}) address`); }
    /* Level gate: every recognised verb form must be usable at this level.
     *
     * Read through SCAN.tenseAt rather than calling the engine directly, so
     * this decision and the `tenses` field checked just below are made by the
     * same code. They used to be made by two copies that agreed until one of
     * them learned something — the accent rule in tools/lib/tense-scan.js —
     * and then quietly disagreed about `este`. */
    const ptoks = E.tokenize(p.text);
    ptoks.forEach((tok, ti) => {
      const tk = SCAN.tenseAt(ptoks, ti);
      if (!tk) return;                        // not a verb here, or a noun homograph
      const minLevel = TENSE_LEVEL[tk] || 1;
      ok(minLevel <= p.level,
         `${tag}: verb "${tok}" needs level ${minLevel} (${tk}) but passage is level ${p.level}`);
    });
    /* `tenses` is what js/session.js withholds a passage on, and it is
     * GENERATED (tools/tense-index.js) — so the only thing worth checking is
     * that the file has not drifted from the text it describes. A stale field
     * is silent in a way a missing one is not: the passage still renders, it
     * is simply offered to a learner who has not met what is in it. */
    const want = SCAN.tensesOf(p.text);
    const got = p.tenses;
    ok(Array.isArray(got) && got.join(',') === want.join(','),
       `${tag}: \`tenses\` is ${got ? `[${got}]` : 'missing'} but the text needs ` +
       `[${want}] — run: node tools/tense-index.js`);
  });
}

// ---------- apply items ------------------------------------------------------
{
  (window.APPLY_ITEMS || []).forEach((it, i) => {
    const tag = `apply[${i}] (${it.type})`;
    ok(it.level >= 1 && it.level <= MAX_LEVEL, `${tag}: bad level ${it.level}`);
    checkTags(it, tag);
    ok(it.en, `${tag}: missing en gloss`);
    if (it.type === 'cloze') {
      ok(it.text && it.text.indexOf('___') !== -1, `${tag}: text needs ___`);
      const v = E.verbByInf(it.inf);
      ok(v, `${tag}: verb "${it.inf}" not in dataset`);
      ok(VALID_TENSES.has(it.tense), `${tag}: bad tense "${it.tense}"`);
      const pi = v && E.personsFor(it.tense).indexOf(it.person);
      ok(pi >= 0, `${tag}: person "${it.person}" invalid for ${it.tense}`);
      if (v && pi >= 0) {
        const ans = E.conjugate(v, it.tense)[pi];
        ok(ans && !/undefined/.test(ans), `${tag}: engine could not compute answer`);
      }
      ok((TENSE_LEVEL[it.tense] || 1) <= it.level, `${tag}: tense ${it.tense} is level ${TENSE_LEVEL[it.tense]}, item is ${it.level}`);
    } else if (it.type === 'transform') {
      ok(it.instruction && it.from && it.to, `${tag}: missing instruction/from/to`);
      const a = E.analyzeSentence(it.to || '');
      ok(a.verbs.length + a.compounds.length >= 1, `${tag}: target has no recognizable verb`);
    } else if (it.type === 'choice') {
      /* The non-verb contrast drill — ser/estar, por/para, lo/le. No engine
       * answer to check against (there is no paradigm for "which preposition"),
       * so the checks are on the shape instead: a real gap, at least two real
       * candidates, an answer that indexes one of them, and a `focus` — which
       * is what the SRS schedules on (js/views/apply.js choiceId), so a typo'd
       * focus would silently split one contrast into two review items. */
      ok(it.text && it.text.indexOf('___') !== -1, `${tag}: text needs ___`);
      ok(Array.isArray(it.options) && it.options.length >= 2, `${tag}: needs >=2 options`);
      ok(typeof it.answer === 'number' && it.options && it.answer >= 0 && it.answer < it.options.length,
         `${tag}: answer ${it.answer} out of range`);
      ok(new Set(it.options || []).size === (it.options || []).length, `${tag}: duplicate options`);
      ok(it.focus, `${tag}: missing focus (the contrast this drills)`);
      ok(it.why, `${tag}: missing why (shown after answering)`);
      /* A choice item must not smuggle in a verb form the learner has not been
       * taught. Read it exactly the way the passage gate above does — per
       * token, through SCAN.tenseAt — so a choice item and a passage cannot
       * disagree about what "es" is. SCAN.tensesOf is the wrong instrument
       * here: it answers "which tenses does this text require" for the
       * generated `tenses` field and reports every reading a form allows, so
       * it called `es` a present subjunctive and failed a level-1 item. */
      (it.options || []).forEach(opt => {
        const toks = E.tokenize(String(it.text || '').replace('___', opt));
        toks.forEach((tok, ti) => {
          const tk = SCAN.tenseAt(toks, ti);
          if (!tk) return;
          ok((TENSE_LEVEL[tk] || 1) <= it.level,
             `${tag}: option "${opt}" needs ${tk} (level ${TENSE_LEVEL[tk]}), item is ${it.level}`);
        });
      });
    } else ok(false, `${tag}: unknown type`);
  });
}

// ---------- writing tasks ----------------------------------------------------
{
  const CONSTRAINT_TYPES = new Set(['connectorFrom', 'avoidsAny', 'avoidsPerson',
    'subjunctiveAfter', 'cliticCluster', 'sePassive', 'distinctTenses', 'minSentences',
    'verbForm', 'verbFormAny', 'anyVerbInTense', 'person',
    'infinitiveUsed', 'verbType', 'containsWord', 'containsAny', 'minWords', 'maxWords',
    'question', 'negation', 'regex']);
  const seen = new Set();
  (window.WRITING_TASKS || []).forEach(t => {
    const tag = `writing "${t.id}"`;
    ok(!seen.has(t.id), `${tag}: duplicate id`); seen.add(t.id);
    ok(t.level >= 1 && t.level <= MAX_LEVEL, `${tag}: bad level ${t.level}`);
    checkTags(t, tag);
    if (t.type === 'build') {
      ok(t.en && t.answer && t.answer.split(' ').length >= 3, `${tag}: build needs en + answer of >=3 words`);
      return;
    }
    ok(t.type === 'translate' || t.type === 'write' || t.type === 'paragraph' || t.type === 'essay',
       `${tag}: unknown type "${t.type}"`);
    ok(t.prompt, `${tag}: missing prompt`);

    /* An essay is the only task shape that promises the learner a PROCESS —
     * plan it, draft it, compare it, mark it — so the four things that process
     * needs are required rather than optional. A rubric id that resolves to
     * nothing would leave js/essay.js showing a draft screen with no marking
     * phase, which is the one part of an essay that does not exist anywhere
     * else in the app. */
    if (t.type === 'essay') {
      ok(t.level >= 6, `${tag}: essays are B2/C1 only (level >= 6), got ${t.level}`);
      ok(!!t.brief, `${tag}: essay needs a brief (the situation, not the topic)`);
      ok(Array.isArray(t.plan) && t.plan.length >= 3,
         `${tag}: essay needs a plan of >= 3 moves`);
      ok(RUBRIC_IDS.has(t.rubric), `${tag}: unknown rubric "${t.rubric}"`);
      // The model is the reference for a 150-250 word text; a short one
      // teaches the learner that the word count was negotiable.
      (t.models || []).forEach(m => ok(String(m).trim().split(/\s+/).length >= 150,
        `${tag}: essay model is ${String(m).trim().split(/\s+/).length} words, needs >= 150`));
      ok((t.constraints || []).some(c => c.type === 'connectorFrom'),
        `${tag}: an essay must assert at least one connectorFrom — it is what makes it discourse rather than a long paragraph`);
      ok((t.constraints || []).filter(c => c.type === 'connectorFrom').every(c => !!c.minLevel),
        `${tag}: connectorFrom without minLevel on an essay is satisfied by "pero"`);
    }
    ok((t.constraints || []).length >= 1, `${tag}: needs >=1 constraint`);
    ok((t.models || []).length >= 1, `${tag}: needs >=1 model`);
    (t.constraints || []).forEach((c, i) => {
      const ct = `${tag} constraint[${i}] (${c.type})`;
      ok(CONSTRAINT_TYPES.has(c.type), `${ct}: unknown constraint type`);
      if (c.inf) ok(!!E.verbByInf(c.inf), `${ct}: verb "${c.inf}" not in dataset`);
      if (c.tense) {
        ok(VALID_TENSES.has(c.tense), `${ct}: bad tense "${c.tense}"`);
        ok((TENSE_LEVEL[c.tense] || 1) <= t.level, `${ct}: tense ${c.tense} is level ${TENSE_LEVEL[c.tense]}, task is ${t.level}`);
      }
      if (c.person) ok(E.PERSONS.indexOf(c.person) !== -1 || E.IMP_PERSONS.indexOf(c.person) !== -1, `${ct}: bad person "${c.person}"`);
      if (c.type === 'containsWord') ok(!!c.word, `${ct}: missing word`);
      if (c.type === 'containsAny') ok(Array.isArray(c.words) && c.words.length >= 2, `${ct}: needs >=2 words`);
      if (c.type === 'minWords' || c.type === 'maxWords') ok(Number.isInteger(c.n) && c.n > 0, `${ct}: bad n`);
      if (c.type === 'connectorFrom') {
        ok(CONNECTOR_IDS.has(c.class), `${ct}: unknown connector class "${c.class}"`);
        if (c.minLevel !== undefined) {
          ok(CEFR.has(c.minLevel), `${ct}: bad minLevel "${c.minLevel}"`);
          // A floor no marker in the class reaches can never be satisfied.
          const klass = (window.CONNECTORS || []).filter(k => k.id === c.class)[0];
          const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
          const reach = klass ? klass.items.filter(it =>
            BANDS.indexOf(it.level || 'B1') >= BANDS.indexOf(c.minLevel)).length : 0;
          ok(reach >= (c.n || 1),
            `${ct}: class "${c.class}" has ${reach} markers at ${c.minLevel}+, task needs ${c.n || 1}`);
        }
      }
      if (c.type === 'avoidsAny') ok(Array.isArray(c.words) && c.words.length >= 1, `${ct}: needs words`);
      if (c.type === 'avoidsPerson') ok(!!c.person, `${ct}: missing person`);
      if (c.type === 'subjunctiveAfter') ok(!!c.trigger, `${ct}: missing trigger`);
      if (c.type === 'distinctTenses' || c.type === 'minSentences') ok(Number.isInteger(c.n) && c.n > 0, `${ct}: bad n`);
      if (c.type === 'regex') { try { new RegExp(c.pattern, c.flags || 'i'); ok(true, ''); } catch (e) { ok(false, `${ct}: regex does not compile`); } }
    });
    (t.models || []).forEach(m => {
      const r = C.checkWriting(t, m);
      ok(r.allPass, `${tag}: model "${m}" fails its own constraints ` +
        `(${r.results.filter(x => !x.pass).map(x => strip(x.label)).join('; ')})`);
    });
  });
}

// ---------- rubrics ----------------------------------------------------------
/* A rubric is read by a learner with a draft in front of them, so the two
 * things that make it usable are structural and can be checked: every question
 * carries its repair, and no question is a yes/no about quality ("¿está bien
 * escrito?"), which the person who just wrote it cannot answer. The second is
 * caught crudely — a question with no verb of observation is usually an
 * opinion poll — but crudely is better than not at all. */
{
  const seenR = new Set();
  (window.RUBRICS || []).forEach(r => {
    const tag = `rubric "${r.id}"`;
    ok(!!r.id && !seenR.has(r.id), `${tag}: missing or duplicate id`); seenR.add(r.id);
    ok(!!r.label && !!r.en, `${tag}: needs label + en`);
    ok(Array.isArray(r.dims) && r.dims.length >= 3, `${tag}: needs >= 3 dimensions`);
    (r.dims || []).forEach(d => {
      const dt = `${tag} dim "${d.id}"`;
      ok(!!d.id && !!d.label && !!d.en, `${dt}: needs id + label + en`);
      ok(Array.isArray(d.asks) && d.asks.length >= 1, `${dt}: needs >= 1 ask`);
      (d.asks || []).forEach((a, i) => {
        ok(!!a.q && /\?/.test(a.q), `${dt} ask[${i}]: must be a question`);
        ok(!!a.fix && a.fix.length > 10, `${dt} ask[${i}]: every question needs an actionable fix`);
      });
    });
  });
}

// ---------- vocab & idioms ---------------------------------------------------
{
  const seenV = new Set();
  const GENDERS = new Set(['m', 'f', 'c']);
  (window.VOCAB || []).forEach((w, i) => {
    ok(w.es && w.en && w.cat, `vocab[${i}]: missing es/en/cat`);
    ok(!seenV.has(w.es), `vocab duplicate "${w.es}"`); seenV.add(w.es);
    checkTags(w, `vocab[${i}] "${w.es}"`);
    if (w.gender !== undefined) {
      ok(GENDERS.has(w.gender), `vocab "${w.es}": bad gender "${w.gender}"`);
      // the article a noun is taught with must agree with its recorded gender
      const art = String(w.es).match(/^(el|la|los|las) /);
      if (art) ok((/^(el|los)$/.test(art[1]) ? 'm' : 'f') === w.gender || w.gender === 'c',
        `vocab "${w.es}": article disagrees with gender "${w.gender}"`);
    }
    if (w.collocations !== undefined) {
      ok(Array.isArray(w.collocations) && w.collocations.length >= 1 &&
         w.collocations.every(c => typeof c === 'string' && c.trim()),
        `vocab "${w.es}": collocations must be a non-empty array of strings`);
      // a comma or bracket means the PCIC notation was mis-parsed into a list
      (w.collocations || []).forEach(c => ok(!/[(),/]/.test(c),
        `vocab "${w.es}": malformed collocation "${c}"`));
    }
  });
  /* GLUED VERB PHRASES. The PCIC harvest produced a handful of entries where a
   * multi-word expression arrived as one token with an article bolted on:
   * `el serjusto` for "to be (un)fair", `el quedarcampeón`, `serlegal`. They
   * are invisible in a reading exercise and unanswerable in a vocabulary game,
   * which is how they survived — nothing asked the learner to produce them
   * until Vocabulario existed.
   *
   * The signature is precise, so this can be a gate rather than a review list:
   * one token, glossed as a verb ("to …"), starting with a whole infinitive
   * the engine knows, and continuing with something that is itself a word. It
   * clears comerciar (remainder "ciar" is nothing) and serpiente, and catches
   * every real case. */
  {
    const INFS = (window.VERBS || []).map(v => v.inf).filter(i => i && i.length >= 3);
    const WORDS = new Set();
    (window.VOCAB || []).forEach(w => {
      String(w.es || '').toLowerCase().replace(/^(el|la|los|las|un|una)\s+/, '')
        .split(/\s+/).forEach(t => { if (t.length > 1) WORDS.add(t); });
    });
    ['lo', 'la', 'le', 'se', 'me', 'te', 'nos', 'bien', 'mal'].forEach(t => WORDS.add(t));
    (window.VOCAB || []).forEach(w => {
      const bare = String(w.es || '').toLowerCase().replace(/^(el|la|los|las|un|una)\s+/, '');
      if (/\s/.test(bare) || bare.length < 8) return;
      if (!/^to\s/.test(String(w.en || ''))) return;
      INFS.forEach(inf => {
        if (bare.length <= inf.length + 1 || bare.slice(0, inf.length) !== inf) return;
        const rest = bare.slice(inf.length);
        ok(!WORDS.has(rest),
          `vocab "${w.es}": looks like "${inf} ${rest}" run together — a verb phrase, not a word`);
      });
    });
  }

  const seenI = new Set();
  (window.IDIOMS || []).forEach((x, i) => {
    ok(x.es && x.en, `idiom[${i}]: missing es/en`);
    ok(!seenI.has(x.es), `idiom duplicate "${x.es}"`); seenI.add(x.es);
  });
}

// ---------- topics ("talk about X") — each has leveled prompts ---------------
{
  const seen = new Set();
  (window.TOPICS || []).forEach(t => {
    const tag = `topic "${t.id}"`;
    ok(!seen.has(t.id), `${tag}: duplicate id`); seen.add(t.id);
    ok(t.topic && Array.isArray(t.prompts) && t.prompts.length >= 1, `${tag}: needs topic + prompts[]`);
    (t.prompts || []).forEach((pr, pi) => {
      const ptag = `${tag} prompt[${pi}]`;
      ok(pr.prompt && pr.level >= 1 && pr.level <= MAX_LEVEL, `${ptag}: needs prompt + valid level`);
      ok((pr.constraints || []).length >= 1, `${ptag}: needs >=1 constraint`);
      ok((pr.models || []).length >= 1, `${ptag}: needs >=1 model`);
      (pr.constraints || []).forEach(c => {
        if (c.tense) {
          ok(VALID_TENSES.has(c.tense), `${ptag}: bad tense "${c.tense}"`);
          ok((TENSE_LEVEL[c.tense] || 1) <= pr.level, `${ptag}: tense ${c.tense} is level ${TENSE_LEVEL[c.tense]}, prompt is ${pr.level}`);
        }
        if (c.inf) ok(!!E.verbByInf(c.inf), `${ptag}: verb "${c.inf}" not in dataset`);
      });
      (pr.models || []).forEach(m => {
        const r = C.checkWriting(pr, m);
        ok(r.allPass, `${ptag}: model "${m}" fails its own constraints ` +
          `(${r.results.filter(x => !x.pass).map(x => strip(x.label)).join('; ')})`);
      });
    });
  });
}

// ---------- strand lessons (function / discourse / genre) -------------------
{
  const ids = new Set();
  (window.STRAND_LESSONS || []).forEach(l => {
    const tag = `strand lesson "${l.id}"`;
    ok(!!l.id && !ids.has(l.id), `${tag}: missing or duplicate id`); ids.add(l.id);
    ok(!!l.title && !!l.summary, `${tag}: missing title/summary`);
    ok(l.level >= 1 && l.level <= MAX_LEVEL, `${tag}: bad level ${l.level}`);
    ok(STRAND_IDS.has(l.strand), `${tag}: unknown strand "${l.strand}"`);
    ok((l.sections || []).length >= 1, `${tag}: no sections`);
    ok((l.examples || []).length >= 1, `${tag}: no examples`);
    checkTags(l, tag);
    checkProbes(l, tag);
    checkStrandBlocks(l);
  });
}

// ---------- wiring: index.html and the service worker --------------------
/* Every data and js file has to be listed as a <script> in index.html and as an
 * asset in sw.js. Nothing else checks this: the Node harnesses load modules
 * directly, so a file can be complete, valid and entirely absent from the page.
 * data/taxonomy.js, data/connectors.js and data/strand-lessons.js were all
 * missing from both — window.LEVELS was undefined in the browser, which left
 * the app with no profiles at all while every gate stayed green. */
{
  const read = f => { try { return fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); } catch (e) { return ''; } };
  const html = read('clasico.html'), sw = read('sw.js');
  const scripts = (html.match(/src="([^"]+\.js)"/g) || []).map(m => m.slice(5, -1));

  const onDisk = [];
  ['data', 'js', 'js/views'].forEach(dir => {
    let names = [];
    try { names = fs.readdirSync(path.join(__dirname, '..', dir)); } catch (e) { return; }
    names.filter(n => n.endsWith('.js')).forEach(n => onDisk.push(dir + '/' + n));
  });

  /* Files that belong to the ARCADE build (juegos/index.html) and must not be
   * in the full app. data/game-index.js is the games' question bank
   * precomputed out of the teaching corpus — the full app already carries that
   * corpus for the lessons, so loading a second copy of it would cost 2.2 MB
   * to save a walk it can afford. js/arcade.js is that build's boot. Both are
   * checked below against the arcade's own page and worker instead. */
  const ARCADE_ONLY = new Set(['data/packs.js', 'data/word-audio.js', 'data/convo-audio.js', 'js/convo-audio.js', 'data/game-index.js', 'data/word-rank.js', 'data/verb-gaps.js', 'data/phrases.js', 'data/conversations.js', 'js/convo.js', 'data/tense-cards.js', 'js/arcade.js', 'js/study.js', 'js/tensecheck.js',
    'data/grammar-cards.js', 'data/gaps-serestar.js', 'data/gaps-pasados.js', 'data/gaps-pronombres.js', 'data/gaps-subj.js', 'data/gaps-porpara.js']);

  /* The two whole-corpus files are SOURCES, not page scripts: node tools and
   * the content gate read them, tools/split-data.ts cuts them into
   * data/lessons/<band>.js and data/requires/<band>.js, and the browser loads
   * those. Loading the sources too would put 6 MB back on the boot path. */
  const SOURCE_ONLY = new Set(['data/strand-lessons.js', 'data/requires.js']);
  SOURCE_ONLY.forEach(f => {
    ok(scripts.indexOf(f) === -1, `index.html loads ${f}, which is a source file for the band split`);
    ok(sw.indexOf("'./" + f + "'") === -1, `sw.js caches ${f}, which is a source file for the band split`);
  });

  /* The band split: A1 on the page, every band file present, the boot script
   * ahead of lessons.js, nothing on-demand in the precache list, and the
   * precache list equal to what tools/gen-assets.js derives from index.html. */
  ['a1', 'a2', 'b1', 'b2', 'c1'].forEach(b => {
    ['data/lessons/', 'data/requires/'].forEach(d => {
      ok(fs.existsSync(path.join(__dirname, '..', d + b + '.js')), `${d}${b}.js is missing — run: npx tsx tools/split-data.ts`);
      if (b !== 'a1') ok(scripts.indexOf(d + b + '.js') === -1 && sw.indexOf("'./" + d + b + ".js'") === -1,
        `${d}${b}.js is loaded on demand; it must not be in index.html or the precache list`);
    });
  });
  ok(fs.existsSync(path.join(__dirname, '..', 'data/lessons/index.js')), 'data/lessons/index.js is missing — run: npx tsx tools/split-data.ts');
  ['data/lessons/index.js', 'js/bands-boot.js', 'data/lessons/a1.js', 'data/requires/a1.js'].forEach(f =>
    ok(scripts.indexOf(f) !== -1, `index.html does not load ${f}`));
  ok(scripts.indexOf('data/lessons/index.js') < scripts.indexOf('js/bands-boot.js') &&
     scripts.indexOf('js/bands-boot.js') < scripts.indexOf('js/lessons.js'),
     'index.html must load data/lessons/index.js, then js/bands-boot.js, then js/lessons.js');
  ok(/<script src="js\/bands-boot\.js">/.test(html) && /<script src="data\/lessons\/index\.js">/.test(html),
     'data/lessons/index.js and js/bands-boot.js must be classic scripts (no defer) so the band tags land ahead of js/lessons.js');
  try {
    const gen = require('./gen-assets.js').list();
    const have = [...sw.slice(sw.indexOf('var ASSETS = ['), sw.indexOf('];', sw.indexOf('var ASSETS = [')))
      .matchAll(/'([^']+)'/g)].map(m => m[1]);
    ok(JSON.stringify(gen) === JSON.stringify(have), 'sw.js ASSETS is out of date with index.html. Run: node tools/gen-assets.js (or node tools/bump-cache.js)');
  } catch (e) { ok(false, 'could not check the precache list: ' + e.message); }
  /* the split must be what a split would write now */
  try {
    const tsx = path.join(__dirname, '..', 'node_modules', '.bin', 'tsx');
    if (fs.existsSync(tsx)) {
      const r = require('child_process').spawnSync(tsx, [path.join(__dirname, 'split-data.ts'), '--check'], { encoding: 'utf8' });
      ok(r.status === 0, 'data/lessons or data/requires is stale — the source changed since the split. Run: npx tsx tools/split-data.ts ' + (r.stderr || '').trim().slice(0, 200));
    } else console.log('  (tsx not installed: skipped the band split freshness check)');
  } catch (e) { ok(false, 'could not check the band split: ' + e.message); }

  onDisk.filter(f => !ARCADE_ONLY.has(f) && !SOURCE_ONLY.has(f)).forEach(f => {
    ok(scripts.indexOf(f) !== -1, `index.html does not load ${f} — it will not exist in the browser`);
    ok(sw.indexOf("'./" + f + "'") !== -1, `sw.js does not cache ${f} — offline installs will miss it`);
  });
  ARCADE_ONLY.forEach(f => {
    ok(scripts.indexOf(f) === -1,
       `index.html loads ${f}, which is arcade-only — the full app builds its own index`);
  });

  /* ---- the arcade build (juegos/) --------------------------------------
   * Same two failure modes as the app, and they bite harder here: a script in
   * the page but not the worker works perfectly until the device goes offline,
   * which is the one condition this build exists for. */
  {
    const aHtml = read('juegos/index.html'), aSw = read('juegos/sw.js');
    ok(!!aHtml && !!aSw, 'the arcade build is missing juegos/index.html or juegos/sw.js');
    if (aHtml && aSw) {
      const aScripts = (aHtml.match(/src="([^"]+\.js)"/g) || []).map(m => m.slice(5, -1));
      aScripts.forEach(f => ok(aSw.indexOf("'" + f + "'") !== -1,
        `juegos/sw.js does not cache ${f} — the arcade would break offline, which is the only mode it is for`));
      // The shelf games deal from the word ranking, phrases and verbs. The 2.3 MB game index, the dead league and the
      // old study card are not shipped (they stay on disk for the buried games and their tests).
      ['../data/game-index.js', '../js/liga.js', '../js/study.js'].forEach(f =>
        ok(aScripts.indexOf(f) === -1, `juegos/index.html loads ${f}, which the arcade no longer ships`));
      ['../shared/backup.js', '../shared/hoy.js'].forEach(f =>
        ok(aScripts.indexOf(f) !== -1, `juegos/index.html does not load ${f}`));
      // The corpus must stay out, or the whole exercise was pointless.
      ['strand-lessons', 'passages', 'writing', 'apply', 'vocab', 'idioms'].forEach(f => {
        ok(aScripts.indexOf('../data/' + f + '.js') === -1,
           `juegos/index.html loads data/${f}.js — the arcade is built not to need it`);
      });
      /* ITS OWN ICON. The arcade shipped wearing the app's wave, so two apps
       * sat on the home screen under one icon and you could not tell which you
       * were opening. The files are generated by tools/make-icons.js; this
       * only checks it has not drifted back to borrowing the app's. */
      const aMan = read('juegos/manifest.json');
      ok(aMan.indexOf('../icons/') === -1,
         'juegos/manifest.json points at the app icons — the arcade needs its own, see tools/make-icons.js');
      ok(aHtml.indexOf('../apple-touch-icon.png') === -1,
         'juegos/index.html uses the app apple-touch-icon');
      ['icon-192.png', 'icon-512.png', 'icon-512-maskable.png', 'apple-touch-icon.png'].forEach(f => {
        ok(fs.existsSync(path.join(__dirname, '..', 'juegos/icons', f)),
           `juegos/icons/${f} is missing — run: node tools/make-icons.js`);
        ok(aSw.indexOf("'./icons/" + f + "'") !== -1,
           `juegos/sw.js does not cache icons/${f}, so the installed icon would not survive offline`);
      });

      const av = (aSw.match(/CACHE_VERSION\s*=\s*'([^']+)'/) || [])[1];
      try {
        const bump = require('./bump-cache.js');
        const awant = bump.hash('juegos/sw.js');
        ok(av === awant,
          `juegos/sw.js CACHE_VERSION (${av}) is stale. Run: node tools/bump-cache.js   (expected ${awant})`);
      } catch (e) { ok(false, 'could not check the arcade cache version: ' + e.message); }
    }

    /* The frequency ranking is generated from the vocabulary, the graph, the
     * verbs and tools/freq/. If any of them moved, Palabras would rank
     * yesterday's words. */
    ok(aHtml && aHtml.indexOf('../data/word-rank.js') !== -1 && aHtml.indexOf('../data/word-rank.js') < aHtml.indexOf('../js/gameitems.js'),
       'juegos/index.html must load ../data/word-rank.js before ../js/gameitems.js');
    try {
      const out = require('child_process').spawnSync(process.execPath,
        [path.join(__dirname, 'build-frequency.js'), '--check'], { encoding: 'utf8' });
      ok(out.status === 0,
         'data/word-rank.js is stale — the vocabulary, graph, verbs or tools/freq changed. ' +
         'Run: node tools/build-frequency.js');
    } catch (e) { ok(false, 'could not check data/word-rank.js: ' + e.message); }

    /* The Verbos sentence bank is compiled from tools/verbgaps/raw/*.json. */
    ok(aHtml && aHtml.indexOf('../data/verb-gaps.js') !== -1 && aHtml.indexOf('../data/verb-gaps.js') < aHtml.indexOf('../js/gameitems.js'),
       'juegos/index.html must load ../data/verb-gaps.js before ../js/gameitems.js');
    try {
      const out = require('child_process').spawnSync(process.execPath,
        [path.join(__dirname, 'build-verb-gaps.js'), '--check'], { encoding: 'utf8' });
      ok(out.status === 0,
         'data/verb-gaps.js is stale — tools/verbgaps/raw or judged.json changed. ' +
         'Run: node tools/build-verb-gaps.js');
    } catch (e) { ok(false, 'could not check data/verb-gaps.js: ' + e.message); }

    /* The tense cards (Juegos weekly check) load before the board, the file
     * must exist because the worker precaches it, and when a generator for it
     * exists it must not be stale. The mapping from a tense to the lesson that
     * teaches it (js/tensecheck.js) may only name lessons that exist: a strand
     * lesson in data/lessons/index.js, or a tense lesson, whose id is the
     * tense key itself (js/lessons.js builds one for every engine tense). */
    ok(aHtml && aHtml.indexOf('../data/tense-cards.js') !== -1 && aHtml.indexOf('../data/tense-cards.js') < aHtml.indexOf('../js/arcade.js'),
       'juegos/index.html must load ../data/tense-cards.js before ../js/arcade.js');
    ok(aHtml && aHtml.indexOf('../js/tensecheck.js') !== -1 && aHtml.indexOf('../js/tensecheck.js') < aHtml.indexOf('../js/arcade.js'),
       'juegos/index.html must load ../js/tensecheck.js before ../js/arcade.js');
    ok(fs.existsSync(path.join(__dirname, '..', 'data/tense-cards.js')),
       'data/tense-cards.js is missing but juegos/index.html and sw.js load it');
    {
      const gen = path.join(__dirname, 'tensecards/build.js');
      if (fs.existsSync(gen)) {
        try {
          const out = require('child_process').spawnSync(process.execPath, [gen, '--check'], { encoding: 'utf8' });
          ok(out.status === 0, 'data/tense-cards.js is stale — tools/tensecards changed. Run: node tools/tensecards/build.js');
        } catch (e) { ok(false, 'could not check data/tense-cards.js: ' + e.message); }
      }
      try {
        const sandbox = { window: {} };
        new Function('window', read('js/tensecheck.js'))(sandbox.window);
        const TCk = sandbox.window.TenseCheck;
        const idx = new Function('window', read('data/lessons/index.js') + '; return window.LESSONS_INDEX;')({});
        TCk.LADDER.forEach(t => {
          const id = TCk.LESSON[t];
          const isTenseLesson = id === t && ['presente', 'preterito', 'imperfecto', 'futuro', 'condicional', 'impneg', 'impsubj', 'futperf', 'perfsubj', 'condperf'].indexOf(t) !== -1;
          ok(isTenseLesson || (id && idx.ids[id]), `js/tensecheck.js maps ${t} to lesson "${id}", which does not exist`);
        });
        if (fs.existsSync(path.join(__dirname, '..', 'data/tense-cards.js'))) {
          const w2 = {};
          new Function('window', read('data/tense-cards.js'))(w2);
          TCk.LADDER.forEach(t => ok(w2.TENSE_CARDS && w2.TENSE_CARDS[t], `data/tense-cards.js has no card for ${t}`));
        }
      } catch (e) { ok(false, 'could not check the tense-card mapping: ' + e.message); }
    }

    /* The Frases bank is compiled from tools/phrases/phrases.json. */
    ok(aHtml && aHtml.indexOf('../data/phrases.js') !== -1 && aHtml.indexOf('../data/phrases.js') < aHtml.indexOf('../js/gameitems.js'),
       'juegos/index.html must load ../data/phrases.js before ../js/gameitems.js');
    /* The grammar tiles (Gramática): five gap banks built by tools/es/build-gaps.js, the tile list and cards in
     * data/grammar-cards.js, all loaded before gameitems.js and games.js. Every item is re-gated here. */
    {
      const GR = ['serestar', 'pasados', 'pronombres', 'subj', 'porpara'];
      ['../data/grammar-cards.js'].concat(GR.map(t => '../data/gaps-' + t + '.js')).forEach(f => {
        ok(aHtml && aHtml.indexOf(f) !== -1 && aHtml.indexOf(f) < aHtml.indexOf('../js/gameitems.js'), `juegos/index.html must load ${f} before ../js/gameitems.js`);
        ok(fs.existsSync(path.join(__dirname, '..', f.slice(3))), `${f.slice(3)} is missing`);
      });
      try {
        const out = require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'es', 'build-gaps.js'), '--check'], { encoding: 'utf8' });
        ok(out.status === 0, 'a data/gaps-*.js file is stale: ' + ((out.stdout || '') + (out.stderr || '')).trim().slice(0, 200) + ' Run: node tools/es/build-gaps.js');
      } catch (e) { ok(false, 'could not check the grammar banks: ' + e.message); }
      try {
        const w3 = {};
        new Function('window', read('data/grammar-cards.js'))(w3);
        const dash = s => /[–—]|\s-\s/.test(String(s));
        ['serestar', 'pasados', 'pronombres', 'subj', 'porpara', 'genero'].forEach(t => {
          const T = w3.GRAMMAR_TILES && w3.GRAMMAR_TILES[t], C = w3.GRAMMAR_CARDS && w3.GRAMMAR_CARDS[t];
          ok(T && T.name && T.rule && T.tags && Object.keys(T.tags).length, `data/grammar-cards.js has no tile for ${t}`);
          ok(C && C.when && C.when.length && C.table && C.examples && C.examples.length === 3 && C.trap, `data/grammar-cards.js has no complete card for ${t} (when, table, three examples, trap)`);
          if (C) ok(![].concat(C.when, C.examples.map(x => x.es + ' ' + x.en), [C.trap]).some(dash), `data/grammar-cards.js card ${t} has a dash in its text`);
        });
        const items = [];
        GR.forEach(t => { const w4 = {}; new Function('window', read('data/gaps-' + t + '.js'))(w4); (w4.ES_GAPS || []).forEach(x => items.push(x)); ok((w4.ES_GAPS || []).length >= 50, `data/gaps-${t}.js has under 50 items`); });
        items.forEach(g => {
          const bad = (g.q.match(/___/g) || []).length !== 1 || g.o.indexOf(g.a) === -1 || new Set(g.o.map(x => x.toLowerCase())).size !== g.o.length ||
            g.o.length < 2 || g.o.length > 4 || g.q.split(/\s+/).length > 14 || ['A1', 'A2', 'B1', 'B2', 'C1'].indexOf(g.b) === -1 || !g.e || !g.w || !g.t ||
            [g.q, g.e, g.w].concat(g.o).some(dash);
          if (bad) ok(false, `data/gaps-${g.k}.js: item fails the gate: ${g.q}`);
        });
        ok(items.length > 0, 'the grammar banks are empty');
      } catch (e) { ok(false, 'could not check the grammar data: ' + e.message); }
    }

    try {
      const out = require('child_process').spawnSync(process.execPath,
        [path.join(__dirname, 'build-phrases.js'), '--check'], { encoding: 'utf8' });
      ok(out.status === 0,
         'data/phrases.js is stale — tools/phrases/phrases.json changed. ' +
         'Run: node tools/build-phrases.js');
    } catch (e) { ok(false, 'could not check data/phrases.js: ' + e.message); }
  }

  /* The profiles were renamed from beginner/standard/refresher to A1-C1, and
   * comparisons against the old names do not error — they just quietly stop
   * matching. That silently disabled the beginner verb restriction, the paced
   * curriculum's day counter (so lessons never advanced), the roadmap's
   * beginner view and two game restrictions. Ban the strings outright. */
  {
    ['js', 'js/views'].forEach(d => {
      let names = [];
      try { names = fs.readdirSync(path.join(__dirname, '..', d)); } catch (e) { return; }
      names.filter(n => n.endsWith('.js') && d + '/' + n !== 'js/profile.js').forEach(n => {
        const src = read(d + '/' + n);
        [/'beginner'/, /'refresher'/, /"beginner"/, /"refresher"/].forEach(re => {
          ok(!re.test(src),
            `${d}/${n} compares against an old profile name (${re.source}) — profiles are A1-C1; use Profile.isPaced() or params().usesCurriculum`);
        });
      });
    });
  }

  /* "Empezar de cero" must clear every key the app writes, or a reset leaves
   * debris and the learner is not actually starting fresh. fluidez.theme is
   * deliberately kept — resetting your Spanish should not turn off dark mode. */
  {
    const used = new Set();
    ['js', 'js/views'].forEach(d => {
      let names = [];
      try { names = fs.readdirSync(path.join(__dirname, '..', d)); } catch (e) { return; }
      names.filter(n => n.endsWith('.js')).forEach(n => {
        (read(d + '/' + n).match(/'fluidez\.[a-zA-Z.]*'/g) || []).forEach(k => used.add(k.replace(/'/g, '')));
      });
    });
    // Match the KEYS array itself. Searching the whole file was vacuous: the
    // export list mentions the same keys, so a key dropped from the reset was
    // still "found" and the check silently passed.
    const settings = read('js/settings.js');
    const decl = (settings.match(/var KEYS = \[([\s\S]*?)\];/) || [])[1] || '';
    ok(!!decl, 'js/settings.js: could not find the KEYS list');
    used.forEach(k => {
      ok(decl.indexOf("'" + k + "'") !== -1,
        `js/settings.js KEYS does not include ${k} — export and reset would both miss it`);
    });
  }

  // the build marker shown in Ajustes must match the worker, or it misreports
  // which code is running — the one thing a cache-first app most needs to know
  var swv = (sw.match(/CACHE_VERSION\s*=\s*'([^']+)'/) || [])[1];
  var pv = (read('js/perf.js').match(/BUILD\s*=\s*'([^']+)'/) || [])[1];
  ok(swv && pv && swv === pv, `js/perf.js BUILD (${pv}) does not match sw.js CACHE_VERSION (${swv})`);
  /* Agreeing with each other is not enough — they agreed perfectly while nine
   * changed files sat behind a stale cache, so the app was live and invisible.
   * The version has to match the CONTENT it is caching. */
  try {
    const bump = require('./bump-cache.js');
    const want = bump.hash();
    ok(swv === want,
       `sw.js CACHE_VERSION (${swv}) is stale — cached files have changed since it was set. ` +
       `Run: node tools/bump-cache.js   (expected ${want})`);
  } catch (e) {
    ok(false, 'could not check the cache version: ' + e.message);
  }

  // load order: a data file must come before the js that reads its global
  const order = f => scripts.indexOf(f);
  [['data/taxonomy.js', 'js/profile.js'], ['data/taxonomy.js', 'js/lessons.js'],
   ['data/connectors.js', 'js/checker.js'], ['data/lessons/a1.js', 'js/lessons.js'], ['data/requires/a1.js', 'js/known.js'],
   ['data/verbs.js', 'js/engine.js']].forEach(([first, then]) => {
    if (order(first) === -1 || order(then) === -1) return;
    ok(order(first) < order(then), `index.html loads ${then} before ${first} — the global will be undefined`);
  });
}

// ---------- every global the app reads is loaded or injected -----------------------
/* A feature can ship dead: data/story/index.js existed and js/session.js and js/library.js read STORY_INDEX, but
 * index.html never loaded it, so the serial reached no learner while every other gate stayed green. For each
 * window.NAME (upper case) that js/**\/*.js reads, some file must define it, and that file must be one index.html
 * loads or one a js/ file injects by name (a "data/....js" string literal). */
{
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(d, e.name)) : (/\.js$/.test(e.name) ? [path.join(d, e.name)] : []));
  const root = path.join(__dirname, '..');
  const jsFiles = walk(path.join(root, 'js')).filter(f => !/lib\.bundle\.js$/.test(f));
  const html = fs.readFileSync(path.join(root, 'clasico.html'), 'utf8');
  const loaded = new Set((html.match(/src="([^"]+\.js)"/g) || []).map(m => m.slice(5, -1)));
  const injected = new Set();
  jsFiles.forEach(f => (fs.readFileSync(f, 'utf8').match(/['"](data\/[A-Za-z0-9_\/.-]+\.js)['"]/g) || [])
    .forEach(m => injected.add(m.slice(1, -1))));
  const reachable = [...new Set([...loaded, ...injected])].filter(f => fs.existsSync(path.join(root, f)));
  const texts = reachable.map(f => fs.readFileSync(path.join(root, f), 'utf8'));
  jsFiles.forEach(f => { const rel = path.relative(root, f); if (!reachable.includes(rel)) { /* a js file nothing loads defines nothing */ } });
  const reads = new Map();
  jsFiles.forEach(f => {
    const t = fs.readFileSync(f, 'utf8');
    for (const m of t.matchAll(/window\.([A-Z][A-Z0-9_]+)\b/g)) if (!reads.has(m[1])) reads.set(m[1], path.relative(root, f));
  });
  /* Computed names (window.BANK_ + band) end in an underscore and are injected by band; GAME_INDEX is read only by
   * the buried arcade games (the page no longer loads data/game-index.js), and gameitems.js falls back without it. */
  const OPTIONAL = new Set(['GAME_INDEX', 'WORD_RANK', 'VERB_GAPS', 'PHRASES', 'ES_CONVOS', 'TENSE_CARDS', 'ES_GAPS', 'GRAMMAR_TILES', 'GRAMMAR_CARDS', 'ES_CONVO_AUDIO', 'GA_CONVO_AUDIO']);
  for (const [name, from] of reads) {
    if (/_$/.test(name) || OPTIONAL.has(name)) continue;
    const def = new RegExp('(?:window\\.|^|[\\s;,(])' + name + '\\s*=(?!=)|window\\[[^\\]]*\\]\\s*=', 'm');
    const direct = new RegExp('(?:window\\.|[\\s;(])' + name + '\\s*=(?!=)');
    ok(texts.some(t => direct.test(t)),
      `window.${name} is read (first in ${from}) but no file index.html loads or a js/ file injects defines it`);
  }
}

// ---------- resources -------------------------------------------------------
{
  (window.RESOURCES || []).forEach((g, i) => {
    ok(g.category && Array.isArray(g.items) && g.items.length >= 1, `resources[${i}]: needs category + items`);
    (g.items || []).forEach((it, j) => ok(it.label && /^https?:\/\//.test(it.url || ''),
      `resources[${i}].items[${j}]: needs label + http(s) url`));
  });
}

console.log(`\nLessons: ${(window.GRAMMAR_LESSONS || []).length}+${(window.STRAND_LESSONS || []).length}  Passages: ${(window.PASSAGES || []).length}` +
  `  Apply: ${(window.APPLY_ITEMS || []).length}  Writing: ${(window.WRITING_TASKS || []).length}`);
console.log(`Checks run: ${checks}`);
{
  const pct = n => tagStats.seen ? Math.round(100 * n / tagStats.seen) + '%' : '—';
  console.log(`Tag coverage over ${tagStats.seen} tagged-eligible items` +
    (STRICT_TAGS ? ' [STRICT]' : ' [migrating — set STRICT_TAGS=1 to enforce]') + ':');
  console.log(`  cefr ${pct(tagStats.cefr).padStart(4)}   pcic ${pct(tagStats.pcic).padStart(4)}` +
    `   theme ${pct(tagStats.theme).padStart(4)}   strand ${pct(tagStats.strand).padStart(4)}`);
}
if (errors) { console.error(`\n❌ ${errors} problem(s) found.`); process.exit(1); }
console.log('\n✅ All content valid.');
