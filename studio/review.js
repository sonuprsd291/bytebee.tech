/* ByteBee Studio: what the app knows about reviews. Formats come from studying what works on
   Mrwhosetheboss, Beebom, TechWiser, Sillycorns, Trakin Tech and Geekyranjit (YouTube, 1 January 2027). */
window.Review = (function () {
'use strict';
var TOPICS = ['Phone review', 'Laptop review', 'Gadget review', 'Audio and wearables', 'Marketplace finds', 'Buying guide'];

/* In hooks and titles {x} is the product or search phrase. Words in (brackets) are for the owner to fill in. */
var PLAYS = {
  single: { name: 'Full review', f: 'video', line: 'One product, every test that matters, a clear answer.', seen: 'Beebom, OPPO Enco X4 review: 185K in 6 minutes. ByteBee, ₹700 iPhone case: 21K, your best long video.',
    plan: ['What it is and what I paid', 'Design and what is in the box', 'The main test', 'Daily use', 'What I did not like', 'Who should buy it, and who should not', 'Verdict'],
    titles: ['I bought {x}. Is it worth it?', '{x} review: the good, the bad, the price', 'Do not buy {x} before you see this'],
    hooks: ['I paid (price) for {x}. Here is the one thing nobody mentions.', 'Is {x} worth the money? Short answer first: (yes or no).'],
    hi: ['Maine (price) dekar {x} khareeda. Ek baat koi nahi bata raha.', '{x} lena chahiye ya nahi? Pehle seedha jawab: (haan ya nahi).'], shots: ['{x} in hand, close-up', 'Everything from the box', 'The main test, start to finish', '{x} in daily use'] },
  days: { name: 'After weeks of use', f: 'video', line: 'What changed after the first week. No spec reading.', seen: 'TechWiser, 30-day review: 911K, built as 4 pros and 2 cons.',
    plan: ['How long I used it, and its price today', 'What is still good', 'What got worse', 'Battery now', 'Two real problems', 'What a repair costs', 'Should you buy it today?'],
    titles: ['{x} after (number) days: what nobody tells you', '{x}: (number) good things, (number) bad things', 'I used {x} for a month. Would I buy it again?'],
    hooks: ['I used {x} for (number) days. This is what changed my mind.', 'The first-day reviews of {x} missed this.'],
    hi: ['(number) din {x} use kiya. Ab asli baat batata hoon.', 'Pehle din ke review mein ye problem dikhti hi nahi.'], shots: ['Wear and scratches, close-up', 'Battery screen showing hours used', 'The problem happening on camera'] },
  cheap: { name: 'I tested many cheap gadgets', f: 'video', line: 'Several low-price products, one chapter each, one winner.', seen: 'TechWiser, 15+ gadgets under ₹1,000: 1M. Sillycorns, 10 most value gadgets: 752K.',
    plan: ['The challenge and the budget', 'Gadget 1', 'Gadget 2', 'Gadget 3', 'Gadget 4', 'Gadget 5', 'The winner', 'The one to avoid'], many: 5,
    titles: ['I tested (number) gadgets under (price). Only (number) are worth it', 'Viral gadgets under (price): useful or waste?', '(number) cheap gadgets I would buy again'],
    hooks: ['I spent (price) on (number) viral gadgets. One of them should not be sold at all.', '(number) gadgets, all under (price). Only one stays on my desk.'],
    hi: ['(number) viral gadgets, sab (price) ke andar. Ek toh bikna hi nahi chahiye.', 'Inme se sirf ek gadget main dobara khareedunga.'], shots: ['All products on the table, top view', 'Each gadget working, one clip each', 'Winner and worst side by side'] },
  ladder: { name: 'Cheap vs expensive', f: 'video', line: 'The same product at rising prices, until paying more stops helping.', seen: 'TechWiser, headphones from ₹1,000 to ₹60,000: 657K.',
    plan: ['The question: where should you stop paying?', 'The cheapest', 'The middle one', 'The expensive one', 'Same test on all of them', 'Where extra money stops helping', 'What I would buy'], many: 3,
    titles: ['(price) vs (price) {x}: can you tell the difference?', 'I tried {x} from (price) to (price)', 'How much should you spend on {x}?'],
    hooks: ['One costs (price). The other costs (price). Guess which one won.', 'After (price), you are paying for the name. Let me show you.'],
    hi: ['Ek (price) ka, doosra (price) ka. Kaun jeeta, guess karo.', '(price) ke baad aap sirf brand ka paisa de rahe ho.'], shots: ['All of them in a line, cheap to expensive', 'The same test on each, same angle', 'Price tags beside each product'] },
  versus: { name: 'This or that', f: 'video', line: 'Two products at the same price, same tests, one pick.', seen: 'A Short comparing boAt, Noise and JBL under ₹5,000: 545K.',
    plan: ['The two, and their prices today', 'Design', 'Test 1', 'Test 2', 'Test 3', 'Where each one wins', 'My pick'], many: 2,
    titles: ['{x} vs (other product): one clear winner', '(product) or (product) under (price)?', 'Do not choose between {x} and (other product) before this'],
    hooks: ['Same price, two very different products. Pick the wrong one and you will feel it every day.', '{x} or (other product)? The answer depends on one thing.'],
    hi: ['Same price, lekin difference bahut bada hai.', '{x} ya (other product)? Jawab ek cheez par depend karta hai.'], shots: ['Both side by side', 'The same test on both', 'Winner picked up'] },
  market: { name: 'Listing vs reality', f: 'video', line: 'What Amazon, Flipkart or Meesho showed, and what arrived.', seen: 'ByteBee, 6 Meesho gadgets: 1.4K. TechWiser, 15+ viral gadgets: 1M.',
    plan: ['What the listing promised', 'What arrived', 'Does it do the one job?', 'The price trick on the page', 'Returns and warranty', 'Worth it or waste?'], many: 3,
    titles: ['I ordered viral gadgets from (Meesho, Amazon or Flipkart). This is what came', 'Same gadget: Amazon vs Meesho. Which one is real?', '(number) star rating, but is it any good?'],
    hooks: ['This is the photo on the listing. This is what I got.', 'It has (number) reviews. I do not think those people used it.'],
    hi: ['Listing mein ye tha. Ghar ye aaya.', 'Rating toh (number) star hai. Lekin sach kuch aur hai.'], shots: ['Listing on the phone screen', 'Parcel opened in one take', 'Photo on the listing beside the real thing'] },
  truth: { name: 'Is it a scam?', f: 'video', line: 'One claim, checked properly. Say only what you can show.', seen: 'TechWiser, online chargers: a claim tested on camera. Mrwhosetheboss, cheap tech tested: 5.7M.',
    plan: ['The claim', 'How I checked it', 'What I found', 'What the seller or brand says', 'How to check yours at home', 'What to buy instead'],
    titles: ['Is {x} a scam? I checked', 'The truth about {x}', 'Your {x} may not be what the box says'],
    hooks: ['The box says (claim). I measured it.', 'Check this on your {x} tonight. It takes ten seconds.'],
    hi: ['Box par likha hai (claim). Maine check kiya.', 'Aaj raat apna {x} check karo. Das second lagenge.'], shots: ['The claim on the box', 'The measurement, readable on screen', 'How to check at home'] },
  best: { name: 'Best under a price', f: 'video', line: 'Picks for real people at one budget, and one to avoid.', seen: 'Trakin Tech, top 5 phones under ₹40,000: 657K. Sillycorns, the only phone under ₹20K: 352K.',
    plan: ['What matters at this price', 'Best for most people', 'Best for camera', 'Best for gaming', 'Best for battery', 'Stretch your budget for this', 'The one to avoid'], many: 4,
    titles: ['The only {x} to buy under (price)', 'Best {x} under (price) in (month)', 'Before you spend (price) on {x}, watch this'],
    hooks: ['If you have (price), buy this one and stop searching.', 'Four picks under (price), and one that everyone recommends but I do not.'],
    hi: ['(price) ka budget hai? Bas ye lo, search band karo.', 'Sab ye recommend karte hain. Main nahi karunga, aur reason ye hai.'], shots: ['Each pick with its price on screen', 'The winning feature of each pick'] },
  old: { name: 'Old phone, new price', f: 'video', line: 'Last year\'s product on a big discount. Deal or trap?', seen: 'Sillycorns, old phones to buy before they are gone: 571K in 13 days. S25 Ultra at ₹80K: 649K.',
    plan: ['Price at launch and price today', 'What still feels new', 'What feels old', 'Updates left', 'Battery and repair', 'What the same money buys new', 'Buy or skip'],
    titles: ['{x} at (price): deal or trap?', 'Should you buy {x} in 2027?', 'The old phone that beats new ones at (price)'],
    hooks: ['This launched at (price). Today it is (price). There is a reason.', 'For (price), {x} beats most new phones. Except in one thing.'],
    hi: ['Launch par (price), aaj (price). Iske peeche reason hai.', '(price) mein {x} naye phones se better hai. Bas ek cheez chhod kar.'], shots: ['Price page today', 'Old and new side by side', 'Software update screen'] },
  first: { name: 'First look', f: 'video', line: 'Launch week. What is new, the price, who should wait.', seen: 'Trakin Tech, Motorola Signature 27 first look: 2.9M. Fast, but you need the product early.',
    plan: ['Price and sale date', 'In the box', 'What is new', 'First camera shots', 'What I still have to test', 'Buy now or wait?'],
    titles: ['{x} first look: buy now or wait?', '{x} is here. What is new, and what is missing'],
    hooks: ['{x} starts at (price). Two things surprised me, one did not.', 'Do not order {x} on day one before you know this.'],
    hi: ['{x} ka price (price) se start. Do cheezein acchi, ek nahi.', 'Pehle din order mat karna, pehle ye dekho.'], shots: ['Box opening', 'All sides of it', 'First photos from it'] },
  wow: { name: 'One gadget, one wow', f: 'short', line: 'One product doing one surprising thing. Show it in the first second.', seen: 'Beebom, this gadget should be illegal: 3.1M. ByteBee, Cyberstud X8 earbuds at ₹899: 15K, your best Short.',
    plan: ['The wow moment', 'What it is and the price', 'The catch', 'Worth it or not'],
    titles: ['This (price) gadget should cost more', 'I did not expect this from a (price) gadget', '{x}: genius or useless?'],
    hooks: ['Watch what this (price) gadget does.', 'I thought {x} was fake. Then I tried it.'],
    hi: ['Ye (price) ka gadget kya karta hai, dekho.', 'Mujhe laga {x} fake hai. Phir maine try kiya.'], shots: ['The wow moment, no intro', 'Price on screen', 'The catch, close-up'] },
  three: { name: '3 gadgets under a price', f: 'short', line: 'Three quick picks with the price on screen.', seen: 'Shorts on gifts around ₹1,000: 721K, and 3 budget gadgets around ₹1,000: 523K.',
    plan: ['Number 3', 'Number 2', 'Number 1', 'Which one to buy first'], many: 3,
    titles: ['3 gadgets under (price) you will use daily', '3 (place) gadgets under (price)', 'Best gifts under (price)'],
    hooks: ['Three gadgets under (price). The last one is the best.', 'Number one costs less than a pizza.'],
    hi: ['Teen gadgets, (price) ke andar. Last wala best hai.', 'Number one pizza se bhi sasta hai.'], shots: ['Gadget 3 in use', 'Gadget 2 in use', 'Gadget 1 in use'] },
  quick: { name: 'Worth it or waste?', f: 'short', line: 'One product, one test, one verdict in 40 seconds.', seen: 'ByteBee, Dubstep Bassline speaker: 8.5K. Triggr Roar 12: 7.5K.',
    plan: ['Price and promise', 'The test', 'One good, one bad', 'Worth it or waste'],
    titles: ['{x}: worth it or waste?', '{x} at (price), honest answer', 'I tested {x} so you do not have to'],
    hooks: ['{x} at (price). Worth it or waste? Forty seconds.', 'One test will tell you if {x} is any good.'],
    hi: ['{x}, (price) mein. Worth it ya waste? 40 second mein jawab.', 'Ek test se pata chal jayega {x} kaisa hai.'], shots: ['{x} in hand', 'The test in one take', 'Verdict to camera'] }
};
var MARKET = ['Looks like the listing photos', 'Price history|Was the big MRP ever real?', 'Packing and delivery time', 'Brand, seller and warranty|Who do you call if it breaks?', 'Reviews look genuine|Same words, same dates, photos that do not match'];
var TESTS = {
  phone: ['Phone', 'Battery|Hours of screen time from 100 to 0', 'Charging|Minutes from 0 to 100 with the box charger', 'Camera in daylight', 'Camera at night', 'Selfie and video', 'Gaming and heat|30 minutes of one game, then feel the back', 'Screen in sunlight', 'Speaker and calls', 'Network and Wi-Fi', 'Ads and extra apps|Count them on first start', 'Updates promised|Years, from the official page', 'In the box'],
  laptop: ['Laptop', 'Battery|Hours of video at half brightness', 'Charging time and charger weight', 'Screen brightness and colour', 'Keyboard and trackpad', 'Speed in daily work|20 browser tabs and a video call', 'Heat and fan noise', 'Gaming or editing|Name the game or app and the result', 'Webcam and mic', 'Speakers', 'Ports', 'Upgrades|Can RAM and storage be changed?'],
  audio: ['Earbuds, headphones, speaker', 'Sound|Same three songs every time', 'Bass and loudness', 'Mic on a noisy road|Record a call', 'Noise cancelling|Fan, traffic, metro', 'Battery|Hours at half volume', 'Comfort after one hour', 'Delay in games and video', 'Range|Steps before it cuts', 'App and controls', 'Build and water rating'],
  watch: ['Watch or band', 'Heart rate|Against a finger oximeter', 'Steps|Count 500 yourself', 'Sleep tracking', 'Battery|Days of normal use', 'Screen in sunlight', 'Calls and notifications', 'App', 'Strap comfort'],
  charge: ['Charger, cable, power bank', 'Real charging speed|Minutes from 20 to 80', 'Heat after 30 minutes', 'Label against reality|Watts or mAh measured', 'Works with which phones', 'BIS mark|Number on the product, checked in BIS Care', 'Cable length and strength', 'Data speed'],
  gaming: ['Controller and gaming gear', 'Delay in a real game', 'Buttons and sticks|Drift, clicks, feel', 'Works with Android, iPhone, PC', 'Battery', 'Comfort after one hour', 'Connection|Drops in an hour', 'Software'],
  home: ['Home, desk or car gadget', 'Does the one job it promises', 'Set-up time', 'Battery or power use', 'Noise', 'Build and edges', 'Cleaning', 'Safety|Heat, sparks, sharp parts', 'Still using it after a week'],
  cover: ['Case, mount, accessory', 'Fit|Buttons, ports, camera edge', 'Grip and weight', 'Protection', 'Marks and yellowing', 'Magnet strength', 'Look after a week'],
  other: ['Something else', 'Does the one job it promises', 'Ease of use', 'Build', 'Battery or power use', 'Against a cheaper one', 'Still using it after a week']
};
var split = function (t) { t = t.split('|'); return { name: t[0], how: t[1] || '' }; };
var tests = function (k, market) { return TESTS[k].slice(1).concat(market ? MARKET : []).map(split); };
var kindFor = { 'Phone review': 'phone', 'Laptop review': 'laptop', 'Audio and wearables': 'audio', 'Buying guide': 'phone' };
var FROM = ['', 'Amazon', 'Flipkart', 'Meesho', 'Other website', 'Shop', 'Brand sent it', 'Borrowed', 'Already had it'];
var STATE = { want: 'To buy', way: 'On the way', test: 'Testing', done: 'Tested' };
var CALL = { yes: 'Worth it', ok: 'Only on sale', no: 'Skip' };
var is = function (topic) { return TOPICS.indexOf(topic) > -1 || /review/i.test(topic || ''); };

/* The review notes of an item, always complete and safe to draw. */
function read(it) {
  var r = {}; try { r = JSON.parse(it.review || '{}') || {}; } catch (e) { }
  var s = function (v, n) { return typeof v === 'string' ? v.slice(0, n) : ''; }, day = function (v) { return /^\d{4}-\d\d-\d\d$/.test(v) ? v : ''; };
  return { kind: TESTS[r.kind] ? r.kind : kindFor[it.topic] || 'home', pros: s(r.pros, 2000), cons: s(r.cons, 2000), buy: s(r.buy, 600), skip: s(r.skip, 600), line: s(r.line, 300), call: CALL[r.call] ? r.call : '',
    items: (Array.isArray(r.items) ? r.items : []).slice(0, 20).map(function (p) {
      p = p || {}; var t = {}; Object.keys(p.t || {}).slice(0, 40).forEach(function (k) { if (typeof p.t[k] === 'string' && p.t[k]) t[k.slice(0, 80)] = p.t[k].slice(0, 300); });
      return { name: s(p.name, 120), price: s(p.price, 12), from: FROM.indexOf(p.from) > 0 ? p.from : '', state: STATE[p.state] ? p.state : 'want', since: day(p.since), back: day(p.back), link: /^https:\/\//.test(p.link) ? s(p.link, 500) : '', note: s(p.note, 600), call: CALL[p.call] ? p.call : '', t: t };
    }) };
}
var rupee = function (p) { var n = String(p || '').replace(/[^\d]/g, ''); return n ? '₹' + (+n).toLocaleString('en-IN') : ''; };
/* Amazon links get ByteBee's tag, every other link stays as it is. */
function link(u) { try { var x = new URL(u); if (/(^|\.)amazon\.in$/.test(x.hostname)) x.searchParams.set('tag', 'bytebee05-21'); return x.href; } catch (e) { return u; } }
function fill(t, it) { var r = read(it), x = (r.items[0] && r.items[0].name) || it.keyword || '(product)', p = r.items.length === 1 && rupee(r.items[0].price); t = t.split('{x}').join(x.replace(/[?.!]+$/, '')); if (p && (t.match(/\(price\)/g) || []).length === 1) t = t.replace('(price)', p); return t.charAt(0).toUpperCase() + t.slice(1); }
var lines = function (s) { return s.split('\n').map(function (x) { return x.replace(/^[-*•\s]+/, '').trim(); }).filter(Boolean); };

/* Findings become script sections, in the order a viewer wants them. */
function script(it) {
  var r = read(it), out = [], a = it.format === 'article', add = function (h, t) { if (t) out.push((a ? '## ' + h : '[' + h + ']') + '\n' + t); }, list = function (s) { return lines(s).map(function (x) { return a ? '- ' + x : x; }).join('\n'); };
  r.items.forEach(function (p, n) {
    var body = [p.note].concat(Object.keys(p.t).map(function (k) { return k + ': ' + p.t[k]; })).filter(Boolean), head = (p.name || 'Product ' + (n + 1)) + (p.price ? ', ' + rupee(p.price) : '');
    if (p.from === 'Brand sent it') body.unshift('The brand sent this to me.');
    if (p.call && r.items.length > 1) body.push('Verdict: ' + CALL[p.call] + '.');
    add(head, body.join('\n') || (p.name ? '(what happened)' : ''));
  });
  add('What I liked', list(r.pros)); add('What I did not like', list(r.cons)); add('Who should buy it', r.buy); add('Who should skip it', r.skip);
  add('Verdict', [r.call && CALL[r.call] + '.', r.line].filter(Boolean).join(' '));
  return out.join('\n\n');
}
/* For the description box under the video. */
function shelf(it) {
  var r = read(it), got = r.items.filter(function (p) { return p.name; }); if (!got.length) return '';
  var t = 'Products in this video\n' + got.map(function (p) { return p.name + (p.link ? ': ' + link(p.link) : ''); }).join('\n');
  if (got.some(function (p) { return /amazon\.in/.test(p.link); })) t += '\n\nAs an Amazon Associate ByteBee earns from qualifying purchases.';
  var sent = got.filter(function (p) { return p.from === 'Brand sent it'; }); if (sent.length) t += '\n\nSent by the brand for review: ' + sent.map(function (p) { return p.name; }).join(', ') + '.';
  return t;
}
return { TOPICS: TOPICS, PLAYS: PLAYS, TESTS: TESTS, FROM: FROM, STATE: STATE, CALL: CALL, is: is, read: read, tests: tests, rupee: rupee, link: link, fill: fill, script: script, shelf: shelf };
})();
