# Mailtemi website

## Homepage and feature content

Run `npm run astro -- dev --background`, then open `http://localhost:4321/`
(Bulgarian: `/bg/`). The approved Native duo design is now the homepage.
`/preview` remains an identical, unindexed review copy.

- Hero copy: `src/content/home/en.md` and `bg.md`.
- Mail introduction and main screenshot: `src/content/feature-sections/en/mail.md`
  and its Bulgarian equivalent.
- Calendar introduction and headings: `src/content/feature-sections/en/calendar.md`
  and its Bulgarian equivalent. Open `/preview#calendar` to see the section.
- Compact Contacts/Files heading: `src/content/feature-sections/en/contacts-files.md`;
  cards: `src/content/features/en/contacts.md` and `files.md`.
- Text-only protocol/service heading: `src/content/feature-sections/en/connections.md`;
  individual entries: `src/content/features/en/connection-*.md`.
- Each small feature: one Markdown file in `src/content/features/en/` and `bg/`.
- Original, unmodified app screenshots: `src/assets/screenshots/` (copied from
  `utemi-d/apps/mail/docs/store_listing/raw`). Astro creates responsive WebP images.

To add a feature, create a file like this:

```markdown
---
title: Your feature title
group: mail
order: 90
icon: check
---

Describe what the user can do. **Markdown formatting** and links work here.
```

The preview automatically displays published features in the section matching
their `group` (`mail`, `calendar`, `contacts`, `files`, or `connections`), sorted
by `order`.
Delete the file to remove the item, or add `draft: true` to hide it. Add the same
file in both language directories to show it in both languages.

For a screenshot card, set `layout: spotlight`, add a `screenshot` path relative
to the Markdown file, and write `screenshotAlt`. Optional `crop: 50% 44%` controls
which part of a tall screenshot is visible. Three examples are included:
`reactions.md`, `conversation-search.md`, and `markdown.md`. Leave `layout` out
for a compact icon-and-text item. Available icons: `check`, `palette`, `users`,
`send`, `shield`, `folders`, `mail`, `calendar`, `files`, `repeat`, `bell`, `move`.

The “More context at a glance” strip uses `layout: context`. Its three items are
`sender-photos.md`, `calendar-badges.md`, and `account-colours.md`. Each references
the original inbox screenshot and lists `regions` to enlarge: `x`, `y`, `width`,
and `height` in original image pixels. Multiple regions appear side by side.
Astro validates that crops stay within the source image. Text, order, and draft
visibility work the same way as other features; no separate cropped image files
are needed. The strip heading and introduction live in the Mail section file.

Calendar screenshot choices use `layout: gallery`, a `screenshot`, `caption`,
and optional `presentation: tablet`. Their Markdown body describes the view.
Add, remove, reorder or hide gallery files just like other features; the view
picker adapts automatically. Calendar `layout: spotlight` entries show a larger
feature such as invitations, using the first `regions` crop when supplied.
The gallery displays real screenshots; its controls switch the preview image.

Contacts and Files use compact screenshot cards. Connections always render as
text only, without icons or images. Both support adding, deleting, hiding and
reordering Markdown files. Each has matching Bulgarian files under `bg/`.

Existing blog posts, FAQ, changelog, and other Markdown/MDX documents keep their
current locations under `src/content/blog` and `src/content/pages`.


## Blog and RSS

Copy `templates/blog.md` to `src/content/blog/en/your-slug.md`. Fill in the
title, summary (`subtitle`), date and image fields. Put the hero image under
`public/images/posts/` and reference `/images/posts/name.webp`; add `imageAlt`.
Shared links show the same image: the build makes a JPEG of it under `/og/`. An SVG
needs a `name.share.png` beside it, because the build machine has other fonts.
Write the body as plain Markdown. Set `draft: false` to publish. The filename
sets the URL, so keep it stable after publication. Existing MDX articles work too.

Choose one to three categories in Markdown, usually two. For example,
`categories: ["Email", "Sync & Offline"]`. The available names are
`Email`, `Calendar & Contacts`, `Protocols`, `Sync & Offline`,
`Privacy & Security` and `News`. Use the same keys in both language files.
The site translates the labels and links each filter to the full category archive.

While running `npm run dev`, open `/drafts` (or `/bg/drafts`) to browse drafts.
Each opens at its normal blog URL with a draft notice. Draft previews and the
draft list exist only in the development server and are excluded entirely from
`npm run build`. They also stay out of public blog lists, categories and RSS.
Use `draft: true` while writing; set `draft: false` in both language files when
ready, then build and deploy to publish.

In local development, every post preview and blog card has a Local editor
status selector that writes the flag back to Markdown. The full post toolbar
also offers **Publish both languages**. Each language can be published
independently. These controls and their file-writing endpoint run only in
`astro dev`; production remains a static site.

Published articles automatically appear in the blog, categories and `/rss.xml`
(`/bg/rss.xml` for Bulgarian). Drafts stay out of listings and RSS. Add the same
slug under `src/content/blog/bg/` to translate it; English is the fallback.
No social-sharing preview generation is included.

## Changelog

Copy `templates/release.md` to `src/content/releases/en/VERSION.md`. Use plain
Markdown under Added, Improved and Fixed. Before publishing add `date: YYYY-MM-DD`
and set `draft: false`. Published entries require a date and sort newest first
at `/changelog`, with links such as `/changelog#v3.2.7`. Bulgarian translations
live in `src/content/releases/bg/` with English fallback.

The complete old timeline has been migrated. App-repository notes for 3.3.2
and 3.3.3 remain drafts until their release dates are confirmed. Version 4.0.1
is published in the changelog with its App Store release date, 2026-12-09.

## Roadmap

Edit `src/content/roadmap/en/*.md` and their Bulgarian equivalents. There are
five feature items: Calendar Free/Busy, platform integration, better search,
full offline mode and desktop apps.
Change title, order, body or draft visibility to update the priorities.
`templates/roadmap.md` is an example. Shipped features are presented on the
homepage, not as roadmap promises.

## Terms and Privacy

`/legal/` displays both original Markdown documents from
`src/content/pages/en/terms.md` and `privacy.md`. Edit those files to maintain
the documents. Navigation targets `/legal/#terms` and `/legal/#privacy`.
Old `/terms` and `/privacy` URLs remain static redirect pages pointing to the
corresponding sections, including Bulgarian equivalents. The legal wording
has been retained.

## Bulgarian translation

English is the source for every Bulgarian translation. The Bulgarian content
was rewritten directly from English, including all blog drafts and release
notes. Keep filenames, dates, draft flags, protocol names, code examples and
image paths aligned with English when editing translations.

Shared interface text lives in `src/i18n/ui.ts`; page content remains in
the corresponding `bg/` Markdown files. Category labels are translated for
display while their URL slugs remain unchanged. The Bulgarian legal page
uses its own translated Terms and Privacy documents.

## Validation and local server

`npm run build` generates the static site. Manage the detached development
server with `npm run astro -- dev status`, `dev logs` and `dev stop`.
FAQ content is retained for a separate follow-up.


## Production deployment

This repository is the working source for https://mailtemi.com. The redesign
was migrated from `zvasilev/web-sites`, `mail-web/`, commit `c144232`.
Make future website and Markdown changes in this repository.

GitHub Actions uses Node 24, `npm ci`, the editor tests, the production build,
and `node scripts/verify-static.mjs`. Migration branches and pull requests
build without deploying. A successful build on `main` deploys `dist/` to
GitHub Pages. `public/CNAME` and the existing Pages settings retain the domain.

The previous live version is tagged `before-native-redesign-2026-12-09`.
To roll back, run `git revert -m 1 <migration-merge-commit>` on `main` and push; the same
Pages workflow deploys the reverted site.

The repository is public: draft Markdown committed here can be read on GitHub.
The draft flag controls inclusion in the website and RSS, not repository access.
