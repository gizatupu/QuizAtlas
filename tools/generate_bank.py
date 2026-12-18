"""Builds the QuizAtlas question bank, level curriculum and flag/POI assets."""
import json
import os
import sys
import random
import re
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT_DATA = os.path.join(ROOT, "src", "data")
OUT_PUBLIC = os.path.join(ROOT, "public")

sys.path.insert(0, os.path.join(HERE, "data"))
import films as F  # noqa: E402
import history as H  # noqa: E402
import gk as G  # noqa: E402

RNG = random.Random(20240607)
QUESTIONS = []
SEEN = set()


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()


def cap(s):
    return s[:1].upper() + s[1:]


def add(topic, difficulty, question, options, answer, explanation="", image=None, tags=None,
        option_images=None):
    """options: list of 4 values; answer: one of them."""
    options = [str(o) for o in options]
    answer = str(answer)
    assert len(options) == 4, question
    assert len(set(options)) == 4, (question, options)
    assert answer in options, (question, answer, options)
    key = re.sub(r"\s+", " ", question.strip().lower()) + "|" + "|".join(sorted(options))
    if key in SEEN:
        return
    SEEN.add(key)
    idx = options.index(answer)
    QUESTIONS.append({
        "id": f"q{len(QUESTIONS) + 1}",
        "topic": topic,
        "difficulty": difficulty,
        "question": question,
        "options": options,
        "answer": idx,
        "explanation": explanation,
        "image": image,
        "optionImages": option_images,
        "tags": tags or [],
    })


def pick(correct, pool, n=3, exclude=()):
    """Pick n distinct distractors from pool that differ from correct."""
    cands = [c for c in dict.fromkeys(pool) if c != correct and c not in exclude]
    if len(cands) < n:
        return None
    return RNG.sample(cands, n)


def build_options(correct, pool, n=3, exclude=()):
    d = pick(correct, pool, n, exclude=exclude)
    if d is None:
        return None
    opts = d + [correct]
    RNG.shuffle(opts)
    return opts


# ----------------------------------------------------------------------------
# Countries / geography / flags
# ----------------------------------------------------------------------------
with open(os.path.join(HERE, "data", "countries_raw.json"), encoding="utf-8") as fh:
    RAW_COUNTRIES = json.load(fh)

TERRITORIES = {"TWN", "HKG", "MAC", "PSE", "XKX", "PRI", "GRL", "GIB", "FRO", "NCL", "PYF", "CUW", "ABW", "SXM", "BMU", "CYM", "IMN", "JEY", "GGY", "VAT"}

FAMOUS = {
    "United States", "United Kingdom", "France", "Germany", "Italy", "Spain", "Portugal",
    "Netherlands", "Belgium", "Switzerland", "Austria", "Sweden", "Norway", "Denmark",
    "Finland", "Iceland", "Ireland", "Poland", "Czechia", "Greece", "Turkey", "Russia",
    "Ukraine", "China", "Japan", "South Korea", "India", "Pakistan", "Bangladesh",
    "Indonesia", "Thailand", "Vietnam", "Philippines", "Malaysia", "Singapore", "Australia",
    "New Zealand", "Canada", "Mexico", "Brazil", "Argentina", "Chile", "Colombia", "Peru",
    "Venezuela", "Cuba", "Egypt", "Morocco", "Algeria", "Nigeria", "Kenya", "Ethiopia",
    "South Africa", "Saudi Arabia", "Iran", "Iraq", "Israel", "United Arab Emirates",
    "Qatar", "Afghanistan", "North Korea", "Mongolia", "Nepal", "Sri Lanka", "Hungary",
    "Romania", "Bulgaria", "Croatia", "Serbia", "Slovakia", "Slovenia", "Lithuania",
    "Latvia", "Estonia", "Belarus", "Kazakhstan", "Uzbekistan", "Ghana", "Senegal",
    "Tanzania", "Uganda", "Zimbabwe", "Chile", "Ecuador", "Bolivia", "Uruguay",
}

CONTINENT = {}


def continent_of(c):
    region = c.get("region") or ""
    sub = c.get("subregion") or ""
    if region == "Americas":
        return "South America" if sub == "South America" else "North America"
    return region or "Other"


COUNTRIES = []
for c in RAW_COUNTRIES:
    if not (c.get("unMember") or c.get("cca3") in TERRITORIES):
        continue
    if not c.get("capital"):
        continue
    name = c["name"]["common"]
    COUNTRIES.append({
        "name": name,
        "official": c["name"]["official"],
        "code": c["cca2"].lower(),
        "cca3": c["cca3"],
        "capital": c["capital"][0],
        "continent": continent_of(c),
        "region": c.get("region", ""),
        "subregion": c.get("subregion", ""),
        "currencies": list(c.get("currencies", {}).values()),
        "languages": list(c.get("languages", {}).values()),
        "borders": c.get("borders", []),
        "area": c.get("area", 0),
        "landlocked": bool(c.get("landlocked")),
        "flagEmoji": c.get("flag", ""),
    })

BY_CODE = {c["cca3"]: c for c in COUNTRIES}
NAMES = [c["name"] for c in COUNTRIES]
CAPITALS = [c["capital"] for c in COUNTRIES]
CONTINENTS = sorted({c["continent"] for c in COUNTRIES})
CURRENCIES = sorted({cur["name"] for c in COUNTRIES for cur in c["currencies"]})
LANGUAGES = sorted({l for c in COUNTRIES for l in c["languages"]})
SUBREGIONS = sorted({c["subregion"] for c in COUNTRIES if c["subregion"]})

CURRENCY_OWNERS = {}
for c in COUNTRIES:
    for cur in c["currencies"]:
        CURRENCY_OWNERS.setdefault(cur["name"], set()).add(c["name"])
LANGUAGE_SPEAKERS = {}
for c in COUNTRIES:
    for l in c["languages"]:
        LANGUAGE_SPEAKERS.setdefault(l, set()).add(c["name"])


def diff_for(name, easy=1, mid=2, hard=3):
    return easy if name in FAMOUS else mid


for c in COUNTRIES:
    n = c["name"]
    d = diff_for(n)
    if n in FAMOUS:
        d = 1
    elif c["area"] and c["area"] > 200000:
        d = 2
    else:
        d = 3

    # capital -> country
    opts = build_options(n, NAMES)
    if opts and n.split()[0].lower() not in c["capital"].lower():
        add("geography", d, f"Which country has {c['capital']} as its capital?",
            opts, n, f"{c['capital']} is the capital of {n}.", tags=["capitals"])

    # country -> capital
    opts = build_options(c["capital"], CAPITALS)
    if opts:
        add("geography", d, f"What is the capital city of {n}?",
            opts, c["capital"], f"The capital of {n} is {c['capital']}.", tags=["capitals"])

    # flag -> country
    opts = build_options(n, NAMES)
    if opts:
        add("flags", d, "Which country does this flag belong to?",
            opts, n, f"This is the flag of {n}.", image=f"flags/{c['code']}.png",
            tags=["flags", "identify"])

    # country -> continent
    opts = build_options(c["continent"], CONTINENTS)
    if opts:
        add("geography", max(1, d - 1), f"On which continent is {n} located?",
            opts, c["continent"], f"{n} is in {c['continent']}.", tags=["continents"])

    # subregion
    if c["subregion"]:
        opts = build_options(c["subregion"], SUBREGIONS)
        if opts:
            add("geography", 3, f"Which subregion does {n} belong to?",
                opts, c["subregion"], f"{n} lies in {c['subregion']}.", tags=["regions"])

    # currency
    if c["currencies"]:
        cur = c["currencies"][0]["name"]
        opts = build_options(cur, CURRENCIES)
        if opts:
            add("geography", min(3, d + 1), f"Which currency is used in {n}?",
                opts, cur, f"{n} uses the {cur}.", tags=["currency"])
        owners = CURRENCY_OWNERS.get(cur, set())
        if len(owners) == 1 and len(CURRENCY_OWNERS) > 20 and n.split()[0].lower() not in cur.lower():
            opts = build_options(n, NAMES)
            if opts:
                add("geography", 3, f"Which country uses the {cur}?",
                    opts, n, f"The {cur} is the currency of {n}.", tags=["currency"])

    # official language
    if c["languages"]:
        lang = c["languages"][0]
        opts = build_options(lang, LANGUAGES)
        if opts:
            add("geography", min(3, d + 1), f"Which of these is an official language of {n}?",
                opts, lang, f"{lang} is an official language of {n}.", tags=["languages"])

    # borders
    if c["borders"]:
        neighbours = [BY_CODE[b]["name"] for b in c["borders"] if b in BY_CODE]
        if neighbours:
            nb = RNG.choice(neighbours)
            pool = [x for x in NAMES if x not in neighbours and x != n]
            opts = build_options(nb, pool)
            if opts:
                add("geography", 3, f"Which country shares a land border with {n}?",
                    opts, nb, f"{nb} borders {n}.", tags=["borders"])

# area comparisons
big = [c for c in COUNTRIES if c["area"] > 0]
for _ in range(120):
    group = RNG.sample(big, 4)
    group.sort(key=lambda x: x["area"])
    if group[-1]["area"] > group[-2]["area"] * 1.35:
        add("geography", 3, "Which of these countries has the largest land area?",
            [c["name"] for c in group], group[-1]["name"],
            f"{group[-1]['name']} covers about {group[-1]['area']:,.0f} km2.",
            tags=["area"])

landlocked = [c for c in COUNTRIES if c["landlocked"]]
coastal = [c for c in COUNTRIES if not c["landlocked"] and c["area"] > 0]
for _ in range(60):
    ll = RNG.choice(landlocked)
    others = RNG.sample(coastal, 3)
    opts = [o["name"] for o in others] + [ll["name"]]
    RNG.shuffle(opts)
    add("geography", 3, "Which of these countries is landlocked?",
        opts, ll["name"], f"{ll['name']} has no coastline.", tags=["landlocked"])

# capital city -> country, but harder framing for famous pairs
# flag -> capital (two-step)
for c in COUNTRIES:
    if c["name"] not in FAMOUS:
        continue
    opts = build_options(c["capital"], CAPITALS)
    if opts:
        add("flags", 2, "This flag belongs to a country whose capital is...",
            opts, c["capital"], f"The flag is {c['name']}, whose capital is {c['capital']}.",
            image=f"flags/{c['code']}.png", tags=["flags", "capitals"])

# country -> flag, with four flag images as options
flag_pool = [c for c in COUNTRIES if c["area"] > 0]
for c in COUNTRIES:
    others = [o for o in flag_pool if o["code"] != c["code"]]
    sample = RNG.sample(others, 3)
    entries = [(c["name"], f"flags/{c['code']}.png")] + [(o["name"], f"flags/{o['code']}.png") for o in sample]
    RNG.shuffle(entries)
    add("flags", 2, f"Which flag belongs to {c['name']}?",
        [e[0] for e in entries], c["name"],
        f"The flag of {c['name']} is highlighted in green.",
        option_images=[e[1] for e in entries], tags=["flags", "reverse"])

# ----------------------------------------------------------------------------
# Points of interest
# ----------------------------------------------------------------------------
POI_META = os.path.join(HERE, "data", "pois.json")
with open(POI_META, encoding="utf-8") as fh:
    POIS = json.load(fh)

POI_TYPES = sorted({p["type"] for p in POIS})
POI_NAMES = [p["name"] for p in POIS]
POI_CITIES = sorted({p["city"] for p in POIS})
POI_COUNTRIES = sorted({p["country"] for p in POIS})

for p in POIS:
    img = p.get("image")
    if not img:
        continue
    d = 1 if p.get("famous") else 2
    opts = build_options(p["country"], POI_COUNTRIES)
    if opts:
        add("poi", d, f"In which country would you find {p['name']}?",
            opts, p["country"], p["blurb"], image=img, tags=["poi", "country"])
    opts = build_options(p["name"], POI_NAMES)
    if opts:
        add("poi", d, "Which landmark is shown in this photo?",
            opts, p["name"], p["blurb"], image=img, tags=["poi", "identify"])
    if p["city"] and p["city"] != p["country"]:
        opts = build_options(p["city"], POI_CITIES)
        if opts:
            add("poi", 2, f"In which city is {p['name']} located?",
                opts, p["city"], p["blurb"], image=img, tags=["poi", "city"])
    opts = build_options(p["type"], POI_TYPES)
    if opts:
        add("poi", 2, f"What kind of site is {p['name']}?",
            opts, p["type"], p["blurb"], tags=["poi", "type"])

# ----------------------------------------------------------------------------
# Science: elements + curated tables
# ----------------------------------------------------------------------------
with open(os.path.join(HERE, "data", "elements_raw.json"), encoding="utf-8") as fh:
    ELEMENTS = [e for e in json.load(fh)["elements"] if e.get("name")]

SYMBOLS = [e["symbol"] for e in ELEMENTS]
EL_NAMES = [e["name"] for e in ELEMENTS]
NUMBERS = [str(e["number"]) for e in ELEMENTS]
CATEGORIES = sorted({e["category"] for e in ELEMENTS if not e["category"].startswith("unknown")})
PHASES = sorted({e["phase"] for e in ELEMENTS if e.get("phase")})

for e in ELEMENTS:
    num = e["number"]
    d = 1 if num <= 20 else (2 if num <= 56 else 3)
    opts = build_options(e["symbol"], SYMBOLS)
    if opts:
        add("science", d, f"What is the chemical symbol for {e['name']}?",
            opts, e["symbol"], f"{e['name']} has the symbol {e['symbol']} and atomic number {num}.",
            tags=["chemistry", "elements"])
    opts = build_options(e["name"], EL_NAMES)
    if opts:
        add("science", d, f"Which element has the chemical symbol {e['symbol']}?",
            opts, e["name"], f"{e['symbol']} stands for {e['name']} (atomic number {num}).",
            tags=["chemistry", "elements"])
    opts = build_options(str(num), NUMBERS)
    if opts:
        add("science", d, f"What is the atomic number of {e['name']}?",
            opts, str(num), f"{e['name']} has {num} protons.", tags=["chemistry", "elements"])
    opts = build_options(e["name"], EL_NAMES)
    if opts:
        add("science", min(3, d + 1), f"Which element has atomic number {num}?",
            opts, e["name"], f"Atomic number {num} is {e['name']} ({e['symbol']}).",
            tags=["chemistry", "elements"])
    if e.get("category") and not e["category"].startswith("unknown"):
        opts = build_options(e["category"], CATEGORIES)
        if opts:
            add("science", 3, f"To which category does the element {e['name']} belong?",
                opts, e["category"], f"{e['name']} is classified as a {e['category']}.",
                tags=["chemistry", "elements"])
    if e.get("phase"):
        opts = build_options(e["phase"], PHASES)
        if opts:
            add("science", 2, f"At room temperature, what phase is {e['name']} in?",
                opts, e["phase"], f"At room temperature {e['name']} is a {e['phase'].lower()}.",
                tags=["chemistry", "elements"])
    if e.get("discovered_by"):
        people = sorted({x["discovered_by"] for x in ELEMENTS if x.get("discovered_by")})
        opts = build_options(e["discovered_by"], people)
        if opts:
            add("science", 3, f"Who is credited with discovering {e['name']}?",
                opts, e["discovered_by"], f"{e['discovered_by']} is credited with {e['name']}.",
                tags=["chemistry", "elements"])


def pairs_questions(topic, rows, q_tpl, a_index, d_index, difficulty, tag, explanation=None,
                    explanation_fn=None):
    """Generic: rows are tuples, ask q_tpl.format(r[d_index]) with options drawn from column a_index."""
    answers = [r[a_index] for r in rows]
    for r in rows:
        correct = r[a_index]
        opts = build_options(correct, answers)
        if not opts:
            continue
        text = explanation_fn(r) if explanation_fn else (explanation.format(*r) if explanation else "")
        add(topic, difficulty, q_tpl.format(r[d_index]), opts, correct, text, tags=[tag])


pairs_questions("science", G.PHYSICS, "Which of these best describes {}?", 1, 0, 2, "physics",
                explanation_fn=lambda r: f"{cap(r[0])} refers to {r[1]}.")
pairs_questions("science", G.BODY, "What is the main function of {}?", 1, 0, 2, "biology",
                "{} is the {}.")
pairs_questions("science", G.ANIMALS, "Which animal is best described as {}?", 0, 1, 2, "zoology")
pairs_questions("science", G.SPACE, "Which of these is best described as {}?", 0, 1, 2, "space")
pairs_questions("science", G.PHYSICS, "Which term is defined as {}?", 0, 1, 3, "physics")

for unit, quantity in G.UNITS:
    opts = build_options(quantity, [q for _, q in G.UNITS])
    if opts:
        add("science", 2, f"The {unit} is the SI unit of which quantity?",
            opts, quantity, f"The {unit} measures {quantity}.", tags=["physics", "units"])
    opts = build_options(unit, [u for u, _ in G.UNITS])
    if opts:
        add("science", 3, f"Which unit is used to measure {quantity}?",
            opts, unit, f"{cap(quantity)} is measured in {unit}s.", tags=["physics", "units"])

for organ, fn in G.BODY:
    opts = build_options(fn, [r[1] for r in G.BODY])
    if opts:
        add("science", 2, f"Which body part is described as {fn}?",
            opts, fn, f"{cap(organ)} is {fn}.", tags=["biology"])

for name, desc in G.SPACE:
    opts = build_options(desc, [r[1] for r in G.SPACE])
    if opts:
        add("science", 2, f"Which statement describes {name}?",
            opts, desc, f"{name} is {desc}.", tags=["space"])

for animal, klass, fact in G.ANIMALS:
    opts = build_options(klass, sorted({r[1] for r in G.ANIMALS}))
    if opts:
        add("science", 2, f"To which group does {animal} belong?",
            opts, klass, f"{cap(animal)} is a {klass.lower()}.", tags=["zoology"])
    opts = build_options(animal, [r[0] for r in G.ANIMALS])
    if opts:
        add("science", 3, f"Which animal is known as {fact}?",
            opts, animal, f"{cap(animal)} is {fact}.", tags=["zoology"])

# ----------------------------------------------------------------------------
# Film
# ----------------------------------------------------------------------------
FILMS = []
seen_titles = set()
for title, year, director, actor, genre in F.FILMS:
    if title in seen_titles:
        continue
    seen_titles.add(title)
    FILMS.append((title, year, director, actor, genre))

DIRECTORS = sorted({f[2] for f in FILMS})
ACTORS = sorted({f[3] for f in FILMS})
GENRES = sorted({f[4] for f in FILMS})
YEARS = [str(f[1]) for f in FILMS]

for title, year, director, actor, genre in FILMS:
    opts = build_options(director, DIRECTORS)
    if opts:
        add("film", 2, f"Who directed the film {title}?", opts, director,
            f"{title} ({year}) was directed by {director}.", tags=["film", "directors"])
    opts = build_options(str(year), YEARS)
    if opts:
        add("film", 2, f"In which year was {title} released?", opts, str(year),
            f"{title} was released in {year}.", tags=["film", "years"])
    opts = build_options(actor, ACTORS)
    if opts:
        add("film", 3, f"Who played a leading role in {title}?", opts, actor,
            f"{actor} starred in {title} ({year}).", tags=["film", "cast"])
    opts = build_options(genre, GENRES)
    if opts:
        add("film", 2, f"Which genre best describes {title}?", opts, genre,
            f"{title} is classified as {genre.lower()}.", tags=["film", "genres"])

for title, year, director, actor, genre in FILMS:
    opts = build_options(title, [f[0] for f in FILMS])
    if opts:
        add("film", 2, f"Which film was directed by {director} and released in {year}?",
            opts, title, f"{title} ({year}) was directed by {director}.", tags=["film", "identify"])

# ----------------------------------------------------------------------------
# History
# ----------------------------------------------------------------------------
EVENTS = []
seen_events = set()
for ev, year, person, era, region in H.EVENTS:
    key = ev.lower()
    if key in seen_events:
        continue
    seen_events.add(key)
    EVENTS.append((ev, year, person, era, region))

EV_YEARS = [str(abs(e[1])) for e in EVENTS]
ERAS = sorted({e[3] for e in EVENTS})
REGIONS = sorted({e[4] for e in EVENTS})
PEOPLE = sorted({e[2] for e in EVENTS if e[2]})


def year_label(y):
    return f"{abs(y)} BC" if y < 0 else str(y)


for ev, year, person, era, region in EVENTS:
    d = 2 if year >= 1400 else 3
    opts = build_options(year_label(year), [year_label(e[1]) for e in EVENTS])
    if opts:
        add("history", d, f"In which year did {ev} take place?", opts, year_label(year),
            f"{cap(ev)} happened in {year_label(year)}.", tags=["history", "dates"])
    opts = build_options(era, ERAS)
    if opts:
        add("history", 2, f"Which historical era does this event belong to: {ev}?",
            opts, era, f"{cap(ev)} belongs to the {era} era.", tags=["history", "eras"])
    opts = build_options(region, REGIONS)
    if opts:
        add("history", 3, f"In which part of the world did {ev} take place?",
            opts, region, f"{cap(ev)} took place in {region}.", tags=["history", "regions"])
    if person:
        opts = build_options(person, PEOPLE)
        if opts:
            add("history", 3, f"Which figure is most closely associated with {ev}?",
                opts, person, f"{person} is associated with {ev}.", tags=["history", "people"])
    if person and person.lower() not in ev.lower():
        opts = build_options(ev, [e[0] for e in EVENTS])
        if opts:
            add("history", 3, f"Which event is associated with {person}?", opts, ev,
                f"{person} is linked to {ev}.", tags=["history", "people"])

# chronological ordering
for _ in range(140):
    a, b = RNG.sample(EVENTS, 2)
    if abs(a[1] - b[1]) < 6:
        continue
    first, second = (a, b) if a[1] < b[1] else (b, a)
    later = [e for e in EVENTS if e[1] > first[1] and e[0] not in (first[0], second[0])]
    if len(later) < 2:
        continue
    opts = [first[0], second[0]] + [e[0] for e in RNG.sample(later, 2)]
    opts = [o[0].upper() + o[1:] for o in opts]
    RNG.shuffle(opts)
    add("history", 3, "Which of these events happened first?", opts, first[0][0].upper() + first[0][1:],
        f"{cap(first[0])} ({year_label(first[1])}) came before {second[0]} ({year_label(second[1])}).",
        tags=["history", "order"])

# ----------------------------------------------------------------------------
# General knowledge
# ----------------------------------------------------------------------------
pairs_questions("general", G.BOOKS, "Who wrote {}?", 1, 0, 2, "literature", "{} was written by {}.")
pairs_questions("general", G.BOOKS, "In which year was {} first published?", 2, 0, 3, "literature",
                explanation_fn=lambda r: f"{r[0]} was published in {abs(r[2])}{' BC' if r[2] < 0 else ''}.")
pairs_questions("general", G.INVENTIONS, "Who is credited with inventing {}?", 1, 0, 2, "inventions",
                "{} is credited with {}.")
pairs_questions("general", G.INVENTIONS, "In which year was {} introduced?", 2, 0, 3, "inventions",
                explanation_fn=lambda r: f"{cap(r[0])} dates to {r[2]}.")
pairs_questions("general", G.ALBUMS, "Which artist released the album {}?", 0, 1, 2, "music",
                "{} released {}.")
pairs_questions("general", G.ALBUMS, "In which year was the album {} released?", 2, 1, 3, "music",
                explanation_fn=lambda r: f"{r[1]} was released by {r[0]} in {r[2]}.")
pairs_questions("general", G.DISHES, "Which country is the dish {} associated with?", 1, 0, 1, "food",
                "{} is a dish from {}.")
pairs_questions("general", G.PAINTINGS, "Who created the artwork {}?", 1, 0, 2, "art", "{} was created by {}.")
pairs_questions("general", G.PAINTINGS, "Where is {} displayed?", 2, 0, 3, "art",
                explanation_fn=lambda r: f"{r[0]} is held at {r[2]}.")
pairs_questions("general", G.SPORT_ORIGINS, "In which country did {} originate?", 1, 0, 1, "sport",
                "{} originated in {}.")
for word, lang, meaning in G.PHRASES:
    opts = build_options(lang, sorted({r[1] for r in G.PHRASES}))
    if opts:
        add("general", 2, f"In which language does the word '{word}' mean '{meaning}'?",
            opts, lang, f"'{word}' is {lang} for '{meaning}'.", tags=["language"])

for word, lang, meaning in G.PHRASES:
    opts = build_options(meaning, sorted({m for _, _, m in G.PHRASES}))
    if opts:
        add("general", 3, f"What does the {lang} word '{word}' mean?", opts, meaning,
            f"'{word}' is {lang} for '{meaning}'.", tags=["language"])

for deity, domain, culture in G.DEITIES:
    clash = {d[0] for d in G.DEITIES if d[1] != domain and domain in d[1]}
    opts = build_options(deity, [d[0] for d in G.DEITIES], exclude=clash)
    if opts:
        add("general", 2, f"In {culture} mythology, who is the god or goddess of {domain}?",
            opts, deity, f"{deity} is associated with {domain} in {culture} mythology.",
            tags=["mythology"])
    opts = build_options(domain, [d[1] for d in G.DEITIES])
    if opts:
        add("general", 3, f"What is {deity} the god or goddess of in {culture} mythology?",
            opts, domain, f"{deity} governs {domain}.", tags=["mythology"])
    opts = build_options(culture, sorted({d[2] for d in G.DEITIES}))
    if opts:
        add("general", 3, f"{deity} belongs to which mythological tradition?", opts, culture,
            f"{deity} is a {culture} deity.", tags=["mythology"])

for company, product, year in G.TECH:
    if company.lower() not in product.lower():
        opts = build_options(company, sorted({t[0] for t in G.TECH}))
        if opts:
            add("general", 2, f"Which company created {product}?", opts, company,
                f"{cap(product)} was created by {company}.", tags=["technology"])
    opts = build_options(str(year), [str(t[2]) for t in G.TECH])
    if opts:
        add("general", 3, f"In which year did {company} launch {product}?", opts, str(year),
            f"{cap(product)} launched in {year}.", tags=["technology"])

for year, winner in G.WORLD_CUP:
    opts = build_options(winner, [w for _, w in G.WORLD_CUP])
    if opts:
        add("general", 2, f"Which country won the {year} FIFA World Cup?", opts, winner,
            f"{winner} won the {year} World Cup.", tags=["sport", "world cup"])

for year, city in G.OLYMPICS:
    opts = build_options(city, [c for _, c in G.OLYMPICS])
    if opts:
        add("general", 3, f"Which city hosted the {year} Summer Olympic Games?", opts, city,
            f"The {year} Summer Olympics were held in {city}.", tags=["sport", "olympics"])

for year, winner in G.CRICKET_WC:
    opts = build_options(winner, [w for _, w in G.CRICKET_WC])
    if opts:
        add("general", 3, f"Which team won the {year} Cricket World Cup?", opts, winner,
            f"{winner} won the {year} Cricket World Cup.", tags=["sport", "cricket"])

for year, winner in G.RUGBY_WC:
    opts = build_options(winner, [w for _, w in G.RUGBY_WC])
    if opts:
        add("general", 3, f"Which team won the {year} Rugby World Cup?", opts, winner,
            f"{winner} won the {year} Rugby World Cup.", tags=["sport", "rugby"])

for sport, size in G.TEAM_SIZES:
    opts = build_options(str(size), [str(s) for _, s in G.TEAM_SIZES])
    if opts:
        add("general", 1, f"How many players are on the field per team in {sport}?", opts, str(size),
            f"{cap(sport)} teams field {size} players.", tags=["sport"])

# ----------------------------------------------------------------------------
# Levels
# ----------------------------------------------------------------------------
TOPIC_ORDER = ["geography", "flags", "science", "history", "film", "poi", "general"]

by_topic = {}
for q in QUESTIONS:
    by_topic.setdefault(q["topic"], []).append(q)
for t in by_topic:
    RNG.shuffle(by_topic[t])

# spread each topic's questions across difficulty bands, easy first
for t in by_topic:
    by_topic[t].sort(key=lambda q: q["difficulty"])

WORLDS = [
    ("First Steps", "The warm-up. Flags, capitals and everyday knowledge.", ["geography", "flags", "general"], (1, 1)),
    ("World Tour", "Countries, currencies and landmarks across the globe.", ["geography", "poi", "flags"], (1, 2)),
    ("Lab Notes", "Elements, planets and the science of everything.", ["science", "general"], (1, 2)),
    ("Time Machine", "From ancient empires to the modern world.", ["history", "geography"], (1, 2)),
    ("Silver Screen", "Directors, decades and cinema classics.", ["film", "general"], (1, 2)),
    ("Wanderlust", "Cities, monuments and natural wonders.", ["poi", "geography", "flags"], (2, 3)),
    ("Deep Dive", "Harder science and history.", ["science", "history"], (2, 3)),
    ("Pop Culture", "Music, books, games and screens.", ["film", "general"], (2, 3)),
    ("Mastermind", "Mixed questions for sharp minds.", ["geography", "science", "history", "film", "poi", "general", "flags"], (3, 3)),
    ("Atlas Elite", "The final gauntlet. Only experts survive.", ["geography", "science", "history", "film", "poi", "general", "flags"], (3, 3)),
]

LEVEL_NAMES = [
    "Departure", "Border Run", "Capital Idea", "Flag Bearer", "Map Reader", "Meridian",
    "Passport Stamps", "Latitude", "Longitude", "First Continent",
    "Grand Tour", "Old Towns", "Coastlines", "Mountain Pass", "River Delta",
    "Island Hop", "Time Zones", "Hemispheres", "Archipelago", "Seven Seas",
    "Atom", "Molecule", "Cell", "Organ", "Ecosystem",
    "Gravity", "Light Year", "Periodic", "Reaction", "Theory",
    "Papyrus", "Republic", "Empire", "Revolution", "Treaty",
    "Renaissance", "Industry", "Independence", "Cold War", "Modern Age",
    "Silent Era", "Golden Age", "New Wave", "Blockbuster", "Cult Classic",
    "Director's Cut", "Oscar Night", "Box Office", "Sequel", "Final Frame",
    "Old City", "Cathedral", "Fortress", "Museum Mile", "Natural Wonder",
    "Skyline", "Pilgrimage", "Excavation", "World Heritage", "Postcard",
    "Quantum", "Genome", "Tectonics", "Astrophysics", "Organic",
    "Chronology", "Dynasty", "Treaty Room", "Archive", "Excavator",
    "Vinyl", "Playlist", "Bestseller", "Franchise", "Pixel",
    "Marathon", "Overtime", "Grand Slam", "Podium", "Hat-trick",
    "Crossroads", "Enigma", "Cipher", "Paradox", "Labyrinth",
    "Summit", "Zenith", "Eclipse", "Supernova", "Event Horizon",
    "Titan", "Legend", "Mythos", "Oracle", "Pantheon",
    "Infinity", "Singularity", "Ascension", "Apex", "Atlas",
]


def level_questions(topics, band, count=10, used=None):
    pool = []
    for t in topics:
        pool.extend(by_topic.get(t, []))
    lo, hi = band
    band_pool = [q for q in pool if lo <= q["difficulty"] <= hi and q["id"] not in used]
    if len(band_pool) < count:
        band_pool = [q for q in pool if q["id"] not in used]
    RNG.shuffle(band_pool)

    # within each topic, cycle through tags so a level never repeats one question type
    per_topic = {}
    for q in band_pool:
        per_topic.setdefault(q["topic"], {}).setdefault(q["tags"][0] if q["tags"] else "misc", []).append(q)
    queues = {}
    for topic, buckets in per_topic.items():
        order = list(buckets)
        RNG.shuffle(order)
        queue = []
        while any(buckets[k] for k in order):
            for k in order:
                if buckets[k]:
                    queue.append(buckets[k].pop())
        queues[topic] = queue

    picked = []
    topic_order = [t for t in topics if t in queues]
    while len(picked) < count and topic_order:
        for t in list(topic_order):
            queue = queues[t]
            if queue:
                q = queue.pop()
                picked.append(q)
                used.add(q["id"])
                if len(picked) == count:
                    break
            if not queue:
                topic_order.remove(t)
    return picked


LEVELS = []
used_ids = set()
for li in range(100):
    world_idx = li // 10
    world_name, world_blurb, topics, band = WORLDS[world_idx]
    qs = level_questions(topics, band, 10, used_ids)
    LEVELS.append({
        "id": li + 1,
        "world": world_idx + 1,
        "worldName": world_name,
        "name": LEVEL_NAMES[li],
        "topics": topics,
        "timePerQuestion": max(12, 24 - world_idx),
        "questions": [q["id"] for q in qs],
        "xpReward": 40 + world_idx * 15,
        "coinReward": 15 + world_idx * 5,
    })

# ----------------------------------------------------------------------------
# Output
# ----------------------------------------------------------------------------
os.makedirs(OUT_DATA, exist_ok=True)
with open(os.path.join(OUT_DATA, "questions.json"), "w", encoding="utf-8") as fh:
    json.dump(QUESTIONS, fh, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(OUT_DATA, "levels.json"), "w", encoding="utf-8") as fh:
    json.dump({"worlds": [{"id": i + 1, "name": w[0], "blurb": w[1], "topics": w[2]} for i, w in enumerate(WORLDS)],
               "levels": LEVELS}, fh, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(OUT_DATA, "countries.json"), "w", encoding="utf-8") as fh:
    json.dump([{k: c[k] for k in ("name", "capital", "continent", "code", "area")} for c in COUNTRIES],
              fh, ensure_ascii=False, separators=(",", ":"))

counts = {}
for q in QUESTIONS:
    counts[q["topic"]] = counts.get(q["topic"], 0) + 1
print("total questions:", len(QUESTIONS))
for k, v in sorted(counts.items(), key=lambda kv: -kv[1]):
    print(f"  {k:10s} {v}")
print("levels:", len(LEVELS), "unique ids in levels:", len(used_ids))
