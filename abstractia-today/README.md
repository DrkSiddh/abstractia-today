# ABSTRACTIA — abstractia.today

Never-ending Interactive Art You Own & Control  
By Maxximillian · 365 Works · I–CCCLXV

## Stack

- **Site**: Static HTML/CSS/JS — hosted on Cloudflare Pages
- **Database**: Supabase (abstractia-today project) — works, machine items, claims, inquiries, installations
- **Assets**: This repo — HTML artwork files, images, title cards
- **Domain**: abstractia.today

## Repo Structure

```
abstractia-today/
├── index.html          — Main gallery + landing
├── install.html        — Installation inquiry form
├── about.html          — About Maxximillian + the series
├── exhibitions.html    — Exhibition archive
├── installations.html  — Installation portfolio
├── claim/
│   └── index.html      — QR code claim page (reads ?id= param)
├── works/
│   └── *.html          — Individual HTML artwork files
├── images/
│   ├── title-cards/    — Preview stills per work
│   └── installations/  — Installation photography
├── css/
│   ├── style.css       — Main stylesheet
│   └── install.css     — Installation page styles
└── js/
    ├── supabase.js     — Supabase client config
    ├── gallery.js      — Gallery grid + modal
    ├── hero.js         — Hero wave canvas + nav
    └── install.js      — Inquiry form logic
```

## Adding a New Work

1. Add the HTML artwork file to `/works/`
2. Add a title card image to `/images/title-cards/`
3. Insert a row into the `works` table in Supabase with `published = true`
4. The gallery updates automatically — no rebuild needed

## Deploying

Connected to Cloudflare Pages. Every push to `main` deploys automatically.

### Works over 25 MiB

Cloudflare Pages refuses to deploy a site that holds **any** file over 25 MiB, and the whole site then stays on its
last good deploy (new works, fixes and all). Big works are therefore kept in parts:

- `tools/split-big-works.py` (run from the repo root) splits every work over 25 MiB into
  `NAME.part000.txt`, `NAME.part001.txt`, … (20 MiB each) and puts a small page at `NAME` that downloads the
  parts, joins them and opens the work. The work's link, and its Supabase row, stay exactly the same.
- The **Split big works** GitHub Action runs that script on every push that touches `works/` and commits the
  parts, so a big work pushed by hand is split before the next deploy.
- Join a split work back into one file: `cat "NAME.part"*.txt > "NAME"`.

### When a work's file is missing

If a row's `html_github_url` names a file that is not in `works/`, the site sets that work aside and opens the
nearest work that does open (today's work falls back to the "Day N is coming" screen). Nothing broken is shown to
visitors. Rows renamed in `works/` after their row was written are mapped in `PATH_FIX` in `index.html`; fixing
the row in Supabase makes its entry unnecessary. An `ar://<id>` address opens from Arweave.

### Works published by the Machine

The gallery also reads the abstractiaxr site's own list (`https://abstractiaxr.netlify.app/api/website-list`) and merges it
into the catalog (`mergeArchive` in `index.html`). A work whose row the database refused still shows, one hidden in the dex
doesn't, and if the list doesn't answer in 5 seconds the gallery goes on with the catalog alone.

The Machine publishes a work to the abstractiaxr Netlify site and writes `https://abstractiaxr.art/w?=N` into its
row. That address stays the work's own address: the work, full screen, on its own. `abstractia.today/?w=N` shows the
same work framed in this site. When the work's file is also in `works/` and listed in `works/copies.json`, both open
the copy here instead, because Cloudflare serves it for free while the Netlify site spends its monthly credits on
every download:

- the gallery uses every copy the list names;
- abstractiaxr.art/w?=N uses a copy only when its `version` is the version published there (the `version` in
  `https://abstractiaxr.netlify.app/api/w/N`). After a republish the old copy no longer matches, so that page goes
  back to Netlify's pieces until the copy is replaced and its `version` updated. A copy listed without a `version`
  (357 and 359, your own uploads, which differ a little from what was published) is used by the gallery only.

To add one: put the published HTML in `works/` as `N ABSTRACTIA Title.html` (the Split big works action, or
`python3 tools/split-big-works.py`, splits it if it is over 25 MiB), then add a line to `works/copies.json`:
`"N": { "file": "N ABSTRACTIA Title.html", "version": "<version from /api/w/N>" }`. `_headers` lets abstractiaxr.art
read the folder.

## QR Claim Flow

Each physical item (claw machine ball, etc.) has a UUID in the `machine_items` table.  
The QR code points to: `https://abstractia.today/claim/?id=[uuid]`  
The claim page reads the ID, shows the work, and records the claimer's wallet address.

---

© Maxximillian — ABSTRACTIA — abstractia.today
