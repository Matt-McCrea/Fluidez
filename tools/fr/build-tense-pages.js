#!/usr/bin/env node
/* ============================================================================
 * build-tense-pages.js: tools/desk/src/fr/grammar-part1.json, the desk pages for the tenses
 * that have no phone card: futur antérieur, conditionnel passé, subjonctif passé, passé simple
 * and imparfait du subjonctif (for reading), plus the pluperfect and near future pages with
 * their irregular verbs added (they replace the card pages of the same id).
 *   node tools/fr/build-tense-pages.js
 * The prose is written here; every verb form is computed from francais/data/verbs.js through
 * the desk's own conjugation tables (desk/fr/lang.js), never typed. Run node tools/desk/build.js fr after.
 * ========================================================================== */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
global.window = global; global.Desk = { lite: o => o };
require(path.join(ROOT, 'desk/fr/lang.js'));
const V = require(path.join(ROOT, 'francais/data/verbs.js'));
const T = Desk.lang.conj.tenses;
const verb = w => { const v = V.find(x => x.v === w); if (!v) throw new Error('no verb ' + w); return v; };
const table = (w, id) => T(verb(w)).find(t => t.id === id).rows.map(r => [r[0].replace(/^(que )?j’$/, '$1je'), r[1]]);
const plain = f => f.replace(/\(e\)\(s\)/g, 's').replace(/\(e\)s/g, 's').replace(/\(es\)/g, '').replace(/\(e\)/g, '');   // the tabs give the masculine, for typing
const en = w => verb(w).en.replace(/^to /, '');
const SUBJ = { je: 'je', tu: 'tu', 'il / elle / on': 'il / elle', nous: 'nous', vous: 'vous', 'ils / elles': 'ils / elles' };
const VOW = /^[aeiouyéèêâîôûœh]/i;
function cell(label, form, pre, bold) {
  const subj = pre ? label.replace(/^qu’il \/ elle \/ on$/, 'qu’il / elle').replace(/^qu’ils \/ elles$/, 'qu’ils / elles') : (SUBJ[label] || label);
  const f = bold(form);
  if (pre) return /^(que je|que j’)$/.test(label) || label === 'que je' ? (VOW.test(form) ? 'que j’' : 'que je ') + f : subj + (/’$/.test(subj) ? '' : ' ') + f;
  if (subj === 'je' && VOW.test(form)) return 'j’' + f;
  return subj + ' ' + f;
}
const rowLabel = (label, pre) => pre ? label.replace(/^que j’$/, 'que je') : (SUBJ[label] || label);
function tbl(id, verbs, pre, bold) {
  return { t: 'table', head: [''].concat(verbs.map(w => w + ' (' + en(w) + ')')), rows: table(verbs[0], id).map((r, i) => [rowLabel(r[0], pre)].concat(verbs.map(w => { const q = table(w, id)[i]; return cell(q[0], q[1], pre, bold); }))) };
}
const auxBold = f => f.replace(/^(\S+)/, '<b>$1</b>').replace(/(\(e\)\(s\)|\(e\)s|\(es\)|\(e\))/g, '<b>$1</b>');
const endBold = w => f => { const st = w.slice(0, -2); return f.indexOf(st) === 0 ? st + '<b>' + f.slice(st.length) + '</b>' : f; };
function tabs(ids, words) {
  return { t: 'tabs', tabs: words.map(w => ({ label: w + ' (' + en(w) + ')', blocks: ids.map(id => ({ t: 'table', head: ['', ''], rows: table(w, id).map(r => [r[0], plain(r[1])]) })) })) };
}
const tabsNamed = (ids, names, words) => ({ t: 'tabs', tabs: words.map(w => ({ label: w + ' (' + en(w) + ')', blocks: [].concat(...ids.map((id, i) => [{ t: 'h', text: names[i] }, { t: 'table', head: ['', ''], rows: table(w, id).map(r => [r[0], plain(r[1])]) }])) })) });
const IRR = ['être', 'avoir', 'aller', 'venir', 'faire', 'prendre', 'voir', 'se lever'];
const H = text => ({ t: 'h', text });
const L = items => ({ t: 'list', items });
const P = html => ({ t: 'p', html });
const X = items => ({ t: 'ex', items: items.map(a => ({ x: a[0], en: a[1] })) });
const N = html => ({ t: 'note', html });
const TEN = 'Verb tenses';

const pages = [];
/* pluperfect and near future: the card pages, with the irregular verbs added */
const cards = (() => { try { global.window = global; require(path.join(ROOT, 'desk/fr/data/grammar.js')); return window.DESK_GRAMMAR.groups[0].pages; } catch (e) { return []; } })();
const card = id => { const p = cards.find(x => x.id === id); if (!p) throw new Error('no card page ' + id + ': run node tools/desk/build.js fr first'); return p; };
const cut = (p) => { const i = p.blocks.findIndex(b => b.t === 'h' && /^(Irregular verbs|Just done)/.test(b.text)); return (i < 0 ? p.blocks : p.blocks.slice(0, i)).filter(b => b.t !== 'tabs'); };   // safe to run again on its own output
{
  const q = card('pqp');
  pages.push({ id: 'pqp', replaces: ['pqp'], title: q.title, te: q.te, short: q.short, level: q.level, tenses: ['pqp'], see: ['passe-compose', 'fa', 'cp', 'imp'], blocks: cut(q).concat([H('Irregular verbs'), P('The auxiliary and the participle are the whole difficulty. Verbs of movement and the pronominal verbs take <i>être</i> and the participle agrees; the tabs give the masculine form.'), tabs(['pqp'], IRR)]) });
  const f = card('fp');
  const fpBlocks = cut(f).concat([
    H('Just done: venir de'),
    P('<i>Venir</i> in the present plus <i>de</i> and the infinitive says that something has only just happened: <i>je viens d’arriver</i> (I have just arrived). Before a vowel, <i>de</i> becomes <i>d’</i>.'),
    tbl('pr', ['parler', 'finir', 'arriver'], false, x => x.replace(/^(\S+)/, '<b>$1</b>')),
    X([['Le train vient de partir.', 'The train has just left.'], ['Nous venons d’arriver.', 'We have just arrived.'], ['Elle vient de téléphoner.', 'She has just phoned.']]),
    N('A pronominal verb keeps its pronoun in front of the infinitive: <i>Je vais me lever</i>, <i>Je viens de me lever</i>.'),
    H('Irregular verbs'),
    P('Only <i>aller</i> and <i>venir</i> change. These tabs show what happens with a pronominal verb, with a vowel after <i>de</i>, and with the two verbs that are never regular.'),
    tabsNamed(['fp', 'pr'], ['Going to', 'Just done'], ['se lever', 's\'habiller', 'arriver', 'être'])]);
  pages.push({ id: 'fp', replaces: ['fp'], title: 'Going to and just done: the near future and recent past', te: 'Le futur proche et le passé récent', short: f.short.replace(/ And what has only just.*$/, '') + ' And what has only just happened: Je viens d’arriver.', level: f.level, tenses: ['fp', 'pr'], see: ['present', 'fut'], blocks: fpBlocks, keywords: ['near future', 'recent past', 'just done', 'venir de', 'aller plus infinitive', 'je viens de', 'passe recent', 'futur proche'] });
}
pages.push({
  id: 'fa', title: 'The future perfect: will have done', te: 'Le futur antérieur', level: 'B1', tenses: ['fa'], see: ['fut', 'passe-compose', 'pqp', 'cp'],
  short: 'An action that will be finished before another future moment: Quand tu arriveras, j’aurai fini.',
  keywords: ['future perfect', 'will have done', 'futur anterieur', 'quand j aurai fini', 'des que', 'after the future', 'have finished by'],
  blocks: [H('When to use it'),
    L(['Something that will be finished before another future moment or deadline: <i>Demain à midi, nous aurons terminé.</i> By noon tomorrow we will have finished.', 'After <i>quand, lorsque, dès que, aussitôt que, après que</i> when the main verb is in the future. French puts both verbs in the future, where English uses the present perfect: <i>Dès qu’il aura fini, il t’appellera.</i> As soon as he has finished, he will call you.', 'A guess about the past in a formal style: <i>Il aura oublié.</i> He will have forgotten.']),
    H('How it is formed'),
    P('The future of <i>avoir</i> or <i>être</i> plus the past participle: <i>j’aurai parlé</i>, <i>je serai allé</i>. The same verbs take <i>être</i>, and the participle agrees in the same way as in the passé composé: <i>elle sera partie</i>.'),
    tbl('fa', ['parler', 'finir', 'aller'], false, auxBold),
    H('Examples'),
    X([['Quand tu arriveras, j’aurai déjà mangé.', 'When you arrive, I will already have eaten.'], ['Elle aura fini avant la fin du mois.', 'She will have finished before the end of the month.'], ['Lorsqu’ils seront rentrés, nous partirons.', 'When they have come home, we will leave.'], ['Dans dix ans, on aura tout oublié.', 'In ten years, everyone will have forgotten it all.']]),
    N('If the two actions happen together or one after the other without a finished result, the plain future is enough: <i>Quand tu arriveras, nous mangerons.</i> When you arrive, we will eat.'),
    H('Irregular verbs'), P('The tabs give the masculine form of verbs that take <i>être</i> and the irregular participles.'), tabs(['fa'], IRR)]
});
pages.push({
  id: 'cp', title: 'The past conditional: would have done', te: 'Le conditionnel passé', level: 'B1', tenses: ['cp'], see: ['cond', 'pqp', 'fa', 'subjunctive'],
  short: 'What would have happened, regrets and unconfirmed news: Si j’avais su, je serais venu.',
  keywords: ['past conditional', 'would have done', 'conditionnel passe', 'would have', 'should have', 'si j avais su', 'unreal past', 'third conditional', 'reported news', 'tu aurais du'],
  blocks: [H('When to use it'),
    L(['What would have happened if something else had been different: <i>Si j’avais su, je serais venu.</i> If I had known, I would have come.', 'Regrets and reproaches: <i>Tu aurais dû me le dire.</i> You should have told me. <i>J’aurais voulu rester.</i> I would have liked to stay.', 'News that is not confirmed: <i>Le ministre aurait démissionné.</i> The minister has reportedly resigned.']),
    H('How it is formed'),
    P('The conditional of <i>avoir</i> or <i>être</i> plus the past participle: <i>j’aurais parlé</i>, <i>je serais allé</i>. The agreement is the same as in the passé composé.'),
    tbl('cp', ['parler', 'finir', 'aller'], false, auxBold),
    H('Examples'),
    X([['Si nous avions pris le train, nous serions arrivés plus tôt.', 'If we had taken the train, we would have arrived earlier.'], ['J’aurais aimé voyager davantage.', 'I would have liked to travel more.'], ['Il aurait dû partir hier.', 'He should have left yesterday.'], ['Selon la radio, il y aurait eu un accident.', 'According to the radio, there has apparently been an accident.']]),
    N('After <i>si</i> the verb is in the pluperfect, never in the conditional: <i>Si j’avais su</i>, not <i>si j’aurais su</i>. The past conditional belongs to the other half of the sentence.'),
    H('Irregular verbs'), P('The tabs give the masculine form of verbs that take <i>être</i> and the irregular participles.'), tabs(['cp'], IRR)]
});
pages.push({
  id: 'sp', title: 'The past subjunctive', te: 'Le subjonctif passé', level: 'B2', tenses: ['sp'], see: ['subjunctive', 'passe-compose', 'cp'],
  short: 'The subjunctive for something already finished: Je suis content que tu sois venu.',
  keywords: ['past subjunctive', 'subjonctif passe', 'que tu sois venu', 'bien qu il ait', 'subjunctive perfect', 'subjunctive past'],
  blocks: [H('When to use it'),
    P('Wherever the present subjunctive is needed (wishes, feelings, doubt, <i>il faut que</i>, <i>bien que</i>, <i>pour que</i>) the past subjunctive is used when the action is finished before the moment of the main verb.'),
    L(['A feeling about something that happened: <i>Je suis content que tu sois venu.</i> I am glad you came.', 'Doubt about the past: <i>Je doute qu’elle ait compris.</i> I doubt she understood.', 'Finished by a given time: <i>Il faut que tu aies fini avant midi.</i> You must have finished before noon.', 'After a conjunction: <i>Bien qu’il ait plu, nous sommes sortis.</i> Although it rained, we went out.']),
    H('How it is formed'),
    P('The present subjunctive of <i>avoir</i> or <i>être</i> plus the past participle: <i>que j’aie parlé</i>, <i>que je sois allé</i>. Compare the present subjunctive, which is for the same time or later: <i>Je regrette que tu partes</i> (that you are leaving) and <i>Je regrette que tu sois parti</i> (that you left).'),
    tbl('sp', ['parler', 'finir', 'aller'], true, auxBold),
    H('Examples'),
    X([['Je regrette qu’il ait perdu son travail.', 'I am sorry that he lost his job.'], ['Elle est surprise que nous soyons déjà partis.', 'She is surprised that we have already left.'], ['Il est possible qu’ils se soient trompés.', 'It is possible that they made a mistake.'], ['Je ne crois pas qu’il ait dit cela.', 'I do not think he said that.']]),
    N('<i>Après que</i> takes the indicative in careful French: <i>Après qu’il est parti</i>, not <i>après qu’il soit parti</i>, although you will hear the second. <i>Avant que</i> takes the present subjunctive.'),
    H('Irregular verbs'), P('The tabs give the masculine form of verbs that take <i>être</i> and the irregular participles.'), tabs(['sp'], IRR)]
});
pages.push({
  id: 'ps', title: 'Reading the passé simple', te: 'Le passé simple et l’imparfait du subjonctif', level: 'B2', tenses: ['ps', 'si'], see: ['passe-compose', 'imp', 'subjunctive'],
  short: 'The past tense of novels, histories and fairy tales: Il ouvrit la porte et entra. For reading, not for speaking.',
  keywords: ['passe simple', 'past historic', 'simple past', 'literary past', 'novels', 'fairy tales', 'imparfait du subjonctif', 'imperfect subjunctive', 'il fut', 'il eut', 'ils furent', 'il alla', 'formal writing'],
  blocks: [H('What it is for'),
    P('The passé simple is the past tense of written narrative: novels, history books, fairy tales and some newspaper writing. In speech, and in letters and messages, French uses the passé composé instead. You need to recognise the passé simple when you read; you do not need to write it. The Verbs page shows the tables for reading only, and there is no exercise for them.'),
    L(['A finished event in a story, one after another: <i>Il ouvrit la porte et entra.</i> He opened the door and went in.', 'The imperfect gives the scene and the passé simple gives the events: <i>Il pleuvait quand elle arriva.</i> It was raining when she arrived.', 'Dates and facts in history: <i>Napoléon mourut en 1821.</i> Napoleon died in 1821.']),
    H('How it is formed'),
    P('Verbs in <i>-er</i> take <i>-ai, -as, -a, -âmes, -âtes, -èrent</i>. Regular verbs in <i>-ir</i> and <i>-re</i> take <i>-is, -is, -it, -îmes, -îtes, -irent</i>. Many irregular verbs have an <i>-u</i> or <i>-in</i> pattern, and the stem has to be learnt as a form: <i>avoir</i> gives <i>il eut</i>, <i>savoir</i> gives <i>il sut</i>, <i>venir</i> gives <i>il vint</i>.'),
    { t: 'table', head: [''].concat(['parler', 'finir', 'vendre'].map(w => w + ' (' + en(w) + ')')), rows: table('parler', 'ps').map((r, i) => [rowLabel(r[0], false)].concat(['parler', 'finir', 'vendre'].map(w => { const q = table(w, 'ps')[i]; return cell(q[0], q[1], false, endBold(w)); }))) },
    P('In ordinary reading the forms you meet most are the third persons: <i>il parla, il finit, il vendit, ils parlèrent, ils finirent</i>. Look for the endings <i>-a, -it, -ut, -int</i> in the singular and <i>-èrent, -irent, -urent, -inrent</i> in the plural.'),
    H('Examples'),
    X([['Elle naquit en 1920 à Lyon.', 'She was born in 1920 in Lyon.'], ['Il y eut un long silence.', 'There was a long silence.'], ['Ils furent très heureux.', 'They were very happy.'], ['Nous partîmes à l’aube.', 'We left at dawn.']]),
    H('The imperfect subjunctive'),
    P('The imperfect subjunctive is built from the tu form of the passé simple plus <i>-se, -ses, -t, -sions, -siez, -sent</i>: <i>parlasse, parlasses, parlât, parlassions, parlassiez, parlassent</i>. It appears only in very formal or literary writing, after a main verb in the past: <i>Elle voulait qu’il vînt.</i> She wanted him to come. In everyday French the present subjunctive replaces it: <i>Elle voulait qu’il vienne.</i>'),
    H('Common irregular forms'), P('The third persons and the other forms of the verbs that you will meet most often in print.'), tabsNamed(['ps', 'si'], ['Passé simple', 'Imperfect subjunctive'], ['être', 'avoir', 'faire', 'venir', 'voir', 'prendre', 'pouvoir', 'vouloir', 'savoir', 'dire'])]
});
const out = { groups: [{ title: TEN, pages }] };
const file = path.join(ROOT, 'tools/desk/src/fr/grammar-part1.json');
fs.writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
console.log(pages.length + ' pages -> ' + path.relative(ROOT, file));
