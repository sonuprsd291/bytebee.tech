# ByteBee daily publishing rules

ByteBee (bytebee.tech) is a gadget-news site for readers in India. Two streams:

1. **Evergreen** posts are written in batches and scheduled in WordPress, one a day at 10:00 AM IST.
2. **News** posts are written and published the same day when something new happens.

## Morning check (about 7:35 AM IST)

1. `git pull` on `main`. Read this file and `daily/log.md`.
2. **Yesterday:** confirm the last scheduled post went live (fetch its URL). If WordPress missed it, resend it with `status: publish`.
3. **Today's evergreen:** if it carries prices, product picks or a rule that can change, recheck them. Fix and push before 10:00 AM if anything changed.
4. **Trends:** look for what is new in the last 24 hours: launches, official prices, sale dates, leaks with a named source, updates, outages, rule changes. Use web search in extended mode, Google Trends India coverage, 91mobiles, Gadgets 360, Beebom, GSMArena, FoneArena, and brand newsrooms. Check search volume with the marketing hub's keyword tool (client "Marketing With DBS", country IND) when it is available.
5. **Write one news post** if a story is (a) new, (b) useful to a buyer or user in India, and (c) backed by an official source or at least two independent reports. Two posts only on a very big day. If nothing qualifies, write none and say so.
6. **Update before you duplicate.** If a live post already covers the subject, update that post (`update: yes`, same slug) instead of making a second URL.
   - **Search Console:** run `sh daily/search/pull.sh`, then read `~/.bytebee/search.json` (rows end with clicks, impressions, position). It is private data: never commit it or print it in Actions. If a page gets impressions for a question it does not answer, improve that page. A page at positions 8 to 20 comes first. A question no page covers goes on the evergreen list.
7. **Top up:** if fewer than 4 evergreen posts are left, write the next 7 from the calendar and new keyword checks. The site is new to Google (97 query impressions in the 90 days to 29 December 2026), so prefer specific, low-competition questions with 300 to 5,000 searches a month over big buying terms, and write them in related groups that link to each other.
8. Add a line to `daily/log.md`, update the calendar sheet, then send one short report: what went live with links, today's evergreen, anything held as a draft and why, and which older launch posts still need official prices.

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

- No words in the featured image: the homepage puts the title over it. Subject centred or right of centre, 1600px wide.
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
Then fetch the live page once yourself. If GitHub Actions is down, run the same script from the owner's Mac.

## Change the topics of a live post

Put a `retag.txt` in a new post folder, one line per post: `slug: 13,19`. Nothing else in the post changes.
