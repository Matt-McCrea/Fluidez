#!/usr/bin/env node
/* node tools/lev/make-grammar.js   writes the grammar book sources of the Levantine desk: tools/desk/src/lev/grammar.json, grammar-part-verbs.json,
 * grammar-links.json (lessons, see, keywords, level of each page), search-keywords.json and lesson-keywords.json. Then run
 * node tools/lev/build-rooms.js (page-extras.json, the irregular tabs) and node tools/desk/build-grammar.js lev, node tools/desk/build-search.js lev.
 * A page is made of lesson sections (lesson id and heading, below): their tables, examples and prose, copied, with the units' own Latin put after
 * any Arabic the lesson left without it (tools/lev/grammar/latin.js: the units' aligned lines, else rules the reader checks). A block that will not
 * read is left out and listed; every block written passes the check of tools/lev/grammar/lib.js (each Arabic run with its Latin, read by read.js,
 * marked as the gate wants). The letters page is tools/lev/grammar/letters-page.js. */
'use strict';
const fs = require('fs'), path = require('path'), L = require('./grammar/lib.js'), X = require('./grammar/latin.js');
const SRC = path.resolve(__dirname, '../..') + '/tools/desk/src/lev/';
const log = [];
/* page: [id, level, title, short, sections, see, keywords]; a section is 'lid|Heading' or 'lid|Heading|New heading' */
const G = {
'Verb tenses': [
['past', 'A1', 'The past', 'The past is the stem with an ending after it: <i>katab</i>, he wrote; <i>katabt</i>, I wrote. Verbs like <i>rāḥ</i> shorten their vowel and verbs ending in a vowel take <i>-ēt</i> or <i>-īt</i>.',
 ['a1-10-1|The past: an ending after the verb', 'a1-10-1|Verbs with i: shirib, shribt', 'a1-10-1|Verbs that end in a vowel: ishtarēt', 'a1-10-2|Went, saw, slept', 'a1-10-2|Came: ija', 'a1-10-2|What happened?', 'a1-11-2|Not in the past', 'a2-05-l1|The past: -ēt', 'a2-05-l2|The past: -īt', 'a2-06-l1|Past|Doubled verbs in the past', 'a1-10-1|Watch out'],
 ['b-present', 'used-to', 'kan', 'verb-kinds', 'negation'], ['past tense', 'perfect', 'did', 'yesterday', 'katab', 'katabt', 'rāḥ', 'ija']],
['b-present', 'A1', 'The present with b-', 'What you do, usually or now, is the present with <i>b-</i> in front: <i>bashtghil</i>, I work; <i>bitishtghil</i>, you work. The person shows in front of the verb, and in the plural at the end too.',
 ['a1-05-1|The present with b-', 'a1-05-1|The vowel in the middle', 'a1-05-3|To eat: akal, byākul', 'a1-05-3|To talk and to wake up', 'a1-06-1|Go, see, sleep: the present', 'a1-05-2|Not: mā and mish|Not: mā', 'a2-05-l1|The present: -i or -a|Verbs ending in a vowel', 'a2-05-l2|The present: -a|Verbs ending in i', 'a2-05-l3|ija in the present|Come: bīji', 'a2-06-l1|Present|Doubled verbs in the present', 'a1-05-1|Watch out'],
 ['bare-present', 'past', 'future', 'participle', 'verb-kinds'], ['present tense', 'b-', 'bi-', 'every day', 'usually', 'now', 'habit', 'bashtghil', 'biktub', 'byiktub']],
['bare-present', 'A1', 'The present without b-', 'After <i>biddi</i>, <i>lāzim</i>, <i>mumkin</i>, <i>biʔdar</i>, <i>raḥ</i>, <i>ʕashān</i> and <i>ʔabl ma</i>, and for a suggestion like let\'s, the present loses its <i>b-</i>: <i>biddi arūḥ</i>, I want to go.',
 ['a1-04-1|With a verb|After biddi', 'a1-09-2|lāzim and mumkin', 'a1-09-2|Can: biʔdar', 'a2-05-l1|Without b-, and orders|Verbs ending in a vowel, without b-', 'b1-03-l1|So that, to', 'b1-02-l1|Before: ʔabl ma'],
 ['b-present', 'future', 'biddi', 'maybe-must', 'purpose-reason', 'time-clauses'], ['subjunctive', 'no b-', 'without b-', 'bare', 'to go', 'want to', 'have to', 'can', 'so that', 'let\'s']],
['future', 'A1', 'The future: raḥ', 'What will happen is <i>raḥ</i> with the present without <i>b-</i>: <i>raḥ arūḥ</i>, I\'m going to go. <i>mā raḥ</i> is the negative.',
 ['a1-09-1|raḥ: going to', 'a2-05-l3|On the way: jāy', 'a1-09-1|Watch out'],
 ['bare-present', 'was-going-to', 'b-present', 'time-days'], ['future tense', 'will', 'going to', 'raḥ', 'rah', 'tomorrow', 'mā raḥ']],
['orders', 'A1', 'Orders', 'An order is the present without its person in front: <i>ruḥ</i>, go; <i>rūḥi</i> to a woman; <i>rūḥu</i> to two or more. Don\'t is <i>lā</i> with the present: <i>lā timshi</i>, don\'t walk.',
 ['a1-06-2|Orders', 'a1-12-1|Orders with i-', 'a1-12-1|Eat, take, come', 'a2-05-l2|Don\'t: la', 'a2-06-l1|Orders|Doubled verbs', 'a2-07-l1|Orders|Form II', 'a2-07-l3|Form|Form III', 'b1-11-l1|A recipe in orders', 'b1-11-l1|Verbs ending in a vowel, and doubled verbs', 'b1-11-l1|You do, we do', 'a1-12-1|Watch out'],
 ['bare-present', 'polite', 'form-ii-iii', 'negation'], ['imperative', 'command', 'order', 'don\'t', 'please', 'go', 'come', 'taʕāl', 'lā', 'recipe']],
['used-to', 'A2', 'Used to, was doing: kān with the present', '<i>kān</i> with the <i>b-</i> present is what used to happen or was going on: <i>kunt barkab il-bāṣ</i>, I used to take the bus, I was taking the bus.',
 ['a2-01-l2|Form|kān with the b- present', 'a2-01-l2|Used to, was doing', 'a2-01-l2|Once or every day', 'a2-01-l2|Time words', 'a2-01-l2|Not|Not: mā kunt', 'b1-09-l2|What was going on', 'a2-01-l2|Watch out'],
 ['kan', 'past', 'b-present', 'story-tools'], ['used to', 'was doing', 'imperfect', 'continuous past', 'habit in the past', 'kunt', 'kān', 'while']],
['participle', 'A2', 'The participle: rāyiḥ, ʕārif, sākin', 'The active participle says where someone is in an action or how things stand now: <i>rāyiḥ</i>, on my way; <i>ʕārif</i>, I know; <i>sākin</i>, I live. It agrees like an adjective.',
 ['a2-12-l1|Form|The forms', 'a2-12-l1|Where are you going?', 'a2-12-l1|I know, I live: how things are now', 'a2-12-l1|Not', 'a2-12-l1|With an object ending', 'a2-12-l2|More participles', 'a2-12-l2|Participles of the other verb forms', 'a2-12-l1|Watch out'],
 ['passive', 'b-present', 'past', 'verb-kinds'], ['active participle', 'participle', 'rāyiḥ', 'rayih', 'ʕārif', 'sākin', 'jāy', 'having done', 'on my way']],
['was-going-to', 'B2', 'Was going to: kunt raḥ', '<i>kunt raḥ</i> with the present is what you were going to do: <i>kunt raḥ arūḥ</i>, I was going to go. <i>kān raḥ ykūn</i> is what would have been.',
 ['b2-09-l2|kunt raḥ: what you were going to do', 'b2-09-l2|kān raḥ ykūn: what would have been', 'b2-09-l2|A plan, a wish, a short form'],
 ['future', 'if', 'kan'], ['was going to', 'would have', 'nearly', 'kunt raḥ', 'kān raḥ']]
],
'Verbs': [
['verb-kinds', 'A2', 'Kinds of verb', 'Arabic verbs fall into a few kinds by their letters: plain verbs like <i>katab</i>, verbs with a long vowel like <i>rāḥ</i>, verbs ending in a vowel like <i>mishi</i> or <i>ḥaka</i>, doubled verbs like <i>ḥaṭṭ</i>, and the few with a hamza like <i>akal</i>. Each kind has its own pattern, and a handful are irregular.',
 ['a2-05-l1|The past: -ēt|Ending in a: the past', 'a2-05-l2|The past: -īt|Ending in i: the past', 'a2-05-l4|akal and akhad', 'a2-05-l4|aʕṭa: give', 'a2-05-l3|ija in the present|ija: come', 'a2-06-l1|Past|Doubled verbs: the past', 'a2-06-l1|ḍall: stay, keep on', 'a2-05-l4|Watch out'],
 ['past', 'b-present', 'orders', 'form-ii-iii', 'kan'], ['irregular verbs', 'weak verbs', 'hollow verbs', 'doubled verbs', 'defective', 'hamza', 'akal', 'akhad', 'aʕṭa', 'ija', 'ḥaṭṭ', 'mishi']],
['kan', 'A2', 'kān: was, were', '<i>kān</i> is was and were. It is the past of the sentences that have no verb now: <i>ana taʕbān</i>, I\'m tired; <i>kunt taʕbān</i>, I was tired. It also puts <i>fī</i>, <i>ʕind-</i> and <i>biddi</i> into the past.',
 ['a2-01-l1|kān: was, were', 'a2-01-l1|Plural things', 'a2-01-l1|There was, I had, I wanted', 'a2-01-l1|Not|Not: mā kān', 'b1-06-l1|The present of kān', 'a2-01-l1|Watch out'],
 ['used-to', 'no-is', 'there-is', 'have', 'past'], ['was', 'were', 'to be', 'be', 'kān', 'kunt', 'bikūn', 'ykūn', 'there was', 'I had']],
['form-ii-iii', 'A2', 'Form II and Form III', 'Form II doubles the middle letter (<i>ʕallam</i>, to teach; <i>khallaṣ</i>, to finish) and often means making someone do something. Form III puts <i>ā</i> after the first letter (<i>sāfar</i>, to travel; <i>ḥāwal</i>, to try).',
 ['a2-07-l1|Form|Form II', 'a2-07-l1|Orders|Form II orders', 'a2-07-l1|With a second verb', 'a2-07-l2|Pairs|Do and make someone do', 'a2-07-l2|Taking someone somewhere', 'a2-07-l3|Form|Form III', 'a2-07-l3|Verbs of this kind|Form III verbs', 'a2-07-l3|Try to: ḥāwal', 'a2-07-l1|Watch out'],
 ['form-v-vi', 'verb-kinds', 'verbal-noun', 'orders'], ['form 2', 'form 3', 'form ii', 'form iii', 'doubled middle', 'causative', 'ʕallam', 'khallaṣ', 'sāfar', 'ḥāwal', 'make someone']],
['form-v-vi', 'A2', 'Form V and Form VI', 'Form V puts <i>t-</i> before a Form II verb (<i>tʕallam</i>, to learn), Form VI puts <i>t-</i> before a Form III verb (<i>tʕāwan</i>, to help each other). Form V often means doing it to yourself; Form VI, doing it to each other.',
 ['a2-08-l1|Form|Form V', 'a2-08-l1|What Form V means', 'a2-08-l1|Verbs ending in a|Form V verbs ending in a', 'a2-08-l1|With a preposition, or without', 'a2-08-l2|Form|Form VI', 'a2-08-l2|Each other: baʕḍ', 'a2-08-l1|Watch out'],
 ['form-ii-iii', 'form-vii-viii-x', 'passive'], ['form 5', 'form 6', 'form v', 'form vi', 'reflexive', 'each other', 'tʕallam', 'learn', 'baʕḍ']],
['form-vii-viii-x', 'A2', 'Forms VII, VIII and X', 'Form VII puts <i>in-</i> in front and means it happened (<i>inkasar</i>, it broke). Form VIII puts <i>t</i> after the first letter (<i>ishtaghal</i>, <i>ikhtār</i>). Form X puts <i>ista-</i> in front (<i>istaʕmal</i>, to use).',
 ['a2-09-l1|Form|Form VII', 'a2-09-l1|Someone does it, or it happens', 'a2-09-l2|Form|Form VIII', 'a2-09-l2|Choose, need, rest, miss', 'a2-09-l2|I miss you', 'a2-09-l3|Form|Form X', 'a2-09-l3|The common Form X verbs', 'a2-09-l1|Watch out'],
 ['form-v-vi', 'passive', 'verbal-noun'], ['form 7', 'form 8', 'form 10', 'form vii', 'form viii', 'form x', 'in-', 'ista-', 'inkasar', 'istaʕmal', 'ishtaghal', 'ikhtār']],
['passive', 'B1', 'It got done: the passive', 'Ammani says something got done with <i>in-</i> in front of the past (<i>inbāʕ</i>, it got sold) or <i>t-</i> in front of a Form II verb (<i>tʔajjal</i>, it got postponed). The passive participle says how a thing is: <i>msakkar</i>, shut.',
 ['b1-05-l1|It got done', 'b1-05-l1|The past in every person', 'b1-05-l1|The present', 'b1-05-l1|Can be read, can be eaten', 'b1-05-l1|Saying who did it', 'b1-05-l2|It got postponed: t- + Form II', 'b1-05-l2|How it is now: the passive participle', 'b1-05-l2|In, here, in stock: mawjūd', 'b1-05-l2|They say: ʔālu', 'b1-05-l1|Watch out'],
 ['form-vii-viii-x', 'form-v-vi', 'participle'], ['passive', 'was done', 'got', 'in-', 'passive participle', 'inbāʕ', 'msakkar', 'maktūb', 'mawjūd', 'they say']],
['verbal-noun', 'A2', 'The verbal noun', 'Every verb has a noun for the action: <i>shughl</i>, work; <i>taʕlīm</i>, teaching. Each form has its own shape, and in careful talk the verbal noun stands where English has -ing.',
 ['a2-07-l4|The verbal noun', 'b2-04-l2|A verbal noun as subject or object', 'b2-04-l2|With an ending', 'b2-04-l2|Where they come from', 'b2-05-l1|Done, says the news: tamm + verbal noun'],
 ['form-ii-iii', 'form-vii-viii-x', 'educated-register'], ['verbal noun', 'masdar', 'maṣdar', 'gerund', '-ing', 'tamm', 'taʕlīm']],
['verbs-prepositions', 'A2', 'Verbs and their preposition', 'Many verbs take a preposition that English does not have, or a different one: <i>istanna</i>, to wait for, takes none; <i>dawwar ʕala</i>, to look for; <i>khāf min</i>, to be afraid of.',
 ['a2-06-l2|No preposition: istanna', 'a2-06-l2|With ʕala', 'a2-06-l2|With min and maʕ', 'a2-06-l2|Watch out'],
 ['prepositions', 'object-endings'], ['preposition', 'wait for', 'look for', 'afraid of', 'ʕala', 'min', 'maʕ', 'istanna', 'dawwar']],
['object-endings', 'A1', 'Me, you, him: endings on verbs and prepositions', 'Him, her, me and the rest are endings on the verb: <i>shuftak</i>, I saw you; <i>biʕrifni</i>, he knows me. The same endings go on prepositions, and to me, to him are <i>-li</i>, <i>-lo</i> on the verb.',
 ['a1-11-3|Endings on a verb', 'a1-11-3|On the present', 'a1-11-3|Give it', 'a2-03-l2|An ending on the verb|An ending that points back', 'a2-03-l2|An ending on the preposition', 'a2-03-l2|Prepositions with endings', 'a2-05-l4|With object endings', 'a2-04-l2|He told me, I told him', 'a1-11-3|Watch out'],
 ['possessive-endings', 'pronouns', 'illi', 'verbs-prepositions'], ['object pronoun', 'object endings', 'me', 'him', 'her', 'to me', 'shuftak', 'ʔallo', 'ʔultillo', 'l-endings', '-li', '-lo']],
['start-keep-stop', 'B1', 'Start, keep on, stop, become: ṣār, ḍall, baṭṭal', '<i>ṣār</i> with the <i>b-</i> present is started to, <i>ḍall</i> is kept on, <i>baṭṭal</i> and <i>mā ʕād</i> are stopped, no longer. With a noun or an adjective, <i>ṣār</i> is became.',
 ['b1-09-l3|Started, kept on, stopped', 'a2-06-l1|ḍall: stay, keep on', 'b1-17-l3|How it went: ṣār and ḍall with the present', 'b2-11-l3|ṣār: what something became', 'b2-11-l3|baṭṭal or mā ʕād: no longer', 'b1-09-l3|Watch out'],
 ['kan', 'b-present', 'story-tools'], ['start', 'begin', 'keep on', 'stop', 'no longer', 'become', 'became', 'ṣār', 'ḍall', 'baṭṭal', 'mā ʕād', 'sar', 'dall']]
],
'Sentences': [
['no-is', 'A1', 'No word for is', 'Ammani has no word for am, is and are now: <i>ana min Brīṭānya</i>, I\'m from Britain; <i>il-bēt kbīr</i>, the house is big. <i>il-</i> on the adjective makes it the big house.',
 ['a1-01-2|I and you', 'a1-02-1|He, she, we, you, they', 'a1-07-1|The big house, the house is big', 'a1-01-2|Watch out'],
 ['pronouns', 'kan', 'adjectives', 'there-is'], ['is', 'am', 'are', 'to be', 'no verb', 'nominal sentence']],
['there-is', 'A1', 'There is: fī', '<i>fī</i> is there is, there are; <i>mā fī</i> is there isn\'t. <i>kān fī</i> is there was.',
 ['a1-03-1|There is, there isn\'t', 'a2-01-l1|There was, I had, I wanted', 'b1-05-l2|In, here, in stock: mawjūd', 'a1-03-1|Watch out'],
 ['have', 'kan', 'no-is'], ['there is', 'there are', 'there was', 'is there', 'fī', 'fi', 'mā fī', 'mawjūd']],
['have', 'A1', 'Have: ʕind-', 'To have is <i>ʕind-</i> with an ending: <i>ʕindi</i>, I have; <i>ʕindak</i>, you have. <i>mā ʕindi</i> is I haven\'t; <i>kān ʕindi</i>, I had. <i>maʕ-</i> is with me, on me.',
 ['a1-08-2|ʕind- with the endings', 'a1-08-2|Not, and questions', 'a1-08-2|At someone\'s place', 'a1-12-3|At someone\'s place: ʕind', 'a1-08-2|Watch out'],
 ['there-is', 'possessive-endings', 'kan'], ['have', 'has', 'had', 'got', 'ʕindi', 'ʕind', 'ʕindak', 'ma3', 'maʕi', 'possess']],
['biddi', 'A1', 'Want: biddi', '<i>biddi</i> is I want, with the ending of the person: <i>biddak</i>, <i>biddik</i>, <i>biddo</i>. A verb after it has no <i>b-</i>: <i>biddi ashrab</i>, I want to drink.',
 ['a1-04-1|I want, you want', 'a1-04-1|With a verb', 'a1-04-1|Asking politely', 'a1-04-1|Watch out'],
 ['bare-present', 'polite', 'possessive-endings'], ['want', 'would like', 'need', 'biddi', 'biddak', 'bidd', 'I\'d like']],
['negation', 'A1', 'Not: mā, mish, wala, lā', '<i>mā</i> goes before a verb, <i>mish</i> before anything else, <i>lā</i> makes don\'t, and <i>wala</i> is not a single, nobody at all, neither ... nor.',
 ['a1-05-2|Not: mā and mish', 'a1-11-2|Not in the past', 'a1-11-2|Nobody and nothing', 'a1-11-2|Not yet, that\'s it, never mind', 'a2-05-l2|Don\'t: la', 'b1-04-l1|Nobody at all', 'b1-04-l1|Not a single', 'b1-04-l1|Neither ... nor; not even', 'b1-04-l1|mā, mish and wala', 'b2-11-l3|mā ... illa: only', 'b1-04-l1|Watch out'],
 ['ever-words', 'still-already', 'orders', 'kull-ayy-baad'], ['negative', 'negation', 'not', 'no', 'never', 'nobody', 'nothing', 'mā', 'mish', 'wala', 'lā', 'don\'t', 'neither nor', 'only']],
['questions', 'A1', 'Questions', 'A yes or no question is the sentence with a rising voice. The question words come first: <i>shū</i>, what; <i>mīn</i>, who; <i>wēn</i>, where; <i>lēsh</i>, why; <i>kīf</i>, how; <i>ʔaddēsh</i>, how much; <i>ēmta</i>, when.',
 ['a1-01-2|And you?', 'a1-02-1|Where are you from?', 'a1-02-2|Asking about work', 'a1-04-2|How much?', 'a1-08-3|How old? How many?', 'a2-04-l2|Asked if, asked where', 'b1-04-l2|How many, how much, what kind'],
 ['inno', 'numbers'], ['question', 'question words', 'what', 'who', 'where', 'why', 'how', 'when', 'how much', 'how many', 'shū', 'mīn', 'wēn', 'lēsh', 'kīf', 'ʔaddēsh', 'ēmta']],
['illi', 'A2', 'Who, which, that: illi', '<i>illi</i> joins a sentence to a noun with <i>il-</i>: <i>il-bint illi shuft</i>, the girl (that) I saw. After a noun without <i>il-</i> there is no <i>illi</i>. An ending on the verb or the preposition points back.',
 ['a2-03-l1|illi: who, which, that', 'a2-03-l1|No illi after a noun without il-', 'a2-03-l1|The one who, whoever, everything that', 'a2-03-l2|An ending on the verb|The ending that points back', 'a2-03-l2|An ending on the preposition', 'a2-03-l1|Watch out'],
 ['object-endings', 'ever-words', 'inno'], ['relative', 'relative clause', 'who', 'which', 'that', 'the one who', 'illi', 'elli']],
['inno', 'A2', 'He said that: inno and passing words on', '<i>inno</i> is that after say, think, know: <i>ʔāl inno taʕbān</i>, he said he was tired. The tense stays as it was said. Asked if is <i>saʔal iza</i>; an order passed on takes the present without <i>b-</i>.',
 ['a2-04-l1|inno: that', 'a2-04-l1|The tense stays as it was said', 'a2-04-l2|He told me, I told him', 'a2-04-l2|Asked if, asked where', 'a2-04-l3|He says you should ...', 'a2-04-l3|Not to', 'a2-04-l3|Tell him, tell her', 'a2-16-l2|He said that', 'a2-16-l2|He asked if', 'b1-13-l2|Verbs that report a statement', 'b1-13-l2|Warn, advise, inform', 'b1-13-l2|Questions and requests', 'b1-09-l1|Quoting: the words as they were said', 'b2-05-l1|One link, two links', 'b2-05-l1|The source first', 'a2-04-l1|Watch out'],
 ['object-endings', 'questions', 'story-tools'], ['reported speech', 'indirect speech', 'said that', 'that', 'inno', 'innu', 'asked if', 'told him', 'quote', 'iza']],
['if', 'A2', 'If: iza and law', '<i>iza</i> is if, for what can happen: <i>iza shattat, mā raḥ nrūḥ</i>. <i>law</i> is if, for what did not or does not happen, with <i>kān</i> in the result: <i>law ʕrift, kān jīt</i>, if I had known, I would have come.',
 ['a2-10-l1|Form|If: iza', 'a2-10-l1|Not|Not after iza', 'a2-10-l3|Would have: law + the past, kān + the past', 'a2-10-l3|Would: law + now, kān + the b- present', 'b1-01-l1|If I had known', 'b1-01-l1|Then, and now', 'b1-01-l1|If it weren\'t for', 'b1-01-l1|Should have, could have', 'b1-01-l1|If I were you', 'a2-10-l1|Watch out', 'b1-01-l1|Watch out'],
 ['if-only', 'kan', 'was-going-to', 'maybe-must'], ['if', 'conditional', 'would', 'would have', 'if I were you', 'should have', 'could have', 'iza', 'law', 'lōla', 'unless']],
['if-only', 'B1', 'If only, I hope: yā rēt', '<i>yā rēt</i> is if only, I wish; with an ending, <i>yā rētni</i>, if only I. <i>in shāʔ alla</i> is I hope, and <i>lōla</i> is if it weren\'t for.',
 ['a2-10-l3|lōla, yārēt, balki', 'b1-01-l2|If only it had', 'b1-01-l2|I hope; if only it were', 'b1-01-l2|With endings', 'b1-01-l2|Watch out'],
 ['if', 'maybe-must'], ['wish', 'if only', 'I hope', 'hopefully', 'yā rēt', 'ya ret', 'yārēt', 'inshalla', 'lōla']],
['time-clauses', 'B1', 'When, before, after, until', '<i>lamma</i> is when; <i>ʔabl ma</i>, before, takes the present without <i>b-</i>; <i>baʕd ma</i>, after, takes the past; <i>la-ḥatta</i> is until and <i>kull ma</i> every time.',
 ['a2-01-l3|When: lamma', 'b1-02-l1|Before: ʔabl ma', 'b1-02-l1|After: baʕd ma', 'b1-02-l1|With a noun: no ma', 'b1-02-l2|When: lamma with the present', 'b1-02-l2|As soon as, since, as long as', 'b1-02-l3|Until: la-ḥatta + a verb', 'b1-02-l3|Until with a noun: la-ḥadd', 'b1-02-l3|Every time: kull ma', 'b1-02-l3|By the time: ʕala ma', 'b1-02-l1|Watch out', 'b1-02-l2|Watch out'],
 ['bare-present', 'story-tools', 'time-days', 'still-already'], ['when', 'before', 'after', 'until', 'as soon as', 'since', 'every time', 'while', 'lamma', 'ʔabl ma', 'baʕd ma', 'la-ḥatta', 'kull ma', 'awwal ma']],
['purpose-reason', 'B1', 'So that, because, that\'s why', '<i>ʕashān</i> with the present without <i>b-</i> is so that, to. Because is <i>laʔinno</i>, with the ending of the person, or <i>ʕashān</i> with a sentence. That\'s why is <i>ʕashān hēk</i>.',
 ['a1-12-2|Because: laʔinno', 'b1-03-l1|So that, to', 'b1-03-l1|So that ... not', 'b1-03-l1|For, for the sake of', 'b1-03-l2|Because, with every ending', 'b1-03-l2|Because, with ʕashān and a sentence', 'b1-03-l2|Because of, out of', 'b1-03-l3|That\'s why, so', 'b1-03-l1|Watch out', 'b1-03-l2|Watch out'],
 ['bare-present', 'time-clauses', 'although'], ['so that', 'in order to', 'to', 'because', 'because of', 'why', 'that\'s why', 'so', 'ʕashān', 'ashan', '3ashan', 'minshān', 'laʔinno', 'la2inno']],
['maybe-must', 'B1', 'Must, can, maybe', '<i>lāzim</i> is must, <i>mumkin</i> is can, may, <i>biʔdar</i> is I\'m able to; each takes the present without <i>b-</i>. Maybe is <i>yimkin</i> or <i>bijūz</i>, and he must be is <i>lāzim ykūn</i>.',
 ['a1-09-2|lāzim and mumkin', 'a1-09-2|Can: biʔdar', 'b1-06-l1|bijūz', 'b1-06-l1|Maybe not, and not allowed', 'b1-06-l1|yimkin and mumkin', 'b1-06-l1|How sure', 'b1-06-l2|He must be', 'b1-06-l2|He must have', 'b1-06-l2|It can\'t be', 'b2-02-l1|Supposed to, should', 'b1-06-l1|Watch out', 'b1-06-l2|Watch out'],
 ['bare-present', 'if', 'polite'], ['must', 'have to', 'should', 'can', 'could', 'may', 'might', 'maybe', 'perhaps', 'probably', 'supposed to', 'lāzim', 'mumkin', 'biʔdar', 'yimkin', 'bijūz', 'akīd']],
['still-already', 'A2', 'Still, not yet, already, for how long', '<i>lissa</i> is still and, with <i>mā</i>, not yet; <i>baʕd-</i> with an ending is still too. <i>khalaṣ</i> is already, done. <i>ṣārli</i> with a time is for that long: <i>ṣārli sane hōn</i>, I\'ve been here a year.',
 ['a2-02-l1|lissa: still', 'a2-02-l1|baʕd- with endings', 'a2-02-l1|Not yet', 'a2-02-l2|Already: khalaṣ', 'a2-02-l2|How long: ṣārli', 'a2-02-l2|Asking how long', 'a2-02-l1|Watch out'],
 ['negation', 'time-clauses', 'participle'], ['still', 'not yet', 'already', 'yet', 'for how long', 'since', 'lissa', 'baʕd', 'khalaṣ', 'ṣārli', 'sarli']],
['story-tools', 'B1', 'Telling a story', 'A story goes in the past, with <i>kān</i> and the <i>b-</i> present for what was going on, <i>w-</i> and a sentence for while, and <i>ʔām</i> for and then he went and.',
 ['a1-10-3|First, then, in the end', 'a2-16-l1|In order', 'a2-16-l1|Three forms in one story', 'a2-16-l1|ḥatta: until, even', 'b1-09-l1|ʔām: and then', 'b1-09-l1|What a story needs', 'b1-09-l3|When it happened', 'b2-13-l2|The order of a long story'],
 ['used-to', 'time-clauses', 'inno', 'start-keep-stop'], ['story', 'narrative', 'then', 'first', 'in the end', 'and then', 'while', 'ʔām', 'ḥatta', 'baʕdēn']],
['although', 'B2', 'Although, even if, either ... or', '<i>maʕ inno</i> is although, <i>ḥatta law</i> even if, <i>yā ... yā</i> either ... or, and <i>mish bass ... kamān</i> not only ... but also.',
 ['b2-01-l2|Although: maʕ inn', 'b2-01-l2|Even if: ḥatta law', 'b2-01-l2|Either ... or: yā ... yā', 'b2-01-l2|Not only ... but also; anyway', 'a2-15-l2|Either ... or; as for', 'b2-01-l2|Watch out'],
 ['purpose-reason', 'if', 'ever-words'], ['although', 'though', 'even though', 'even if', 'either or', 'not only', 'but also', 'anyway', 'as for', 'maʕ inno', 'ḥatta law', 'yā yā']],
['ever-words', 'B2', 'Whatever, never, have you ever', '<i>shū ma</i> is whatever, <i>wēn ma</i> wherever, <i>mīn ma</i> whoever. <i>ʕumri mā</i> is never in my life, and <i>ʕumrak</i> asks have you ever.',
 ['b1-04-l3|Never in my life', 'b1-04-l3|Have you ever', 'b1-04-l3|Never, not at all, not yet, not once', 'b2-03-l3|Whatever, wherever, whoever', 'b1-04-l3|Watch out'],
 ['negation', 'illi', 'kull-ayy-baad'], ['whatever', 'wherever', 'whoever', 'whenever', 'however', 'never', 'ever', 'have you ever', 'ʕumri', 'umri', 'shū ma', 'wēn ma']],
['polite', 'B1', 'Asking nicely, and the polite past', 'A request climbs from <i>biddi</i> to <i>mumkin</i> to <i>bitiʔdar</i> to <i>law samaḥt</i> with the past. At work, <i>kunt biddi</i>, I wanted, is the polite I want.',
 ['b1-07-l1|Four steps, from plain to very polite', 'b1-07-l1|Saying yes', 'b1-07-l1|Saying no kindly, and asking for patience', 'b2-02-l3|The polite past', 'b2-02-l1|From careful to firm', 'b2-02-l1|It depends', 'b1-07-l1|Watch out'],
 ['address', 'biddi', 'maybe-must', 'orders'], ['polite', 'politely', 'please', 'could you', 'would you', 'request', 'hedging', 'law samaḥt', 'min faḍlak', 'kunt biddi']]
],
'Words': [
['pronouns', 'A1', 'I, you, he, she: the pronouns', '<i>ana</i>, I; <i>inta</i>, you to a man; <i>inti</i>, you to a woman; <i>huwwe</i>, he; <i>hiyye</i>, she; <i>iḥna</i>, we; <i>intu</i>, you all; <i>humme</i>, they.',
 ['a1-01-2|I and you', 'a1-02-1|He, she, we, you, they', 'a1-02-1|Watch out'],
 ['possessive-endings', 'object-endings', 'no-is'], ['pronoun', 'pronouns', 'personal pronouns', 'I', 'you', 'he', 'she', 'we', 'they', 'ana', 'inta', 'inti', 'huwwe', 'hiyye', 'iḥna', 'intu', 'humme']],
['possessive-endings', 'A1', 'My, your, his: endings on nouns', 'My, your, his are endings on the noun: <i>bēti</i>, my house; <i>bētak</i>, your house; <i>bēto</i>, his house. Before them <i>-e</i> or <i>-a</i> is said <i>t</i>.',
 ['a1-03-2|My, your, his, her', 'a1-08-1|Family words', 'a1-08-1|Father and brother', 'a2-11-l1|Body words with my', 'a2-11-l1|Your, his, her', 'a2-09-l4|Whose: tabaʕ', 'a1-03-2|Watch out'],
 ['object-endings', 'pronouns', 'two-nouns', 'have'], ['possessive', 'my', 'your', 'his', 'her', 'our', 'their', 'whose', 'mine', 'bēti', 'tabaʕ', 'taba3']],
['this-that', 'A1', 'This, that: hāda, hadāk', '<i>hāda</i> is this for a masculine word, <i>hāy</i> for a feminine word, <i>hadōl</i> for these. That is <i>hadāk</i>, <i>hadīk</i>, <i>hadōlāk</i>. Before a noun with <i>il-</i>, <i>ha-</i> is this.',
 ['a1-03-1|This and these', 'a2-01-l3|That, those', 'a2-14-l3|This, these: ha-', 'a1-03-1|Watch out'],
 ['gender-plural', 'article'], ['this', 'that', 'these', 'those', 'demonstrative', 'hāda', 'hada', 'hāy', 'hadōl', 'hadāk', 'ha-']],
['two-nouns', 'A1', 'Whose: two nouns together', 'Put the thing first and the owner second, with no <i>il-</i> on the first: <i>bēt Abu Ṭāriʔ</i>, Abu Ṭāriq\'s house. <i>tabaʕ</i> is a second way to say whose.',
 ['a1-03-2|Whose: two nouns', 'a2-09-l4|Whose: tabaʕ', 'a1-10-3|Full of, a box of', 'a2-13-l3|A piece of'],
 ['possessive-endings', 'article', 'gender-plural'], ['of', 'whose', 'possessive', 'idafa', 'iḍāfa', 'construct', 'tabaʕ', 'a box of', 'a piece of']],
['gender-plural', 'A1', 'Masculine, feminine, plural, two', 'Most words in <i>-e</i> or <i>-a</i> are feminine. Plurals add <i>-īn</i> or <i>-āt</i> or change inside, two of anything takes <i>-ēn</i>, and plural things can be feminine.',
 ['a1-02-1|Arab, foreign, Jordanian', 'a1-02-2|Jobs for a man and a woman', 'a1-07-1|Plurals', 'a2-01-l1|Plural things', 'a2-13-l1|Plural things|Plural things take feminine or plural', 'a1-08-3|Two: -ēn', 'a2-11-l1|Two, and more than two'],
 ['adjectives', 'numbers', 'this-that'], ['gender', 'feminine', 'masculine', 'plural', 'plurals', 'broken plural', 'dual', 'two', '-īn', '-āt', '-ēn', 'ta marbuta']],
['adjectives', 'A1', 'Adjectives and colours', 'An adjective comes after its noun and agrees with it: <i>bēt kbīr</i>, a big house; <i>ghurfe kbīre</i>, a big room. Colours have their own feminine: <i>aḥmar</i>, <i>ḥamra</i>.',
 ['a1-07-1|After the noun', 'a1-07-1|The big house, the house is big', 'a1-07-3|Colours', 'a1-07-3|What colour is it?', 'a2-15-l3|Feelings in -ān', 'a2-13-l1|Pairs|Opposites', 'a1-07-1|Watch out'],
 ['comparison', 'gender-plural', 'no-is'], ['adjective', 'adjectives', 'colour', 'color', 'colours', 'agreement', 'big', 'small', 'red', 'aḥmar', 'kbīr']],
['comparison', 'A1', 'Bigger, the biggest', 'Bigger is the shape <i>akbar</i>, with <i>min</i> for than: <i>akbar min</i>. Before a noun the same shape is the best, the nicest: <i>aḥla ishi</i>, the nicest thing. Longer adjectives use <i>aktar</i>.',
 ['a1-07-2|Bigger than', 'a1-07-2|Than me, than him', 'a1-07-2|Very, a bit, like', 'a2-13-l2|Three uses', 'a2-13-l2|Longer adjectives: aktar', 'a2-13-l2|Much, a bit, not as, the same', 'b1-12-l2|The best view I\'ve seen', 'a1-07-2|Watch out'],
 ['adjectives'], ['comparative', 'superlative', 'elative', 'bigger', 'biggest', 'more', 'most', 'than', 'as as', 'like', 'akbar', 'aktar', 'min', 'zayy']],
['numbers', 'A1', 'Numbers', 'One to ten, the teens, the tens and hundreds, and the forms a number takes before a noun: <i>khams snīn</i>, five years; <i>khamstaʕshar dīnār</i>, fifteen dinars.',
 ['a1-02-3|Numbers one to ten', 'a1-04-2|Eleven to nineteen', 'a1-04-2|Twenty to a hundred', 'a1-08-3|Two: -ēn', 'a1-08-3|Three to ten before a noun', 'a1-08-3|How old? How many?', 'a1-06-3|First, second, third', 'a2-14-l1|Eleven to nineteen before a noun', 'a2-14-l1|Hundreds', 'a2-14-l1|Thousands and millions', 'a2-14-l1|Years and long numbers', 'a2-14-l1|Per cent, about, a few', 'a1-04-2|Money', 'b2-06-l1|Big figures', 'b2-06-l1|Per cent, rates and fractions', 'a1-08-3|Watch out'],
 ['time-days', 'gender-plural', 'questions'], ['numbers', 'number', 'count', 'counting', 'digits', 'one', 'two', 'three', 'ten', 'hundred', 'thousand', 'million', 'first', 'second', 'ordinal', 'money', 'dinar', 'price', 'per cent', 'year']],
['time-days', 'A1', 'Days, hours, months', 'The days of the week, telling the time (<i>is-sāʕa tlāte w-nuṣṣ</i>, half past three), how often, and the two names of every month.',
 ['a1-09-1|The days', 'a1-09-3|The hour', 'a1-09-3|Minutes', 'a1-09-3|At what time', 'a1-05-2|How often and when', 'b1-02-l2|Months', 'b1-13-l3|Two names for every month', 'b1-13-l3|A date', 'a2-10-l2|The seasons'],
 ['numbers', 'time-clauses'], ['time', 'clock', 'hour', 'o\'clock', 'what time', 'days of the week', 'day', 'month', 'months', 'date', 'season', 'sāʕa', 'saa3a', 'how often']],
['prepositions', 'A1', 'In, on, to, near: prepositions', 'Where things are and where you go: <i>fī</i> or <i>b-</i>, in; <i>ʕala</i> or <i>ʕa-</i>, on, to; <i>la-</i>, to; <i>jamb</i>, next to; <i>ʔabl</i> and <i>baʕd</i>, before and after. They take the same endings as nouns.',
 ['a1-03-3|Where things are', 'a1-06-1|To a place: ʕa- and la-', 'a1-06-3|Before, after, near', 'a2-03-l2|Prepositions with endings', 'a1-06-1|Watch out'],
 ['verbs-prepositions', 'object-endings'], ['preposition', 'prepositions', 'in', 'on', 'to', 'at', 'from', 'with', 'near', 'next to', 'under', 'before', 'after', 'ʕala', 'ʕa', 'la', 'fī', 'min', 'maʕ', 'jamb']],
['kull-ayy-baad', 'B1', 'Every, any, some: kull, ayy, baʕḍ', '<i>kull</i> is every before a noun without <i>il-</i> and all, the whole before one with <i>il-</i>. <i>ayy</i> is any, and <i>baʕḍ</i> is some.',
 ['b1-04-l2|Every, all, the whole', 'b1-04-l2|Any', 'b1-04-l2|Some, else', 'b1-04-l2|Watch out'],
 ['negation', 'ever-words'], ['every', 'all', 'whole', 'each', 'any', 'some', 'everybody', 'everything', 'anything', 'kull', 'ayy', 'baʕḍ', 'kul']],
['address', 'B1', 'Uncle, auntie, sir: addressing people', 'Ammani calls an older stranger <i>ʕammo</i> or <i>khālto</i>, a friend\'s father <i>Abu</i> with his eldest child\'s name, and uses <i>ḥaḍirtak</i> for a polite you.',
 ['b1-10-l1|Older people you don\'t know', 'b1-10-l1|Titles', 'b1-10-l1|Abu and Imm: the kunye', 'b1-10-l1|The polite you', 'b2-10-l1|Imm and Abu with a child\'s name', 'b1-10-l1|Watch out'],
 ['polite', 'pronouns'], ['address', 'title', 'titles', 'uncle', 'auntie', 'sir', 'madam', 'polite you', 'ʕammo', 'khālto', 'abu', 'imm', 'umm', 'kunya', 'ḥaḍirtak', 'ustāz']]
],
'Sounds and script': [
['latin', 'A1', 'How to read the Latin', 'The course writes Ammani in Latin letters beside the script. <i>ʔ</i> is a catch in the voice, <i>ʕ</i> a squeeze in the throat, a line over a vowel makes it long, and a dot under a letter makes it heavy.',
 ['a1-01-1|How to read the Latin'],
 ['letters', 'q-sound'], ['latin', 'transliteration', 'transcription', 'romanisation', 'romanization', 'pronunciation', 'ʔ', 'ʕ', 'ḥ', '3', '7', '2', 'long vowels']],
['letters', 'A1', 'The letters', 'Arabic is written from right to left, and most letters join the next one. The course teaches the alphabet in four lessons; the marks above and below the letters show the short vowels.',
 [], ['latin', 'article', 'q-sound'], ['alphabet', 'letters', 'script', 'writing', 'arabic script', 'vowel marks', 'harakat', 'fatḥa', 'kasra', 'ḍamma', 'sukūn', 'shadda', 'hamza', 'ta marbuta', 'ة', 'right to left']],
['article', 'A1', 'The article il-', '<i>il-</i> is the: <i>il-bēt</i>, the house. Before about half the letters it turns into that letter: <i>ish-shubbāk</i>, the window.',
 ['a1-03-3|Two ways to say il-'],
 ['letters', 'two-nouns', 'adjectives'], ['the', 'article', 'definite article', 'il-', 'el-', 'al-', 'sun letters', 'moon letters']],
['q-sound', 'A1', 'Qāf: ʔ in Amman, g, q', 'In Amman the letter qāf is said <i>ʔ</i>; many men and people from the south and the desert say <i>g</i>, and in Standard Arabic it is <i>q</i>. Some say <i>č</i> for kāf.',
 ['a1-02-2|ق in Amman|The letter qāf in Amman', 'b1-17-l1|Understand it, answer in Ammani', 'b1-17-l1|g, č and the desert words'],
 ['other-voices', 'latin', 'letters'], ['q', 'qaf', 'qāf', 'g', 'hamza', 'glottal stop', 'ʔ', 'č', 'ch', 'bedouin', 'accent']]
],
'Spoken and Standard': [
['standard-ammani', 'B1', 'Reading Standard, saying it in Ammani', 'Signs, notices, letters and contracts are in Standard Arabic (<i>fuṣḥa</i>). Read them, then pass them on in Ammani with the everyday words.',
 ['b1-16-l1|Two Arabics on one wall', 'b1-16-l1|The Standard words to swap', 'b1-16-l1|Verbs on signs and in notices', 'b1-16-l1|Reading a sign aloud', 'b1-16-l3|A letter in Standard', 'b1-16-l3|Passing it on', 'b1-08-l3|A Standard email, passed on in Ammani'],
 ['educated-register', 'egyptian'], ['standard arabic', 'msa', 'fuṣḥa', 'fusha', 'formal', 'signs', 'written arabic', 'letters', 'contract']],
['educated-register', 'B2', 'The educated register', 'In meetings, on the radio and in speeches, Ammani speakers keep Ammani grammar but take Standard words and some Standard sounds, and drop back down on purpose.',
 ['b2-04-l1|Ammani grammar, Standard words', 'b2-04-l1|How the sounds change', 'b2-04-l2|Plain and educated', 'b2-04-l3|Educated linking words', 'b2-04-l3|Dropping down on purpose', 'b2-14-l2|Moving between, mixing', 'b2-13-l1|The Standard opening'],
 ['standard-ammani', 'verbal-noun'], ['register', 'educated', 'formal', 'careful', 'style', 'mixing', 'switching', 'speech', 'standard words']],
['egyptian', 'B1', 'Egyptian you will hear', 'Egyptian is all over Jordanian screens. Understand it and answer in Ammani: <i>g</i> for jīm, the future with <i>ha-</i>, <i>ma- ... -sh</i> for not, <i>da</i> and <i>di</i> for this.',
 ['b1-15-l1|Understand it, answer in Ammani', 'b1-15-l1|Twelve Egyptian words', 'b1-15-l1|Three sounds', 'b1-15-l2|The future: ha-', 'b1-15-l2|The present: bi- with y', 'b1-15-l2|Not: ma- ... -sh and mish', 'b1-15-l2|This and that', 'b1-15-l1|Watch out'],
 ['other-voices', 'q-sound', 'future', 'negation'], ['egyptian', 'egypt', 'cairo', 'masri', 'maṣri', 'films', 'series', 'ḥa-', '-sh']],
['other-voices', 'B1', 'Other voices in Amman', 'Amman is a city of families from many places. Recognise the Palestinian <i>-kon</i>, the Syrian <i>hallaʔ</i> and <i>ʕam</i>, the northern and southern <i>g</i> and <i>č</i>, and answer in Ammani.',
 ['b1-17-l2|Families from many places', 'b1-17-l2|Nablus and Jerusalem', 'b1-17-l2|Damascus', 'a2-02-l3|ʕam and hallaʔ (Syrian)|ʕam and hallaʔ: Syrian', 'a2-08-l3|A voice from near Irbid', 'b1-17-l1|g, č and the desert words', 'b1-13-l1|English words, Arabic grammar'],
 ['egyptian', 'q-sound', 'standard-ammani'], ['dialect', 'dialects', 'accent', 'palestinian', 'syrian', 'damascus', 'nablus', 'jerusalem', 'irbid', 'bedouin', 'karak', 'north', 'south', 'loanwords', 'english words']]
]
};
const SEEN = new Set();
function sectionBlocks(spec, pid) {
  const [lid, head, rename] = spec.split('|');
  let bs; try { bs = L.section(lid, head); } catch (e) { if (head !== 'Watch out') log.push(pid + ': ' + e.message.slice(0, 120)); return []; }
  bs = bs.map(b => JSON.parse(JSON.stringify(b).replace(/أنّ/g, 'أَنّ')));
  const out = []; bs.forEach(b => { if (b.t === 'tabs') { log.push(pid + ': tabs skipped in ' + spec); return; } const f = X.fixBlock(b); if (f) out.push(f); else log.push(pid + ': dropped ' + b.t + ' from ' + spec + ': ' + JSON.stringify(b).slice(0, 140)); });
  if (!out.length) return [];
  let h = rename || head; if (/[ء-ي]/.test(h)) { log.push(pid + ': Arabic heading ' + h); h = h.replace(/[ء-ي]+\s*/g, '').trim(); }
  if (head === 'Watch out') { // one note per lesson, at the end
    return out.map(b => b.t === 'note' ? b : b);
  }
  return [{ t: 'h', text: h }].concat(out);
}
const grammar = { groups: [{ title: 'Verbs', pages: [] }] }, verbs = { groups: [] }, links = {};
Object.keys(G).forEach(gt => {
  const pages = G[gt].map(([id, level, title, short, secs, see, kw]) => {
    let blocks = [], watch = [];
    secs.forEach(s => { const bs = sectionBlocks(s, id); if (/\|Watch out$/.test(s)) watch.push(...bs); else blocks.push(...bs); });
    blocks.push(...watch.filter(b => b.t === 'note'));
    const lessons = [...new Set(secs.map(s => s.split('|')[0]))];
    links[id] = { lessons, see, keywords: kw, level };
    return { id, title, short: short.replace(/<[^>]+>/g, ''), shortHtml: short, blocks };
  });
  if (gt === 'Verbs') verbs.groups.push({ title: gt, pages }); else grammar.groups.splice(gt === 'Verb tenses' ? 0 : grammar.groups.length, 0, { title: gt, pages });
});
/* the letters page: written here, from the four letter lessons */
{
  const extra = require('./grammar/letters-page.js'); const lp = grammar.groups.find(g => g.title === 'Sounds and script').pages.find(p => p.id === 'letters'); lp.blocks = extra.blocks; links.letters.lessons = extra.lessons;
  [grammar, verbs].forEach(o => o.groups.forEach(g => g.pages.forEach(p => {
    p.short = p.short; delete p.shortHtml;
    if (!p.blocks.length) log.push(p.id + ': NO BLOCKS');
    p.blocks.forEach(b => { if (p.id === 'letters') return; const f = L.blockFaults(b); if (f.length) log.push(p.id + ': FAULT ' + f.join('; ')); });
  })));
  fs.writeFileSync(SRC + 'grammar.json', JSON.stringify(grammar, null, 1) + '\n');
  fs.writeFileSync(SRC + 'grammar-part-verbs.json', JSON.stringify(verbs, null, 1) + '\n');
  fs.writeFileSync(SRC + 'grammar-links.json', JSON.stringify(links, null, 1) + '\n');
  const n = [grammar, verbs].reduce((a, o) => a + o.groups.reduce((b, g) => b + g.pages.length, 0), 0);
  console.log('lev grammar: ' + n + ' pages -> tools/desk/src/lev/grammar.json, grammar-part-verbs.json, grammar-links.json');
  log.forEach(l => console.log('  ' + l.slice(0, 200)));
}

/* ---- search words: page words and pairs a learner types, and for each lesson the pages that teach it, its Latin as typed, its topic ---- */
{
const links = JSON.parse(fs.readFileSync(SRC + 'grammar-links.json', 'utf8'));
/* Latin typed on a keyboard: ʕ as 3 or nothing, ʔ as 2 or nothing, ḥ as 7 or h, long vowels plain */
const plainL = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ʕ/g, '').replace(/ʔ/g, '');
const digits = s => s.replace(/ʕ/g, '3').replace(/ʔ/g, '2').replace(/ḥ/g, '7').normalize('NFD').replace(/[̀-ͯ]/g, '');
const folds = w => [...new Set([plainL(w), digits(w)])].filter(x => x !== w && x.length > 1);
const search = {
  pages: {
    'b-present': ['what I do every day', 'present simple', 'present continuous', 'bi'],
    'bare-present': ['present without b', 'after biddi', 'after lazim', 'subjunctive arabic'],
    'past': ['past simple', 'what I did', 'perfect tense'],
    'orders': ['tell someone to', 'commands', 'imperative arabic'],
    'object-endings': ['him her it', 'it', 'them', 'us'],
    'possessive-endings': ['my house', 'his', 'our'],
    'numbers': ['how to count', 'counting in arabic', '1 to 10', '100'],
    'questions': ['asking questions', 'question word'],
    'negation': ['how to say no', 'negative sentences', 'mish', 'ma'],
    'latin': ['how to read', 'sounds', 'spelling'],
    'letters': ['how to write', 'reading arabic', 'arabic letters']
  },
  pairs: {
    'negation': ['mā/mish', 'mish/wala', 'ma/mish'],
    'if': ['iza/law', 'if/would'],
    'purpose-reason': ['ʕashān/laʔinno', 'ashan/lainno', 'because/so that'],
    'this-that': ['hāda/hadāk', 'this/that', 'hada/hadak'],
    'have': ['ʕind/maʕ', 'ind/maa'],
    'still-already': ['lissa/khalaṣ', 'still/already', 'lissa/baʕd'],
    'future': ['raḥ/biddi', 'will/going to'],
    'bare-present': ['b-/no b-', 'with b/without b'],
    'b-present': ['present/past', 'b-/no b-'],
    'kan': ['kān/ṣār', 'was/became'],
    'start-keep-stop': ['ṣār/ḍall', 'ṣār/baṭṭal', 'sar/dall'],
    'participle': ['participle/present', 'rāyiḥ/barūḥ'],
    'used-to': ['used to/was doing', 'past/used to'],
    'passive': ['in-/t-', 'active/passive'],
    'time-clauses': ['before/after', 'ʔabl ma/baʕd ma', 'lamma/iza'],
    'maybe-must': ['lāzim/mumkin', 'must/can', 'yimkin/bijūz'],
    'q-sound': ['q/ʔ', 'q/g', 'qaf/hamza'],
    'standard-ammani': ['fuṣḥa/ʕāmmiyye', 'standard/spoken', 'msa/dialect'],
    'gender-plural': ['masculine/feminine', 'singular/plural'],
    'comparison': ['bigger/biggest', 'comparative/superlative'],
    'pronouns': ['inta/inti', 'you/you all'],
    'egyptian': ['egyptian/jordanian', 'egyptian/ammani'],
    'form-ii-iii': ['form ii/form iii'],
    'form-v-vi': ['form v/form vi'],
    'illi': ['illi/inno', 'who/that'],
    'inno': ['inno/illi', 'said/told']
  }
};
// the folded spellings of every Latin search word on the pages
Object.keys(links).forEach(id => { const add = [].concat(...(links[id].keywords || []).filter(k => /[āīūēōʔʕḥṣḍṭẓ]/.test(k)).map(folds)); if (add.length) search.pages[id] = [...new Set((search.pages[id] || []).concat(add))]; });
// lessons: the pages that teach them, the Latin of the title as typed, and the topic words of the title
const byLesson = {}; Object.keys(links).forEach(id => (links[id].lessons || []).forEach(l => (byLesson[l] = byLesson[l] || []).push(id)));
const titleOf = {}; JSON.parse(fs.readFileSync(SRC + 'grammar.json', 'utf8')).groups.concat(JSON.parse(fs.readFileSync(SRC + 'grammar-part-verbs.json', 'utf8')).groups).forEach(g => g.pages.forEach(p => { titleOf[p.id] = p.title; }));
const STOP = new Set(['the', 'a', 'an', 'and', 'of', 'to', 'in', 'on', 'at', 'is', 'it', 'what', 'you', 'i', 'he', 'she', 'with', 'for', 'how', 'can', 'do', 'now', 'my', 'your', 'his', 'her', 'every', 'one', 'that', 'this', 'when', 'where', 'who']);
const lk = {};
Object.keys(L.LES).forEach(lid => {
  const l = L.LES[lid], t = String(l.title || '');
  const latinWords = (t.match(/[a-zāīūēōʔʕḥṣḍṭẓ-]*[āīūēōʔʕḥṣḍṭẓ][a-zāīūēōʔʕḥṣḍṭẓ-]*/g) || []);
  const topic = t.toLowerCase().replace(/[:;,.?!()]/g, ' ').split(/\s+/).filter(w => w.length > 3 && !STOP.has(w) && !/[āīūēōʔʕḥṣḍṭẓ]/.test(w));
  const pages = (byLesson[lid] || []).map(p => titleOf[p].toLowerCase().split(':')[0].trim());
  const kw = [...new Set([].concat(pages, ...(byLesson[lid] || []).map(p => (links[p].keywords || []).slice(0, 3)), ...latinWords.map(folds), topic))].filter(Boolean);
  lk[lid] = kw;
});
fs.writeFileSync(SRC + 'search-keywords.json', JSON.stringify(search, null, 1) + '\n');
fs.writeFileSync(SRC + 'lesson-keywords.json', JSON.stringify(lk, null, 1) + '\n');
console.log('lev search words: ' + Object.keys(lk).length + ' lessons; ' + Object.keys(search.pages).length + ' pages with words, ' + Object.keys(search.pairs).length + ' with pairs');
}
