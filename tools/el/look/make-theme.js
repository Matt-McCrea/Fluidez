/* Writes desk/el/theme.css: the Iliou Melathron shell (theme D1 of docs/greek/research-theme.md). The ornaments are drawn here as small SVGs and set as CSS variables, one set per theme. */
'use strict';
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '../../..');
const uri = s => 'url("data:image/svg+xml,' + s.replace(/"/g, "'").replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/\s+/g, ' ') + '")';
const X = 'xmlns="http://www.w3.org/2000/svg"';
/* the meander after the Dipylon Amphora (research D1, pattern 1): one period M0 3H2V11H10V5H6V7H8V9H4V3H10, 10 by 14, stroke 1, square joins, rules at 1.5 and 12.5 */
const meander = c => uri(`<svg ${X} width="10" height="14" viewBox="0 0 10 14"><path d="M0 1.5H10M0 12.5H10M0 3H2V11H10V5H6V7H8V9H4V3H10" fill="none" stroke="${c}" stroke-width="1" stroke-linejoin="miter"/></svg>`);
/* an anthemion acroterion: a palmette of seven lobes standing on a pair of volutes (research D1, corners) */
function leaf(bx, by, ang, len, wid) { const a = ang * Math.PI / 180, f = v => +v.toFixed(2), tx = bx + len * Math.sin(a), ty = by - len * Math.cos(a), mx = bx + len * .55 * Math.sin(a), my = by - len * .55 * Math.cos(a), px = Math.cos(a) * wid, py = Math.sin(a) * wid;
  return `M${f(bx)} ${f(by)}Q${f(mx + px)} ${f(my + py)} ${f(tx)} ${f(ty)}Q${f(mx - px)} ${f(my - py)} ${f(bx)} ${f(by)}Z`; }
const lobes = [-70, -47, -23, 0, 23, 47, 70].map((g, k) => leaf(20, 31, g, [12, 14.5, 16, 17.5, 16, 14.5, 12][k], 2.5)).join('');
const acro = (fill, ink) => uri(`<svg ${X} width="40" height="40" viewBox="0 0 40 40"><path d="${lobes}" fill="${fill}" stroke="${ink}" stroke-width=".8" stroke-linejoin="round"/><path d="M19 31.5C15 31.5 9 31 7.5 34.5C6 38 10.5 39.5 12 37.2C13.2 35.4 11.2 34 10 35.2M21 31.5C25 31.5 31 31 32.5 34.5C34 38 29.5 39.5 28 37.2C26.8 35.4 28.8 34 30 35.2" fill="none" stroke="${ink}" stroke-width="1.1" stroke-linecap="round"/><circle cx="20" cy="30.6" r="2.1" fill="${ink}"/></svg>`);
/* the low pediment over Home's greeting: a triangle of 1 in 8 over a plain entablature; it stretches with the page, the lines keep their weight */
const ped = (fill, ink, gold) => uri(`<svg ${X} width="800" height="50" viewBox="0 0 800 50" preserveAspectRatio="none"><path d="M10 47L400 4.5L790 47Z" fill="${fill}"/><path d="M0 48.5L400 1L800 48.5" fill="none" stroke="${ink}" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M16 46L400 7L784 46" fill="none" stroke="${gold}" stroke-width="1" vector-effect="non-scaling-stroke"/><path d="M0 49.2H800" stroke="${ink}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`);

const L = { meanderInk: meander('#1f1c1a'), meanderRed: meander('#8e2a23'), meanderRail: meander('#d9ae5a'), acro: acro('#ecdcb4', '#7a5a14'), ped: ped('#e9dfcc', '#1f1c1a', '#c1923a') };
const D = { meanderInk: meander('#e7d7b4'), meanderRed: meander('#e5938a'), meanderRail: meander('#b8924a'), acro: acro('#4a3f2c', '#d9b264'), ped: ped('#36302b', '#bcae98', '#a8843f') };
const vars = o => '--mi:' + o.meanderInk + ';--mr:' + o.meanderRed + ';--mrail:' + o.meanderRail + ';--acro:' + o.acro + ';--ped:' + o.ped;

const css = `/* Áptaista desk: the Iliou Melathron, Athens 1880 (theme D1 of docs/greek/research-theme.md, built 17 Dec 2026). The house Ernst Ziller built for Schliemann in 1878 to 1880, its rooms
   painted after Pompeii: Pentelic marble paper, a Pompeian red pilaster for the rail with an ochre fillet and the Dipylon meander at its foot, black and ochre rules round the page
   (a painted panel frame) with anthemion acroteria on its corners, a low pediment of 1 in 8 over Home's greeting with the meander frieze under it, a meander rule under each title.
   Pieces (look.js) are faint tracings in the theme's ink, in a painted panel. Fonts: system only, Greek capable (research: Charter on Apple, Palatino Linotype or Cambria on Windows,
   Georgia everywhere; never Didot or Optima, which have no Greek); the interface in the system sans. Made by tools/el/look/make-theme.js. */
:root{--bg:#f1ebe0;--paper:#fcf9f3;--side:#e8dfcf;--line:#d2c5b0;--ctl:#7d7062;--ink:#1f1c1a;--muted:#5a524a;--accent:#8e2a23;--accent-ink:#ffffff;--soft:#ebe3d4;
--good:#2b6a3a;--goodbg:#e7f1e4;--bad:#b3261e;--badbg:#fbeae5;--mark:#f0dca6;--pick:#1f1c1a;--pickbg:#ebe1cc;
--red:#8e2a23;--ochre:#c1923a;--kick:#7a5a14;--olive:#4a5a36;--frame:#1f1c1a;--frame2:#c1923a;--rail:#8e2a23;--railin:#d9ae5a;--on:#f5e9cf;--plate:#f8f3ea;--art:#7e2620;--art-o:.6;--cap:#5a524a;
--hp-ink:#9a7426;--hp-fill:#f1e4c4;
--head:Charter,"Bitstream Charter","Palatino Linotype",Palatino,Cambria,Georgia,serif;--body:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;--read:Charter,"Bitstream Charter","Palatino Linotype",Palatino,Cambria,Georgia,serif;
--rad:0;--look-w:208px;--btn:#8e2a23;--btnh:#6f1f19;--t1:.84rem;--t2:.96rem;--t3:1.1rem;--t4:1.22rem;--t5:1.45rem;
${vars(L)}}
[data-theme=dark]{--bg:#1d1e20;--paper:#26272a;--side:#2e2f32;--line:#46474b;--ctl:#9a9aa0;--ink:#ece8e2;--muted:#bdb8b0;--accent:#ea7a6f;--accent-ink:#ffffff;--soft:#2e2f32;
--good:#93d3a0;--goodbg:#25382b;--bad:#ff9d8d;--badbg:#47271f;--mark:#5a4a22;--pick:#d9b264;--pickbg:#3f3729;
--red:#ea7a6f;--ochre:#d9b264;--kick:#d9b264;--olive:#b4c48f;--frame:#8c8a86;--frame2:#a8843f;--rail:#8e2a23;--railin:#a8843f;--on:#3a3b3f;--plate:#232427;--art:#f0948a;--art-o:.85;--cap:#bdb8b0;
--hp-ink:#b8924a;--hp-fill:#3a3229;
${vars(D)}}
body{font-size:1.06rem}
h1,h2,h3,h4{font-family:var(--head);font-weight:400}
h1{font-size:2.4rem;color:var(--red)}
#page h1::after{content:"";display:block;width:min(100%,250px);height:14px;margin:12px 0 2px;background:var(--mr) 0 0/10px 14px repeat-x}
.tag{color:var(--kick)}
::selection{background:var(--mark);color:var(--ink)}
/* Greek is always in the reading serif (it has the tonos and the diaeresis); the interface stays in the system sans */
[lang=el],[lang=el-GR],.reading .spk[lang=el],.who b,.castlist b,.vitem .tx{font-family:var(--read)}
.btn,.field,.opt,.chip,.chip2,.practice,.levelcard,.chips,.searchwrap,.notesbtn{border-radius:0}
.btn.primary,.btn.on{background:var(--btn);border-color:var(--btn);color:#fff}
.continue,.chcard,.set,.model,.panel,.unitrow,.sixwords,.card{border:1px solid var(--line);border-radius:0}
.continue,.chcard{border-color:var(--frame);box-shadow:inset 0 0 0 3px var(--paper),inset 0 0 0 4px var(--frame2)}
.levelcard{border:1px solid var(--ctl);border-radius:0}
.continue{border-left:4px solid var(--red)}
.bar i,.chcard .bar i{background:var(--red)}
.note{border-left-color:var(--ochre)}
table.t th{background:var(--soft)}
.topbar{background:var(--bg);border-bottom:1px solid var(--line)}

/* the rail: a Pompeian red pilaster, an ochre fillet round a marble panel, the meander at its foot */
#rail{background:linear-gradient(var(--railin),var(--railin)) 5px 0/1px 100% no-repeat,linear-gradient(var(--railin),var(--railin)) calc(100% - 5px) 0/1px 100% no-repeat,
 var(--mrail) 0 calc(100% - 9px)/12.86px 18px repeat-x,
 linear-gradient(var(--side),var(--side)) 14px 14px/calc(100% - 28px) calc(100% - 64px) no-repeat,linear-gradient(var(--railin),var(--railin)) 12px 12px/calc(100% - 24px) calc(100% - 60px) no-repeat,
 var(--rail);background-attachment:local;border-right:0;padding:34px 30px 70px;gap:12px}
#rail a{color:var(--ink)}
#rail .brand{text-align:center;align-items:center;margin:0 0 4px;padding:30px 0 16px;background:var(--acro) 50% 0/28px 28px no-repeat,var(--mr) 50% 100%/10px 14px repeat-x}
#rail .brand b{font:400 17px/1.2 var(--head);letter-spacing:.22em;text-transform:uppercase;color:var(--red)}
#rail .brand span{font-size:var(--t1);color:var(--muted);letter-spacing:.06em;margin-bottom:4px}
#rail .nav a{border-radius:0;padding:5px 10px}
#rail .nav a b{font-weight:600}
#rail .nav a.on,#rail .chnav .it.on{background:var(--on);box-shadow:inset 3px 0 0 var(--red);color:var(--ink)}
#rail .nav a.on small{color:var(--muted)}
#rail .chnav{border-top:1px solid var(--line)}
#rail .chnav .it{color:var(--muted)}#rail .chnav .it.on,#rail .chnav .it.on *{color:var(--ink)}
#rail .tag{color:var(--kick)}
#rail .practice{background:transparent;border-color:var(--ctl);font-size:var(--t2);margin-bottom:0}

/* the page: a painted panel, a black rule with an ochre rule inside, an acroterion standing on each top corner */
#page,.nodock #page{position:relative;margin:36px 26px 28px 24px;padding:40px 42px 120px;border:1.5px solid var(--frame);outline:1px solid var(--frame2);outline-offset:-7px;max-width:none;width:auto;min-height:calc(100vh - 110px);padding-right:42px}
#page.wide,.nodock #page.wide{max-width:none}
#page::before{content:"";position:absolute;top:-28px;left:-15px;right:-15px;height:27px;pointer-events:none;background:var(--acro) 0 0/27px 27px no-repeat,var(--acro) 100% 0/27px 27px no-repeat}
body[data-screen=ch] #page .stepbar,body[data-screen=ch] #page .pagefoot{max-width:none}

/* Home: the greeting under a low pediment (1 in 8) with acroteria, the meander frieze on its ochre band as the entablature */
.face{background:transparent;color:var(--ink);border-radius:0;overflow:visible;padding:112px 0 18px;min-height:0;margin:0 0 26px;justify-content:flex-start;gap:6px;border-bottom:1.5px solid var(--frame)}
.face::before{display:block;inset:0 0 auto 0;height:104px;z-index:0;background:var(--acro) 50% 0/32px 32px no-repeat,var(--acro) 0 44px/26px 26px no-repeat,var(--acro) 100% 44px/26px 26px no-repeat,
 var(--ped) 0 28px/100% 50px no-repeat,var(--mi) 0 82px/12.86px 18px repeat-x,linear-gradient(var(--ochre),var(--ochre)) 0 82px/100% 18px no-repeat,linear-gradient(var(--frame),var(--frame)) 0 102px/100% 1.5px no-repeat}
[data-theme=dark] .face::before{background:var(--acro) 50% 0/32px 32px no-repeat,var(--acro) 0 44px/26px 26px no-repeat,var(--acro) 100% 44px/26px 26px no-repeat,
 var(--ped) 0 28px/100% 50px no-repeat,var(--mi) 0 82px/12.86px 18px repeat-x,linear-gradient(#4a3d26,#4a3d26) 0 82px/100% 18px no-repeat,linear-gradient(var(--frame),var(--frame)) 0 102px/100% 1.5px no-repeat}
.face .fname{font:400 2.9rem/1.1 var(--head);gap:4px 22px;color:var(--ink)}
.face .fname>span:first-child{color:var(--ink)}
.face .fnative{color:var(--red);font-family:var(--read);font-weight:400}
.face .fhello{font-size:var(--t4);gap:2px 14px}.face .fhello .tx{font:400 1.35rem var(--read)}
.face .say{color:var(--ink)}
.look-face{display:none}

/* plates: a painted panel (black rule, ochre fillet) on marble, the tracing faint in the theme's ink */
.look-pic{line-height:0}
.look-pic .pm{border:1.5px solid var(--frame);padding:4px;background:var(--plate);display:block}
.look-pic .pi{display:flex;align-items:center;justify-content:center;padding:10px;border:1px solid var(--frame2)}
.look-pic .tr{display:block;width:100%;height:auto;max-height:var(--pic-h,176px);background:var(--art);opacity:var(--art-o);-webkit-mask-size:contain;mask-size:contain;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-position:center;mask-position:center}
.look-plate figcaption{font-family:var(--body);font-size:.86rem;line-height:1.4;color:var(--cap);max-width:30ch;margin-top:10px}
.look-plate figcaption b{display:block;font:600 .98rem/1.25 var(--head);color:var(--ink);margin:0 0 2px}
.look-plate figcaption b span{font-weight:400;color:var(--red)}
.look-plate{width:var(--look-w)}
/* Home: the waiting unit's piece, large and faint, in the right column */
.look-home{width:100%;max-width:288px;justify-self:end;margin:6px 0 22px}
.look-home{--pic-h:330px}.look-home .pi{padding:14px}
.look-home figcaption{max-width:none}
/* a story or text: the plate under a small pediment, like a grave stele's, in the right column */
.look-col{margin:52px 0 0 auto}
.look-col .pm{position:relative}
.look-col .pm::before{content:"";position:absolute;left:-8px;right:-8px;top:-30px;height:26px;background:var(--ped) 0 0/100% 100% no-repeat}
.look-col{--pic-h:250px}
.look-col figcaption{margin-left:0}
/* Reading, a story, a text: an anthemion headpiece */
.look-head{line-height:0;margin:-4px 0 18px;max-width:560px;height:30px}
.look-head svg{display:block;width:100%;height:100%}
.look-top{display:none}
/* Grammar: a row of Athenian house fronts, balconies on brackets and antefixes on the eaves, standing on the foot rule under the page */
.look-foot{position:relative;height:auto;overflow:visible;margin-top:auto;z-index:0;padding:0 26px 22px 24px}
.look-foot .gf{max-width:680px;margin-left:42px}
.look-foot .gf svg{width:100%;height:auto;opacity:.8}
/* the plate stands in the page's right gutter, inside the frame (look.css keeps the gutter clear; here the page keeps its full width so the frame goes round it) */
@media (min-width:1181px){body.nodock .mid:has(>#page~.look-plate) #page,body.nodock .mid:has(>#page~.look-plate) #page.wide{max-width:none}body.nodock #page~.look-plate{right:54px;top:150px}}
body.nodock #page.wide~.look-plate{--pic-h:150px}
@media (min-width:1181px) and (max-width:1299px){:where(body.nodock){--look-gut:calc(var(--look-ws,136px) + 60px)}body.nodock #page~.look-plate{right:44px;--pic-h:112px}body.nodock #page~.look-plate .pi{padding:6px}}
@media (max-width:1180px){.face{padding-top:104px}}
@media (max-width:820px){
 #rail{background:var(--side);border-bottom:4px solid var(--rail);padding:8px 8px 8px 16px}#rail .brand{background:none;padding:0}
 #page,.nodock #page{margin:8px;padding:22px 16px 90px;min-height:0;outline:0}#page::before{display:none}
 .face{padding:14px 0;border-bottom:1px solid var(--frame)}.face::before{display:none}#page h1::after{width:160px}
}
@media print{#page::before,.face::before,#page h1::after{display:none}#rail{background:none}}
/* Walk 1 (docs/greek/WALK-DESK-1.md items 10, 22, 25, 26, 27, 32) */
/* buttons: one family. Every button has a rule round it; the main action is filled Pompeian red; hover turns the rule and the word red */
.btn{border-color:var(--ctl);color:var(--ink)}
.btn.ghost,a.btn.ghost,.pagefoot .btn.ghost,.stepbar .btn.ghost,.vtfoot .btn.ghost,.bubble .btn.small.ghost,table.t .btn.small.ghost{border-color:var(--ctl);color:var(--ink);text-decoration:none;padding-inline:12px}
.btn.small.ghost,.bubble .btn.small.ghost,table.t .btn.small.ghost{padding:3px 10px}
.btn:hover,.btn.ghost:hover,a.btn.ghost:hover,.vtfoot .btn.ghost:hover,table.t .btn.small.ghost:hover{border-color:var(--red);color:var(--red)}
.btn.primary,.btn.on,a.btn.primary{background:var(--btn);border-color:var(--btn);color:#fff}
.btn.primary:hover,.btn.on:hover,a.btn.primary:hover{background:var(--btnh);border-color:var(--btnh);color:#fff}
.btn.check,[data-screen=ch] #page .btn.primary:not(.pagefoot .btn,.askbox .btn,.testres+.row .btn),.stepend:has(.askbox .panel) .pagefoot .btn.primary{background:var(--paper);color:var(--ink);border-color:var(--ink)}
.btn.check:hover,[data-screen=ch] #page .btn.primary:not(.pagefoot .btn,.askbox .btn,.testres+.row .btn):hover{background:var(--paper);border-color:var(--red);color:var(--red)}
.pagefoot .btn.primary,.askbox .btn.primary,.testres+.row .btn.primary{background:var(--btn);border-color:var(--btn);color:#fff}
.pagefoot .btn.primary:hover,.askbox .btn.primary:hover{background:var(--btnh);border-color:var(--btnh);color:#fff}
.notesbtn{border:1px solid var(--ctl)}
/* the alphabet tables: the letters are the lesson, so they stand large */
.bigletter .tx,.bigletter [lang=el]{font-size:1.9rem;line-height:1.15}
/* the look-up panel: tables fit (smaller type, forms may wrap), and a story drops to one column while it is open on a laptop */
#dock table{font-size:.86rem;table-layout:auto;width:100%}#dock table td,#dock table th{white-space:normal;overflow-wrap:anywhere;padding:4px 6px}
@media (min-width:821px) and (max-width:1500px){body:not(.nodock) #page .split{grid-template-columns:minmax(0,1fr)}}
.searchbox{text-overflow:ellipsis}
/* a laptop screen (about 720 to 820 high): less ornament above the greeting, so "Where would you like to start?" and the first choice show without scrolling */
@media (min-width:821px) and (max-height:820px){
 #page,.nodock #page{margin-top:24px;padding-top:24px}
 .face{padding-top:78px;margin-bottom:14px;padding-bottom:12px}
 .face::before,[data-theme=dark] .face::before{height:74px;background-size:auto}
 .face::before{background:var(--acro) 50% 0/22px 22px no-repeat,var(--acro) 0 28px/18px 18px no-repeat,var(--acro) 100% 28px/18px 18px no-repeat,
  var(--ped) 0 18px/100% 30px no-repeat,var(--mi) 0 52px/12.86px 18px repeat-x,linear-gradient(var(--ochre),var(--ochre)) 0 52px/100% 18px no-repeat,linear-gradient(var(--frame),var(--frame)) 0 72px/100% 1.5px no-repeat}
 [data-theme=dark] .face::before{background:var(--acro) 50% 0/22px 22px no-repeat,var(--acro) 0 28px/18px 18px no-repeat,var(--acro) 100% 28px/18px 18px no-repeat,
  var(--ped) 0 18px/100% 30px no-repeat,var(--mi) 0 52px/12.86px 18px repeat-x,linear-gradient(#4a3d26,#4a3d26) 0 52px/100% 18px no-repeat,linear-gradient(var(--frame),var(--frame)) 0 72px/100% 1.5px no-repeat}
 .face .fname{font-size:2.3rem}
 #page h1{font-size:2rem}#page h1::after{margin-top:8px}
}
/* the rail on a short screen: tighter, so "Practise on your phone" is never cut off */
@media (min-width:821px) and (max-height:940px){#rail{padding:24px 30px 58px;gap:8px}#rail .brand{padding:26px 0 10px}#rail .nav a{padding:3px 10px}}
/* the plate in the narrow gutter (1181 to 1299 wide): a proper picture, not a sliver */
@media (min-width:1181px) and (max-width:1299px){:where(body.nodock){--look-ws:176px;--look-gut:calc(var(--look-ws,176px) + 60px)}body.nodock #page~.look-plate{--pic-h:170px}}
/* a long unbroken line of examples wraps inside the page instead of widening it */
#page p{overflow-wrap:anywhere}.sndt{white-space:normal}
`;
fs.writeFileSync(R + '/desk/el/theme.css', css);
console.log('theme.css', Math.round(css.length / 1024) + ' KB');
