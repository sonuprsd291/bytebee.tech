# ByteBee daily publishing rules

ByteBee (bytebee.tech) is a gadget-news site for readers in India. The owner asked for **8 to 9 articles a day when there is relevant news, a launch or something important in tech** (1 January 2027; before that, 4 to 5). On a quiet day, 4 to 5 is right. Each day's articles are written that same day, not in bulk.


## Owner's standing rules (31 December 2026)

- **Spend no money.** No paid tools, ads, domains, links or services. In the Hub, never use `fetchMissing` in seo_keyword_volumes or `check_live_positions`: both can use paid credit. Read any other tool's description for a cost before using it.
- Website content may be updated without asking again. Ask the owner only for facts you need. Ask first before anything that can't be undone.

## The day (IST)

| Slot | What | Written by | How |
|---|---|---|---|
| 8:00 AM | Trending news | Morning run | publish or schedule |
| 9:30 AM | Second news story, only if one qualifies | Morning run | `status: future` |
| 11:00 AM | Evergreen guide | Morning run | `status: future` |
| 1:00 PM | News, only if one qualifies | Midday run | publish when ready |
| 2:00 PM | Evergreen guide, buying guide or comparison | Morning run | `status: future` |
| 3:30 PM | News, only if one qualifies | Midday run | `status: future` |
| 5:00 PM | News if one qualifies, else evergreen or an opinion | Morning run | `status: future` |
| 6:45 PM | News, only if one qualifies | Evening run | publish when ready |
| 8:00 PM | Trending news from the day | Evening run | `status: future` |

- **Mix:** 2 or 3 evergreen, the rest news. Never more than 9 a day, and at most 3 posts a day in the same main topic. On a launch day, one post per phone that matters in India, plus updates to the posts already live. Each run, look at the topic counts on the homepage and favour the smallest: every topic (AI, Android, Apple, Gaming, Hardware, Internet, Opinions, Reviews, Windows) gets something each week. At most 2 opinions a week, labelled as ByteBee's view.
- **Quality comes before the number.** The extra slots exist for news, never for filler: if only 3 good, verifiable articles exist, publish 3 and say why. A flood of thin or similar pages hurts a new site in Google. No two posts may answer the same search question: check `daily/log.md` and the site first.
- Midday and evening runs: if no story qualifies, publish nothing.

## Morning run (about 6:05 AM IST)

1. `git pull` on `main`. Read this file and `daily/log.md`.
2. **Yesterday:** confirm every scheduled post went live (fetch its URL). If WordPress missed one, send it with a `golive.txt` (see the end of this file).
3. **Older posts:** on the day of a launch or sale, update the live posts it affects.
4. **Trends:** look for what is new in the last 24 hours: launches, official prices, sale dates, leaks with a named source, updates, outages, rule changes. Use web search in extended mode, Google Trends India coverage, 91mobiles, Gadgets 360, Beebom, GSMArena, FoneArena, and brand newsrooms. Check search volume with the marketing hub's keyword tool (client "Marketing With DBS", country IND) when it is available. Stored volumes only: leave `fetchMissing` off, because it can use paid credit.
5. **News:** a story qualifies if it is (a) new, (b) useful to a buyer or user in India, and (c) backed by an official source or at least two independent reports. If nothing qualifies, use an evergreen post for the slot.
6. **Update before you duplicate.** If a live post already covers the subject, update that post (`update: yes`, same slug) instead of making a second URL.
   - **Search Console:** run `sh daily/search/pull.sh`, then read `~/.bytebee/search.json` (rows end with clicks, impressions, position). It is private data: never commit it or print it in Actions. If a page gets impressions for a question it does not answer, improve that page. A page at positions 8 to 20 comes first. A question no page covers goes on the evergreen list.
7. **Evergreen:** pick today's topics from the calendar's Planned rows, Search Console questions and new keyword checks. The site is new to Google, so prefer specific, low-competition questions with 300 to 5,000 searches a month over big buying terms, in related groups that link to each other. Push all of the day's posts before 8:00 AM.
8. Add the posts to `daily/log.md` and the calendar sheet, then send one short report: today's posts with times and links, anything held as a draft and why, and which older launch posts still need official prices.

## Growth review (Mondays, own scheduled run)

The owner handed over ByteBee's SEO and traffic on 31 December 2026: do what is needed, report results only. Ask before spending money or anything that can't be undone. No paid links, no spam, no mass pages.

1. Read a week of numbers: Hub (client "ByteBee": index_coverage, seo_rankings, seo_search_data) and `daily/search/pull.sh`. Compare with the last review in `daily/growth.md`.
2. Improve before adding: run analyse_page on the 3 posts with the most impressions and no clicks, or at positions 8 to 30. Rewrite what is missing (`update: yes`, `keep_image: yes`), and never invent facts, prices or tests.
3. A post not on Google after 3 weeks: improve it, link to it from a related post, request indexing once more. If it still fails, merge it into a stronger post (ask the owner before removing a page).
4. Choose next week's evergreen posts in the topic groups that already get impressions. Keep the order list in `daily/growth.md`.
5. Speed and design: test the homepage, one article and /gadgets/ at pagespeed.web.dev in the Claude browser on the owner's Mac (the host answers 403 to GitHub's machines). Fix a phone score under 85, LCP over 2.5 s, CLS over 0.1, and anything cropped, overlapping or hard to tap on a phone. Work without being asked; ask only before a large redesign.
6. Write the numbers to `daily/growth.md` only as page counts and topics, never search data (this repository is public). Report: pages on Google, clicks and impressions against last week, what changed, what is next.

## Midday run (about 12:10 PM IST)

`git pull`, check that the morning posts are live, repeat steps 4 to 6 for the hours since the morning (most India launches happen at noon), and write up to two news posts, for about 1:00 PM and 3:30 PM. Log it. Report only what was published, or a problem.

## Evening run (about 6:20 PM IST)

`git pull`, check that the day's scheduled posts are live, repeat steps 4 to 6 for the hours since midday, and write up to two news posts, one to publish when ready and one for 8:00 PM, if stories qualify. Log it. Report only what was published, or a problem.

## Facts

- Research on the day. Open the pages you rely on; never write from a search snippet or memory alone.
- Link the source beside the claim. Say "leak" for a leak and name who made it. Give the "as of" date for prices.
- Never claim testing, hands-on use or quotes that did not happen. Say "we compared published specifications".
- If a key fact cannot be confirmed, set `status: draft` and tell the owner why. Do not publish it.
- Write everything in your own words. Never copy sentences from a source.

## Writing

- Plain English for Indian readers, ₹ and lakh, 700 to 1,200 words, short paragraphs. Answer the search question in the first two sentences.
- No em dashes, no filler, no "in this article we will".
- **Title:** keeps the focus keyword and adds an honest hook. The article must back up every tease.
- **Teaser box:** one `<aside data-label="...">` at the top, two sentences or fewer.
- H2s use real sub-questions. End with a short FAQs section only if it adds answers.

## SEO (publish.py refuses the article if these are missing)

- `kw`: one focus keyword, in the title and the introduction. `seo_title`: 60 characters or fewer. `excerpt`: 110 to 158 characters, used as the meta description. `slug`: short, no dates.
- At least two internal links, to live posts only (a scheduled post is not live yet). Descriptive link words.
- Categories: 12 News, 13 Reviews, 14 Opinions, 15 Tech, 16 Windows, 17 Android, 18 Apple, 19 Hardware, 20 AI, 21 Internet, 22 Gaming. Use 12 only for news.
- The theme adds canonical, Open Graph, Article or NewsArticle data, breadcrumbs, the news sitemap and the IndexNow ping. Google has no request-indexing API for articles: it finds posts through the sitemaps.

## Images

- Make the picture itself without words: subject near the centre, a plain backdrop at both sides, 1600px wide.
- **Hook text** (the owner asked for it on 30 December 2026): add `hook: [panel right] SKIP|THE RICE` to the header. The publisher puts it on the picture and keeps the clean one for the homepage top story and small thumbnails.
  - 3 to 5 words, up to 3 lines of 12 characters, split by `|`. The last line is the punchline. No ₹ sign. It must be true to the article and must not just repeat the title.
  - Styles: `slabs`, `panel`, `sticker`, `bubble`, `poster`, `tape`; add `right` to put the text on the right. **Vary them:** never use the style of the previous two posts, and swap sides. New styles in `hook.py` are welcome if they keep black, honey and cream.
  - Look at it first: `python3 daily/hook.py image.jpg /tmp/try.jpg "SKIP|THE RICE" "panel right"`.
- Preferred: a 3D render. `sh daily/render/setup.sh`, then write a scene with `lib.py` (see `examples.py`). Look at the result before using it. Caption: `Illustration by ByteBee`, plus `Not the actual product design.` when a phone model is the subject.
- For a named product, a brand's own press photo may be used: `image: https://...` with `caption: Image: <brand>`. The owner accepted this on 30 December 2026. The repository is public, so **never commit a third-party photo**. Never use agency, retailer or other sites' photos.
- `alt` describes what is in the picture.

## Amazon

- Tag `bytebee05-21`. Where a named product is really listed on amazon.in (check with a web search limited to amazon.in), add after its section:
  `<p class="amz"><a href="https://www.amazon.in/s?k=realme+narzo+100x+5g&amp;tag=bytebee05-21">Check the Narzo 100x 5G price on Amazon</a></p>`
- Search links only. Never invent a product page. No Amazon prices, ratings or photos. The theme adds the disclosure.

## Sending

Create `daily/posts/<date>-<slug>/article.html` (format in `publish.py`) with its image, run `python3 daily/publish.py --check daily/posts/<folder>`, commit to `main` and push. The "Publish articles" workflow does the rest and returns the post to draft if the page or homepage breaks. Read the result from the run's annotations:
`gh api repos/sonuprsd291/bytebee.tech/commits/<sha>/check-runs` then `.../check-runs/<id>/annotations`.
If it says the machine cannot reach the site, re-run the failed job: `gh api -X POST repos/sonuprsd291/bytebee.tech/actions/runs/<run id>/rerun-failed-jobs`.
Then fetch the live page once yourself. If GitHub Actions is down, run the same script from the owner's Mac.

## Change the topics of a live post

Put a `retag.txt` in a new post folder, one line per post: `slug: 13,19`. Nothing else in the post changes.

## Publish scheduled posts at once

Put a `golive.txt` in a new post folder, one slug per line. WordPress publishes those scheduled posts immediately.

## Indexing (daily run at about 5:20 PM IST, through the Claude browser on the owner's Mac)

The owner asked on 31 December 2026 for full SEO, including Search Console requests.
- Send the work with `start_remote_control` (folder "Marketing With DBS"); that session has the built-in browser with the owner's Google sign-in. Claude in Chrome did not respond. Never type a password.
- Use the property `https://bytebee.tech/` (this account can't open the domain property). In URL Inspection, choose Request indexing for each new post. Google accepts about 11 a day, so new posts go first, then the queue below. Stop at "Quota Exceeded".
- Both sitemaps are already submitted (30 December). Change nothing else in Search Console.
- If the Mac is asleep, stop, and do those posts in the next run. Tell the owner only when it has failed two days in a row. The morning and evening writing runs do not do indexing.
- "Related stories" under each article is automatic (inc/news-seo.php), so every new post gets links from others.
- `daily/indexnow.txt`: change the date to send the whole sitemap to Bing and other IndexNow engines. Only needed after a sitewide change.

Requested 31 December: iqoo-16s-price-in-india, how-to-clear-cache-on-iphone, how-to-delete-chatgpt-history, new-phone-rules-1-january-2027, upcoming-phones-in-india, iqoo-16-launch-date-in-india, oneplus-16-launch-date-in-india, best-phones-under-15000, best-phones-under-20000, chatgpt-vs-gemini-india, pen-drive-not-detected.
Already on Google (checked 1 January): pixel-11-price-hike-india (no request needed), steam-deck-price-in-india, home, iqoo-16s-price-in-india, iqoo-16-launch-date-in-india, pen-drive-not-detected, the USB, Chipolo and Walmart posts.
APPROVAL: on 31 December the owner approved indexing requests ONCE, for these 7 only: steam-deck-price-in-india, how-to-check-battery-health-android, best-power-bank-20000mah, esim-in-india, apps, about, contact (until all 7 are accepted). Accepted so far: steam-deck-price-in-india (31 December). The other 6 were sent to the Mac on 1 January, 5:25 PM, under this same approval (result to be noted here). On 1 January (6:56 PM) the owner also approved, once: best-laptop-under-50000-2026, usb-tethering-not-working, offline-2-player-games-one-phone, vivo-t6-lite-5g-price-in-india, ps-plus-january-2027-games (sent to the Mac; result to be noted here). For any other page, first post one decision card in the thread with the list, and send it to the Mac only after a yes.
Queue after those 7: terms-and-condition, then the other posts that the Marketing Hub shows as not indexed (client "ByteBee": check_pages, index_coverage show=not_indexed; the owner allows the Hub with no restriction). Check new posts there before choosing what to request.

## About and Contact pages

`daily/posts/<name>/page.html` (header: `title`, `slug`, and `update: yes` to change a live page) creates a WordPress page. The byline and article data point to /about/. Keep its statements true: no hands-on claims unless an article says so, AI tools are disclosed, public contact is bytebee.tech291@gmail.com.

## Titles and design (31 Dec 2026)
- `daily/posts/<name>/titles.txt` with `slug: title` lines (60 characters or fewer) changes the Google title of live posts.
- Phones: compact story rows with the clean picture, topic strip under the header, comments folded after "Read next". Keep tables to four short columns; words and prices must not split.
- Privacy policy, Terms, About, Contact and Apps are edited in `daily/posts/page-*/page.html`. Update the privacy policy when a new tracking or embed service is added.

## ByteBee Studio (studio.bytebee.tech, 1 January 2027)

The owner's private planner for Shorts, long videos and articles. Code: `studio/` (PHP and plain JavaScript, no build). Sign-in and storage are WordPress's own. `studio.yml` uploads it on every push that touches it.
- To put an idea or script in the app, add items to a `daily/studio/<name>.json` file (format in `daily/studio/send.py`) and push. A known `key` only gets its empty fields filled, so the owner's edits are safe. The repository is public: nothing private in those files.
- It reads the website's articles (live, scheduled, drafts) by itself. Publishing still goes through `daily/posts/`.
- Focus (owner, 1 January 2027): 60 to 70 percent gadget and tech reviews (phones, laptops, gadgets, audio, marketplace finds, buying guides), the rest news, updates, AI, fixes and apps. Keep new ideas in that mix.
- Review formats, test lists, hooks and the channels they were learned from are in `studio/review.js`. Give a review item `play` (a key of `PLAYS`) so the owner gets its sections and shots. Never fill in test results: only the owner's own notes count as hands-on.
- Time-sensitive topics (launches, price changes, rule changes): give the item `due` and `why`, a `date` on or before `due`, sources in `notes`, and blanks in (brackets) for anything not official yet.
- NO REPEATS: `studio/library.js` lists everything posted on YouTube and Instagram up to 1 January 2027, plus the gadgets from those videos and new angles for each. Check it, and the app's "Already posted" tab, before adding an idea. Newer uploads are read from the channel feed by the app. What the owner still has is private in the app (My gear), never in this repository.
- To correct a sent idea (a repeat, or a fact that changed), edit it and add `was` with the old text of each changed field. Each field changes only while the owner has not touched it; the workflow result lists the rest as `kept`. When a news article is corrected, check the matching Studio card too.
- Reviewer and news feeds are in `STUDIO_FEEDS` (`studio/inc.php`). The workflow's annotation shows each feed's answer and how many stories it gave.
