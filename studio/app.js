/* ByteBee Studio. Plain JavaScript, no build step. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };

async function api(what, data, opts) {
  var r, j;
  try {
    r = await fetch('api.php?do=' + what, Object.assign({ method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-Studio-Nonce': S ? S.nonce : '' }, body: JSON.stringify(data || {}) }, opts));
  } catch (e) { throw Object.assign(new Error('No internet connection. Your text is still here.'), { offline: true }); }
  try { j = await r.json(); } catch (e) { throw new Error('The server did not answer properly. Try again.'); }
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Try again.'), { code: r.status, item: j.item });
  return j;
}

var S = null, boot = $('#boot');

/* ---------- sign in ---------- */
var login = $('#login');
if (login) login.addEventListener('submit', async function (e) {
  e.preventDefault();
  var b = $('button', login), err = $('.err[role]', login);
  b.disabled = true; b.textContent = 'Signing in…'; err.hidden = true;
  try { await api('login', { user: login.user.value, pass: login.pass.value }); location.reload(); }
  catch (x) { err.textContent = x.message; err.hidden = false; b.disabled = false; b.textContent = 'Sign in'; }
});
if (!boot) return;
S = JSON.parse(boot.textContent);

/* ---------- what the workflow knows ---------- */
var FORMATS = { video: 'Long video', short: 'Short / Reel', article: 'Article' };
var STAGES = { idea: 'Idea', script: 'Script', film: 'Film', edit: 'Edit', ready: 'Ready', posted: 'Posted' };
var stagesFor = function (f) { return f === 'article' ? ['idea', 'script', 'ready', 'posted'] : Object.keys(STAGES); };
var stageName = function (s, f) { return f === 'article' && s === 'script' ? 'Write' : STAGES[s]; };
var COLORS = { 'Gadget review': '#087c43', 'Tech news': '#b94405', 'Updates': '#1767d3', 'AI': '#007683', 'How-to and fixes': '#7a4fc9', 'Buying guide': '#8a6100', 'Gaming and apps': '#cb2b2b', 'Opinion': '#c82f64' };
var color = function (t) { return COLORS[t] || '#57575c'; };

function tasks(stage, it) {
  var f = it.format, t = it.topic, a = [], news = t === 'Tech news' || t === 'Updates';
  if (stage === 'idea') {
    a = ['Title says what the viewer gets', 'Hook written'];
    if (news) a.push('Official source or two reports found');
    if (f === 'article') a.push('No ByteBee article answers this already');
  } else if (stage === 'script') {
    a = f === 'article' ? ['Answer is in the first two sentences', 'Sources linked beside the claims', 'Two links to other ByteBee articles'] : ['Script written', 'Read aloud once'];
    if (t === 'Gadget review') a.push('Used it myself, notes ready', 'Price checked today');
    if (t === 'Updates') a.push('List of phones that get it checked');
    if (t === 'AI') a.push(f === 'article' ? 'Tried the tool myself' : 'Screen recordings saved');
    if (t === 'Buying guide') a.push('Prices checked today');
  } else if (stage === 'film') {
    a = ['Lens cleaned, sound tested', 'Talking parts filmed'];
    if (t === 'Gadget review') a.push('Close-ups and in-use shots');
    else a.push(news || t === 'AI' ? 'Screen shots and recordings' : 'Cutaway shots');
  } else if (stage === 'edit') {
    a = f === 'short' ? ['Starts on the hook, no intro', 'Captions added', 'Loops or ends cleanly'] : ['First 15 seconds tightened', 'Chapters noted', 'Thumbnail made'];
  } else if (stage === 'ready') {
    a = f === 'article' ? ['Picture with hook text', 'Google title is 60 characters or fewer'] : ['Title and description pasted', f === 'short' ? 'Cover frame chosen' : 'Thumbnail uploaded'];
    if (t === 'Gadget review' || t === 'Buying guide') a.push('Amazon link uses tag bytebee05-21');
  } else {
    a = f === 'video' ? ['Article linked in the description', 'Video added to the article', 'Three Shorts cut from it', 'First comments answered']
      : f === 'short' ? ['Full video set as related video', 'Posted on Instagram too'] : ['Opened the live page on a phone', 'Shared on social'];
  }
  return a;
}

var OUTLINE = {
  'Gadget review': ['What it is and what it costs today', 'What I liked', 'What I did not like', 'Who should buy it, and who should not', 'Verdict in one line'],
  'Tech news': ['What happened', 'What it means for people in India', 'Price or date, and who confirmed it', 'What to do now'],
  'Updates': ['What is new', 'Which phones or apps get it', 'How to get it, step by step', 'Should you update now?'],
  'AI': ['What the tool does, shown on screen', 'How to use it, step by step', 'What is free and what is not', 'Where it goes wrong'],
  'How-to and fixes': ['The quick fix', 'If that did not work', 'The last thing to try', 'How to stop it happening again'],
  'Buying guide': ['What matters at this price', 'Best pick, and why', 'Best for camera, gaming or battery', 'What to avoid'],
  'Gaming and apps': ['What it is', 'How it plays', 'Price, ads and phone needed', 'Who will enjoy it'],
  'Opinion': ['My view in one line', 'Why I think so', 'The best case against it', 'What should change']
};
function outline(it) {
  var p = OUTLINE[it.topic] || ['The main point', 'Show it or prove it', 'What to do next'];
  if (it.format === 'article') return 'Answer the question here in two sentences.\n\n' + p.map(function (x) { return '## ' + x + '\n\n'; }).join('');
  var hook = it.hook || '(say the hook)';
  if (it.format === 'short') return '[0 to 3 seconds]\n' + hook + '\n\n[' + p[0] + ']\n\n\n[' + p[1] + ']\n\n\n[End]\nFull video is on the channel. Follow ByteBee for more.';
  return '[Hook: first 15 seconds]\n' + hook + '\n\n' + p.map(function (x) { return '[' + x + ']\n\n\n'; }).join('') + '[End]\nThe full article is linked below. Subscribe to ByteBee for the next one.';
}

/* ---------- dates (India) ---------- */
var iso = function (d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); };
var today = function () { return iso(new Date()); };
var at = function (s) { return new Date(s + 'T12:00:00Z'); };
var plus = function (s, n) { var d = at(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
var fmt = function (s, o) { return new Intl.DateTimeFormat('en-IN', Object.assign({ timeZone: 'UTC' }, o)).format(at(s)); };
function when(s) {
  var t = today();
  return s === t ? 'Today' : s === plus(t, 1) ? 'Tomorrow' : s === plus(t, -1) ? 'Yesterday' : fmt(s, { weekday: 'short', day: 'numeric', month: 'short' });
}

/* ---------- state ---------- */
var UI = { format: '', topic: '', q: '', month: today().slice(0, 7), col: 'idea', web: '' };
var root = $('#app'), find = function (id) { return S.items.find(function (i) { return i.id === +id; }); };
var put = function (it) { S.items = S.items.filter(function (i) { return i.id !== it.id; }); S.items.unshift(it); };
var shown = function () {
  var q = UI.q.toLowerCase();
  return S.items.filter(function (i) { return (!UI.format || i.format === UI.format) && (!UI.topic || i.topic === UI.topic) && (!q || (i.title + ' ' + i.keyword + ' ' + i.notes).toLowerCase().indexOf(q) > -1); });
};
var byDate = function (a, b) { return (a.date || '9999') < (b.date || '9999') ? -1 : (a.date || '9999') > (b.date || '9999') ? 1 : 0; };

/* ---------- pieces ---------- */
var I = {
  today: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4z"/>', board: '<path d="M4 5h4.5v14H4zM10 5h4.5v9H10zM16 5h4v6h-4z"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', website: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17-5-5-5-12 0-17"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>', pause: '<path d="M8 5.5v13M16 5.5v13"/>', check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  video: '<path d="M3.5 6.5h17v11h-17zM10.5 9.7v4.6l4-2.3z"/>', short: '<path d="M7.5 3.5h9v17h-9zM11 9.7v4.6l3-2.3z"/>', article: '<path d="M5.5 3.5h13v17h-13zM8.5 8h7M8.5 12h7M8.5 16h4"/>'
};
var ic = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; };
var tag = function (t) { return t ? '<span class="tag" style="--c:' + color(t) + '">' + esc(t) + '</span>' : ''; };
var opts = function (list, v) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
var topicOpts = function (v, all) { return opts([['', all || 'Choose a topic']].concat(S.topics.map(function (t) { return [t, t]; })), v); };
var fmtOpts = function (v, all) { return opts((all ? [['', all]] : []).concat(Object.entries(FORMATS)), v); };

function card(i) {
  var t = tasks(i.stage, i), n = t.filter(function (x) { return i.done.indexOf(x) > -1; }).length, late = i.date && i.date < today() && i.stage !== 'posted';
  return '<a class="card" href="#/item/' + i.id + '" draggable="true" data-id="' + i.id + '"><span class="ct">' + ic(i.format) + '<strong>' + esc(i.title) + '</strong></span>' +
    '<span class="cm">' + tag(i.topic) + (i.date ? '<span class="' + (late ? 'late' : '') + '">' + when(i.date) + '</span>' : '') + (i.stage !== 'idea' ? '<span>' + n + ' of ' + t.length + ' done</span>' : '') + '</span></a>';
}
function row(i, k, all, plain) {
  var late = i.date && i.date < today();
  return '<a class="row" href="#/item/' + i.id + '">' + ic(i.format) + '<span class="rt"><strong>' + esc(i.title) + '</strong><span class="cm">' + tag(i.topic) + '' + (plain ? '' : '<span>' + stageName(i.stage, i.format) + '</span>') + '</span></span>' + (plain ? '' : '<span class="rd' + (late ? ' late' : '') + '">' + (i.date ? when(i.date) : 'No date') + '</span>') + '</a>';
}
function addForm() {
  return '<form class="add" data-form="add"><input name="title" placeholder="New idea" aria-label="New idea" maxlength="200" required autocomplete="off"><select name="format" aria-label="Format">' + fmtOpts(localStorage.studioFormat || 'short') + '</select><select name="topic" aria-label="Topic">' + topicOpts('') + '</select><button class="btn bee">Save idea</button></form>';
}
function filters() {
  return '<div class="filters"><select data-ui="format" aria-label="Show format">' + fmtOpts(UI.format, 'All formats') + '</select><select data-ui="topic" aria-label="Show topic">' + topicOpts(UI.topic, 'All topics') + '</select><input type="search" data-ui="q" value="' + esc(UI.q) + '" placeholder="Search" aria-label="Search"></div>';
}
var head = function (t, extra) { return '<header class="vh"><h1>' + t + '</h1>' + (extra || '') + '</header>'; };

/* ---------- views ---------- */
var V = {};
V.today = function () {
  var t = today(), open = S.items.filter(function (i) { return i.stage !== 'posted'; });
  var due = open.filter(function (i) { return i.date && i.date <= plus(t, 7); }).sort(byDate);
  var going = open.filter(function (i) { return due.indexOf(i) < 0 && i.stage !== 'idea'; }).slice(0, 8);
  var ideas = open.filter(function (i) { return i.stage === 'idea' && !i.date; });
  var week = [0, 1, 2, 3, 4, 5, 6].map(function (n) {
    var d = plus(t, n), its = S.items.filter(function (i) { return i.date === d && i.stage !== 'posted'; }), web = S.articles.filter(function (a) { return a.date === d && a.status !== 'draft'; }).length;
    return '<a class="day' + (n ? '' : ' now') + '" href="#/calendar"><b>' + fmt(d, { weekday: 'short' }) + '</b><span>' + fmt(d, { day: 'numeric' }) + '</span><i>' + its.map(function (i) { return '<em style="--c:' + color(i.topic) + '"></em>'; }).join('') + '</i><small>' + (its.length ? its.length + ' planned' : web ? web + ' on site' : 'Free') + '</small></a>';
  }).join('');
  var mix = S.topics.map(function (x) {
    var n = open.filter(function (i) { return i.topic === x; }).length;
    return '<button class="mix' + (n ? '' : ' none') + '" data-act="topic" data-v="' + esc(x) + '" style="--c:' + color(x) + '"><b>' + n + '</b>' + esc(x) + '</button>';
  }).join('');
  return head(fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })) + addForm() +
    '<div class="week">' + week + '</div>' +
    '<div class="two"><section><h2>Due this week</h2>' + (due.length ? '<div class="rows">' + due.map(row).join('') + '</div>' : '<p class="empty">Nothing has a date yet. Open an idea and give it a posting day.</p>') +
    (going.length ? '<h2>In progress, no date</h2><div class="rows">' + going.map(row).join('') + '</div>' : '') + '</section>' +
    '<section><h2>Ideas to pick from</h2>' + (ideas.length ? '<div class="rows">' + ideas.slice(0, 7).map(function (i) { return row(i, 0, 0, true); }).join('') + '</div>' + (ideas.length > 7 ? '<p><a class="more" href="#/board">All ' + ideas.length + ' ideas</a></p>' : '') : '<p class="empty">No ideas saved. Type one above.</p>') +
    '<h2>Open items by topic</h2><div class="mixes">' + mix + '<button class="mix new" data-act="newtopic">Add a topic</button></div></section></div>';
};
V.board = function () {
  var list = shown(), cols = Object.keys(STAGES);
  return head('Board', '<button class="btn bee" data-act="new">' + ic('plus') + 'New</button>') + filters() +
    '<div class="tabs" role="tablist">' + cols.map(function (s) { return '<button role="tab" aria-selected="' + (UI.col === s) + '" data-act="col" data-v="' + s + '">' + STAGES[s] + ' <b>' + list.filter(function (i) { return i.stage === s; }).length + '</b></button>'; }).join('') + '</div>' +
    '<div class="board">' + cols.map(function (s) {
      var c = list.filter(function (i) { return i.stage === s; });
      if (s !== 'posted') c.sort(byDate);
      return '<section class="col' + (UI.col === s ? ' on' : '') + '" data-stage="' + s + '"><h2>' + STAGES[s] + ' <b>' + c.length + '</b></h2>' + (c.slice(0, 60).map(card).join('') || '<p class="empty">' + (s === 'idea' ? 'No ideas here.' : 'Nothing here.') + '</p>') + '</section>';
    }).join('') + '</div>';
};
V.calendar = function () {
  var first = UI.month + '-01', lead = (at(first).getUTCDay() + 6) % 7, start = plus(first, -lead), t = today(), out = '', list = shown();
  var n = Math.ceil((lead + new Date(Date.UTC(+UI.month.slice(0, 4), +UI.month.slice(5), 0)).getUTCDate()) / 7) * 7;
  for (var k = 0; k < n; k++) {
    var d = plus(start, k), its = list.filter(function (i) { return i.date === d; }), web = !UI.format || UI.format === 'article' ? S.articles.filter(function (a) { return a.date === d && a.status !== 'draft' && (!UI.q || a.title.toLowerCase().indexOf(UI.q.toLowerCase()) > -1) && !UI.topic; }).reverse() : [];
    out += '<div class="cell' + (d.slice(0, 7) !== UI.month ? ' off' : '') + (d === t ? ' now' : '') + (its.length + web.length ? '' : ' nil') + '" data-date="' + d + '"><button class="dn" data-act="newon" data-v="' + d + '" aria-label="Add on ' + fmt(d, { day: 'numeric', month: 'long' }) + '"><span>' + fmt(d, { weekday: 'short' }) + '</span><b>' + +d.slice(8) + '</b></button>' +
      its.map(function (i) { return '<a class="ev" style="--c:' + color(i.topic) + '" draggable="true" data-id="' + i.id + '" href="#/item/' + i.id + '">' + ic(i.format) + '<span>' + esc(i.title) + '</span></a>'; }).join('') +
      web.map(function (a) { return '<a class="ev web" target="_blank" rel="noopener" href="' + esc(a.url || a.edit) + '"><time>' + a.time + '</time><span>' + esc(a.title) + '</span></a>'; }).join('') + '</div>';
  }
  return head(fmt(first, { month: 'long', year: 'numeric' }), '<span class="nav"><button class="icon" data-act="month" data-v="-1" aria-label="Previous month">' + ic('left') + '</button><button class="btn" data-act="month" data-v="0">Today</button><button class="icon" data-act="month" data-v="1" aria-label="Next month">' + ic('right') + '</button></span>') + filters() +
    '<p class="key"><span class="k1">Planned here</span><span class="k2">On bytebee.tech</span></p>' +
    '<div class="cal"><div class="wd">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</div><div class="grid">' + out + '</div></div>';
};
V.website = function () {
  var names = { publish: 'Live', future: 'Scheduled', draft: 'Draft' }, list = S.articles.filter(function (a) { return (!UI.web || a.status === UI.web) && (!UI.q || a.title.toLowerCase().indexOf(UI.q.toLowerCase()) > -1); });
  return head('Website articles') + '<div class="filters"><select data-ui="web" aria-label="Show status">' + opts([['', 'All'], ['publish', 'Live'], ['future', 'Scheduled'], ['draft', 'Drafts']], UI.web) + '</select><input type="search" data-ui="q" value="' + esc(UI.q) + '" placeholder="Search" aria-label="Search"></div>' +
    (list.length ? '<div class="rows arts">' + list.map(function (a) {
      var made = S.items.find(function (i) { return i.article === a.id && i.format !== 'article' || a.url && i.notes.indexOf(a.url) > -1; });
      return '<div class="row">' + (a.thumb ? '<img src="' + esc(a.thumb) + '" alt="" loading="lazy" width="56" height="56">' : '<span class="noimg"></span>') + '<span class="rt"><a href="' + esc(a.url || a.edit) + '" target="_blank" rel="noopener"><strong>' + esc(a.title) + '</strong></a><span class="cm"><span class="st ' + a.status + '">' + names[a.status] + '</span><span>' + when(a.date) + ', ' + a.time + '</span><span>' + esc(a.topics.join(', ')) + '</span></span></span>' +
        (made ? '<a class="btn" href="#/item/' + made.id + '">Open video</a>' : '<button class="btn" data-act="fromarticle" data-v="' + a.id + '">Make a Short</button>') + '</div>';
    }).join('') + '</div>' : '<p class="empty">No articles match.</p>');
};

/* ---------- shell and routing ---------- */
var VIEWS = { today: 'Today', board: 'Board', calendar: 'Calendar', website: 'Website' }, view = 'today';
root.innerHTML = '<nav class="side"><p class="brand"><span>Byte</span>Bee <b>Studio</b></p>' + Object.keys(VIEWS).map(function (v) { return '<a href="#/' + v + '" data-view="' + v + '">' + ic(v) + '<span>' + VIEWS[v] + '</span></a>'; }).join('') +
  '<button class="out" data-act="logout">Sign out</button></nav><main id="view" tabindex="-1"></main><div id="sheet" hidden></div><div id="toast" role="status" hidden></div>';
function draw(keep) {
  var m = $('#view'), b = $('.board'), x = b ? b.scrollLeft : 0, y = scrollY;
  m.innerHTML = V[view]();
  document.querySelectorAll('.side a').forEach(function (a) { a.dataset.view === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  if (keep) { scrollTo(0, y); if ($('.board')) $('.board').scrollLeft = x; } else scrollTo(0, 0);
}
function route() {
  var p = location.hash.slice(2).split('/');
  if (p[0] === 'item') { var it = find(p[1]); if (it) { if (!$('#view').innerHTML) draw(); openItem(it); return; } location.replace('#/board'); return; }
  closeItem();
  var n = VIEWS[p[0]] ? p[0] : 'today', same = n === view && $('#view').innerHTML; view = n; draw(same);
  document.title = VIEWS[view] + ' | ByteBee Studio';
}
addEventListener('hashchange', route);
addEventListener('resize', function () { if (E) grow($('.title')); });

var tt;
function toast(msg, label, fn) {
  var t = $('#toast'); clearTimeout(tt); t.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button>' + esc(label) + '</button>' : ''); t.hidden = false;
  if (label) $('button', t).onclick = function () { t.hidden = true; fn(); };
  tt = setTimeout(function () { t.hidden = true; }, label ? 8000 : 4000);
}
function trouble(e) { e.code === 401 || e.code === 403 ? toast(e.message, 'Reload', function () { location.reload(); }) : toast(e.message); }
async function create(d) {
  var r = await api('save', { item: Object.assign({ stage: 'idea', format: 'short', topic: '', done: [] }, d) }); put(r.item); return r.item;
}
async function change(it, d) {
  var old = Object.assign({}, it); Object.assign(it, d); draw(true);
  try { put((await api('save', { item: it })).item); } catch (e) { if (e.item) put(e.item); else Object.assign(it, old); trouble(e); }
  draw(true);
}

/* ---------- the item sheet ---------- */
var E = null; /* { it, dirty, busy, timer } */
var F = function (name, label, input, hint) { return '<label class="f"><span>' + label + (hint ? '<small data-c="' + name + '">' + hint + '</small>' : '') + '</span>' + input + '</label>'; };
var field = function (it, name, label, max, rows, ph, count) {
  return F(name, label, '<textarea name="' + name + '" rows="' + rows + '" maxlength="' + max + '" placeholder="' + esc(ph || '') + '">' + esc(it[name]) + '</textarea>', count ? ' ' : '');
};
function openItem(it) {
  if (E && E.it.id === it.id) return;
  closeItem(); E = { it: it, dirty: false, busy: false }; $('#sheet').hidden = false; paint(); document.body.classList.add('lock');
  document.title = it.title + ' | ByteBee Studio'; $('#sheet').scrollTop = 0; $('#sheet .close').focus({ preventScroll: true });
}
function closeItem() { if (!E) return; flush(); E = null; $('#sheet').hidden = true; $('#sheet').innerHTML = ''; document.body.classList.remove('lock'); }
function paint() {
  var it = E.it, v = it.format, kids = S.items.filter(function (i) { return i.parent === it.id; }).sort(function (a, b) { return a.id - b.id; }), mum = it.parent && find(it.parent), art = it.article && S.articles.find(function (a) { return a.id === it.article; });
  var vids = S.items.filter(function (i) { return i.format === 'video' && i.id !== it.id; });
  $('#sheet').innerHTML = '<form class="sheet" data-form="item" autocomplete="off"><header class="sh"><button type="button" class="icon close" data-act="close" aria-label="Close">' + ic('x') + '</button><span id="saved" role="status">Saved</span><button type="button" class="btn ghost" data-act="trash">Delete</button></header>' +
    '<textarea name="title" class="title" rows="1" maxlength="200" aria-label="Title" placeholder="Title">' + esc(it.title) + '</textarea><p class="count" data-c="title"></p>' +
    '<div class="meta"><select name="format" aria-label="Format">' + fmtOpts(v) + '</select><select name="topic" aria-label="Topic">' + topicOpts(it.topic) + '</select><label>Post on <input type="date" name="date" value="' + esc(it.date) + '"></label></div>' +
    '<div id="flow"></div>' +
    '<div class="cols"><div>' + field(it, 'hook', v === 'article' ? 'Opening line' : 'Hook', 400, 2, v === 'article' ? 'The honest tease at the top' : 'The first thing you say. One sentence.') +
    '<div class="f"><span><label for="script">' + (v === 'article' ? 'Article' : 'Script') + '</label><small data-c="script"> </small></span><textarea id="script" name="script" rows="16" maxlength="60000" placeholder="' + (v === 'article' ? 'Use ## for headings and - for lists' : 'Put camera notes in [square brackets]. They are not counted or spoken.') + '">' + esc(it.script) + '</textarea></div>' +
    '<div class="tools"><button type="button" class="btn" data-act="outline">Add outline</button>' + (v === 'article' ? (art ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(art.edit) + '">Open in WordPress</a>' : '<button type="button" class="btn" data-act="draft">Send to WordPress as draft</button>') : '<button type="button" class="btn" data-act="prompter">' + ic('play') + 'Teleprompter</button>') +
    '<button type="button" class="btn" data-act="brief">Copy brief for Claude</button></div></div>' +
    '<div>' + F('keyword', 'Search phrase', '<input name="keyword" maxlength="120" value="' + esc(it.keyword) + '" placeholder="What people type">') +
    field(it, 'thumb', v === 'article' ? 'Words on the picture' : 'Thumbnail words', 120, 1, '3 to 5 words') +
    field(it, 'description', v === 'article' ? 'Google description' : 'Description', 5000, 5, '', 1) + (v === 'article' ? '' : field(it, 'tags', 'Tags', 500, 2, 'Separate with commas', 1)) +
    (v === 'article' ? '' : '<div class="tools"><button type="button" class="btn" data-act="copypost">Copy title, description and tags</button></div>') +
    (v === 'short' ? F('parent', 'Cut from', '<select name="parent">' + opts([['0', 'Not from a long video']].concat(vids.map(function (i) { return [String(i.id), i.title]; })), String(it.parent)) + '</select>') + (mum ? '<p class="kids"><a href="#/item/' + mum.id + '">Open ' + esc(mum.title) + '</a></p>' : '') : '') +
    (v === 'video' ? '<div class="f"><span>Shorts from this video</span><div class="kids">' + kids.map(function (k) { return '<a href="#/item/' + k.id + '">' + esc(k.title) + ' <small>' + STAGES[k.stage] + '</small></a>'; }).join('') + '<button type="button" class="btn" data-act="shorts">Plan ' + (kids.length ? 'another Short' : '3 Shorts') + '</button></div></div>' : '') +
    (v === 'article' ? '' : '<div class="f"><span>Matching article</span><div class="kids"><button type="button" class="btn" data-act="toarticle">Plan an article on this</button></div></div>') +
    F('link', 'Posted link', '<input name="link" type="url" maxlength="500" value="' + esc(it.link) + '" placeholder="https://">') + field(it, 'notes', 'Notes and sources', 20000, 5) + '</div></div></form>';
  flow(); counts(); grow($('.title'));
}
function flow() {
  var it = E.it, st = stagesFor(it.format), k = st.indexOf(it.stage), next = st[k + 1];
  $('#flow').innerHTML = '<div class="steps">' + st.map(function (s, n) { return '<button type="button" data-act="stage" data-v="' + s + '"' + (n === k ? ' aria-current="step"' : '') + ' class="' + (n < k ? 'past' : '') + '">' + stageName(s, it.format) + '</button>'; }).join('') + '</div>' +
    '<div class="todo">' + tasks(it.stage, it).map(function (t) { return '<label><input type="checkbox" data-task="' + esc(t) + '"' + (it.done.indexOf(t) > -1 ? ' checked' : '') + '><i>' + ic('check') + '</i><span>' + esc(t) + '</span></label>'; }).join('') +
    (next ? '<button type="button" class="btn bee" data-act="stage" data-v="' + next + '">Move to ' + stageName(next, it.format) + '</button>' : '') + '</div>';
}
var spoken = function (s) { return s.replace(/\[[^\]]*\]/g, ' ').trim(); };
var words = function (s) { var w = spoken(s).match(/\S+/g); return w ? w.length : 0; };
function counts() {
  var it = E.it, c = function (n, t, bad) { var e = $('#sheet [data-c="' + n + '"]'); if (e) { e.textContent = t; e.classList.toggle('late', !!bad); } };
  var tl = it.title.length, max = it.format === 'article' ? 60 : 100, w = words(it.script), s = Math.round(w / 150 * 60);
  c('title', tl + ' of ' + max + ' characters' + (tl > max ? ', too long for ' + (it.format === 'article' ? 'Google' : 'YouTube') : ''), tl > max);
  c('script', w + ' words' + (it.format === 'article' || !w ? '' : ', about ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' spoken'), it.format === 'short' && s > 60);
  if (it.format === 'article') c('description', it.description.length + ' of 158', it.description.length > 158); else { c('description', it.description.length + ' of 5,000'); c('tags', it.tags.length + ' of 500'); }
}
function grow(t) { if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; } }
function say(t, bad) { var s = $('#saved'); if (s) { s.textContent = t; s.classList.toggle('late', !!bad); } }
function touch(ms) { E.dirty = true; say('Saving…'); clearTimeout(E.timer); var e = E; E.timer = setTimeout(function () { push(e); }, ms == null ? 800 : ms); }
function flush() { if (E && E.dirty) { clearTimeout(E.timer); push(E, true); } }
/* One save at a time per item; typing during a save goes into the next one. */
async function push(e, last) {
  if (e.busy) { e.again = true; return e.busy; }
  if (!e.it.title.trim()) { if (last) { e.it.title = 'Untitled'; } else { say('Add a title to save', true); return; } }
  e.dirty = false;
  var run = (async function () {
    try {
      var r = await api('save', { item: e.it }, last && JSON.stringify(e.it).length < 50000 ? { keepalive: true } : {});
      e.it.rev = r.item.rev; e.fails = 0; if (E === e && !e.dirty) say('Saved');
    } catch (x) {
      if (x.code === 409) { e.dirty = false; conflict(e, x.item); return; }
      e.dirty = true; if (E === e) say(x.code === 404 ? x.message : 'Not saved', true);
      if (x.code === 401 || x.code === 403) { toast(x.message); return; }
      if (x.code === 404) { e.dirty = false; return; }
      e.fails = (e.fails || 0) + 1; if (e.fails === 1) toast(x.message);
      if (e.fails < 20) { clearTimeout(e.timer); e.timer = setTimeout(function () { push(e); }, 5000); }
    }
  })();
  e.busy = run; await run; e.busy = null;
  if (e.again) { e.again = false; if (e.dirty) await push(e, last); }
  if (!E) draw(true);
}
function conflict(e, theirs) {
  var mine = e.it;
  if (E !== e) { put(theirs); create(Object.assign({}, mine, { id: 0, title: mine.title + ' (your copy)' })).then(function () { draw(true); toast('It was changed on another device. Your version was saved as a copy.'); }, trouble); return; }
  say('Changed on another device', true);
  toast('Changed on another device. Keep what is on this screen?', 'Keep mine', function () { mine.rev = theirs.rev; if (E === e) touch(0); });
}
async function settle() { if (!E) return; var e = E; clearTimeout(e.timer); if (e.busy) await e.busy; if (e.dirty) await push(e); if (e.dirty) throw new Error('Could not save your last change. Try again in a moment.'); }
addEventListener('pagehide', flush);
addEventListener('beforeunload', function (x) { if (E && (E.dirty || E.busy)) { flush(); x.preventDefault(); } });
document.addEventListener('visibilitychange', async function () {
  if (document.hidden) { flush(); return; }
  if (Date.now() - fresh < 60000 || (E && (E.dirty || E.busy))) return;
  try {
    var r = await api('refresh'); fresh = Date.now(); if (E && (E.dirty || E.busy)) return;
    Object.assign(S, r); if (E) { var n = find(E.it.id); if (!n) { location.hash = '#/board'; } else if (n.rev !== E.it.rev) { E.it = n; paint(); } else { S.items[S.items.indexOf(n)] = E.it; } } else if (!typing()) draw(true);
  } catch (e) { if (e.code) trouble(e); }
});
var fresh = Date.now(), typing = function () { var a = document.activeElement; return a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.value; };

async function copy(t, msg) {
  try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Your browser blocked copying.'); }
}

/* ---------- actions ---------- */
var A = {
  new: async function (v, el, date) { try { var it = await create({ title: 'Untitled', format: UI.format || 'short', topic: UI.topic, date: date || '' }); draw(true); location.hash = '#/item/' + it.id; setTimeout(function () { var t = $('.title'); if (t) t.select(); }, 60); } catch (e) { trouble(e); } },
  newon: function (v, el) { return A.new('', el, v); },
  col: function (v) { UI.col = v; draw(true); },
  topic: function (v) { UI.topic = v; UI.col = 'idea'; location.hash = '#/board'; },
  month: function (v) { if (v === '0') UI.month = today().slice(0, 7); else { var d = at(UI.month + '-15'); d.setUTCMonth(d.getUTCMonth() + +v); UI.month = d.toISOString().slice(0, 7); } draw(true); },
  newtopic: function (v, el) { el.outerHTML = '<form class="topicform" data-form="topic"><input name="name" maxlength="40" aria-label="Topic name" placeholder="Topic name" required><button class="btn">Add</button></form>'; $('.topicform input').focus(); },
  logout: async function () { try { await settle(); await api('logout'); location.hash = ''; location.reload(); } catch (e) { trouble(e); } },
  fromarticle: async function (v, el) {
    var a = S.articles.find(function (x) { return x.id === +v; }), map = { AI: 'AI', Reviews: 'Gadget review', Gaming: 'Gaming and apps', Opinions: 'Opinion', News: 'Tech news' }, t = a.topics.map(function (x) { return map[x]; }).filter(Boolean)[0] || 'How-to and fixes';
    el.disabled = true;
    try { var it = await create({ title: a.title, format: 'short', topic: t, notes: 'From the article: ' + (a.url || a.title) }); location.hash = '#/item/' + it.id; } catch (e) { el.disabled = false; trouble(e); }
  },
  close: function () { location.hash = '#/' + view; },
  stage: function (v) { E.it.stage = v; flow(); touch(0); },
  outline: function () { var t = $('#script'), o = outline(E.it); t.value = t.value.trim() ? t.value.replace(/\s+$/, '') + '\n\n' + o : o; E.it.script = t.value; counts(); touch(); t.focus(); t.setSelectionRange(0, 0); t.scrollTop = 0; },
  trash: async function () {
    var it = E.it;
    try { await settle(); await api('trash', { id: it.id }); } catch (e) { trouble(e); return; }
    S.items = S.items.filter(function (i) { return i.id !== it.id; }); location.hash = '#/' + view; draw(true);
    toast('Deleted', 'Undo', async function () { try { put((await api('restore', { id: it.id })).item); draw(true); } catch (e) { trouble(e); } });
  },
  shorts: async function (v, el) {
    var it = E.it, kids = S.items.filter(function (i) { return i.parent === it.id; }).length, n = kids ? 1 : 3; el.disabled = true;
    try { await settle(); for (var k = 1; k <= n; k++) await create({ title: 'Short ' + (kids + k) + ': ' + it.title, format: 'short', topic: it.topic, keyword: it.keyword, parent: it.id }); paint(); toast(n > 1 ? '3 Shorts added to Ideas' : 'Short added to Ideas'); } catch (e) { paint(); trouble(e); }
  },
  toarticle: async function (v, el) {
    var it = E.it; el.disabled = true;
    try { await settle(); var a = await create({ title: it.title, format: 'article', topic: it.topic, keyword: it.keyword, hook: it.hook, notes: 'Goes with the video: ' + it.title + (it.link ? '\n' + it.link : '') }); location.hash = '#/item/' + a.id; } catch (e) { el.disabled = false; trouble(e); }
  },
  draft: async function (v, el) {
    el.disabled = true;
    try { await settle(); var r = await api('draft', { id: E.it.id }); S.articles = r.articles; E.it.article = r.item.article; E.it.rev = r.item.rev; paint(); toast('Draft made in WordPress. It is not public.'); } catch (e) { el.disabled = false; trouble(e); }
  },
  copypost: function () { var i = E.it; copy([i.title, i.description, i.tags].filter(Boolean).join('\n\n'), 'Copied'); },
  brief: function () {
    var i = E.it, L = function (n, x) { return x ? n + ': ' + x + '\n' : ''; };
    copy('Write the ' + (i.format === 'article' ? 'article' : 'script') + ' for this ByteBee ' + FORMATS[i.format].toLowerCase() + '.\n\n' + L('Title', i.title) + L('Topic', i.topic) + L('Search phrase', i.keyword) + L('Hook', i.hook) + L('Posting day', i.date) + L('Notes and sources', i.notes) + (i.script ? '\nWhat I have so far:\n' + i.script + '\n' : '') +
      '\nPlain English for viewers in India. ' + (i.format === 'short' ? 'Under 60 seconds spoken, about 130 words. ' : i.format === 'video' ? '5 to 8 minutes spoken. ' : '700 to 1,200 words with sources. ') + 'Check facts and prices today. Do not invent tests or hands-on claims. Also give me 3 titles, thumbnail words, a description and tags.', 'Brief copied. Paste it into your ByteBee project chat.');
  },
  prompter: function () { var t = spoken(E.it.script); t ? prompter(t) : toast('Write the script first.'); }
};
document.addEventListener('click', function (e) {
  var b = e.target.closest('[data-act]'); if (b) { A[b.dataset.act](b.dataset.v, b); return; }
  if (e.target.id === 'sheet') A.close();
});
document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.dataset.ui) { UI[t.dataset.ui] = t.value; var q = t.dataset.ui === 'q', p = t.selectionStart; draw(true); if (q) { var n = $('[data-ui="q"]'); n.focus(); n.setSelectionRange(p, p); } return; }
  if (!E || !t.closest('[data-form="item"]')) return;
  if (t.dataset.task) { E.it.done = E.it.done.filter(function (x) { return x !== t.dataset.task; }); if (t.checked) E.it.done.push(t.dataset.task); touch(200); return; }
  if (!t.name) return;
  E.it[t.name] = t.name === 'parent' ? +t.value : t.name === 'title' ? t.value.replace(/\n/g, ' ') : t.value;
  if (t.name === 'title') grow(t);
  if (t.name === 'format') { if (stagesFor(t.value).indexOf(E.it.stage) < 0) E.it.stage = 'script'; if (t.value !== 'short') E.it.parent = 0; paint(); }
  if (t.name === 'topic') flow();
  counts(); touch();
});
document.addEventListener('submit', async function (e) {
  var f = e.target, k = f.dataset.form; if (!k) return; e.preventDefault(); if (k === 'item') return;
  var b = $('button', f); b.disabled = true;
  try {
    if (k === 'topic') { S.topics = (await api('topic', { name: f.name.value || f.elements.name.value })).topics; draw(true); }
    if (k === 'add') { localStorage.studioFormat = f.format.value; var it = await create({ title: f.elements.title.value, format: f.format.value, topic: f.topic.value }); draw(true); $('.add input').focus(); toast('Idea saved', 'Open it', function () { location.hash = '#/item/' + it.id; }); }
  } catch (x) { b.disabled = false; trouble(x); }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && E && !$('.prompter')) A.close();
  if (e.key === 'Enter' && e.target.name === 'title' && E) { e.preventDefault(); e.target.blur(); }
});

/* Drag a card to another stage, or a calendar entry to another day. */
var drag = 0, over = function (e) { return e.target.closest && e.target.closest('[data-stage],[data-date]'); };
document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-id]'); drag = c ? +c.dataset.id : 0; if (drag) e.dataTransfer.effectAllowed = 'move'; });
document.addEventListener('dragover', function (e) { var z = drag && over(e); document.querySelectorAll('.drop').forEach(function (d) { if (d !== z) d.classList.remove('drop'); }); if (z) { e.preventDefault(); z.classList.add('drop'); } });
document.addEventListener('dragend', function () { drag = 0; document.querySelectorAll('.drop').forEach(function (d) { d.classList.remove('drop'); }); });
document.addEventListener('drop', function (e) {
  var z = over(e), it = find(drag); if (!z || !it) return; e.preventDefault(); drag = 0;
  if (z.dataset.date) { if (it.date !== z.dataset.date) change(it, { date: z.dataset.date }); else draw(true); return; }
  var s = z.dataset.stage; if (stagesFor(it.format).indexOf(s) < 0) { toast('Articles skip this step.'); draw(true); return; }
  s === it.stage ? draw(true) : change(it, { stage: s });
});

/* ---------- teleprompter ---------- */
function prompter(text) {
  var p = document.createElement('div'), on = false, pos = 0, last = 0, lock = null, speed = +localStorage.studioSpeed || 140, size = +localStorage.studioSize || 52, flip = false;
  p.className = 'prompter'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Teleprompter');
  p.innerHTML = '<div class="roll"><div class="txt"></div></div><div class="bar"><button class="icon" data-p="x" aria-label="Close">' + ic('x') + '</button><button class="btn bee" data-p="go"></button><label>Speed <input type="range" min="60" max="240" step="5" data-p="speed" value="' + speed + '"></label><label>Size <input type="range" min="28" max="110" step="2" data-p="size" value="' + size + '"></label><button class="btn" data-p="flip" aria-pressed="false">Mirror</button></div>';
  document.body.appendChild(p);
  var roll = $('.roll', p), txt = $('.txt', p), go = $('[data-p=go]', p), count = words(text);
  txt.textContent = text.replace(/\n{3,}/g, '\n\n');
  var look = function () { txt.style.fontSize = 'min(' + size + 'px,13vw)'; txt.style.transform = flip ? 'scaleX(-1)' : ''; };
  var state = function (v) { on = v; last = 0; go.innerHTML = ic(on ? 'pause' : 'play') + (on ? 'Pause' : 'Start'); p.classList.toggle('on', on); if (on) { pos = roll.scrollTop; requestAnimationFrame(step); } wake(on); };
  var wake = async function (v) { try { if (v && navigator.wakeLock) lock = await navigator.wakeLock.request('screen'); else if (lock) { lock.release(); lock = null; } } catch (e) { } };
  function step(t) {
    if (!on || !p.isConnected) return;
    if (last) { pos += ((txt.offsetHeight - innerHeight * 1.02) / (count / speed * 60)) * Math.min(t - last, 100) / 1000; roll.scrollTop = pos; }
    last = t; if (roll.scrollTop + roll.clientHeight >= roll.scrollHeight - 1) { state(false); return; } requestAnimationFrame(step);
  }
  var end = function () { state(false); p.remove(); document.removeEventListener('keydown', key, true); };
  var key = function (e) { if (e.key === 'Escape') { e.stopPropagation(); end(); } if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); state(!on); } };
  document.addEventListener('keydown', key, true);
  roll.addEventListener('click', function () { state(!on); });
  p.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (!b) return; var k = b.dataset.p; if (k === 'x') end(); if (k === 'go') { if (!on && roll.scrollTop + roll.clientHeight >= roll.scrollHeight - 2) roll.scrollTop = 0; state(!on); } if (k === 'flip') { flip = !flip; b.setAttribute('aria-pressed', flip); look(); } });
  p.addEventListener('input', function (e) { if (e.target.dataset.p === 'speed') localStorage.studioSpeed = speed = +e.target.value; else { localStorage.studioSize = size = +e.target.value; look(); } });
  look(); state(false); go.focus();
}

route();
})();
