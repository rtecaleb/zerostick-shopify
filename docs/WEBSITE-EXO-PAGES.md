# New website pages: EXO Studio, Trusted Developers, Developers, Developer tutorial, FAQ

Branch: `web/exo-developers-faq` (NOT live). `main` is the live theme, and
nothing here has been merged into it. These pages go live only when you say so.

All five pages use the same dark EXO look as the ZeroStick EXO page
(`assets/zs-exo2.css`), plus one small new stylesheet, `assets/zs-exo2-info.css`.
They don't change any existing file.

| Page | Address | Template (pick in admin) | Section file |
|---|---|---|---|
| EXO Studio | `/pages/exo-studio` | `page.exo-studio` | `sections/zs-exo-studio.liquid` |
| Trusted Developers | `/pages/trusted-developers` | `page.trusted-developers` | `sections/zs-trusted-developers.liquid` |
| Developers | `/pages/developers` | `page.developers` | `sections/zs-developers.liquid` |
| FAQ | `/pages/faq` | `page.faq` | `sections/zs-faq-hub.liquid` |
| Developer tutorial | `/pages/developer-tutorial` | `page.developer-tutorial` | `sections/zs-developer-tutorial.liquid` |

All the text sits in the section settings and blocks, so you edit it in
**Online Store > Themes > Customize** with no code. The FAQ prints Google's
FAQ structured data (FAQPage JSON-LD) for every question that's finished.

---

## 1. Preview the branch without going live

1. Shopify admin: **Online Store > Themes**.
2. Click **Add theme > Connect from GitHub**. Pick the repo
   `rtecaleb/zerostick-shopify` and the branch **`web/exo-developers-faq`**.
   Shopify adds it as an **unpublished** theme, which shoppers never see.
3. On that theme, click **... > Preview**. The address bar now has
   `preview_theme_id=...` in it.
4. A page only uses a new template once you pick it for that page, and the
   template list in the admin page editor comes from the **live** theme. Until
   the branch is merged, preview each template on any existing page by adding
   `?view=...` to the address, while the preview is open:
   - `https://zerostickgaming.com/pages/faq?view=exo-studio`
   - `https://zerostickgaming.com/pages/faq?view=trusted-developers`
   - `https://zerostickgaming.com/pages/faq?view=developers`
   - `https://zerostickgaming.com/pages/faq?view=faq`
   - `https://zerostickgaming.com/pages/faq?view=developer-tutorial`

   These sections don't use the page's own text, so any page works as the host.
5. To edit the text or links: on the branch theme, click **Customize**. Then
   use the top page picker to open the page, and choose the template.
   Amber **[OWNER]** notes appear **only in Customize**. Shoppers never see them.

> Edits made in Customize on a GitHub-connected theme are committed back to
> that branch by Shopify. That's expected.

## 2. Going live (only when you decide)

1. Merge `web/exo-developers-faq` into `main` (on GitHub: open a pull request
   and merge it). The live theme updates in about a minute.
2. Create or switch the pages in **Online Store > Pages**:
   - **EXO Studio**: a page with the handle `exo-studio` **already exists**. It
     is one of the retired manual pages and today it forwards to the manual.
     Open it and change **Theme template** from `exo-manual` to **`exo-studio`**.
     This stops the forward and the "noindex" tag. Set the title to
     "EXO Studio" and write a search description under **Search engine listing**.
   - **Trusted Developers**: **Add page**, title "Trusted Developers". Check
     that the URL handle is `trusted-developers`, and choose template
     **`trusted-developers`**. Leave the page content empty. Save, visible.
   - **Developers**: **Add page**, title "Developers", handle `developers`,
     template **`developers`**. Leave the content empty.
   - **Developer tutorial**: **Add page**, title "EXO developer tutorial".
     Check that the URL handle is **`developer-tutorial`** (the Developers page
     links to `/pages/developer-tutorial`), and choose template
     **`developer-tutorial`**. Leave the page content empty. Save, visible.
     Search description suggestion: "Build a PC app for the ZeroStick EXO:
     install, Hello EXO in Python and JavaScript, and what players see."
   - **FAQ**: a page with the handle `faq` **already exists**. It uses the
     `guide` template and has the TMR questions. Change its template to
     **`faq`**. Every TMR question from the old page is already in the new FAQ
     (under "TMR sticks and controllers"), so nothing is lost. The old body text
     stays saved in the page but is no longer shown.
3. Fill in every [OWNER] item in section 4 first. Until you do, the matching
   button or question stays hidden, so nothing broken shows.

## 3. Menu links to add (admin: Online Store > Navigation)

You can't change menus from the theme, so add these by hand:

**Main menu** (suggested):
| Label | Link |
|---|---|
| FAQ | Pages > FAQ (`/pages/faq`) |
| EXO Studio | Pages > EXO Studio (`/pages/exo-studio`) |

Optionally group them under the existing "ZeroStick EXO" item as a drop-down:
ZeroStick EXO > EXO Studio, Trusted Developers, Developers.

**Footer menu** (suggested):
| Label | Link |
|---|---|
| FAQ | `/pages/faq` |
| EXO Studio | `/pages/exo-studio` |
| Trusted Developers | `/pages/trusted-developers` |
| Developers | `/pages/developers` |

Note: the custom header and footer (`zerostick-header.liquid`,
`zerostick-footer.liquid`) have some links written into the code. If a menu
change doesn't show up, that's why. Ask Claude to add the links there.

## 4. Every [OWNER] placeholder (fill these in)

Rule used on all four pages: a link that is empty or starts with `#` is a
placeholder. Shoppers see "coming soon" or nothing there, never a dead link.
An FAQ question whose text contains `[OWNER` is hidden from shoppers and from
Google until you replace that text.

**EXO Studio** (Customize > EXO Studio page section)
1. **Download link**: the EXO Studio installer link (now `#exo-studio-download-placeholder`).
   Until you add it, the button reads "Download coming soon".
2. **Small line under the button**: now "For Windows PCs. Free to download."
   Check this is right.

**Trusted Developers** (Customize > Trusted Developers page section)
3. **Developer cards**: there are 3 placeholder cards. For each audited developer,
   fill in:
   - Developer name
   - Logo (optional)
   - What they make
   - Website link
   - Discord invite link
   - Date audited (optional)

   Then **untick "Placeholder card"**. Delete any spare placeholder cards.
   Placeholder cards show only in Customize. While all cards are placeholders,
   shoppers see "No developers are listed yet...".
4. **Apply email**: where "Apply to be listed" sends email. It's empty now, so
   the button is hidden. caleb@zerostickgaming.com is the support address used
   elsewhere on the site.

**Developers** (Customize > Developers page section)
5. **SDK download link** (now `#sdk-download-placeholder`). It shows
   "SDK download coming soon" until you add it.
6. **Docs link** (now `#sdk-docs-placeholder`). Hidden until you add it.
7. **EXO Runtime download link** (now `#runtime-download-placeholder`). Hidden until you add it.

**Developer tutorial** (Customize > Developer tutorial section). The same
three links as the Developers page; paste the same addresses in both:
10. **EXO Runtime download link** (now `#runtime-download-placeholder`). Shows
    "EXO Runtime download coming soon" until you add it.
11. **SDK download link** (now `#sdk-download-placeholder`). Shows "SDK
    download coming soon" until you add it.
12. **Docs link** (now `#sdk-docs-placeholder`). Hidden until you add it.
13. **C / C++ SDK download link** (now `#sdk-c-download-placeholder`), the
    `exo-sdk-c-<version>.zip` file. Shows "C / C++ SDK coming soon" until you
    add it. (Tutorial only.)
14. **C# SDK download link** (now `#sdk-dotnet-download-placeholder`), the
    `exo-sdk-dotnet-<version>.zip` file. Shows "C# SDK coming soon" until you
    add it. (Tutorial only.)

Nothing else on the tutorial needs filling in. Its pictures are theme files
(`assets/dev-tut-*.png`), so they work without uploading anything.

**FAQ** (Customize > FAQ hub section). These two questions are hidden until you
write them:
8. "What's the warranty on the EXO?": `[OWNER: write the EXO warranty: length,
   what it covers, who pays shipping.]` The unpublished Reserve page draft
   (local branch `exo-reserve-page`) says 1 year from delivery, with shipping
   paid both ways for defects. Confirm before you use it.
9. "What is your returns policy?": `[OWNER: write the returns policy: how many
   days, condition, who pays return shipping, how to start a return.]`

## 5. Please check these (decisions this copy depends on)

- **The 2026-11-21 store brief is now overridden in places.** That brief
  (`C:\zsg\overhaul\BRIEF.md`) said customer copy must never mention EXO Studio,
  Titan, GCV or computer-vision aim help, and that the EXO needs "no account".
  These pages follow your newer request (2026-12-06/07) instead. The account
  wording is "Third-party PC software is free today. A ZeroStick account is
  required.", and the FAQ says the EXO and phone app still need no account.
  The live EXO page FAQ still answers "Do I need an account? No." That is
  still true for the device and the app.
- **Prices**: the FAQ gives no price. It links to the product page, because the
  live page ($149.99 / $169.99) and the unpublished Reserve page draft
  ($129.99 / $150) disagree.
- **Consoles**: the FAQ uses the live wording, "PS5, Xbox Series X|S / Xbox One
  and PC". The Reserve draft also lists Switch.
- **AI aim assist answer**: it describes automatic gun detection and PC scripts
  that read the picture, framed as an accessibility accommodation, plus the
  fair-play line. It doesn't use the name "Screen Assist".
- **GPC on the Developers page**: the page promises the same GPC, a GCV-style
  Python API and the same timing goals. The SDK's C library and GPC install
  from the SDK are still in progress. The language cards say "Early access"
  (Python, JavaScript) and "In progress" (C).
- **Other products in the FAQ**: only what the store sells today:
  - TMR DualSense Edge modules
  - Mail-In TMR Service
  - ZeroStick Pro Modified Controller (PS5)
  - ZeroStick Nintendo Switch 2 Controller

  The ZS 8K, DSE Recoil Mod and ZS Link aren't mentioned.

## 6. Checks done

- `shopify theme check`: no offenses in any of the new files.
- All four JSON templates parse, and every setting and block in them matches
  its section's schema. Liquid if/for/unless/case tags balance.
- Rendered locally (liquidjs with mocked Shopify filters) at desktop and 375 px.
  No sideways scroll on phones. Shoppers see no [OWNER] text. The FAQ's
  JSON-LD holds 27 finished questions, and the 2 [OWNER] ones are left out.
- Accessibility: one h1 per page, then h2/h3 in order. The FAQ uses native
  details/summary, so it works with a keyboard and needs no script. Code boxes
  can take keyboard focus so they can scroll. Links that open a new tab say so
  to screen readers. Text colours come from the EXO design system and meet
  contrast on the dark background.

## 7. The developer tutorial (added 2026-12-08)

`/pages/developer-tutorial`: seven steps for developers, in plain English.

1. How it works (diagram: your app, the EXO library, the EXO Runtime, the EXO
   over USB; the Runtime looks after the player's account, so apps never see
   passwords, tokens or keys).
2. Install the Runtime and the SDK (Python wheel, npm package, the C / C++
   zip, the C# zip; all 1.0.0rc2), with the placeholder buttons above.
3. Hello EXO in Python, JavaScript, C, C++ and C# (stacked, one after the
   other): each shown as a code picture, with the text one click away ("Copy
   the code as text"). The code is the SDK's own getting-started code and was
   run against a test EXO Runtime before going in. The C, C++ and C# code is
   the SDK's `examples/c_app`, `examples/cpp_app` and `examples/dotnet_app`
   word for word; the SDK's tests compile and run all three on every test run.
4. `ensure_ready()` and what the player sees: it says plainly that today the
   EXO needs no subscription. The pictures are real screens from the
   2026-12-08 demo (a local test licence server, the real EXO Runtime, a
   stand-in app called "Example Aim Tool"). The demo's own folder is
   `OneDrive\Desktop\ZS CORE\EXO SDK demo 2026-12-08`.
5. Sending input, letting go (neutral), handling errors (`link_down`,
   `SubscriptionRequired`, `aux_busy`, `runtime_not_running`).
6. Porting from Titan Two / Gtuner (a summary of the SDK's porting guide,
   with the same "not affiliated with ConsoleTuner" fine print as the
   Developers page).
7. Getting listed as a Trusted Developer (button to `/pages/trusted-developers`).

Every step's extra detail sits behind a "?" button. The Developers page now
has a "Read the tutorial" button in its header and its link row (setting
"Tutorial page link", default `/pages/developer-tutorial`).

No prices, dates or legal terms are on the page. The one time on it is inside
a test screenshot and its caption says so.

Pictures (`assets/`, all under 130 KB):
`dev-tut-01-how-it-works.png`, `dev-tut-02-hello-python.png`,
`dev-tut-03-hello-js.png`, `dev-tut-code-c.png`, `dev-tut-code-cpp.png`,
`dev-tut-code-cs.png`, `dev-tut-10-app-run.png` ... `dev-tut-18-app-running.png`.

Checks: `shopify theme check` shows nothing for the new files; the template is
valid JSON and matches the section's schema; rendered locally at 1440 px and
375 px with no sideways scroll (screenshots in
`OneDrive\Desktop\ZS CORE\Website\dev-tutorial-2026-12-08`; the C / C++ / C#
additions are the `tutorial-c-*.png` files there).

## 8. Full developer docs (added 2026-12-15, LIVE on main)

The whole developer docs site (`OneDrive\Desktop\ZS CORE\developer-page\`) is now theme
templates. One section (`sections/zs-dev-docs.liquid`) renders one snippet per docs page
(`snippets/zs-dd-<page>.liquid`), built by a script from the HTML source, with the docs
sidebar, code tabs (`assets/zs-dev-docs.js`) and the docs look scoped under `.zsdd`
(`assets/zs-dev-docs.css`).

- `page.developers` = docs overview (replaces the old `zs-developers` section).
- `page.dev-<page>` = every other docs page: add-exo, why-exo, quickstart, porting, sign-in,
  capture-cv, api-python, api-c, api-cpp, api-js, api-gpc-gcv, packaging, testing,
  test-without-exo (simulator), downloads, support.
- Docs pages link to each other with `?view=<template>`, so ONE admin page
  (`/pages/developers`) serves them all, e.g. `/pages/developers?view=dev-quickstart`.
- Downloads show "Available soon"; no file links. Titan Two is named only in
  "Compatible with most GPC scripts written for the Titan Two*" with the footnote.
  Code identifiers (t2py, Titan2, TitanBridge, exo.titan_bridge, import gtuner) stay as API names.
- The tutorial and Trusted Developers pages get a docs link strip (`snippets/zs-dd-strip.liquid`).
- 2026-12-15: `page.developer-tutorial` now uses `zs-dev-docs` too (snippet `zs-dd-tutorial`). The old
  `zs-developer-tutorial` section template never rendered live (Shopify refused it); that section file is now unused.
- Home: third hero slide `.hero-slide--exo` and the EXO coming-soon card (`assets/zs-home-exo.css`, `zs-banner-exo-*`, `zs-exo-card.*`), both link `/pages/zerostick-exo`.
