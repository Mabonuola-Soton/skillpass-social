# Blog cover maker

Makes a 1200 x 630 blog cover in the SkillPass "Fresh paper" look (founder approved 24 Dec 2026): white paper, shades of green only, flat icons, sentence case.

    python3 tools/blogcover/make_cover.py spec.json blog/<slug>-cover.jpg

## The spec

    {"chip": "CIBN guide",
     "headline": "Register for CIBN exams in 2027",
     "green": "CIBN exams",
     "sub": "Membership, exemptions, subjects and fees.",
     "art": {"kind": "steps", "title": "Your order of steps",
             "items": ["Join as a student", "Claim exemptions", "Pay for your papers", "Write it at home"]}}

- `chip`: 1 to 3 words, for example "NYSC guide", "CV tips", "Scholarships 2027".
- `headline`: 4 to 8 words. Shorter than the post title and not a copy of it. `green`: the 1 to 3 key words in it.
- `sub`: one short line on what the reader gets.
- `art.title`: a short heading on the card. `art.badge` (optional): `["100,000 places", "from January 2027"]`. It sits under the card, so use it with 3 items or with months.

| `kind` | Use it for | `items` |
|---|---|---|
| `list` | documents, reasons, skills, mistakes | 3 or 4 of `["icon", "short text"]` |
| `steps` | how to do something | 3 or 4 short texts |
| `months` | exam or application dates | 2 or 4 months |
| `compare` | this or that | 2 of `["big word", "short line"]` |

Icons: tick, cross, plus, chart, lock, pen, spark, shield, person, doc, calendar, clock, mail, phone, bag, book, cap, pin, money, globe, chat, search.

Keep each card text under about 18 characters. If something does not fit, the script says what to shorten and makes no file.

## Rules
- Every fact on the cover must be in the post.
- No logo of NYSC, ICAN, CIBN, CIPM, JAMB, WAEC, an employer or a partner. No "official". No SkillPass prices. No em dashes. No invented numbers.
- Look at the picture before using it.
