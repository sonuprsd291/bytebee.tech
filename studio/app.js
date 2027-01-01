/* ByteBee Studio. Plain JavaScript, no build step. Drawing of thumbnails is in thumb.js. */
(function () {
'use strict';
var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
var R = window.Review, Lib = window.Library, S = JSON.parse($('#boot').textContent), LS = {};
try { LS = window.localStorage; } catch (e) { }

async function api(what, data, opts) {
  var r, j;
  try {
    r = await fetch('api.php?do=' + what, Object.assign({ method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json', 'X-Studio-Nonce': S.nonce }, body: JSON.stringify(data || {}) }, opts));
  } catch (e) { throw Object.assign(new Error('No internet connection. Your text is still here.'), { offline: true }); }
  try { j = await r.json(); } catch (e) { throw new Error('The server did not answer properly. Try again.'); }
  if (!r.ok) throw Object.assign(new Error(j.error || 'Something went wrong. Try again.'), { code: r.status, item: j.item });
  return j;
}

/* ---------- what the workflow knows ---------- */
var FORMATS = { short: 'Short', video: 'Long video', article: 'Article' };
var STAGES = { idea: 'Idea', script: 'Script', film: 'Film', edit: 'Edit', ready: 'Ready', posted: 'Posted' };
var stagesFor = function (f) { return f === 'article' ? ['idea', 'script', 'ready', 'posted'] : Object.keys(STAGES); };
var stageName = function (s, f) { return f === 'article' && s === 'script' ? 'Write' : STAGES[s]; };
var COLORS = { 'Phone review': '#3d48c9', 'Laptop review': '#4f5d73', 'Gadget review': '#0b7a45', 'Audio and wearables': '#8a3ab0', 'Marketplace finds': '#b3236b', 'Buying guide': '#866000', 'Tech news': '#b94405', 'Updates': '#1767d3', 'AI': '#007683', 'How-to and fixes': '#5a6a00', 'Gaming and apps': '#c42a2a', 'Opinion': '#6f5646' };
var MORE = ['#3f6212', '#9a3412', '#155e75', '#6b21a8', '#9f1239', '#1e40af'];
var color = function (t) { if (!t) return '#4b4b52'; if (COLORS[t]) return COLORS[t]; var n = 0; for (var k = 0; k < t.length; k++) n = (n * 31 + t.charCodeAt(k)) % 997; return MORE[n % MORE.length]; };

function tasks(stage, it) {
  var f = it.format, t = it.topic, a = [], rev = R.is(t), news = t === 'Tech news' || t === 'Updates';
  if (stage === 'idea') {
    a = ['Title says what the viewer gets', 'Hook written'];
    if (news) a.push('Official source or two reports found');
    if (rev) a.push(t === 'Buying guide' ? 'Facts come from official pages or two reports' : 'Product bought or on the way', 'Watched two other reviews, noted what they missed');
    if (f === 'article') a.push('No ByteBee article answers this already');
  } else if (stage === 'script') {
    a = f === 'article' ? ['Answer is in the first two sentences', 'Sources linked beside the claims', 'Two links to other ByteBee articles'] : ['Script written', 'Read aloud once'];
    if (t === 'Buying guide') a.push('Price checked today', 'Says which ones I have used and which I have not');
    else if (rev) a.push('Used it myself, every test written down', 'Price checked today', 'Says how I got the product');
    if (t === 'Updates') a.push('List of phones that get it checked');
    if (t === 'AI') a.push(f === 'article' ? 'Tried the tool myself' : 'Screen recordings saved');
  } else if (stage === 'film') {
    a = ['Lens cleaned, sound tested', 'Talking parts filmed'];
    if (t === 'Buying guide') a.push('Price on camera or on screen');
    else if (rev) a.push('Close-ups and in-use shots', 'Each test filmed in one take', 'Price on camera or on screen');
    else a.push(news || t === 'AI' ? 'Screen shots and recordings' : 'Cutaway shots');
  } else if (stage === 'edit') {
    a = f === 'short' ? ['Starts on the hook, no intro', 'Captions added', 'Loops or ends cleanly'] : ['First 15 seconds tightened', 'Chapters noted', 'Thumbnail made'];
  } else if (stage === 'ready') {
    a = f === 'article' ? ['Picture with hook text', 'Google title is 60 characters or fewer'] : ['Title and description pasted', f === 'short' ? 'Cover frame chosen' : 'Thumbnail uploaded'];
    if (rev) a.push('Product links added, Amazon ones with your tag');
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
/* {x} becomes the search phrase or the title. Words in (brackets) are for the owner to fill in. */
var HOOKS = {
  'Gadget review': ['Before you buy {x}, see this one thing.', '{x} has one real problem. Here it is.', 'Is {x} worth the money? Short answer first: (yes or no).', 'I used {x} for (number) days. This is what changed my mind.'],
  'Tech news': ['{x} is official, and the India price is (price).', 'Waiting for {x}? One detail changes who should buy it.', '{x}: what we know, and what is still a leak.', 'Do not buy a new phone this week until you hear this about {x}.'],
  'Updates': ['Your phone may already have {x}. Here is how to check.', '{x} is rolling out. Turn this on first.', 'Do not install {x} before you do this.', '{x} changes one setting you use every day.'],
  'AI': ['This free AI tool did (task) in (time). Watch.', 'I asked {x} to do my work. Here is where it failed.', 'Most people use {x} the slow way. Try this instead.', 'You do not need to pay for {x}. This part is free.'],
  'How-to and fixes': ['{x}? Try this before you buy anything.', 'If you have {x}, check this one setting first.', 'The fix for {x} takes under a minute.', 'Stop restarting your phone. This is what causes {x}.'],
  'Buying guide': ['Three picks for {x}, and one to avoid.', 'If I had to choose {x} today, I would pick this.', 'Do not pay more for this when buying {x}.', '{x}: the number on the box that does not matter.'],
  'Gaming and apps': ['One phone, four players, no internet.', 'You can learn {x} in ten seconds.', 'Is {x} fun after the first hour?', 'Play {x} with this setting on.'],
  'Opinion': ['I do not think {x} is worth the hype. Here is why.', 'Everyone is praising {x}. They are missing this.', '{x} is a good idea done badly.', 'This is what I would change about {x}.']
};
var HOOK_ANY = ['Here is the quickest way to understand {x}.', 'One thing about {x} that is easy to miss.', '{x}, explained in under a minute.', 'Ask this before you spend money on {x}.'];
function hooks(it) {
  var pl = R.is(it.topic) && R.PLAYS[it.play]; if (pl) return (S.goals.hinglish && it.format !== 'article' ? pl.hi : []).concat(pl.hooks).map(function (h) { return R.fill(h, it); });
  var x = (it.keyword || it.title).replace(/[?.!]+$/, ''); return (HOOKS[it.topic] || (R.is(it.topic) ? HOOKS['Gadget review'] : HOOK_ANY)).map(function (h) { h = h.replace('{x}', x); return h.charAt(0).toUpperCase() + h.slice(1); });
}
function outline(it) {
  var pl = R.is(it.topic) && R.PLAYS[it.play], p = pl ? pl.plan : OUTLINE[it.topic] || (R.is(it.topic) ? OUTLINE['Gadget review'] : ['The main point', 'Show it or prove it', 'What to do next']), names = pl ? R.read(it).items.map(function (x) { return x.name; }) : [];
  p = p.map(function (x) { var m = /^(?:Gadget|Number) (\d)$/.exec(x); return m && names[m[1] - 1] ? x + ': ' + names[m[1] - 1] : x; });
  var shot = function (k) { return '[Shot: ' + (pl && pl.shots[k] ? R.fill(pl.shots[k], it) : '') + ']'; };
  if (it.format === 'article') return 'Answer the question here in two sentences.\n\n' + p.map(function (x) { return '## ' + x + '\n\n'; }).join('');
  var hook = it.hook || '(say the hook)';
  if (it.format === 'short') return '[Hook]\n' + hook + '\n\n' + (pl ? p : p.slice(0, 2)).map(function (x, k) { return '[' + x + ']\n\n' + (k < (pl ? pl.shots.length : 1) ? shot(k) + '\n\n' : ''); }).join('') + '[End]\nFull video is on the channel. Follow ByteBee for more.';
  return '[Hook]\n' + hook + '\n\n' + p.map(function (x, k) { return '[' + x + ']\n\n' + (pl && !pl.shots[k] ? '' : shot(k) + '\n\n'); }).join('') + '[End]\nThe full article is linked below. Subscribe to ByteBee for the next one.';
}

/* ---------- script reading ---------- */
var spoken = function (s) { return s.replace(/\[[^\]]*\]/g, ' ').replace(/[ \t]+\n/g, '\n').trim(); };
var words = function (s) { var w = spoken(s).match(/\S+/g); return w ? w.length : 0; };
var secs = function (w) { return Math.round(w / 150 * 60); };
var clock = function (s) { return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
var shotsOf = function (s) { return (s.match(/\[shot:[^\]]*\]/gi) || []).map(function (x) { return x.slice(6, -1).trim(); }).filter(function (x, k, a) { return x && a.indexOf(x) === k; }); };
function sections(s, article) {
  var out = [], cur = { name: 'Start', text: '' };
  s.split('\n').forEach(function (l) {
    var m = article ? /^##+ +(.+)/.exec(l) : /^\s*\[(?!shot:)([^\]]+)\]\s*$/i.exec(l);
    if (m) { if (!cur.in && cur.text.trim()) out.push(cur); cur = { name: m[1], text: '', in: true }; out.push(cur); } else cur.text += l + '\n';
  });
  if (!cur.in && cur.text.trim()) out.push(cur);
  return out.map(function (x) { return { name: x.name, w: words(x.text) }; });
}

/* ---------- dates (India) ---------- */
var iso = function (d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); };
var today = function () { return iso(new Date()); };
var at = function (s) { return new Date(s + 'T12:00:00Z'); };
var plus = function (s, n) { var d = at(s); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
var fmt = function (s, o) { return new Intl.DateTimeFormat('en-IN', Object.assign({ timeZone: 'UTC' }, o)).format(at(s)); };
var monday = function (s) { return plus(s, -((at(s).getUTCDay() + 6) % 7)); };
function when(s) { var t = today(); return s === t ? 'Today' : s === plus(t, 1) ? 'Tomorrow' : s === plus(t, -1) ? 'Yesterday' : fmt(s, { weekday: 'short', day: 'numeric', month: 'short' }); }
function ago(sec) { var m = Math.max(1, Math.round((Date.now() / 1000 - sec) / 60)); return m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; }
var num = function (n) { return n.toLocaleString('en-IN'); };

/* ---------- state ---------- */
var UI = { format: '', topic: '', q: '', month: today().slice(0, 7), col: 'idea', layout: LS.studioLayout || 'board', sort: 'date', feed: 'plays', best: '', tab: 'plan', picked: {} };
var root = $('#app'), find = function (id) { return S.items.find(function (i) { return i.id === +id; }); };
var put = function (it) { var k = S.items.findIndex(function (i) { return i.id === it.id; }); if (k < 0) S.items.unshift(it); else S.items[k] = it; };
var open_ = function () { return S.items.filter(function (i) { return i.stage !== 'posted'; }); };
var shown = function () {
  var q = UI.q.toLowerCase();
  return S.items.filter(function (i) { return (!UI.hot || hot(i)) && (!UI.format || i.format === UI.format) && (!UI.topic || i.topic === UI.topic) && (!q || (i.title + ' ' + i.keyword + ' ' + i.notes + ' ' + i.hook).toLowerCase().indexOf(q) > -1); });
};
/* Time-sensitive ideas come first, in the order they must go out. */
var hot = function (i) { return !!i.due && i.stage !== 'posted' && i.due >= today(); }, missed = function (i) { return !!i.due && i.stage !== 'posted' && i.due < today(); };
var goBy = function (i) { return i.date && i.date < i.due ? i.date : i.due; };
var byHot = function (a, b) { return hot(b) - hot(a) || (hot(a) ? goBy(a).localeCompare(goBy(b)) || a.due.localeCompare(b.due) : 0); };
var left = function (i) { var n = Math.round((at(i.due) - at(today())) / 864e5); return n < 1 ? 'Last day' : n === 1 ? '1 day left' : n + ' days left'; };
var heat = function (i) { return hot(i) ? '<span class="hot' + (i.due <= plus(today(), 2) ? ' now' : '') + '">' + ic('clock') + left(i) + '</span>' : missed(i) ? '<span class="late">Window passed</span>' : ''; };
var byDate = function (a, b) { return byHot(a, b) || b.star - a.star || (a.date || '9999').localeCompare(b.date || '9999') || a.id - b.id; };
var progress = function (i) { var t = tasks(i.stage, i), n = t.filter(function (x) { return i.done.indexOf(x) > -1; }).length; return { n: n, of: t.length, next: t.find(function (x) { return i.done.indexOf(x) < 0; }) }; };
var late = function (i) { return i.date && i.date < today() && i.stage !== 'posted'; };

/* ---------- what is already posted, so nothing repeats ---------- */
var STOP = /^(the|and|for|you|your|this|that|with|from|what|which|review|best|buy|worth|it|is|in|india|price|video|short|hai|aur|kya|gadget|gadgets|new|under|should|how|ever|before|after|does|have)$/;
var terms = function (s) { return s.toLowerCase().replace(/[^a-z0-9₹\s]/g, ' ').split(/\s+/).filter(function (w, k, a) { return w.length > 2 && !STOP.test(w) && a.indexOf(w) === k; }); };
var ytId = function (u) { var m = /(?:v=|shorts\/|youtu\.be\/)([\w-]{11})/.exec(u || ''); return m ? m[1] : ''; };
/* The list read from the channel, plus newer uploads, plus what was marked Posted here. */
function covered() {
  var out = Lib.COVERED.slice(), has = {}; out.forEach(function (c) { has[c.id] = 1; });
  ((S.channel && S.channel.ok && S.channel.videos) || S.recent || []).slice().reverse().forEach(function (v) { if (has[v.id]) { var c = out.find(function (x) { return x.id === v.id; }); c.views = Math.max(c.views, v.views); c.date = v.date; return; } has[v.id] = 1; out.unshift({ id: v.id, f: v.short ? 'short' : 'video', title: v.title, about: '', type: 'New', play: '', views: v.views, date: v.date }); });
  S.items.forEach(function (i) { var id = ytId(i.link); if (i.stage !== 'posted' || i.format === 'article' || (id && has[id])) return; out.unshift({ id: id, f: i.format, title: i.title, about: '', type: 'New', play: i.play, views: 0, date: i.date, item: i.id }); });
  return out;
}
/* kind "same": this video exists. kind "more": the product was covered, but this is a new angle. */
function repeats(i) {
  if (i.format === 'article' || i.stage === 'posted') return null;
  var t = i.title + ' ' + (i.keyword || '') + ' ' + R.read(i).items.map(function (p) { return p.name; }).join(' '), w = terms(i.title);
  var L = covered().filter(function (c) { if (c.item && c.item === i.id) return false; if (c.re) return c.re.test(t); var x = terms(c.title), n = x.filter(function (y) { return w.indexOf(y) > -1; }).length; return n > 2 && n / Math.min(x.length, w.length) >= .7; });
  if (!L.length) return null;
  var fresh = /^(days|versus|ladder|old|truth)$/.test(i.play || '') && !L.some(function (c) { return c.play === i.play; }), deeper = i.format === 'video' && !L.some(function (c) { return c.f === 'video'; });
  return { list: L, kind: fresh || deeper ? 'more' : 'same', why: fresh ? 'This is a new angle' : deeper ? 'Go deeper than the Short' : '' };
}
var isSame = function (i) { var r = repeats(i); return !!r && r.kind === 'same' && i.same !== true; };
var urlOf = function (c) { return c.item ? '#/item/' + c.item : c.id ? 'https://www.youtube.com/' + (c.f === 'video' ? 'watch?v=' : 'shorts/') + c.id : 'https://www.instagram.com/bytebee.tech/'; };
var cLink = function (c) { return '<a href="' + esc(urlOf(c)) + '"' + (c.item ? '' : ' target="_blank" rel="noopener"') + '>' + esc(c.title) + '</a>' + (c.views ? ' (' + num(c.views) + ' views)' : ''); };
function seenNote(i) {
  var r = repeats(i); if (!r) return '';
  return '<div class="seenb ' + (r.kind === 'same' ? 'same' : 'angle') + '">' + ic(r.kind === 'same' ? 'again' : 'check') + '<p><b>' + (r.kind === 'same' ? 'You already posted this.' : 'Already covered. ' + r.why + '.') + '</b> ' + r.list.slice(0, 2).map(cLink).join(', ') + '.' + (r.kind === 'same' ? ' Use a new angle, like after weeks of use or this against that.' : ' Do not show the same things again.') + '</p></div>';
}

/* ---------- pieces ---------- */
var I = {
  today: '<path d="M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4z"/>', board: '<path d="M4 5h4.5v14H4zM10 5h4.5v9H10zM16 5h4v6h-4z"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>', ideas: '<path d="M9 17.5h6M10 20.5h4M8.5 14.5a6 6 0 1 1 7 0c-.6.6-.9 1.2-1 2.5h-5c-.1-1.300-.4-1.900-1-2.500z"/>',
  desk: '<path d="M6 4.500h12V20H6zM9 3h6v3H9zM9 11.500l1.500 1.500 3-3.500M9 16.500h6"/>',
  film: '<path d="M3.5 7h11.500v10H3.500zM15 10.500l5.500-3v9l-5.500-3z"/>', results: '<path d="M4 20h16M6.500 16.500v-5M12 16.500V5M17.500 16.500V9"/>',
  gear: '<path d="M4 8h4l1.500-2.500h5L16 8h4v11H4z"/><circle cx="12" cy="13.200" r="3.300"/>', again: '<path d="M5 11a7 7 0 0 1 12.500-3.500L20 10M20 5v5h-5M19 13a7 7 0 0 1-12.500 3.500L4 14M4 19v-5h5"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', left: '<path d="m14.5 6-6 6 6 6"/>', right: '<path d="m9.5 6 6 6-6 6"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  play: '<path d="M8 5.5v13l10.500-6.500z"/>', pause: '<path d="M8 5.5v13M16 5.5v13"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', star: '<path d="m12 4 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>',
  more: '<path d="M5.500 12h.01M12 12h.01M18.500 12h.01" stroke-width="3"/>', list: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', copy: '<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>', bin: '<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7"/>', out: '<path d="M14 4.500H5v15h9M10.500 12H20M16.500 8.500 20 12l-3.500 3.500"/>', theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" fill="currentColor"/>', down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', link: '<path d="M13.500 5H19v5.500M19 5l-8 8M10 6H5v13h13v-5"/>',
  video: '<path d="M3.5 6.5h17v11h-17zM10.5 9.7v4.600l4-2.300z"/>', short: '<path d="M7.5 3.5h9v17h-9zM11 9.700v4.600l3-2.300z"/>', article: '<path d="M5.5 3.5h13v17h-13zM8.5 8h7M8.5 12h7M8.5 16h4"/>'
};
var ic = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + I[n] + '</svg>'; };
var tag = function (t) { return t ? '<span class="tag" style="--c:' + color(t) + '">' + esc(t) + '</span>' : ''; };
var opts = function (list, v) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (o[0] === v ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); };
var pair = function (t) { return [t, t]; }, other = function (t) { return !R.is(t); };
var topicOpts = function (v, all) { return opts([['', all || 'No topic']], v) + '<optgroup label="Reviews">' + opts(S.topics.filter(R.is).map(pair), v) + '</optgroup><optgroup label="Everything else">' + opts(S.topics.filter(other).map(pair), v) + '</optgroup>'; };
var playOpts = function (f, v) { var g = function (k) { return opts(Object.keys(R.PLAYS).filter(function (p) { return R.PLAYS[p].f === k; }).map(function (p) { return [p, R.PLAYS[p].name]; }), v); }, a = '<optgroup label="Long videos">' + g('video') + '</optgroup>', b = '<optgroup label="Shorts">' + g('short') + '</optgroup>'; return opts([['', 'No format yet']], v) + (f === 'short' ? b + a : a + b); };
var fmtOpts = function (v, all) { return opts((all ? [['', all]] : []).concat(Object.entries(FORMATS)), v); };
var stageOpts = function (i) { return opts(stagesFor(i.format).map(function (s) { return [s, stageName(s, i.format)]; }), i.stage); };
var btn = function (act, label, icon, cls, v) { return '<button type="button" class="btn ' + (cls || '') + '" data-act="' + act + '"' + (v != null ? ' data-v="' + esc(v) + '"' : '') + '>' + (icon ? ic(icon) : '') + label + '</button>'; };
var iconBtn = function (act, label, icon, v, cls) { return '<button type="button" class="icon ' + (cls || '') + '" data-act="' + act + '" aria-label="' + label + '" title="' + label + '"' + (v != null ? ' data-v="' + esc(v) + '"' : '') + '>' + ic(icon) + '</button>'; };
var head = function (t, extra, sub) { return '<header class="vh"><div><h1>' + t + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><div class="va">' + (extra || '') + '</div></header>'; };
var empty = function (t, act) { return '<div class="empty"><p>' + t + '</p>' + (act || '') + '</div>'; };

/* A saved cover, or one drawn from the thumbnail words and the topic's colour. */
function cover(i, big) {
  var w = (i.thumb || '').replace(/\|/g, ' ').trim();
  return '<span class="cov ' + i.format + (big ? ' big' : '') + '" style="--c:' + color(i.topic) + '">' + (i.cover ? '<img src="cover.php?id=' + i.id + '&v=' + i.cover + '" alt="" loading="lazy">' : w ? '<b>' + esc(w) + '</b>' : ic(i.format)) + '</span>';
}
function card(i) {
  var p = progress(i), st = stagesFor(i.format), nx = st[st.indexOf(i.stage) + 1];
  return '<article class="card" draggable="true" data-id="' + i.id + '"><a class="cl" href="#/item/' + i.id + '">' + cover(i) + '<span class="cb"><strong>' + esc(i.title) + '</strong><span class="cm">' + tag(i.topic) + (i.date ? '<span class="' + (late(i) ? 'late' : '') + '">' + when(i.date) + '</span>' : '') + heat(i) + (isSame(i) ? '<span class="late">Already posted</span>' : '') + '</span></span></a>' +
    '<div class="cf"><span class="bar" role="img" aria-label="' + p.n + ' of ' + p.of + ' steps done"><i style="width:' + p.n / p.of * 100 + '%"></i></span>' + iconBtn('star', i.star ? 'Remove star' : 'Star', 'star', i.id, 'mini' + (i.star ? ' on' : '')) + (nx ? '<button class="mini next" data-act="advance" data-v="' + i.id + '">' + stageName(nx, i.format) + ic('right') + '</button>' : '') + '</div></article>';
}
function row(i, plain) {
  return '<a class="row" href="#/item/' + i.id + '">' + cover(i) + '<span class="rt"><strong>' + esc(i.title) + '</strong><span class="cm">' + tag(i.topic) + '<span>' + FORMATS[i.format] + '</span>' + (plain ? '' : '<span>' + stageName(i.stage, i.format) + '</span>') + heat(i) + '</span></span>' + (i.date ? '<span class="rd' + (late(i) ? ' late' : '') + '">' + when(i.date) + '</span>' : '') + '</a>';
}
function filters(extra) {
  return '<div class="filters"><select data-ui="format" aria-label="Show format">' + fmtOpts(UI.format, 'All formats') + '</select><select data-ui="topic" aria-label="Show topic">' + topicOpts(UI.topic, 'All topics') + '</select><input type="search" data-ui="q" value="' + esc(UI.q) + '" placeholder="Search" aria-label="Search">' + (view === 'board' ? '<button type="button" class="btn' + (UI.hot ? ' on' : '') + '" data-act="onlyhot" aria-pressed="' + !!UI.hot + '">' + ic('clock') + 'Time-sensitive</button>' : '') + (UI.format || UI.topic || UI.q || UI.hot ? btn('clear', 'Clear') : '') + (extra || '') + '</div>';
}
var seg = function (act, list, v, label) { return '<div class="seg" role="group" aria-label="' + label + '">' + list.map(function (o) { return '<button type="button" data-act="' + act + '" data-v="' + o[0] + '" aria-pressed="' + (o[0] === v) + '">' + (o[2] ? ic(o[2]) : '') + o[1] + '</button>'; }).join('') + '</div>'; };

/* ---------- Today ---------- */
function posted(from, f) {
  return f === 'article' ? S.articles.filter(function (a) { return a.status === 'publish' && a.date >= from; }).length
    : S.items.filter(function (i) { return i.format === f && i.stage === 'posted' && i.date >= from && i.date <= today(); }).length;
}
function goals() {
  var m = monday(today()), names = { video: ['long video', 'long videos'], short: ['Short', 'Shorts'], article: ['article', 'articles'] };
  return ['video', 'short', 'article'].filter(function (f) { return S.goals[f]; }).map(function (f) {
    var n = posted(m, f), g = S.goals[f], c = 2 * Math.PI * 20;
    return '<div class="goal"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/>' + (n ? '<circle class="v" cx="24" cy="24" r="20" stroke-dasharray="' + Math.min(1, n / g) * c + ' ' + c + '"/>' : '') + '</svg><span><b>' + n + ' of ' + g + '</b> ' + names[f][g === 1 ? 0 : 1] + '</span></div>';
  }).join('');
}
/* How much of the plan is reviews: this week and next, or the whole board while the calendar is nearly empty. */
function mix() {
  var m = monday(today()), L = S.items.filter(function (i) { return i.date >= m && i.date <= plus(m, 13); }), cal = L.length > 3; if (!cal) L = open_();
  var n = L.filter(function (i) { return R.is(i.topic); }).length, of = L.length, goal = S.goals.reviews / 100, need = 0; while (goal < 1 && of && (n + need) / (of + need) < goal) need++;
  return { n: n, of: of, pct: of ? Math.round(n / of * 100) : 0, need: need, cal: cal };
}
function mixCard() {
  var x = mix(), g = S.goals.reviews; if (!g) return ''; var low = x.pct < g - 5;
  return '<div class="mix"><p><b>' + x.pct + '% reviews</b><span>' + x.n + ' of ' + x.of + (x.cal ? ' planned this week and next' : ' on your board') + '</span></p><div class="mixb" role="img" aria-label="' + x.pct + ' percent reviews, goal ' + g + '"><em style="left:' + Math.max(0, g - 5) + '%;width:10%"></em><i style="width:' + x.pct + '%"></i></div>' +
    '<p class="cm">' + (!x.of ? 'Plan something to see your mix.' : low ? 'Add ' + x.need + (x.need > 1 ? ' reviews' : ' review') + ' to reach ' + g + '%.' : x.pct > g + 15 ? 'Plenty of reviews. Room for news, AI or a fix.' : 'On target. Your goal is ' + g + '%.') + '</p>' + (low ? '<button class="btn" data-act="feed" data-v="plays">' + ic('ideas') + 'Pick a review format</button>' : '') + '</div>';
}
function hotList() {
  var L = S.items.filter(hot).sort(byHot), old = S.items.filter(missed).length; if (!L.length && !old) return '';
  return '<section class="hots"><div class="h2r"><h2>Make these first</h2>' + (old ? btn('dropold', old + (old > 1 ? ' windows' : ' window') + ' passed, clear', '', 'text') : '') + (L.length > 5 ? btn('onlyhot', 'See all ' + L.length, '', 'text') : '') + '</div>' + (L.length ? '<ol class="rows">' + L.slice(0, 5).map(function (i) {
    return '<li class="row"><a href="#/item/' + i.id + '" tabindex="-1" aria-hidden="true">' + cover(i) + '</a><span class="rt"><strong><a href="#/item/' + i.id + '">' + esc(i.title) + '</a></strong>' + (i.why ? '<span class="why">' + esc(i.why) + '</span>' : '') + '<span class="cm">' + tag(i.topic) + '<span>' + FORMATS[i.format] + '</span><span>' + stageName(i.stage, i.format) + '</span></span></span><span class="hr">' + heat(i) + '<span>' + (i.date ? (late(i) ? 'Was due ' : 'Post ') + when(i.date).replace(/^(Today|Tomorrow|Yesterday)/, function (x) { return x.toLowerCase(); }) : 'No day yet') + '</span></span><a class="btn" href="#/item/' + i.id + '">' + (words(i.script) > 20 ? 'Open script' : 'Open') + '</a></li>';
  }).join('') + '</ol>' : '') + '</section>';
}
var V = {};
V.today = function () {
  var t = today(), open = open_(), rank = Object.keys(STAGES);
  var focus = open.slice().sort(function (a, b) { var n = plus(t, 3), x = hot(a) && goBy(a) <= n, y = hot(b) && goBy(b) <= n; return y - x || (x ? byHot(a, b) : 0) || (late(b) - late(a)) || b.star - a.star || (a.date && a.date <= plus(t, 3) ? a.date : '9999').localeCompare(b.date && b.date <= plus(t, 3) ? b.date : '9999') || rank.indexOf(b.stage) - rank.indexOf(a.stage) || a.id - b.id; })[0];
  var due = open.filter(function (i) { return i.date && i.date <= plus(t, 7) && i !== focus; }).sort(byDate), ideas = open.filter(function (i) { return i.stage === 'idea' && !i.date && i !== focus; }).sort(byDate);
  var going = open.filter(function (i) { return i.stage !== 'idea' && i !== focus && due.indexOf(i) < 0; }).sort(byDate);
  var hour = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: 'numeric', hourCycle: 'h23' }).format(new Date());
  var fp = focus && progress(focus), fs = focus && stagesFor(focus.format), fn = focus && fs[fs.indexOf(focus.stage) + 1];
  var week = [0, 1, 2, 3, 4, 5, 6].map(function (n) {
    var d = plus(t, n), its = S.items.filter(function (i) { return i.date === d; }).sort(byDate), web = S.articles.filter(function (a) { return a.date === d && a.status !== 'draft'; }).length;
    return '<div class="day' + (n ? '' : ' now') + '" data-date="' + d + '"><button class="dh" data-act="newon" data-v="' + d + '" aria-label="Plan something for ' + fmt(d, { weekday: 'long', day: 'numeric', month: 'long' }) + '"><span>' + fmt(d, { weekday: 'short' }) + '</span><b>' + +d.slice(8) + '</b>' + ic('plus') + '</button>' +
      its.slice(0, 3).map(function (i) { return '<a class="ev" style="--c:' + color(i.topic) + '" href="#/item/' + i.id + '" draggable="true" data-id="' + i.id + '" title="' + esc(i.title) + '">' + ic(i.format) + '<span>' + esc(i.title) + '</span></a>'; }).join('') + (its.length > 3 ? '<a class="dm" href="#/calendar">' + (its.length - 3) + ' more</a>' : '') +
      (web ? '<a class="dm" href="#/calendar">' + web + (web > 1 ? ' articles' : ' article') + '</a>' : '') + '</div>';
  }).join('');
  var pipe = rank.slice(0, 5).map(function (s) { var n = open.filter(function (i) { return i.stage === s; }).length; return '<button data-act="gostage" data-v="' + s + '"' + (n ? '' : ' class="zero"') + '><b>' + n + '</b>' + STAGES[s] + '</button>'; }).join('');
  return head((hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'), btn('planweek', 'Plan my week', 'calendar') + btn('new', 'New idea', 'plus', 'bee'), fmt(t, { weekday: 'long', day: 'numeric', month: 'long' })) +
    '<div class="top">' + (focus ? '<section class="focus"><a href="#/item/' + focus.id + '">' + cover(focus, 1) + '</a><div><p class="over">Work on this next' + (focus.date ? '<span class="' + (late(focus) ? 'late' : '') + '">, for ' + when(focus.date).replace(/^(Today|Tomorrow|Yesterday)/, function (x) { return x.toLowerCase(); }) + '</span>' : '') + '</p><h2><a href="#/item/' + focus.id + '">' + esc(focus.title) + '</a></h2><p class="cm">' + tag(focus.topic) + '<span>' + FORMATS[focus.format] + '</span><span>' + stageName(focus.stage, focus.format) + ', ' + fp.n + ' of ' + fp.of + ' done</span></p>' +
      '<div class="acts">' + (fp.next ? '<button class="btn bee" data-act="tick" data-v="' + focus.id + '" data-task="' + esc(fp.next) + '">' + ic('check') + esc(fp.next) + '</button>' : btn('advance', 'Move to ' + stageName(fn, focus.format), 'right', 'bee', focus.id)) + '<a class="btn" href="#/item/' + focus.id + '">Open</a></div></div></section>' : '<section class="focus none">' + empty('Nothing in the pipeline. Save your first idea.', btn('new', 'New idea', 'plus', 'bee')) + '</section>') +
    '<section class="goals"><header><h2>Posted this week</h2>' + btn('goals', 'Change', '', 'text') + '</header>' + (goals() || '<p class="cm">No weekly goals set.</p>') + mixCard() + '</section></div>' +
    hotList() + '<div class="pipe" aria-label="Items in each stage">' + pipe + '</div><div class="week">' + week + '</div>' +
    '<div class="two"><section><h2>Coming up</h2>' + (due.length ? '<div class="rows">' + due.map(function (i) { return row(i); }).join('') + '</div>' : empty('No other dates in the next 7 days.', btn('planweek', 'Plan my week'))) +
    (going.length ? '<h2>In progress, no date</h2><div class="rows">' + going.slice(0, 6).map(function (i) { return row(i); }).join('') + '</div>' : '') + '</section><section><h2>Ideas waiting</h2>' +
    (ideas.length ? '<div class="rows">' + ideas.slice(0, 6).map(function (i) { return row(i, 1); }).join('') + '</div>' + (ideas.length > 6 ? '<a class="more" href="#/board">All ' + ideas.length + ' ideas</a>' : '') : empty('No ideas waiting.', '<a class="btn" href="#/ideas">Find ideas</a>')) + '</section></div>';
};

/* ---------- Board and list ---------- */
V.board = function () {
  var list = shown(), cols = Object.keys(STAGES), sw = seg('layout', [['board', 'Board', 'board'], ['list', 'List', 'list']], UI.layout, 'Layout');
  var h = head('Board', sw + btn('new', 'New idea', 'plus', 'bee')) + filters();
  if (!S.items.length) return h + empty('Your board is empty.', btn('new', 'Save an idea', 'plus', 'bee'));
  return h + (UI.layout === 'list' ? table(list) : '<div class="tabs" role="group" aria-label="Stage">' + cols.map(function (s) { return '<button aria-pressed="' + (UI.col === s) + '" data-act="col" data-v="' + s + '">' + STAGES[s] + ' <b>' + list.filter(function (i) { return i.stage === s; }).length + '</b></button>'; }).join('') + '</div>' +
    '<div class="board">' + cols.map(function (s) {
      var c = list.filter(function (i) { return i.stage === s; });
      if (s === 'posted') c.sort(function (a, b) { return b.date.localeCompare(a.date); }); else c.sort(byDate);
      return '<section class="col' + (UI.col === s ? ' on' : '') + (c.length ? '' : ' nil') + '" data-stage="' + s + '" style="--n:' + Math.min(3, Math.ceil(c.length / 4)) + '"><h2>' + STAGES[s] + ' <b>' + c.length + '</b></h2><div class="cards">' + c.slice(0, 80).map(card).join('') + '</div>' + (c.length ? '' : '<p class="hint">' + { idea: 'New ideas land here', script: 'Write hook and script', film: 'Ready for the camera', edit: 'Cut, captions, thumbnail', ready: 'Waiting for its day', posted: 'Done and live' }[s] + '</p>') + '</section>';
    }).join('') + '</div>');
};
function table(list) {
  var rank = Object.keys(STAGES), by = { title: function (a, b) { return a.title.localeCompare(b.title); }, topic: function (a, b) { return a.topic.localeCompare(b.topic); }, format: function (a, b) { return a.format.localeCompare(b.format); }, stage: function (a, b) { return rank.indexOf(b.stage) - rank.indexOf(a.stage); }, date: byDate };
  list.sort(by[UI.sort] || byDate);
  var ids = list.map(function (i) { return i.id; }), on = ids.filter(function (i) { return UI.picked[i]; });
  var th = function (k, l) { return '<th aria-sort="' + (UI.sort === k ? 'ascending' : 'none') + '"><button data-act="sort" data-v="' + k + '">' + l + '</button></th>'; };
  return (on.length ? '<div class="bulk" role="region" aria-label="Selected items"><b>' + on.length + ' selected</b><select data-bulk="stage" aria-label="Move selected"><option value="">Move to</option>' + opts(Object.entries(STAGES)) + '</select><select data-bulk="topic" aria-label="Topic for selected"><option value="">Set topic</option>' + topicOpts('-').replace(/^<option.*?<\/option>/, '') + '</select><label>Date <input type="date" data-bulk="date"></label>' + btn('bulktrash', 'Delete', 'bin') + btn('unpick', 'Clear') + '</div>' : '') +
    (list.length ? '<div class="tw"><table><thead><tr><th class="pk"><input type="checkbox" data-pick="all" aria-label="Select all"' + (on.length && on.length === ids.length ? ' checked' : '') + '></th>' + th('title', 'Title') + th('format', 'Format') + th('topic', 'Topic') + th('stage', 'Stage') + th('date', 'Date') + '</tr></thead><tbody>' + list.map(function (i) {
      return '<tr><td class="pk"><input type="checkbox" data-pick="' + i.id + '" aria-label="Select ' + esc(i.title) + '"' + (UI.picked[i.id] ? ' checked' : '') + '></td><td><a class="tt" href="#/item/' + i.id + '">' + cover(i) + '<strong>' + esc(i.title) + '</strong></a></td><td>' + FORMATS[i.format] + '</td><td>' + (tag(i.topic) || '<span class="cm">None</span>') + '</td><td><select data-set="stage" data-id="' + i.id + '" aria-label="Stage">' + stageOpts(i) + '</select></td><td><input type="date" data-set="date" data-id="' + i.id + '" value="' + i.date + '" aria-label="Date"></td></tr>';
    }).join('') + '</tbody></table></div>' : empty('Nothing matches.', btn('clear', 'Clear filters')));
}

/* ---------- Calendar ---------- */
V.calendar = function () {
  var first = UI.month + '-01', lead = (at(first).getUTCDay() + 6) % 7, start = plus(first, -lead), t = today(), out = '', list = shown();
  var n = Math.ceil((lead + new Date(Date.UTC(+UI.month.slice(0, 4), +UI.month.slice(5), 0)).getUTCDate()) / 7) * 7, loose = open_().filter(function (i) { return !i.date; }).sort(byDate);
  for (var k = 0; k < n; k++) {
    var d = plus(start, k), its = list.filter(function (i) { return i.date === d; }).sort(byDate), web = LS.studioNoWeb || (UI.format && UI.format !== 'article') || UI.topic ? [] : S.articles.filter(function (a) { return a.date === d && a.status !== 'draft' && (!UI.q || a.title.toLowerCase().indexOf(UI.q.toLowerCase()) > -1); }).reverse();
    out += '<div class="cell' + (d.slice(0, 7) !== UI.month ? ' off' : '') + (d === t ? ' now' : '') + (its.length + web.length ? '' : ' nil') + '" data-date="' + d + '"><button class="dn" data-act="newon" data-v="' + d + '" aria-label="Add on ' + fmt(d, { day: 'numeric', month: 'long' }) + '"><span>' + fmt(d, { weekday: 'short' }) + '</span><b>' + +d.slice(8) + '</b></button>' +
      its.map(function (i) { return '<a class="ev' + (i.stage === 'posted' ? ' gone' : '') + '" style="--c:' + color(i.topic) + '" draggable="true" data-id="' + i.id + '" href="#/item/' + i.id + '" title="' + esc(i.title) + '">' + ic(i.stage === 'posted' ? 'check' : i.format) + '<span>' + esc(i.title) + '</span></a>'; }).join('') +
      web.map(function (a) { return '<a class="ev web" target="_blank" rel="noopener" href="' + esc(a.url || a.edit) + '" title="' + esc(a.title) + '"><time>' + a.time + '</time><span>' + esc(a.title) + '</span></a>'; }).join('') + '</div>';
  }
  return head(fmt(first, { month: 'long', year: 'numeric' }), iconBtn('month', 'Previous month', 'left', -1) + btn('month', 'Today', '', '', 0) + iconBtn('month', 'Next month', 'right', 1) + btn('planweek', 'Plan my week', 'calendar', 'bee')) +
    filters('<label class="chk"><input type="checkbox" data-web' + (LS.studioNoWeb ? '' : ' checked') + '>Website articles</label>') +
    '<div class="calw"><div class="cal"><div class="wd">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(function (x) { return '<b>' + x + '</b>'; }).join('') + '</div><div class="grid">' + out + '</div></div>' +
    '<aside class="loose" data-date=""><h2>No date yet <b>' + loose.length + '</b></h2><p class="cm">Drag onto a day</p>' + loose.slice(0, 40).map(function (i) { return '<a class="ev" style="--c:' + color(i.topic) + '" draggable="true" data-id="' + i.id + '" href="#/item/' + i.id + '">' + ic(i.format) + '<span>' + esc(i.title) + '</span></a>'; }).join('') + '</aside></div>';
};

/* ---------- Ideas: news, trends and the website's own articles ---------- */
var FEEDS = [['plays', 'Review formats'], ['covered', 'Already posted'], ['makers', 'What reviewers post'], ['news', 'Tech news'], ['updates', 'Android and Windows'], ['ai', 'AI'], ['trends', 'Trending in India'], ['site', 'Your articles']], FTOPIC = { news: 'Tech news', updates: 'Updates', ai: 'AI', trends: 'Tech news' };
V.ideas = function () {
  var h = head('Find ideas', btn('new', 'New idea', 'plus', 'bee'), 'Save a story and it lands on your board with the source attached.') + '<div class="tabs show" role="group" aria-label="Source">' + FEEDS.map(function (f) { return '<button aria-pressed="' + (UI.feed === f[0]) + '" data-act="feed" data-v="' + f[0] + '">' + f[1] + '</button>'; }).join('') + '</div>' + (UI.feed === 'plays' ? '' : '<div class="filters"><input type="search" data-ui="q" value="' + esc(UI.q) + '" placeholder="Search these" aria-label="Search">' + (UI.feed === 'makers' ? seg('best', [['', 'Newest'], ['1', 'Doing best']], UI.best, 'Order') : '') + '</div>');
  if (UI.feed === 'plays') return h + plays();
  var q = UI.q.toLowerCase(), hit = function (x) { return !q || x.toLowerCase().indexOf(q) > -1; };
  if (UI.feed === 'covered') return h + posts(hit);
  if (UI.feed === 'site') {
    var arts = S.articles.filter(function (a) { return a.status !== 'draft' && hit(a.title); }), st = { publish: 'Live', future: 'Scheduled' };
    return h + (arts.length ? '<div class="rows">' + arts.map(function (a) { return story({ title: a.title, url: a.url || a.edit, meta: '<span>' + st[a.status] + ' ' + when(a.date) + '</span><span>' + esc(a.topics.join(', ')) + '</span>', img: a.thumb, key: 'site:' + a.id, src: a.url || a.title }); }).join('') + '</div>' : empty('No articles match.'));
  }
  if (!S.radar) { getRadar(); return h + '<div class="rows wait" role="status"><p>Collecting today\'s stories…</p></div>'; }
  if (S.radar.error) return h + empty(esc(S.radar.error), btn('reradar', 'Try again'));
  var list = S.radar.filter(function (r) { return r.kind === UI.feed && hit(r.title + ' ' + (r.about || '')); });
  if (UI.feed === 'makers') {
    var day = function (r) { return r.views / Math.max(1, (Date.now() / 1000 - r.at) / 86400); }; if (UI.best) list.sort(function (a, b) { return day(b) - day(a); });
    return h + (list.length ? '<p class="cm note">See what is working, then make your own version with your own product and tests.' + (list.some(function (r) { return r.saved; }) ? ' YouTube is not sending new videos right now, so some of these are from a list saved on 1 January 2027.' : '') + '</p><div class="rows vids">' + list.map(function (r) { return story({ title: r.title, url: r.url, video: r, meta: '<span>' + esc(r.source) + '</span><span>' + (r.short ? 'Short' : 'Long video') + '</span><span>' + ago(r.at) + '</span>' + (r.views ? '<span>' + num(r.views) + ' views</span><span>' + num(Math.round(day(r))) + ' a day</span>' : ''), key: 'feed:' + S.radar.indexOf(r), src: r.url }); }).join('') + '</div>' : empty(q ? 'No videos match.' : 'YouTube did not answer just now. Try again in a few minutes.', btn('reradar', 'Try again')));
  }
  return h + (list.length ? '<div class="rows">' + list.slice(0, 60).map(function (r) { return story({ title: r.title, url: r.url, meta: '<span>' + esc(r.source) + '</span>' + (r.at ? '<span>' + ago(r.at) + '</span>' : '') + (r.traffic ? '<span>' + esc(r.traffic) + ' searches</span>' : ''), about: r.about, key: 'feed:' + S.radar.indexOf(r), src: r.url || r.title }); }).join('') + '</div>' : empty(q ? 'No stories match.' : 'These sources did not answer just now. Try again in a few minutes.', btn('reradar', 'Try again')));
};
function posts(hit) {
  var all = covered(), L = all.filter(function (c) { return hit(c.title + ' ' + c.about + ' ' + c.type); }), n = function (f) { return all.filter(function (c) { return c.f === f; }).length; };
  return '<p class="cm note">' + n('video') + ' long videos, ' + n('short') + ' Shorts and ' + n('reel') + ' posts that are only on Instagram. New ideas are checked against this list. New uploads join it on their own.</p>' + (L.length ? '<div class="rows vids">' + L.map(function (c) {
    return '<div class="row story">' + (c.id ? '<img class="yt' + (c.f === 'short' ? ' s' : '') + '" src="https://i.ytimg.com/vi/' + esc(c.id) + '/mqdefault.jpg" alt="" loading="lazy">' : '<span class="yt none">' + ic('short') + '</span>') + '<span class="rt"><strong><a href="' + esc(urlOf(c)) + '"' + (c.item ? '' : ' target="_blank" rel="noopener"') + '>' + esc(c.title) + '</a></strong><span class="cm">' + [c.f === 'video' ? 'Long video' : c.f === 'reel' ? 'Instagram' : 'Short', esc(c.about), c.date ? when(c.date) : '', c.views ? num(c.views) + ' views' : ''].filter(Boolean).map(function (x) { return '<span>' + x + '</span>'; }).join('') + '</span></span></div>';
  }).join('') + '</div><p class="cm note">Views of older videos were read on 1 January 2027.</p>' : empty('Not posted yet. Nothing in your videos matches that.'));
}
function plays() {
  return ['video', 'short'].map(function (f) {
    return '<h2 class="ph">' + (f === 'video' ? 'Long videos' : 'Shorts') + '</h2><div class="plays">' + Object.keys(R.PLAYS).filter(function (k) { return R.PLAYS[k].f === f; }).map(function (k) {
      var p = R.PLAYS[k], n = S.items.filter(function (i) { return i.play === k; }).length;
      return '<section class="play"><h3>' + ic(f) + p.name + '</h3><p>' + p.line + '</p><details><summary>Sections, titles and hooks</summary><ol>' + p.plan.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol><p class="eg">' + p.titles.concat(p.hooks).map(function (x) { return esc(x.replace(/\{x\}/g, '(product)')); }).join('<br>') + '</p></details><p class="seen">' + p.seen + '</p><footer>' + btn('useplay', 'Plan one', 'plus', 'bee', k) + (n ? '<span class="cm">' + n + ' on your board</span>' : '') + '</footer></section>';
    }).join('') + '</div>';
  }).join('') + '<p class="cm note">Example views read on YouTube on 1 January 2027.</p>';
}
/* A first guess at the topic from a title. */
function guess(t) {
  var m = [[/\bai\b|chatgpt|gemini|claude|prompt/i, 'AI'], [/\bcase\b|cover|charger|cable|power ?bank|adapter/i, 'Gadget review'], [/earbud|headphone|speaker|sound ?bar|watch|tws|neckband|\bband\b/i, 'Audio and wearables'], [/laptop|macbook|notebook/i, 'Laptop review'], [/meesho|flipkart|amazon|viral/i, 'Marketplace finds'], [/how to|\bfix|trick|\btips?\b|setting/i, 'How-to and fixes'], [/(phone|galaxy|pixel|redmi|iqoo|oppo|vivo|realme|moto|oneplus|poco|nothing).*(review|unbox|worth|first look|\bvs\b|truth|mistake)/i, 'Phone review'], [/under ?(₹|rs|\d)|\bbest\b|\bbuy/i, 'Buying guide'], [/update|android \d|\bios\b|one ui/i, 'Updates'], [/game|gaming|gta/i, 'Gaming and apps'], [/review|unbox|worth|gadget|tried|tested/i, 'Gadget review'], [/launch|price|leak|#ttn/i, 'Tech news']].find(function (x) { return x[0].test(t); });
  return m ? m[1] : '';
}
function story(s) {
  var made = S.items.filter(function (i) { return s.src && i.notes.indexOf(s.src) > -1; });
  return '<div class="row story">' + (s.video ? '<img class="yt' + (s.video.short ? ' s' : '') + '" src="https://i.ytimg.com/vi/' + esc(s.video.video) + '/mqdefault.jpg" alt="" loading="lazy">' : '') + (s.img ? '<img src="' + esc(s.img) + '" alt="" loading="lazy">' : '') + '<span class="rt"><strong>' + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.title) + '</a>' : esc(s.title)) + '</strong>' + (s.about ? '<span class="ab">' + esc(s.about) + '</span>' : '') + '<span class="cm">' + s.meta + '</span></span>' +
    (s.video && !made.length && (repeats({ title: s.title, format: s.video.short ? 'short' : 'video', play: '' }) || {}).kind === 'same' ? '<span class="late">You posted this</span>' : '') + (made.length ? '<a class="btn" href="#/item/' + made[0].id + '">' + ic('check') + 'Saved</a>' : '') + '<span class="sv">' + ['short', 'video'].concat(s.key.indexOf('site') ? ['article'] : []).map(function (f) { return '<button class="btn" data-act="savestory" data-v="' + f + '" data-key="' + s.key + '" aria-label="Save as ' + FORMATS[f] + '">' + ic(f) + FORMATS[f].replace('Long video', 'Long') + '</button>'; }).join('') + '</span></div>';
}
async function getRadar() {
  if (getRadar.on) return; getRadar.on = true;
  try { S.radar = (await api('radar')).stories; } catch (e) { S.radar = { error: e.message }; }
  getRadar.on = false; if (view === 'ideas' && !E) draw(true);
}

/* ---------- Reviews: every product, from the wish list to tested ---------- */
V.desk = function () {
  var revs = S.items.filter(function (i) { return R.is(i.topic); }), got = [], none = [], spent = 0;
  revs.forEach(function (i) { var r = R.read(i), named = 0; r.items.forEach(function (p, n) { if (!p.name) return; named++; got.push({ i: i, p: p, n: n, done: Object.keys(p.t).length, of: R.tests(r.kind, /Amazon|Flipkart|Meesho|Other/.test(p.from)).length }); if (p.state !== 'want' && !/Brand|Borrowed|Already/.test(p.from)) spent += +p.price.replace(/[^\d]/g, '') || 0; }); if (!named && i.stage !== 'posted') none.push(i); });
  var m = mix(), here = got.filter(function (x) { return x.p.state === 'test'; }).length;
  return head('Reviews', btn('feed', 'Review formats', 'ideas', '', 'plays') + btn('newreview', 'New review', 'plus', 'bee'), 'Every product you want to review, from wish list to verdict.') +
    '<div class="stats"><div><b>' + m.pct + '%</b>of your plan is reviews, goal ' + S.goals.reviews + '%</div><div><b>' + here + '</b>' + (here === 1 ? 'product' : 'products') + ' in testing</div><div><b>' + (m.out = revs.filter(function (i) { return i.stage === 'posted'; }).length) + '</b>' + (m.out === 1 ? 'review' : 'reviews') + ' posted</div>' + (spent ? '<div><b>₹' + num(spent) + '</b>paid for review products</div>' : '') + '</div>' +
    (got.length ? '<div class="desk">' + Object.keys(R.STATE).map(function (s) {
      var L = got.filter(function (x) { return x.p.state === s; }); return '<section><h2>' + R.STATE[s] + ' <b>' + L.length + '</b></h2>' + L.map(function (x) {
        var p = x.p, soon = p.back && s !== 'done' && p.back <= plus(today(), 2);
        return '<article class="pcard" style="--c:' + color(x.i.topic) + '"><strong><a href="#/item/' + x.i.id + '">' + esc(p.name) + '</a></strong><span class="cm">' + [R.rupee(p.price), esc(p.from), p.since && s === 'test' ? (days(p.since) ? days(p.since) + (days(p.since) > 1 ? ' days used' : ' day used') : 'Started today') : ''].filter(Boolean).map(function (y) { return '<span>' + y + '</span>'; }).join('') + '</span>' + (p.back && s !== 'done' ? '<span class="cm"><span class="' + (soon ? 'late' : '') + '">' + (p.back < today() ? 'Return date passed' : 'Return by ' + when(p.back)) + '</span></span>' : '') +
          (s === 'test' || s === 'done' ? '<span class="bar" role="img" aria-label="' + x.done + ' of ' + x.of + ' tests done"><i style="width:' + Math.min(100, x.done / x.of * 100) + '%"></i></span>' : '') + '<span class="cm">' + esc(x.i.title) + '</span><select data-state="' + x.n + '" data-id="' + x.i.id + '" aria-label="Status of ' + esc(p.name) + '">' + opts(Object.entries(R.STATE), s) + '</select></article>';
      }).join('') + '</section>';
    }).join('') + '</div>' : '') +
    (none.length ? '<h2' + (got.length ? ' class="gap"' : '') + '>Reviews that need a product</h2><div class="rows">' + none.sort(byDate).map(function (i) { return row(i); }).join('') + '</div>' : got.length ? '' : empty('No reviews yet. Pick a format and plan your first one.', btn('feed', 'See review formats', 'ideas', 'bee', 'plays')));
};

/* ---------- My gear: what the owner has, and ideas from it ---------- */
var SLOTS = ['Camera or phone', 'Mic', 'Light', 'Tripod', 'Editing app', 'Other'];
/* Known gadgets with the owner's answers on top, then anything they added. */
function gear() {
  var mine = S.gear || {}, out = Lib.GEAR.map(function (g) { return Object.assign({}, g, mine[g.k] || {}); }), known = {}; Lib.GEAR.forEach(function (g) { known[g.k] = 1; });
  Object.keys(mine).forEach(function (k) { if (!known[k]) out.push(Object.assign({ k: k, ideas: [], c: '' }, mine[k])); }); return out;
}
var GTOPIC = { audio: 'Audio and wearables', watch: 'Audio and wearables', phone: 'Phone review', laptop: 'Laptop review' };
var TYPES = function () { return Object.keys(R.TESTS).map(function (k) { return [k, R.TESTS[k][0]]; }).concat([['film', 'Filming gear']]); };
var postsOf = function (g) { if (/^(macbook|bag|kbcover|pebble|k11)$/.test(g.k)) return covered().filter(function (c) { return c.id === 'EW88h-uNXMg'; }); var x = { title: g.n, format: 'short', play: '' }, src = Lib.COVERED.filter(function (c) { return g.c && new RegExp(g.c, 'i').test(c.title + ' ' + c.about); }); return src.length ? src : (repeats(x) || { list: [] }).list; };
/* New angles only: nothing that is posted, and nothing that is already on the board. */
function gearIdeas() {
  var own = gear().filter(function (g) { return g.s === 'own'; }), has = {}, out = []; own.forEach(function (g) { has[g.k] = g; });
  var add = function (a, gs) { out.push({ format: a[0], play: a[1], title: a[2], hook: a[3] || '', gs: gs }); };
  Lib.SETS.forEach(function (s) { var gs = s.of ? s.of.map(function (k) { return has[k]; }).filter(Boolean) : own.filter(function (g) { return g.t !== 'film'; }); if (gs.length >= s.need) add(s.idea, s.of ? gs : []); });
  own.forEach(function (g) {
    if (g.ideas.length) { g.ideas.forEach(function (a) { add(a, [g]); }); return; } if (g.t === 'film') return;
    var n = g.n, x = postsOf(g).length; if (!x) add(['short', 'quick', n + ': worth it or waste?', 'One test will tell you if ' + n + ' is any good.'], [g]);
    add(['video', 'days', n + ' after real use: would I buy it again?', 'The first-day reviews of ' + n + ' missed this.'], [g]); add(['video', 'versus', n + ' or a cheaper one: can you tell?', 'Same job, two prices. Watch the same test on both.'], [g]);
  });
  var on = S.items.map(function (i) { return (i.title + '\n' + i.notes).toLowerCase(); }), turn = {};
  out = out.filter(function (o) { var t = o.title.toLowerCase(); return !on.some(function (x) { return x.indexOf(t) > -1; }) && (repeats(o) || {}).kind !== 'same'; });
  /* One idea from each gadget before the second from any. Gadgets not in a video yet go first. */
  return out.map(function (o, k) { var g = o.gs.length === 1 ? o.gs[0].k : 'set', n = turn[g] = (turn[g] || 0) + 1; return [g === 'set' ? 0 : postsOf(o.gs[0]).length ? n : n - .5, k, o]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
}
V.gear = function () {
  var all = gear(), own = all.filter(function (g) { return g.s === 'own'; }), ask = all.filter(function (g) { return g.s === 'ask'; }), ideas = UI.gideas = gearIdeas(), film = own.filter(function (g) { return g.t === 'film'; }), things = own.filter(function (g) { return g.t !== 'film'; }), gone_ = all.filter(function (g) { return g.s === 'no'; }), max = UI.moreg ? 200 : 8;
  return head('My gear', btn('addgear', 'Add gear', 'plus', 'bee'), 'What you have, and new video ideas from it. Anything you already posted stays out.') +
    (ask.length ? '<section class="askg"><div class="h2r"><h2>Do you still have these? <small>' + ask.length + ' from your videos</small></h2>' + btn('ownall', 'Yes, all of them', 'check') + '</div><ul>' + ask.slice(0, UI.morea ? 200 : 8).map(function (g) { return '<li><span>' + esc(g.n) + '</span><button class="btn" data-act="own" data-v="' + esc(g.k) + '" aria-label="Yes, I have ' + esc(g.n) + '">Yes</button><button class="btn" data-act="notmine" data-v="' + esc(g.k) + '" aria-label="No, I do not have ' + esc(g.n) + '">No</button></li>'; }).join('') + '</ul>' + (ask.length > 8 && !UI.morea ? btn('morea', 'Show all ' + ask.length, '', 'text') : '') + '</section>' : '') +
    '<h2>Ideas from your gear</h2>' + (ideas.length ? '<div class="rows">' + ideas.slice(0, max).map(function (o, k) { var r = repeats(o) || o.gs.some(function (g) { return postsOf(g).length; }); return '<div class="row gi"><span class="rt"><strong>' + esc(o.title) + '</strong><span class="cm"><span>' + FORMATS[o.format] + '</span><span>' + R.PLAYS[o.play].name + '</span><span>' + (r ? 'New angle on something you posted' : 'Not posted yet') + '</span></span></span>' + btn('plangear', 'Plan it', 'plus', '', k) + '</div>'; }).join('') + '</div>' + (ideas.length > max ? btn('moreg', 'Show all ' + ideas.length + ' ideas', '', 'text') : '') : empty('No new ideas left. Add a gadget, or say yes to the ones you still have.', btn('addgear', 'Add gear', 'plus'))) +
    '<h2 class="gap">Gadgets you have <small>' + things.length + '</small></h2><div class="gears">' + things.map(function (g) { var p = postsOf(g); return '<button class="gcard" data-act="editgear" data-v="' + esc(g.k) + '"><strong>' + esc(g.n) + '</strong><span class="cm">' + [(TYPES().find(function (t) { return t[0] === g.t; }) || ['', ''])[1], R.rupee(g.price), g.since ? 'Since ' + fmt(g.since, { month: 'short', year: 'numeric' }) : ''].filter(Boolean).map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('') + '</span><span class="cm">' + (p.length ? 'In ' + p.length + (p.length > 1 ? ' posts' : ' post') : 'Not in a video yet') + '</span></button>'; }).join('') + '</div>' +
    '<h2 class="gap">Filming gear</h2><div class="gears">' + SLOTS.slice(0, 5).map(function (s) { var L = film.filter(function (g) { return g.slot === s; }); return L.length ? L.map(function (g) { return '<button class="gcard" data-act="editgear" data-v="' + esc(g.k) + '"><span class="cm">' + s + '</span><strong>' + esc(g.n) + '</strong></button>'; }).join('') : '<button class="gcard add" data-act="addfilm" data-v="' + s + '">' + ic('plus') + 'Add ' + s.toLowerCase() + '</button>'; }).join('') + film.filter(function (g) { return SLOTS.indexOf(g.slot) < 0 || g.slot === 'Other'; }).map(function (g) { return '<button class="gcard" data-act="editgear" data-v="' + esc(g.k) + '"><span class="cm">Other</span><strong>' + esc(g.n) + '</strong></button>'; }).join('') + '</div>' +
    (gone_.length ? '<details class="goneg"><summary>Not with you any more (' + gone_.length + ')</summary><p>' + gone_.map(function (g) { return '<button class="btn" data-act="own" data-v="' + esc(g.k) + '">' + esc(g.n) + ', I have it again</button>'; }).join(' ') + '</p></details>' : '');
};
function gearDialog(g) {
  var old = !!g.k; dialog('<form data-form="gear" data-k="' + esc(g.k || '') + '" class="compose"><header><h2>' + (old ? 'Edit gear' : 'Add gear') + '</h2>' + iconBtn('shut', 'Close', 'x') + '</header><input name="n" class="big" maxlength="120" required value="' + esc(g.n || '') + '" placeholder="Name and model" aria-label="Name" autocomplete="off">' +
    '<div class="g2"><label class="f"><span>Type</span><select name="t">' + opts(TYPES(), g.t || 'home') + '</select></label><label class="f slot"' + (g.t === 'film' ? '' : ' hidden') + '><span>Used as</span><select name="slot">' + opts(SLOTS.map(pair), g.slot || 'Other') + '</select></label><label class="f"><span>Price paid, ₹</span><input name="price" inputmode="numeric" maxlength="12" value="' + esc(g.price || '') + '"></label><label class="f"><span>Using since</span><input type="date" name="since" value="' + esc(g.since || '') + '"></label></div>' +
    '<label class="f"><span>Anything worth remembering</span><textarea name="note" rows="3" maxlength="1000" placeholder="What you like, what broke, what people ask about it">' + esc(g.note || '') + '</textarea></label><footer>' + (old ? btn('notmine', 'I do not have it any more', '', '', g.k) : '<button class="btn" name="go" value="more">Save and add another</button>') + '<button class="btn bee" name="go" value="ok">Save</button></footer></form>');
  $('#dlg .big').focus();
}
async function saveGear(list) { var r = await api('gear', { items: list }); S.gear = r.gear; }
var slim = function (g, d) { return Object.assign({ k: g.k, n: g.n, t: g.t, slot: g.slot || '', price: g.price || '', since: g.since || '', note: g.note || '', s: g.s }, d); };
async function setGear(list, msg, back) { try { await saveGear(list); shut(); draw(true); toast(msg, back && 'Undo', back && function () { setGear(back, 'Put back'); }); } catch (e) { trouble(e); } }

/* ---------- Film day ---------- */
V.film = function () {
  var list = S.items.filter(function (i) { return i.stage === 'film' && i.format !== 'article'; }).sort(byDate), soon = S.items.filter(function (i) { return i.stage === 'script' && i.format !== 'article' && words(i.script) > 20; }).sort(byDate);
  var total = list.reduce(function (a, i) { return a + secs(words(i.script)); }, 0), all = list.reduce(function (a, i) { return a + shotsOf(i.script).length; }, 0), ok = list.reduce(function (a, i) { return a + shotsOf(i.script).filter(function (s) { return i.shots.indexOf(s) > -1; }).length; }, 0);
  return head('Film day', '', list.length ? list.length + ' to film, ' + clock(total) + ' of talking' + (all ? ', ' + ok + ' of ' + all + ' shots done' : '') : 'Everything in the Film stage, ready for the camera.') +
    (list.length ? '<div class="filming">' + list.map(function (i) {
      var sh = shotsOf(i.script), w = words(i.script);
      return '<section class="fcard"><header>' + cover(i) + '<div><h2><a href="#/item/' + i.id + '">' + esc(i.title) + '</a></h2><p class="cm">' + tag(i.topic) + '<span>' + (w ? clock(secs(w)) + ' spoken' : 'No script yet') + '</span>' + (i.date ? '<span class="' + (late(i) ? 'late' : '') + '">' + when(i.date) + '</span>' : '') + '</p></div></header>' + (i.hook ? '<p class="hk">' + esc(i.hook) + '</p>' : '') +
        '<div class="checks">' + sh.map(function (s) { return tick('shot', s, i.shots.indexOf(s) > -1, i.id); }).join('') + tasks('film', i).map(function (s) { return tick('task', s, i.done.indexOf(s) > -1, i.id); }).join('') + '</div><footer>' + (w ? btn('prompt', 'Teleprompter', 'play', 'bee', i.id) : '<a class="btn" href="#/item/' + i.id + '">Write the script</a>') + btn('advance', 'Filmed, move to Edit', '', '', i.id) + '</footer></section>';
    }).join('') + '</div>' : empty('Nothing is waiting to be filmed.')) +
    (soon.length ? '<h2 class="gap">Scripts you could film too</h2><div class="rows">' + soon.map(function (i) { return '<div class="row">' + cover(i) + '<span class="rt"><strong><a href="#/item/' + i.id + '">' + esc(i.title) + '</a></strong><span class="cm">' + tag(i.topic) + '<span>' + clock(secs(words(i.script))) + ' spoken</span></span></span>' + btn('advance', 'Add to Film day', 'plus', '', i.id) + '</div>'; }).join('') + '</div>' : '');
};
var tick = function (kind, text, on, id) { return '<label><input type="checkbox" data-' + kind + '="' + esc(text) + '"' + (id ? ' data-id="' + id + '"' : '') + (on ? ' checked' : '') + '><i>' + ic('check') + '</i><span>' + (kind === 'shot' ? '<em>Shot</em> ' : '') + esc(text) + '</span></label>'; };

/* ---------- Results ---------- */
V.results = function () {
  var h = head('Results', btn('goals', 'Weekly goals') + btn('backup', 'Download backup', 'down'), 'Your latest videos, straight from the channel.');
  if (!S.channel) { getChannel(); return h + '<div class="rows wait" role="status"><p>Reading your channel…</p></div>'; }
  if (!S.channel.ok) return h + empty('YouTube did not answer just now. Try again in a few minutes.', btn('rechannel', 'Try again'));
  var vs = S.channel.videos, mine = function (v) { return S.items.find(function (i) { return i.link.indexOf(v.id) > -1; }); }, max = Math.max.apply(0, vs.map(function (v) { return v.views; }).concat(1)), sum = function (a) { return a.reduce(function (x, v) { return x + v.views; }, 0); };
  var L = vs.filter(function (v) { return !v.short; }), K = vs.filter(function (v) { return v.short; }), avg = function (a) { return a.length ? num(Math.round(sum(a) / a.length)) : 'None yet'; }, gain = vs.reduce(function (a, v) { return a + (v.was == null ? 0 : v.views - v.was); }, 0), miss = vs.filter(function (v) { return !mine(v); });
  var by = {}; vs.forEach(function (v) { var m = mine(v), t = m && m.topic; if (t) (by[t] = by[t] || []).push(v); });
  var tops = Object.keys(by).sort(function (a, b) { return sum(by[b]) / by[b].length - sum(by[a]) / by[a].length; });
  var isR = function (v) { var m = mine(v); return m && R.is(m.topic); }, rv = vs.filter(isR), nr = vs.filter(function (v) { var m = mine(v); return m && m.topic && !isR(v); });
  return h + '<div class="stats"><div><b>' + num(sum(vs)) + '</b>views on your last ' + vs.length + ' videos</div><div><b>' + avg(K) + '</b>average per Short</div><div><b>' + avg(L) + '</b>average per long video</div>' + (rv.length && nr.length ? '<div><b>' + avg(rv) + '</b>average per review, ' + avg(nr) + ' for the rest</div>' : '') + (S.channel.since ? '<div><b>+' + num(Math.max(0, gain)) + '</b>views since ' + fmt(S.channel.since, { day: 'numeric', month: 'short' }) + '</div>' : '') + '</div>' +
    (tops.length ? '<h2>Average views by topic</h2><div class="rows bt">' + tops.map(function (t) { var a = Math.round(sum(by[t]) / by[t].length); return '<div class="row"><span class="rt">' + tag(t) + '<span class="cm">' + by[t].length + (by[t].length > 1 ? ' videos' : ' video') + '</span></span><b>' + num(a) + '</b></div>'; }).join('') + '</div>' : '') +
    '<div class="h2r"><h2>Latest videos</h2>' + (miss.length ? btn('addall', 'Add ' + miss.length + ' to the Studio', 'plus') : '') + '</div>' + (miss.length ? '<p class="cm note">Added videos get a topic, so you can see which topics do best.</p>' : '') + '<div class="rows vids">' + vs.map(function (v) {
      var m = mine(v);
      return '<div class="row"><img class="' + (v.short ? 's' : '') + '" src="https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg" alt="" loading="lazy"><span class="rt"><strong><a target="_blank" rel="noopener" href="https://www.youtube.com/' + (v.short ? 'shorts/' : 'watch?v=') + esc(v.id) + '">' + esc(v.title) + '</a></strong><span class="cm"><span>' + (v.short ? 'Short' : 'Long video') + '</span><span>' + when(v.date) + '</span></span><span class="vb"><i style="width:' + v.views / max * 100 + '%"></i></span></span><span class="vn"><b>' + num(v.views) + '</b> views<br>' + num(v.likes) + ' likes' + (v.was != null && v.views > v.was ? '<br><em>+' + num(v.views - v.was) + '</em>' : '') + '</span>' +
        (m ? '<select data-set="topic" data-id="' + m.id + '" aria-label="Topic">' + topicOpts(m.topic) + '</select>' : '') + '</div>';
    }).join('') + '</div>';
};
async function getChannel() {
  if (getChannel.on) return; getChannel.on = true;
  try { S.channel = await api('channel'); } catch (e) { S.channel = { ok: false, videos: [] }; if (e.code) trouble(e); }
  getChannel.on = false; if (view === 'results' && !E) draw(true);
}

/* ---------- shell and routing ---------- */
var VIEWS = { today: 'Today', board: 'Board', calendar: 'Calendar', desk: 'Reviews', ideas: 'Find ideas', gear: 'My gear', film: 'Film day', results: 'Results' }, view = 'today';
var THEMES = { auto: 'Auto', light: 'Light', dark: 'Dark' };
function theme(v) { if (v) LS.studioTheme = v; document.documentElement.dataset.theme = LS.studioTheme || 'auto'; }
theme();
root.innerHTML = '<nav class="side" aria-label="Studio"><p class="brand"><span>Byte</span>Bee <b>Studio</b></p><button class="find" data-act="palette">' + ic('search') + '<span>Search</span><kbd>' + (/Mac|iP/.test(navigator.platform) ? '⌘K' : 'Ctrl K') + '</kbd></button>' + Object.keys(VIEWS).map(function (v) { return '<a href="#/' + v + '" data-view="' + v + '">' + ic(v) + '<span>' + VIEWS[v] + '</span><b class="n"></b></a>'; }).join('') +
  '<button class="mob" data-act="menu">' + ic('more') + '<span>More</span></button><div class="foot"><button data-act="theme">' + ic('theme') + '<span></span></button><button data-act="logout">' + ic('out') + '<span>Sign out</span></button></div></nav><main id="view" tabindex="-1"></main><button class="fab" data-act="new" aria-label="New idea">' + ic('plus') + '</button><div id="sheet" hidden></div><dialog id="dlg"></dialog><div id="toast" role="status" hidden></div>';
function draw(keep) {
  var m = $('#view'), b = $('.board'), x = b ? b.scrollLeft : 0, y = scrollY;
  m.innerHTML = V[view]();
  $$('.side a').forEach(function (a) { a.dataset.view === view ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  $('.side [data-view=film] .n').textContent = S.items.filter(function (i) { return i.stage === 'film'; }).length || '';
  $('.side [data-act=theme] span').textContent = THEMES[LS.studioTheme || 'auto'] + ' theme';
  if (keep) { scrollTo(0, y); if ($('.board')) $('.board').scrollLeft = x; } else scrollTo(0, 0);
}
function route() {
  var p = location.hash.slice(2).split('/');
  if (p[0] === 'item') { var it = find(p[1]); if (it) { if (!$('#view').innerHTML) draw(); openItem(it); return; } location.replace('#/board'); return; }
  closeItem();
  var n = VIEWS[p[0]] ? p[0] : p[0] === 'website' ? 'ideas' : 'today', same = n === view && $('#view').innerHTML;
  if (n !== view) UI.q = '';
  view = n; draw(same); document.title = VIEWS[view] + ' | ByteBee Studio';
}
addEventListener('hashchange', route);
addEventListener('resize', function () { if (E) grow($('.title')); });

var tt;
function toast(msg, label, fn) {
  var t = $('#toast'), d = $('#dlg'); clearTimeout(tt); (d.open ? d : root).appendChild(t);
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button>' + esc(label) + '</button>' : ''); t.hidden = false;
  if (label) $('button', t).onclick = function () { t.hidden = true; fn(); };
  tt = setTimeout(function () { t.hidden = true; }, label ? 8000 : 4000);
}
function trouble(e) { e.code === 401 || e.code === 403 ? toast(e.message, 'Reload', function () { location.reload(); }) : toast(e.message); }
function dialog(html, cls) { var d = $('#dlg'); if (d.open) d.close(); d.className = cls || ''; d.innerHTML = html; d.showModal(); return d; }
function shut() { var d = $('#dlg'); if (d.open) d.close(); }
$('#dlg').addEventListener('close', function () { root.appendChild($('#toast')); this.innerHTML = ''; });
$('#dlg').addEventListener('mousedown', function (e) { if (e.target === this) shut(); });

async function create(d) { var r = await api('save', { item: Object.assign({ stage: 'idea', format: 'short', topic: '', done: [], shots: [] }, d) }); put(r.item); return r.item; }
/* Changes outside the item page: shown at once, put back if the server says no. */
var line = Promise.resolve();
function change(it, d, quiet) {
  var id = it.id;
  if (d.stage === 'posted' && it.stage !== 'posted' && (!it.date || it.date > today())) d.date = today();
  Object.assign(it, d); if (!quiet) draw(true);
  return line = line.then(async function () {
    var cur = find(id); if (!cur) return;
    try { var r = await api('save', { item: cur }); cur.rev = r.item.rev; } catch (e) { if (e.item) put(e.item); else { try { S.items = (await api('refresh')).items; } catch (x) { } } draw(true); trouble(e); }
  });
}
function advance(it) { var s = stagesFor(it.format), was = it.stage, d = it.date, n = s[s.indexOf(was) + 1]; if (!n) return; change(it, { stage: n }); toast('Moved to ' + stageName(n, it.format), 'Undo', function () { var c = find(it.id); if (c) change(c, { stage: was, date: d }); }); }

/* ---------- dialogs ---------- */
function composer(pre) {
  var f = pre.format || UI.format || LS.studioFormat || 'short';
  dialog('<form data-form="new" class="compose"><header><h2>New idea</h2>' + iconBtn('shut', 'Close', 'x') + '</header><input name="title" class="big" maxlength="200" placeholder="What is it about?" aria-label="Title" required autocomplete="off">' +
    '<fieldset class="fmts"><legend>Format</legend>' + Object.keys(FORMATS).map(function (k) { return '<label><input type="radio" name="format" value="' + k + '"' + (k === f ? ' checked' : '') + '><span>' + ic(k) + FORMATS[k] + '</span></label>'; }).join('') + '</fieldset>' +
    [['Reviews', R.is, ''], ['Everything else', other, btn('newtopic', 'Add a topic', 'plus', 'dash')]].map(function (g) { return '<fieldset class="tops"><legend>' + g[0] + '</legend>' + S.topics.filter(g[1]).map(function (t) { return '<label style="--c:' + color(t) + '"><input type="radio" name="topic" value="' + esc(t) + '"' + (t === (pre.topic || UI.topic) ? ' checked' : '') + '><span>' + esc(t) + '</span></label>'; }).join('') + g[2] + '</fieldset>'; }).join('') +
    '<div id="cseen" aria-live="polite"></div><div class="cplay" hidden><label class="f"><span>Review format</span><select name="play">' + playOpts(f, pre.play || '') + '</select></label><div class="hooks"></div></div>' +
    '<div class="crow"><label>Post on <input type="date" name="date" value="' + esc(pre.date || '') + '"></label><label>Urgent until <input type="date" name="due"></label><label class="chk"><input type="checkbox" name="outline" checked>Start with a script outline</label></div><footer><button class="btn" name="go" value="more">Save and add another</button><button class="btn bee" name="go" value="open">Save and open</button></footer></form>');
  cplay(); $('#dlg .big').focus();
}
function cseen() { var f = $('#dlg form'); $('#cseen').innerHTML = f.title.value.trim().length > 3 ? seenNote({ title: f.elements.title.value, format: f.elements.format.value, play: R.is(f.elements.topic.value) ? f.elements.play.value : '' }) : ''; }
/* The review format shows only for review topics, with titles to start from. */
function cplay() {
  cseen();
  var f = $('#dlg form'), t = f.elements.topic.value, p = R.PLAYS[f.elements.play.value]; $('.cplay', f).hidden = !R.is(t);
  $('.cplay .hooks', f).innerHTML = p ? p.titles.map(function (h) { return '<button type="button" data-act="title">' + esc(R.fill(h, { topic: t, keyword: '' })) + '</button>'; }).join('') : '';
}
function goalsDialog() {
  dialog('<form data-form="goals" class="compose small"><header><h2>Weekly goals</h2>' + iconBtn('shut', 'Close', 'x') + '</header><p class="cm">How many do you want to post from Monday to Sunday? Use 0 to hide one.</p>' + [['video', 'Long videos'], ['short', 'Shorts'], ['article', 'Website articles']].map(function (g) { return '<label class="gl">' + g[1] + '<input type="number" min="0" max="50" name="' + g[0] + '" value="' + S.goals[g[0]] + '"></label>'; }).join('') + '<label class="gl">Reviews, percent of the plan<input type="number" min="0" max="100" step="5" name="reviews" value="' + S.goals.reviews + '"></label><footer><button class="btn bee">Save goals</button></footer></form>');
}
/* Suggests days for undated items until the weekly goals are met over the next 7 days. */
function planDialog() {
  var t = today(), rank = Object.keys(STAGES), use = {}, load = {}, rows = [];
  for (var n = 0; n < 7; n++) load[plus(t, n)] = 0;
  open_().forEach(function (i) { if (i.date in load) load[i.date]++; });
  var all = open_().filter(function (i) { return i.date in load; }), rn = all.filter(function (i) { return R.is(i.topic); }).length, tn = all.length;
  ['video', 'short'].forEach(function (f) {
    var has = open_().filter(function (i) { return i.format === f && i.date in load; }).length, pool = open_().filter(function (i) { return i.format === f && !i.date && !isSame(i); }).sort(function (a, b) { return byHot(a, b) || b.star - a.star || rank.indexOf(b.stage) - rank.indexOf(a.stage) || a.id - b.id; });
    for (var k = has; k < S.goals[f] && pool.length; k++) {
      var want = (rn + .5) / (tn + 1) < S.goals.reviews / 100, at_ = hot(pool[0]) ? 0 : Math.max(0, pool.findIndex(function (i) { return R.is(i.topic) === want; })), it = pool.splice(at_, 1)[0], first = f === 'video' || it.stage === 'idea' ? 2 : 1, d = (hot(it) ? [t].concat(Object.keys(load)) : []).filter(function (x, k, a) { return x <= it.due && a.indexOf(x) === k; }).concat(hot(it) ? [] : Object.keys(load).filter(function (x) { return x >= plus(t, first); })).sort(function (a, b) { return load[a] - load[b] || a.localeCompare(b); })[0];
      load[d]++; rows.push([it, d]); tn++; if (R.is(it.topic)) rn++;
    }
  });
  var days = Object.keys(load).map(function (d) { return [d, fmt(d, { weekday: 'long', day: 'numeric', month: 'short' })]; });
  dialog('<form data-form="plan" class="compose"><header><h2>Plan my week</h2>' + iconBtn('shut', 'Close', 'x') + '</header>' + (rows.length ? '<p class="cm">Picked from your undated ideas to reach your weekly goals' + (tn && S.goals.reviews ? ', ' + Math.round(rn / tn * 100) + '% reviews' : '') + '. Change or skip any day.</p><div class="rows">' + rows.sort(function (a, b) { return a[1].localeCompare(b[1]); }).map(function (r) { return '<div class="row">' + cover(r[0]) + '<span class="rt"><strong>' + esc(r[0].title) + '</strong><span class="cm">' + tag(r[0].topic) + '<span>' + FORMATS[r[0].format] + '</span></span></span><select name="d' + r[0].id + '" aria-label="Day">' + opts([['', 'Skip']].concat(days), r[1]) + '</select></div>'; }).join('') + '</div><footer><button class="btn bee">Add to calendar</button></footer>'
    : '<p>' + (open_().some(function (i) { return !i.date && i.format !== 'article'; }) ? 'Your next 7 days already meet your weekly goals.' : 'You have no undated video ideas to place. Save a few first.') + '</p><footer>' + btn('goals', 'Change goals') + '<a class="btn bee" href="#/ideas" data-act="shut">Find ideas</a></footer>') + '</form>');
}
function palette() {
  var d = dialog('<div class="pal"><label>' + ic('search') + '<input placeholder="Search ideas, or type a command" aria-label="Search" autocomplete="off"></label><div class="pl" role="listbox"></div></div>', 'top'), inp = $('input', d), box = $('.pl', d), cur = 0, list = [];
  var cmds = [['New idea', 'plus', function () { shut(); composer({}); }], ['Plan my week', 'calendar', planDialog], ['Weekly goals', 'results', goalsDialog], ['Download backup', 'down', function () { shut(); A.backup(); }], ['Change theme', 'theme', function () { shut(); A.theme(); }]].concat(Object.keys(VIEWS).map(function (v) { return ['Go to ' + VIEWS[v], v, function () { shut(); location.hash = '#/' + v; }]; }));
  var show = function () {
    var q = inp.value.trim().toLowerCase(), its = S.items.filter(function (i) { return q && (i.title + ' ' + i.keyword + ' ' + i.topic + ' ' + i.hook).toLowerCase().indexOf(q) > -1; }).slice(0, 8), arts = S.articles.filter(function (a) { return q.length > 1 && a.title.toLowerCase().indexOf(q) > -1; }).slice(0, 4);
    list = its.map(function (i) { return [i.title, i.format, function () { shut(); location.hash = '#/item/' + i.id; }, stageName(i.stage, i.format)]; }).concat(cmds.filter(function (c) { return !q || c[0].toLowerCase().indexOf(q) > -1; }), arts.map(function (a) { return [a.title, 'link', function () { shut(); window.open(a.url || a.edit, '_blank', 'noopener'); }, 'bytebee.tech']; }));
    if (q) list.push(['Save "' + inp.value.trim() + '" as an idea', 'plus', async function () { var t = inp.value.trim(); shut(); try { var it = await create({ title: t, format: LS.studioFormat || 'short' }); location.hash = '#/item/' + it.id; } catch (e) { trouble(e); } }]);
    cur = 0; paintl();
  };
  var paintl = function () { box.innerHTML = list.map(function (l, k) { return '<button role="option" aria-selected="' + (k === cur) + '" data-k="' + k + '">' + ic(l[1]) + '<span>' + esc(l[0]) + '</span>' + (l[3] ? '<small>' + esc(l[3]) + '</small>' : '') + '</button>'; }).join(''); var on = $('[aria-selected=true]', box); if (on) on.scrollIntoView({ block: 'nearest' }); };
  inp.addEventListener('input', show);
  inp.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length; paintl(); } if (e.key === 'Enter' && list[cur]) { e.preventDefault(); list[cur][2](); } });
  box.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (b) list[+b.dataset.k][2](); });
  show(); inp.focus();
}

/* ---------- the item page ---------- */
var E = null; /* { it, dirty, busy, timer, pic } */
var F = function (name, label, input, count) { return '<label class="f"><span>' + label + (count ? '<small data-c="' + name + '"></small>' : '') + '</span>' + input + '</label>'; };
var field = function (it, name, label, max, rows, ph, count) { return F(name, label, '<textarea name="' + name + '" rows="' + rows + '" maxlength="' + max + '" placeholder="' + esc(ph || '') + '">' + esc(it[name]) + '</textarea>', count); };
var tabsFor = function (it) { var f = it.format; return [['plan', 'Plan']].concat(R.is(it.topic) ? [['review', 'Review']] : [], [['script', f === 'article' ? 'Write' : 'Script'], ['thumb', f === 'article' ? 'Picture' : f === 'short' ? 'Cover' : 'Thumbnail'], ['post', 'Publish']]); };
function openItem(it) {
  if (E && E.it.id === it.id) return;
  closeItem(); E = { it: it, dirty: false, busy: false }; UI.tab = it.stage === 'idea' && words(it.script) > 20 ? 'script' : { idea: 'plan', script: 'script', film: 'script', edit: 'thumb', ready: 'post', posted: 'post' }[it.stage];
  $('#sheet').hidden = false; paint(); document.body.classList.add('lock');
  document.title = it.title + ' | ByteBee Studio'; $('#sheet').scrollTop = 0; $('#sheet .close').focus({ preventScroll: true });
}
function closeItem() { if (!E) return; flush(); E = null; $('#sheet').hidden = true; $('#sheet').innerHTML = ''; document.body.classList.remove('lock'); }
function paint() {
  var it = E.it;
  $('#sheet').innerHTML = '<form class="sheet" data-form="item" autocomplete="off"><header class="sh">' + iconBtn('close', 'Back', 'left', null, 'close') + '<span id="saved" role="status">Saved</span>' + iconBtn('istar', 'Star', 'star', null, it.star ? 'on' : '') + iconBtn('dup', 'Make a copy', 'copy') + iconBtn('trash', 'Delete', 'bin') + '</header>' +
    '<div class="ih"><textarea name="title" class="title" rows="1" maxlength="200" aria-label="Title" placeholder="Title">' + esc(it.title) + '</textarea><div class="meta"><select name="format" aria-label="Format">' + fmtOpts(it.format) + '</select><select name="topic" aria-label="Topic">' + topicOpts(it.topic) + '</select><label>Post on <input type="date" name="date" value="' + esc(it.date) + '"></label><label title="The last day this is worth posting. Leave empty if it can wait.">Urgent until <input type="date" name="due" value="' + esc(it.due) + '"></label></div><div id="iseen">' + seenNote(it) + '</div></div>' +
    '<div class="ib"><aside id="flow"></aside><div class="im"><div class="tabs show" role="group" aria-label="Part">' + tabsFor(it).map(function (t) { return '<button type="button" data-act="tab" data-v="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="pane"></div></div></div></form>';
  flow(); pane(); grow($('.title'));
}
function flow() {
  var it = E.it, st = stagesFor(it.format), k = st.indexOf(it.stage), next = st[k + 1], p = progress(it);
  $('#flow').innerHTML = '<ol class="steps">' + st.map(function (s, n) { return '<li><button type="button" data-act="stage" data-v="' + s + '"' + (n === k ? ' aria-current="step"' : '') + ' class="' + (n < k ? 'past' : '') + '"><i>' + (n < k ? ic('check') : n + 1) + '</i>' + stageName(s, it.format) + '</button></li>'; }).join('') + '</ol>' +
    '<div class="checks"><h2>' + stageName(it.stage, it.format) + ' checklist <small>' + p.n + ' of ' + p.of + '</small></h2>' + tasks(it.stage, it).map(function (t) { return tick('task', t, it.done.indexOf(t) > -1); }).join('') + (next ? btn('stage', 'Move to ' + stageName(next, it.format), 'right', 'bee', next) : '') + '</div>';
}
var P = {};
P.plan = function (it) {
  var v = it.format, kids = S.items.filter(function (i) { return i.parent === it.id; }).sort(function (a, b) { return a.id - b.id; }), mum = it.parent && find(it.parent), vids = S.items.filter(function (i) { return i.format === 'video' && i.id !== it.id; });
  var rev = R.is(it.topic), pl = rev && R.PLAYS[it.play];
  return (rev ? '<div class="pick">' + F('play', 'Review format', '<select name="play">' + playOpts(v, it.play) + '</select>') + '<p>' + (pl ? '<b>' + pl.line + '</b> ' + pl.seen : 'Pick a format to get its sections, shots, titles and hooks.') + '</p></div>' : '') + '<div class="duo"><div>' + F('keyword', 'Search phrase', '<input name="keyword" maxlength="120" value="' + esc(it.keyword) + '" placeholder="What people type in search">') + field(it, 'hook', v === 'article' ? 'Opening line' : 'Hook', 400, 2, 'The first thing people hear. One sentence.') +
    '<div class="f"><span>Hooks to start from</span><div class="hooks">' + hooks(it).map(function (h) { return '<button type="button" data-act="hook">' + esc(h) + '</button>'; }).join('') + '</div></div>' + (pl ? '<div class="f"><span>Titles to start from</span><div class="hooks">' + pl.titles.map(function (h) { return '<button type="button" data-act="title">' + esc(R.fill(h, it)) + '</button>'; }).join('') + '</div></div>' : '') + '</div>' +
    '<div>' + field(it, 'notes', 'Notes and sources', 20000, 7) + links(it.notes) +
    (v === 'short' ? F('parent', 'Cut from', '<select name="parent">' + opts([['0', 'Not from a long video']].concat(vids.map(function (i) { return [String(i.id), i.title]; })), String(it.parent)) + '</select>') + (mum ? '<p class="kids"><a href="#/item/' + mum.id + '">Open the long video</a></p>' : '') : '') +
    (v === 'video' ? '<div class="f"><span>Shorts from this video</span><div class="kids">' + kids.map(function (k) { return '<a href="#/item/' + k.id + '">' + esc(k.title) + ' <small>' + STAGES[k.stage] + '</small></a>'; }).join('') + btn('shorts', kids.length ? 'Plan another Short' : 'Plan 3 Shorts', 'short') + '</div></div>' : '') +
    (v === 'article' ? '' : '<div class="f"><span>Matching article</span><div class="kids">' + btn('toarticle', 'Plan an article on this', 'article') + '</div></div>') + '</div></div>';
};
var blank = function () { return { name: '', price: '', from: '', state: 'want', since: '', back: '', link: '', note: '', call: '', t: {} }; };
var days = function (d) { return Math.max(0, Math.round((at(today()) - at(d)) / 864e5)); };
P.review = function (it) {
  var r = E.rv = R.read(it), pl = R.PLAYS[it.play]; if (!r.items.length) for (var k = pl && pl.many || 1; k--;) r.items.push(blank());
  var market = r.items.some(function (p) { return /Amazon|Flipkart|Meesho|Other/.test(p.from); }), list = R.tests(r.kind, market || it.topic === 'Marketplace finds'), wide = r.items.length < 4;
  var calls = function (v) { return seg('call', Object.entries(R.CALL), v, 'Verdict'); }, inp = function (n, k, label, v, more) { return '<label class="f"><span>' + label + '</span><input data-r="p" data-k="' + k + '" value="' + esc(v) + '" ' + (more || '') + '></label>'; };
  return '<div class="h2r"><h2>Products</h2>' + btn('addprod', 'Add product', 'plus') + '</div><div class="prods' + (r.items.length > 1 ? ' two2' : '') + '">' + r.items.map(function (p, n) {
    return '<section class="prod" data-n="' + n + '"><header><input data-r="p" data-k="name" maxlength="120" value="' + esc(p.name) + '" placeholder="Product ' + (r.items.length > 1 ? n + 1 : 'name') + '" aria-label="Product name">' + iconBtn('delprod', 'Remove product', 'x', n) + '</header><div class="pg">' +
      inp(n, 'price', 'Price paid, ₹', p.price, 'inputmode="numeric" maxlength="12"') + '<label class="f"><span>Where from</span><select data-r="p" data-k="from">' + opts(R.FROM.map(function (x) { return [x, x || 'Choose']; }), p.from) + '</select></label><label class="f"><span>Status</span><select data-r="p" data-k="state">' + opts(Object.entries(R.STATE), p.state) + '</select></label>' + inp(n, 'since', 'Using since', p.since, 'type="date"') + inp(n, 'back', 'Return by', p.back, 'type="date"') + inp(n, 'link', 'Link', p.link, 'type="url" maxlength="500" placeholder="https://"') + '</div>' +
      '<label class="f"><span>What happened</span><textarea data-r="p" data-k="note" rows="2" maxlength="600" placeholder="The thing you would tell a friend">' + esc(p.note) + '</textarea></label><footer>' + calls(p.call) + '<span class="look">Check price: ' + [['amazon', 'Amazon'], ['flipkart', 'Flipkart'], ['meesho', 'Meesho'], ['youtube', 'Other reviews']].map(function (x) { return '<button type="button" data-act="look" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</span></footer></section>';
  }).join('') + '</div>' +
    '<div class="h2r"><h2>Tests <small id="tcount"></small></h2><label class="chk">Product type <select data-r="kind">' + opts(Object.keys(R.TESTS).map(function (k) { return [k, R.TESTS[k][0]]; }), r.kind) + '</select></label></div>' +
    (wide ? '<div class="tests n' + r.items.length + '">' + (r.items.length > 1 ? '<div class="tr th"><span></span>' + r.items.map(function (p, n) { return '<b data-head="' + n + '">' + esc(p.name || 'Product ' + (n + 1)) + '</b>'; }).join('') + '</div>' : '') + list.map(function (t) { return '<div class="tr"><span><b>' + t.name + '</b>' + (t.how ? '<small>' + t.how + '</small>' : '') + '</span>' + r.items.map(function (p, n) { return '<input data-r="t" data-n="' + n + '" data-t="' + esc(t.name) + '" maxlength="300" value="' + esc(p.t[t.name] || '') + '" placeholder="' + (r.items.length > 1 ? esc(p.name || 'Product ' + (n + 1)) : 'Result') + '" aria-label="' + esc(t.name) + ', ' + esc(p.name || 'product ' + (n + 1)) + '">'; }).join('') + '</div>'; }).join('') + '</div>'
      : '<p class="cm note">With four or more products, one honest line each is enough. Write it under What happened. Things to check: ' + list.slice(0, 6).map(function (t) { return t.name.toLowerCase(); }).join(', ') + '.</p>') +
    '<div class="h2r"><h2>Verdict</h2></div><div class="duo"><div><div class="pc">' + [['pros', 'What I liked'], ['cons', 'What I did not like']].map(function (x) { return '<label class="f"><span>' + x[1] + '</span><textarea data-r="' + x[0] + '" rows="5" maxlength="2000" placeholder="One per line">' + esc(r[x[0]]) + '</textarea></label>'; }).join('') + '</div>' + [['buy', 'Buy it if', 600], ['skip', 'Skip it if', 600], ['line', 'Verdict in one line', 300]].map(function (x) { return '<label class="f"><span>' + x[1] + '</span><textarea data-r="' + x[0] + '" rows="2" maxlength="' + x[2] + '">' + esc(r[x[0]]) + '</textarea></label>'; }).join('') + '<div class="f"><span>Overall</span>' + calls(r.call) + '</div></div>' +
    '<div><div class="f"><span>Verdict card for the end of the video</span><div class="stage ' + it.format + '"><canvas id="vc" aria-label="Verdict card preview"></canvas></div></div><div class="tools">' + btn('vcard', 'Download card', 'down', 'bee') + btn('tab', 'Go to the script', 'right', '', 'script') + '</div></div></div>';
};
function keepReview() { E.it.review = JSON.stringify(E.rv); countTests(); touch(); }
function setReview(t) {
  var d = t.dataset, r = E.rv, v = t.value;
  if (d.r === 't') { var p = r.items[+d.n]; if (v.trim()) p.t[d.t] = v; else delete p.t[d.t]; }
  else if (d.r === 'p') {
    var n = +t.closest('.prod').dataset.n, o = r.items[n]; o[d.k] = v;
    if (d.k === 'state' && v === 'test' && !o.since) { o.since = today(); $('[data-k=since]', t.closest('.prod')).value = o.since; }
    if (d.k === 'name') { var h = $('[data-head="' + n + '"]'); if (h) h.textContent = v || 'Product ' + (n + 1); }
    if (d.k === 'link') t.classList.toggle('bad', !!v && !/^https:\/\//.test(v));
  } else r[d.r] = v;
  keepReview(); paintCard(); if (d.r === 'kind' || d.k === 'from') { var sel = d.r === 'kind' ? '[data-r=kind]' : '.prod[data-n="' + n + '"] [data-k=from]'; pane(); $(sel).focus(); }
}
function countTests() { var c = $('#tcount'); if (!c || !E.rv) return; var f = $$('.tests input'), n = f.filter(function (x) { return x.value.trim(); }).length; c.textContent = f.length ? n + ' of ' + f.length + ' done' : ''; }
function paintCard() { var cv = $('#vc'); if (cv) Thumb.ready().then(function () { if (E && E.rv && cv.isConnected) Thumb.card(cv, { format: E.it.format, r: E.rv, title: E.it.title, calls: R.CALL, rupee: R.rupee }); }); }
P.script = function (it) {
  var a = it.format === 'article', art = it.article && S.articles.find(function (x) { return x.id === it.article; });
  return '<div class="tools">' + btn('outline', 'Add outline', 'list') + (R.is(it.topic) ? btn('findings', 'Add my findings', 'desk') : '') + (a ? '' : btn('shot', 'Add shot', 'plus') + btn('prompter', 'Teleprompter', 'play')) + btn('brief', 'Copy brief for Claude', 'copy') + (a ? art ? '<a class="btn" target="_blank" rel="noopener" href="' + esc(art.edit) + '">' + ic('link') + 'Open in WordPress</a>' : btn('draft', 'Send to WordPress as draft', 'article') : seg('lang', [['1', 'Hinglish'], ['0', 'English']], String(S.goals.hinglish), 'Script language')) + '</div>' +
    '<div class="sw"><div><label class="scr"><span class="vis">' + (a ? 'Article' : 'Script') + '</span><textarea id="script" name="script" rows="20" maxlength="60000" placeholder="' + (a ? 'Use ## for headings and - for lists' : 'Put section names on their own line in [square brackets] and shots as [Shot: close-up of the port]. They are not spoken or counted.') + '">' + esc(it.script) + '</textarea></label></div><div id="tl"></div></div>';
};
P.thumb = function (it) {
  var d = des(it);
  return '<div class="tm"><div class="stage ' + it.format + '"><canvas id="cv" tabindex="0" aria-label="Thumbnail preview. Drag to move the picture."></canvas></div><div class="ctl">' + F('thumb', 'Words on it', '<input name="thumb" maxlength="120" value="' + esc(it.thumb) + '" placeholder="3 to 5 words, | starts a new line">') +
    '<div class="f"><span>Style</span>' + seg('tstyle', Object.entries(Thumb.STYLES), d.style, 'Style') + '</div><div class="f"><span>Text side</span>' + seg('tside', [['left', 'Left'], ['right', 'Right']], d.right ? 'right' : 'left', 'Text side') + '</div>' +
    '<div class="f"><span>Picture</span><div class="tools"><label class="btn">' + ic('plus') + 'Choose picture<input type="file" accept="image/*" id="pic" class="vis"></label>' + btn('tclear', 'Remove') + '</div></div><label class="f"><span>Zoom</span><input type="range" id="tz" min="1" max="3" step=".02" value="' + d.zoom + '"></label>' +
    '<div class="tools">' + btn('tdown', 'Download', 'down', 'bee') + btn('tsave', 'Use as cover') + '</div><p class="cm">You can also paste a picture here. Your picture stays on this device. Use as cover saves a small copy to the board.</p></div></div>';
};
P.post = function (it) {
  var a = it.format === 'article', vid = /(?:v=|shorts\/|youtu\.be\/)([\w-]{11})/.exec(it.link);
  return '<div class="duo"><div>' + field(it, 'description', a ? 'Google description' : 'Description', 5000, a ? 3 : 7, '', 1) + (a ? '' : field(it, 'tags', 'Tags', 500, 2, 'Separate with commas', 1) + '<div class="tools">' + btn('copypost', 'Copy all', 'copy') + btn('copyone', 'Title', '', '', 'title') + btn('copyone', 'Description', '', '', 'description') + btn('copyone', 'Tags', '', '', 'tags') + btn('chapters', 'Add chapters', 'list') + (R.is(it.topic) ? btn('shelf', 'Add product links', 'link') : '') + '</div>') +
    F('link', 'Posted link', '<input name="link" type="url" maxlength="500" value="' + esc(it.link) + '" placeholder="https://">') + (vid && S.channel && S.channel.videos ? S.channel.videos.filter(function (v) { return v.id === vid[1]; }).map(function (v) { return '<p class="cm">' + num(v.views) + ' views, ' + num(v.likes) + ' likes</p>'; }).join('') : '') + '</div><div><div class="f"><span>Title check</span><ul class="tc" id="tc"></ul></div><div class="f"><span>' + (a ? 'How it looks on Google' : 'How it looks on YouTube') + '</span><div id="pv"></div></div></div></div>';
};
function pane() {
  $$('#sheet .tabs [data-act=tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === UI.tab); });
  $('#pane').innerHTML = P[UI.tab](E.it); E.pic = E.pic || null; live(); if (UI.tab === 'thumb') startThumb(); if (UI.tab === 'review') { countTests(); paintCard(); }
}
var links = function (s) { var u = (s.match(/https:\/\/[^\s<>"]+/g) || []).slice(0, 6); return '<p class="kids" id="nl">' + u.map(function (x) { return '<a target="_blank" rel="noopener" href="' + esc(x) + '">' + esc(x.replace(/^https:\/\/(www\.)?/, '').slice(0, 60)) + '</a>'; }).join('') + '</p>'; };
/* Everything that follows the typing: counts, timeline, title check, previews. */
function live() {
  var sn = $('#iseen'), sh_ = seenNote(E.it); if (sn && sn.dataset.h !== sh_) { sn.innerHTML = sh_; sn.dataset.h = sh_; }
  var it = E.it, a = it.format === 'article', c = function (n, t, bad) { var e = $('#sheet [data-c="' + n + '"]'); if (e) { e.textContent = t; e.classList.toggle('late', !!bad); } };
  if (a) c('description', it.description.length + ' of 158', it.description.length > 158); else { c('description', num(it.description.length) + ' of 5,000'); c('tags', it.tags.length + ' of 500'); }
  if ($('#tl')) $('#tl').innerHTML = timeline(it);
  if ($('#nl')) $('#nl').outerHTML = links(it.notes);
  if ($('#tc')) $('#tc').innerHTML = titleCheck(it).map(function (x) { return '<li class="' + (x[0] ? 'ok' : '') + '">' + ic(x[0] ? 'check' : 'x') + '<span>' + x[1] + '</span></li>'; }).join('');
  if ($('#pv')) $('#pv').innerHTML = preview(it);
}
function titleCheck(it) {
  var t = it.title, k = it.keyword.toLowerCase().trim(), max = it.format === 'article' ? 60 : 100, good = it.format === 'article' ? 60 : 60, low = t.toLowerCase(), caps = (t.match(/\b[A-Z]{4,}\b/g) || []).length;
  var has = k && k.split(/\s+/).every(function (w) { return low.indexOf(w) > -1; });
  return [[t.length <= good, t.length + ' characters' + (t.length > max ? ', over the limit of ' + max : t.length > good ? ', phones may cut it after about 60' : ', fits on a phone')], [has, k ? has ? 'Has your search phrase' : 'Your search phrase is missing' : 'Add a search phrase on the Plan tab'], [!caps, caps ? 'Fewer words in capitals would read better' : 'Easy to read, no shouting'], [!!it.thumb && low.indexOf(it.thumb.toLowerCase().replace(/\|/g, ' ')) < 0, it.thumb ? low.indexOf(it.thumb.toLowerCase().replace(/\|/g, ' ')) < 0 ? 'Picture words add something new' : 'Picture words repeat the title' : 'No words on the picture yet']];
}
function preview(it) {
  if (it.format === 'article') { var cut = function (s, n) { return s.length > n ? s.slice(0, n).replace(/\s+\S*$/, '') + ' …' : s; }; return '<div class="goog"><p><b>ByteBee</b><br>https://bytebee.tech</p><h3>' + esc(cut(it.title, 60)) + '</h3><p>' + esc(cut(it.description || 'Your Google description shows here.', 158)) + '</p></div>'; }
  return it.format === 'short' ? '<div class="yts">' + cover(it, 1) + '<b>' + esc(it.title) + '</b></div>' : '<div class="ytv">' + cover(it, 1) + '<div><i>B</i><p><b>' + esc(it.title) + '</b><span>ByteBee</span></p></div></div>';
}
function timeline(it) {
  var a = it.format === 'article', sec = sections(it.script, a), w = words(it.script), s = secs(w), goal = { short: [20, 60, '20 to 60 seconds'], video: [300, 480, '5 to 8 minutes'] }[it.format], sh = a ? [] : shotsOf(it.script);
  var state = a ? (w < 700 ? 'Aim for 700 to 1,200 words' : w > 1200 ? 'Longer than 1,200 words' : 'Good length') : s < goal[0] ? 'Aim for ' + goal[2] : s > goal[1] ? 'Longer than ' + goal[2] : 'Good length';
  return '<p class="len"><b>' + (a ? num(w) + ' words' : clock(s)) + '</b>' + (a ? '' : num(w) + ' words spoken') + '<small>' + (w ? state : 'Nothing written yet') + '</small></p>' +
    (sec.length > 1 ? '<ol class="secs">' + sec.map(function (x) { return '<li' + (x.w ? '' : ' class="nil"') + '><span>' + esc(x.name) + '</span><small>' + (a ? x.w + ' words' : x.w ? clock(secs(x.w)) : 'Empty') + '</small><i style="width:' + (w ? x.w / w * 100 : 0) + '%"></i></li>'; }).join('') + '</ol>' : '') +
    (a ? '' : '<div class="checks"><h2>Shot list <small>' + (sh.length ? sh.filter(function (x) { return it.shots.indexOf(x) > -1; }).length + ' of ' + sh.length : '') + '</small></h2>' + (sh.length ? sh.map(function (x) { return tick('shot', x, it.shots.indexOf(x) > -1); }).join('') : '<p class="cm">Use Add shot in the script and the shots collect here.</p>') + '</div>');
}
function grow(t) { if (t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; } }

/* ---------- thumbnail maker ---------- */
function des(it) { var d = {}; try { d = JSON.parse(it.design || '{}'); } catch (e) { } return { style: Thumb.STYLES[d.style] ? d.style : 'slabs', right: !!d.right, zoom: Math.min(3, Math.max(1, +d.zoom || 1)), x: +d.x || 0, y: +d.y || 0 }; }
function setDes(n, slow) { E.it.design = JSON.stringify(Object.assign(des(E.it), n)); paintThumb(); touch(slow ? 800 : 300); }
function paintThumb() { var cv = $('#cv'), it = E && E.it; if (!cv) return; cancelAnimationFrame(paintThumb.f); paintThumb.f = requestAnimationFrame(function () { Thumb.draw(cv, Object.assign(des(it), { format: it.format, words: it.thumb, color: color(it.topic), img: E && E.pic })); }); }
async function startThumb() {
  var e = E, cv = $('#cv'), last = null; paintThumb();
  cv.addEventListener('pointerdown', function (x) { if (!E.pic) return; cv.setPointerCapture(x.pointerId); last = [x.clientX, x.clientY]; });
  cv.addEventListener('pointermove', function (x) { if (!last) return; var d = des(E.it), k = cv.clientWidth / 2, lim = function (v) { return Math.max(-1, Math.min(1, v)); }; var nx = lim(d.x + (x.clientX - last[0]) / k), ny = lim(d.y + (x.clientY - last[1]) / k); last = [x.clientX, x.clientY]; setDes({ x: nx, y: ny }, 1); });
  ['pointerup', 'pointercancel'].forEach(function (n) { cv.addEventListener(n, function () { last = null; }); });
  cv.addEventListener('keydown', function (x) { var m = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05] }[x.key]; if (m && E.pic) { x.preventDefault(); var d = des(E.it); setDes({ x: Math.max(-1, Math.min(1, d.x + m[0])), y: Math.max(-1, Math.min(1, d.y + m[1])) }, 1); } });
  await Thumb.ready(); if (!e.pic && !e.asked) { e.asked = true; var b = await Thumb.kept(e.it.id); if (b) try { e.pic = await Thumb.load(b); } catch (x) { } }
  if (E === e) paintThumb();
}
async function usePic(file) {
  if (!file || !E) return; var e = E;
  try { var i = await Thumb.load(file); if (E !== e) return; e.pic = i; Thumb.keep(e.it.id, file); setDes({ x: 0, y: 0, zoom: 1 }); if ($('#tz')) $('#tz').value = 1; } catch (x) { toast(x.message); }
}
document.addEventListener('paste', function (e) { if (!E || UI.tab !== 'thumb') return; var f = [].find.call(e.clipboardData.files, function (x) { return /^image\//.test(x.type); }); if (f) { e.preventDefault(); usePic(f); } });

/* ---------- saving ---------- */
function say(t, bad) { var s = $('#saved'); if (s) { s.textContent = t; s.classList.toggle('late', !!bad); } }
function touch(ms) { E.dirty = true; say('Saving…'); clearTimeout(E.timer); var e = E; E.timer = setTimeout(function () { push(e); }, ms == null ? 800 : ms); }
function flush() { if (E && E.dirty) { clearTimeout(E.timer); push(E, true); } }
/* One save at a time per item; typing during a save goes into the next one. */
async function push(e, last) {
  if (e.busy) { e.again = true; return e.busy; }
  if (!e.it.title.trim()) { if (last) { e.it.title = 'Untitled'; } else { say('Add a title to save', true); return; } }
  e.dirty = false;
  var run = (async function () {
    await line;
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
async function settle() { await line; if (!E) return; var e = E; clearTimeout(e.timer); if (e.busy) await e.busy; if (e.dirty) await push(e); if (e.dirty) throw new Error('Could not save your last change. Try again in a moment.'); }
addEventListener('pagehide', flush);
addEventListener('beforeunload', function (x) { if (E && (E.dirty || E.busy)) { flush(); x.preventDefault(); } });
var fresh = Date.now(), typing = function () { var a = document.activeElement; return $('#dlg').open || a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && a.value; };
document.addEventListener('visibilitychange', async function () {
  if (document.hidden) { flush(); return; }
  if (Date.now() - fresh < 60000 || (E && (E.dirty || E.busy))) return;
  try {
    await line; var r = await api('refresh'); fresh = Date.now(); if (E && (E.dirty || E.busy)) return;
    Object.assign(S, r); if (E) { var n = find(E.it.id); if (!n) { location.hash = '#/board'; } else if (n.rev !== E.it.rev) { E.it = n; paint(); } else put(E.it); } else if (!typing()) draw(true);
  } catch (e) { if (e.code) trouble(e); }
});
async function copy(t, msg) { if (!t) { toast('Nothing to copy yet.'); return; } try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Your browser blocked copying.'); } }
function download(name, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'bytebee'; };
function insert(t, el) { el.focus(); var p = el.selectionEnd; el.setRangeText(t, p, p, 'end'); el.dispatchEvent(new Event('input', { bubbles: true })); }
async function gone(ids) {
  var ok = [];
  try { for (var k = 0; k < ids.length; k++) { await api('trash', { id: ids[k] }); ok.push(ids[k]); } } catch (e) { trouble(e); }
  S.items = S.items.filter(function (i) { return ok.indexOf(i.id) < 0; }); UI.picked = {};
  if (ok.length) toast(ok.length > 1 ? ok.length + ' deleted' : 'Deleted', 'Undo', async function () { try { for (var k = 0; k < ok.length; k++) put((await api('restore', { id: ok[k] })).item); } catch (e) { trouble(e); } draw(true); });
  return ok.length === ids.length;
}
var chosen = function () { return S.items.filter(function (i) { return UI.picked[i.id]; }); };

/* ---------- actions ---------- */
var A = {
  addgear: function () { gearDialog({}); }, addfilm: function (v) { gearDialog({ t: 'film', slot: v }); }, editgear: function (v) { gearDialog(gear().find(function (g) { return g.k === v; })); },
  own: function (v) { var g = gear().find(function (x) { return x.k === v; }); setGear([slim(g, { s: 'own' })], g.n + ' added to your gear', [slim(g)]); },
  notmine: function (v) { var g = gear().find(function (x) { return x.k === v; }); setGear([slim(g, { s: 'no' })], 'Taken off your gear', [slim(g)]); },
  ownall: function () { var L = gear().filter(function (g) { return g.s === 'ask'; }); setGear(L.map(function (g) { return slim(g, { s: 'own' }); }), L.length + ' added to your gear', L.map(function (g) { return slim(g); })); },
  moreg: function () { UI.moreg = 1; draw(true); }, morea: function () { UI.morea = 1; draw(true); },
  plangear: async function (v, el) {
    var o = UI.gideas[+v], old = repeats(o), ns = o.gs.map(function (g) { return g.n; }), names = ns.length ? ns.join(', ') : 'everything on your gear list'; el.disabled = true;
    var d = { title: o.title, format: o.format, play: o.play, hook: o.hook, topic: o.gs.length === 1 && GTOPIC[o.gs[0].t] || (o.gs.length && o.gs.every(function (g) { return g.t === 'audio'; }) ? 'Audio and wearables' : 'Gadget review') };
    d.notes = 'From your gear: ' + names + '\nIdea: ' + o.title + '\nThe first line is a draft. Change it if it is not true for you.' + o.gs.filter(function (g) { return g.note; }).map(function (g) { return '\nYour note on ' + g.n + ': ' + g.note; }).join('') + (old ? '\n\nAlready posted, so do not show the same things again:\n' + old.list.slice(0, 5).map(function (c) { return c.title + ' ' + urlOf(c); }).join('\n') : '');
    if (o.gs.length) d.review = JSON.stringify({ kind: R.TESTS[o.gs[0].t] ? o.gs[0].t : 'other', items: o.gs.slice(0, 20).map(function (g) { return Object.assign(blank(), { name: g.n, price: g.price || '', from: 'Already had it', state: 'test', since: g.since || '' }); }) });
    d.script = outline(d);
    try { var it = await create(d); draw(true); toast('On your board, script outline ready', 'Open it', function () { location.hash = '#/item/' + it.id; }); } catch (e) { el.disabled = false; trouble(e); }
  },
  new: function () { composer({}); }, newon: function (v) { composer({ date: v }); }, shut: shut, palette: palette, goals: goalsDialog, planweek: planDialog,
  menu: function () { dialog('<div class="menu"><a href="#/gear" data-act="shut">' + ic('gear') + 'My gear</a><a href="#/film" data-act="shut">' + ic('film') + 'Film day</a><a href="#/results" data-act="shut">' + ic('results') + 'Results</a><button data-act="palette">' + ic('search') + 'Search</button><button data-act="planweek">' + ic('calendar') + 'Plan my week</button><button data-act="goals">' + ic('results') + 'Weekly goals</button><button data-act="theme">' + ic('theme') + THEMES[LS.studioTheme || 'auto'] + ' theme</button><button data-act="logout">' + ic('out') + 'Sign out</button></div>', 'low'); },
  theme: function () { var k = Object.keys(THEMES), n = k[(k.indexOf(LS.studioTheme || 'auto') + 1) % 3]; theme(n); draw(true); if ($('#dlg').open) A.menu(); else toast(THEMES[n] + ' theme'); },
  layout: function (v) { LS.studioLayout = UI.layout = v; draw(true); }, sort: function (v) { UI.sort = v; draw(true); }, col: function (v) { UI.col = v; draw(true); }, feed: function (v) { UI.feed = v; if (view !== 'ideas') { location.hash = '#/ideas'; return; } draw(true); }, best: function (v) { UI.best = v; draw(true); },
  useplay: function (v) { composer({ play: v, format: R.PLAYS[v].f, topic: { market: 'Marketplace finds', cheap: 'Marketplace finds', best: 'Buying guide', old: 'Phone review', first: 'Phone review' }[v] || 'Gadget review' }); }, newreview: function () { composer({ topic: 'Gadget review', play: 'single', format: 'video' }); },
  title: function (v, el) { var t = $('#dlg').open ? $('#dlg .big') : $('#sheet .title'); t.value = el.textContent; t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); var m = /\([^)]*\)/.exec(t.value); if (m) t.setSelectionRange(m.index, m.index + m[0].length); },
  onlyhot: function () { UI.hot = !UI.hot; if (view !== 'board') { location.hash = '#/board'; return; } draw(true); }, dropold: function () { S.items.filter(missed).forEach(function (i) { change(i, { due: '' }, 1); }); draw(true); toast('Deadlines removed. The ideas are still on your board.'); },
  clear: function () { UI.hot = false; UI.format = UI.topic = UI.q = ''; draw(true); }, gostage: function (v) { UI.col = v; A.clear(); location.hash = '#/board'; },
  month: function (v) { if (v === '0') UI.month = today().slice(0, 7); else { var d = at(UI.month + '-15'); d.setUTCMonth(d.getUTCMonth() + +v); UI.month = d.toISOString().slice(0, 7); } draw(true); },
  star: function (v) { var i = find(v); change(i, { star: !i.star }); }, advance: function (v) { advance(find(v)); },
  tick: function (v, el) { var i = find(v), t = el.dataset.task; change(i, { done: i.done.concat(t) }); },
  unpick: function () { UI.picked = {}; draw(true); }, bulktrash: async function () { await line; await gone(chosen().map(function (i) { return i.id; })); draw(true); },
  reradar: function () { S.radar = null; draw(true); }, rechannel: function () { S.channel = null; draw(true); },
  newtopic: function (v, el) { var w = document.createElement('span'); w.className = 'nt'; w.innerHTML = '<input maxlength="40" aria-label="Topic name" placeholder="Topic name"><button type="button" class="btn" data-act="addtopic">Add</button>'; el.replaceWith(w); $('input', w).focus(); },
  addtopic: async function (v, el) { var i = $('input', el.parentNode), n = i.value.trim(); if (!n) { i.focus(); return; } try { S.topics = (await api('topic', { name: n })).topics; var f = $('#dlg form'), keep = { title: f.title.value, format: f.format.value, date: f.date.value, play: f.play.value }; composer({ play: keep.play, topic: S.topics.find(function (t) { return t.toLowerCase() === n.toLowerCase(); }), format: keep.format, date: keep.date }); $('#dlg .big').value = keep.title; } catch (e) { trouble(e); } },
  logout: async function () { try { await settle(); await api('logout'); location.hash = ''; location.reload(); } catch (e) { trouble(e); } },
  savestory: async function (v, el) {
    var k = el.dataset.key.split(':'), d, map = { AI: 'AI', Reviews: 'Gadget review', Hardware: 'Gadget review', Gaming: 'Gaming and apps', Opinions: 'Opinion', News: 'Tech news' };
    if (k[0] === 'site') { var a = S.articles.find(function (x) { return x.id === +k[1]; }); d = { title: a.title, topic: a.topics.map(function (x) { return map[x]; }).filter(Boolean)[0] || 'How-to and fixes', notes: 'From the article: ' + (a.url || a.title) }; }
    else { var r = S.radar[+k[1]]; d = r.kind === 'makers' ? { title: r.title, topic: guess(r.title) || 'Gadget review', notes: 'Seen on ' + r.source + '\n' + r.url + '\nMake your own version: your product, your tests, your own title.' } : { title: r.title, topic: FTOPIC[r.kind], keyword: r.kind === 'trends' ? r.title : '', notes: (r.about ? r.about + '\n' : '') + 'Source: ' + r.source + '\n' + (r.url || r.title) + '\nWrite your own title and check the facts with a second source.' }; }
    el.disabled = true;
    if (/^(news|trends)$/.test((S.radar && S.radar[+k[1]] || {}).kind) && k[0] === 'feed') { d.due = plus(today(), 3); d.why = 'In the news now'; }
    try { var it = await create(Object.assign(d, { format: v })); draw(true); toast('Saved to your board', 'Open it', function () { location.hash = '#/item/' + it.id; }); } catch (e) { el.disabled = false; trouble(e); }
  },
  addall: async function (v, el) {
    el.disabled = true; var n = 0;
    try { var vs = S.channel.videos; for (var k = 0; k < vs.length; k++) { var x = vs[k]; if (S.items.some(function (i) { return i.link.indexOf(x.id) > -1; })) continue; await create({ title: x.title, format: x.short ? 'short' : 'video', stage: 'posted', date: x.date, topic: guess(x.title), link: 'https://www.youtube.com/' + (x.short ? 'shorts/' : 'watch?v=') + x.id }); n++; } toast(n + ' videos added. Check the topics.'); } catch (e) { trouble(e); }
    draw(true);
  },
  backup: function () { download('bytebee-studio-' + today() + '.json', new Blob([JSON.stringify({ saved: new Date().toISOString(), topics: S.topics, goals: S.goals, gear: S.gear, items: S.items }, null, 1)], { type: 'application/json' })); toast('Backup downloaded'); },
  prompt: function (v) { prompter(spoken(find(v).script)); },
  /* item page */
  close: function () { location.hash = '#/' + view; }, tab: function (v) { UI.tab = v; pane(); },
  istar: function (v, el) { E.it.star = !E.it.star; el.classList.toggle('on', E.it.star); touch(0); },
  stage: function (v) { var i = E.it; if (v === 'posted' && (!i.date || i.date > today())) { i.date = today(); $('#sheet [name=date]').value = i.date; } i.stage = v; flow(); touch(0); },
  hook: function (v, el) { var t = $('#sheet [name=hook]'); t.value = el.textContent; t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); var m = /\([^)]*\)/.exec(t.value); if (m) t.setSelectionRange(m.index, m.index + m[0].length); },
  lang: async function (v) { try { S.goals = (await api('goals', { goals: { hinglish: +v } })).goals; $$('[data-act=lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); toast(+v ? 'Briefs and hooks use Hinglish' : 'Briefs and hooks use English'); } catch (e) { trouble(e); } },
  /* An untouched outline is replaced. Anything you wrote stays, and the findings go below it. */
  findings: function () {
    var it = E.it, t = R.script(it), b = $('#script'); if (!t) { toast('Fill in the Review tab first.'); return; }
    var clean = !it.script.trim() || it.script.trim() === outline(it).trim() || it.script.trim() === outline(Object.assign({}, it, { hook: '' })).trim(), hook = it.hook || '(say the hook)';
    if (b) { b.value = clean ? (it.format === 'article' ? hook + '\n\n' + t : '[Hook]\n' + hook + '\n\n' + t + '\n\n[End]\nProduct links are in the description. Subscribe to ByteBee for the next one.') : b.value.replace(/\s+$/, '') + '\n\n' + t; b.dispatchEvent(new Event('input', { bubbles: true })); toast('Your findings are in the script'); }
  },
  shelf: function () { var t = R.shelf(E.it), d = $('#sheet [name=description]'); if (!t) { toast('Add product names on the Review tab first.'); return; } if (d.value.indexOf(t) > -1) { toast('They are already there.'); return; } d.value = (d.value.trim() ? d.value.trim() + '\n\n' : '') + t; d.dispatchEvent(new Event('input', { bubbles: true })); toast('Products added. Amazon links carry your tag.'); },
  addprod: function () { E.rv.items.push(blank()); pane(); var n = $$('.prod [data-k=name]'); n[n.length - 1].focus(); },
  delprod: function (v) { var x = E.rv.items.splice(+v, 1)[0]; keepReview(); pane(); if (x.name || x.note) toast('Product removed', 'Undo', function () { if (!E || !E.rv) return; E.rv.items.splice(+v, 0, x); keepReview(); pane(); }); },
  call: function (v, el) { var n = el.closest('.prod'), o = n ? E.rv.items[+n.dataset.n] : E.rv; o.call = o.call === v ? '' : v; keepReview(); $$('[data-act=call]', el.parentNode).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === o.call); }); paintCard(); },
  look: function (v, el) { var q = E.rv.items[+el.closest('.prod').dataset.n].name; if (!q) { toast('Type the product name first.'); return; } window.open({ amazon: 'https://www.amazon.in/s?k=', flipkart: 'https://www.flipkart.com/search?q=', meesho: 'https://www.meesho.com/search?q=', youtube: 'https://www.youtube.com/results?search_query=' }[v] + encodeURIComponent(q + (v === 'youtube' ? ' review' : '')), '_blank', 'noopener'); },
  vcard: function () { $('#vc').toBlob(function (b) { download(slug(E.it.title) + '-verdict.png', b); }, 'image/png'); },
  outline: function () { var t = $('#script'), o = outline(E.it); t.value = t.value.trim() ? t.value.replace(/\s+$/, '') + '\n\n' + o : o; t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); t.setSelectionRange(0, 0); t.scrollTop = 0; },
  shot: function () { var t = $('#script'); insert((t.selectionEnd && t.value[t.selectionEnd - 1] !== '\n' ? '\n' : '') + '[Shot: ]\n', t); t.setSelectionRange(t.selectionEnd - 2, t.selectionEnd - 2); },
  trash: async function () { var id = E.it.id; try { await settle(); } catch (e) { trouble(e); return; } if (await gone([id])) { location.hash = '#/' + view; draw(true); } },
  dup: async function () { try { await settle(); var it = await create(Object.assign({}, E.it, { id: 0, title: E.it.title.slice(0, 190) + ' (copy)', stage: 'idea', date: '', link: '', done: [], shots: [], star: false, due: '' })); location.hash = '#/item/' + it.id; toast('Copy made'); } catch (e) { trouble(e); } },
  shorts: async function (v, el) {
    var it = E.it, kids = S.items.filter(function (i) { return i.parent === it.id; }).length, n = kids ? 1 : 3; el.disabled = true;
    try { await settle(); for (var k = 1; k <= n; k++) await create({ title: 'Short ' + (kids + k) + ': ' + it.title, format: 'short', topic: it.topic, keyword: it.keyword, parent: it.id }); toast(n > 1 ? '3 Shorts added to Ideas' : 'Short added to Ideas'); } catch (e) { trouble(e); } if (E && E.it === it) pane();
  },
  toarticle: async function (v, el) { var it = E.it; el.disabled = true; try { await settle(); var a = await create({ title: it.title, format: 'article', topic: it.topic, keyword: it.keyword, hook: it.hook, notes: 'Goes with the video: ' + it.title + (it.link ? '\n' + it.link : '') }); location.hash = '#/item/' + a.id; } catch (e) { el.disabled = false; trouble(e); } },
  draft: async function (v, el) { el.disabled = true; try { await settle(); var r = await api('draft', { id: E.it.id }); S.articles = r.articles; E.it.article = r.item.article; E.it.rev = r.item.rev; pane(); toast('Draft made in WordPress. It is not public.'); } catch (e) { el.disabled = false; trouble(e); } },
  copypost: function () { var i = E.it; copy([i.title, i.description, i.tags].filter(Boolean).join('\n\n'), 'Copied'); }, copyone: function (v) { copy(E.it[v], 'Copied'); },
  chapters: function () {
    var t = 0, L = sections(E.it.script).filter(function (x) { return x.w; }).map(function (x) { var l = clock(t) + ' ' + x.name; t += Math.max(1, secs(x.w)); return l; });
    if (L.length < 3) { toast('YouTube needs at least 3 chapters. Add section names to the script first.'); return; }
    var d = $('#sheet [name=description]'); d.value = (d.value.trim() ? d.value.trim() + '\n\n' : '') + L.join('\n'); d.dispatchEvent(new Event('input', { bubbles: true })); toast('Times are estimates. Fix them after editing.');
  },
  brief: function () {
    var i = E.it, L = function (n, x) { return x ? n + ': ' + x + '\n' : ''; };
    copy('Write the ' + (i.format === 'article' ? 'article' : 'script') + ' for this ByteBee ' + FORMATS[i.format].toLowerCase() + '.\n\n' + L('Title', i.title) + L('Topic', i.topic) + L('Search phrase', i.keyword) + L('Hook', i.hook) + (R.is(i.topic) ? L('Review format', i.play && R.PLAYS[i.play] ? R.PLAYS[i.play].name + '. Sections: ' + R.PLAYS[i.play].plan.join(' / ') : '') + L('\nMy own test notes, use only these for hands-on claims', R.script(Object.assign({}, i, { format: 'video' }))) : '') + L('Posting day', i.date) + L('Time-sensitive until', i.due ? i.due + (i.why ? ' (' + i.why + ')' : '') : '') + L('Notes and sources', i.notes) + (i.script ? '\nWhat I have so far:\n' + i.script + '\n' : '') +
      (i.format !== 'article' && S.goals.hinglish ? '\nSpoken Hinglish in Roman letters, the way ByteBee talks on YouTube. Title, description and tags in English. ' : '\nPlain English for people in India. ') + (i.format === 'short' ? 'Under 60 seconds spoken, about 130 words. ' : i.format === 'video' ? '5 to 8 minutes spoken. ' : '700 to 1,200 words with sources. ') + (i.format === 'article' ? '' : 'Put section names on their own line in [square brackets] and shots as [Shot: what to film]. ') + 'Check facts and prices today. Do not invent tests or hands-on claims. Also give me 3 titles, thumbnail words, a description and tags.', 'Brief copied. Paste it into your ByteBee project chat.');
  },
  prompter: function () { var t = spoken(E.it.script); t ? prompter(t) : toast('Write the script first.'); },
  tstyle: function (v) { setDes({ style: v }); $$('[data-act=tstyle]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); },
  tside: function (v) { setDes({ right: v === 'right' }); $$('[data-act=tside]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); }); },
  tclear: function () { E.pic = null; Thumb.keep(E.it.id, null); paintThumb(); },
  tdown: function () { var n = slug(E.it.title), f = E.it.format; $('#cv').toBlob(function (b) { download(n + (f === 'short' ? '-cover' : '-thumbnail') + '.jpg', b); }, 'image/jpeg', .92); },
  tsave: async function (v, el) {
    var cv = $('#cv'), s = document.createElement('canvas'), k = 480 / Math.max(cv.width, cv.height), e = E; s.width = cv.width * k; s.height = cv.height * k; var x = s.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 0, s.width, s.height); el.disabled = true;
    try { await settle(); var r = await api('cover', { id: e.it.id, jpeg: s.toDataURL('image/jpeg', .82).split(',')[1] }); e.it.cover = r.item.cover; e.it.rev = r.item.rev; toast('Cover saved. It shows on your board now.'); } catch (y) { trouble(y); } el.disabled = false;
  }
};
document.addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (b && A[b.dataset.act]) A[b.dataset.act](b.dataset.v, b); });
document.addEventListener('input', function (e) {
  var t = e.target, d = t.dataset, flip = function (a, x) { a = a.filter(function (y) { return y !== x; }); return t.checked ? a.concat(x) : a; };
  if (d.ui) { UI[d.ui] = t.value; var q = d.ui === 'q', p = q && t.selectionStart; draw(true); if (q) { var n = $('[data-ui="q"]'); n.focus(); n.setSelectionRange(p, p); } return; }
  if (d.web != null) { if (t.checked) LS.removeItem('studioNoWeb'); else LS.studioNoWeb = 1; draw(true); return; }
  if (d.pick) { if (d.pick === 'all') shown().forEach(function (i) { UI.picked[i.id] = t.checked; }); else UI.picked[d.pick] = t.checked; draw(true); return; }
  if (d.id && (d.shot || d.task)) { var it = find(d.id); change(it, d.shot ? { shots: flip(it.shots, d.shot) } : { done: flip(it.done, d.task) }); return; }
  if (t.closest('[data-form="new"]')) { if (/^(topic|play|format)$/.test(t.name)) cplay(); else if (t.name === 'title') cseen(); return; }
  if (t.closest('[data-form="gear"]')) { if (t.name === 't') $('#dlg .slot').hidden = t.value !== 'film'; return; }
  if (!E || !t.closest('[data-form="item"]')) return;
  if (d.r) { setReview(t); return; }
  if (d.task) { E.it.done = flip(E.it.done, d.task); flow(); var o = $$('#flow [data-task]').find(function (x) { return x.dataset.task === d.task; }); if (o) o.focus(); touch(200); return; }
  if (d.shot) { E.it.shots = flip(E.it.shots, d.shot); live(); touch(200); return; }
  if (t.id === 'tz') { setDes({ zoom: +t.value }, 1); return; }
  if (t.id === 'pic') { usePic(t.files[0]); return; }
  if (!t.name) return;
  E.it[t.name] = t.name === 'parent' ? +t.value : t.name === 'title' ? t.value.replace(/\n/g, ' ') : t.value;
  if (t.name === 'title') grow(t);
  if (t.name === 'format') { if (stagesFor(t.value).indexOf(E.it.stage) < 0) E.it.stage = 'script'; if (t.value !== 'short') E.it.parent = 0; paint(); }
  if (t.name === 'topic') { if (UI.tab === 'review' && !R.is(t.value)) UI.tab = 'plan'; paint(); $('#sheet [name=topic]').focus(); }
  if (t.name === 'play') { flow(); pane(); $('#pane [name=play]').focus(); }
  if (t.name === 'thumb' || t.name === 'topic') paintThumb();
  live(); touch();
});
document.addEventListener('change', function (e) {
  var t = e.target, d = t.dataset, v = t.value;
  if (d.state) { var di = find(d.id), dr = R.read(di); dr.items[+d.state].state = v; if (v === 'test' && !dr.items[+d.state].since) dr.items[+d.state].since = today(); change(di, { review: JSON.stringify(dr) }); return; }
  if (d.set) { var it = find(d.id), o = {}; o[d.set] = v; change(it, o); return; }
  if (d.bulk && v) { var skip = 0; chosen().forEach(function (i) { var o = {}; o[d.bulk] = v; if (d.bulk === 'stage' && stagesFor(i.format).indexOf(v) < 0) skip++; else change(i, o, 1); }); draw(true); toast(skip ? skip + (skip > 1 ? ' articles skip' : ' article skips') + ' that step.' : 'Changed'); }
  if (t.name === 'keyword' && E && UI.tab === 'plan') { var h = $('.hooks'); if (h) h.innerHTML = hooks(E.it).map(function (x) { return '<button type="button" data-act="hook">' + esc(x) + '</button>'; }).join(''); }
});
document.addEventListener('submit', async function (e) {
  var f = e.target, k = f.dataset.form, b = e.submitter; if (!k) return; e.preventDefault(); if (k === 'item') return;
  if (b) b.disabled = true;
  try {
    if (k === 'goals') { S.goals = (await api('goals', { goals: { video: +f.video.value, short: +f.short.value, article: +f.article.value, reviews: +f.reviews.value } })).goals; shut(); draw(true); }
    if (k === 'gear') {
      var q = f.elements, known = gear().find(function (g) { return g.k === f.dataset.k; }), more = b && b.value === 'more', film = q.t.value === 'film', rec = { k: f.dataset.k || 'my' + Date.now().toString(36), n: q.n.value, t: q.t.value, slot: film ? q.slot.value : '', price: q.price.value, since: q.since.value, note: q.note.value, s: known && known.s !== 'no' ? known.s : 'own' };
      await saveGear([rec]); draw(true); if (more) { gearDialog({ t: rec.t, slot: rec.slot }); toast('Saved. Add the next one.'); } else { shut(); toast('Saved'); } return;
    }
    if (k === 'plan') { var n = 0; $$('select', f).forEach(function (s) { if (s.value) { n++; change(find(s.name.slice(1)), { date: s.value }, 1); } }); shut(); draw(true); await line; toast(n ? n + ' added to your calendar' : 'Nothing added'); }
    if (k === 'new') {
      var d = { title: f.elements.title.value, format: f.elements.format.value, topic: f.elements.topic.value || '', date: f.elements.date.value, due: f.elements.due.value, play: R.is(f.elements.topic.value) ? f.elements.play.value : '' }, again = b && b.value === 'more'; LS.studioFormat = d.format;
      if (f.elements.outline.checked) d.script = outline(Object.assign({ hook: '' }, d));
      var it = await create(d); draw(true); if (again) { f.elements.title.value = ''; f.elements.title.focus(); toast('Saved. Add the next one.'); b.disabled = false; } else { shut(); location.hash = '#/item/' + it.id; }
    }
  } catch (x) { if (b) b.disabled = false; trouble(x); }
});
document.addEventListener('keydown', function (e) {
  var t = e.target, field = /INPUT|TEXTAREA|SELECT/.test(t.tagName), d = $('#dlg').open;
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (!$('.prompter')) palette(); return; }
  if (e.key === 'Enter' && t.name === 'title' && E && t.closest('.sheet')) { e.preventDefault(); t.blur(); }
  if (e.key === 'Enter' && t.closest('.nt')) { e.preventDefault(); A.addtopic('', $('.nt button')); }
  if (d || $('.prompter')) return;
  if (e.key === 'Escape' && E) { A.close(); return; }
  if (field || E || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'n') { e.preventDefault(); composer({}); } else if (e.key === '/') { e.preventDefault(); palette(); } else if (+e.key >= 1 && +e.key <= 8) location.hash = '#/' + Object.keys(VIEWS)[+e.key - 1];
});

/* Drag a card to another stage, or a calendar entry to another day. */
var drag = 0, over = function (e) { return e.target.closest && e.target.closest('[data-stage],[data-date]'); };
document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[draggable][data-id]'); drag = c ? +c.dataset.id : 0; if (drag) { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); document.body.classList.add('dragging'); } });
document.addEventListener('dragover', function (e) { var z = drag && over(e); $$('.drop').forEach(function (d) { if (d !== z) d.classList.remove('drop'); }); if (z) { e.preventDefault(); z.classList.add('drop'); } });
document.addEventListener('dragend', function () { drag = 0; document.body.classList.remove('dragging'); $$('.drop').forEach(function (d) { d.classList.remove('drop'); }); });
document.addEventListener('drop', function (e) {
  var z = over(e), it = find(drag); if (!z || !it) return; e.preventDefault(); drag = 0; document.body.classList.remove('dragging'); z.classList.remove('drop');
  if (z.dataset.date != null) { if (it.date !== z.dataset.date) change(it, { date: z.dataset.date }); return; }
  var s = z.dataset.stage; if (stagesFor(it.format).indexOf(s) < 0) { toast('Articles skip this step.'); return; }
  if (s !== it.stage) change(it, { stage: s });
});

/* ---------- teleprompter ---------- */
function prompter(text) {
  var p = document.createElement('div'), on = false, pos = 0, last = 0, lock = null, speed = +LS.studioSpeed || 140, size = +LS.studioSize || 52, flip = false;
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
  p.addEventListener('input', function (e) { if (e.target.dataset.p === 'speed') LS.studioSpeed = speed = +e.target.value; else { LS.studioSize = size = +e.target.value; look(); } });
  look(); state(false); go.focus();
}

route();
})();
