# Guidance for coding agents

## Project at a glance

This is Kasia Skoczylas's static portfolio site, published with GitHub Pages at <https://kasiaskoczylas.github.io/>. It uses plain HTML, CSS, and JavaScript; there is no framework, package manager, or build step. Read `README.md` for the file map and local preview instructions.

## Product and design priorities

- Treat the supplied design and the current published layout as the visual source of truth. Preserve the established composition, colors, typography, image crops, and spacing unless the user asks to change them.
- The user cares about alignments as they look to a person, not just matching CSS values. Compare the visible edges of related elements (title artwork, portrait, video frames, and contact area) at the same viewport size.
- When asked for a small, specific adjustment, keep the change scoped to that adjustment. Do not move or restyle other elements as a side effect unless required, and explain any necessary related change.
- Use the existing Pixelify Sans page typography and image assets for the title artwork. Do not recreate the title graphics with a substitute font.
- Keep the page's light color scheme. Avoid changes that make browser dark-mode settings recolor the design.
- Maintain responsive behavior and accessible markup: meaningful image alt text, semantic headings, usable links and controls, and reduced-motion support for any added animation.
- Do not invent content, links, or assets. Ask only when a missing detail prevents the requested work; otherwise use the current site content and make the smallest reasonable assumption.

## Important files and content model

- `index.html` contains the page structure and the JavaScript that loads portfolio data, builds YouTube and Instagram embeds, and hides disabled sections and their navigation links.
- `styles.css` contains visual styling, layout, breakpoints, and the sticky navigation behavior.
- `data/sections/` contains one JSON file per existing portfolio section, with video titles, YouTube/Instagram URLs, optional video paths and descriptions, section visibility, and editable initial video limits where configured.
- `data/site-layout.json` holds section title text, sizes, and alignments.
- `data/section-order.json` holds the CMS-managed order of the portfolio sections.
- `videos/` holds the optional MP4 clips used for hover previews.
- `.pages.yml` defines which fields Pages CMS can edit.
- `images/` contains the page's artwork, title graphics, portrait, background, and icon.

Pages CMS groups editing into Portfolio content, Section ordering, and Site appearance. It edits the titles, size, and alignment for the existing portfolio sections and the CV label, along with video titles, links, optional full-length MP4 files, optional MP4 hover clips, and visibility for Shorts, Music Videos, Social Campaigns, Corporate, Animation, and Podcast. Shorts, Music Videos, Social Campaigns, and Corporate have editable video limits before their section-specific “show more” buttons; current limits are 6, 2, 2, and 2. Both full videos and preview clips upload into `videos/` and are referenced by their public `/videos/...` paths. When an MP4 is available, the page reads its dimensions and applies a matching vertical, square, or horizontal layout to the card and pop-up. For YouTube or Instagram videos without an MP4, the per-video orientation setting controls the layout. Uploading a full-length MP4 uses the browser's video player instead of the YouTube or Instagram embed. The preview button's dark/light theme is selected per video in Pages CMS. The Section ordering file stores the order of the six portfolio sections; Bio and Contact remain fixed. Title alignment ranges from -100 (left edge) through 0 (center) to 100 (right edge). Title sizes are Figma font-size values scaled against the Bio text size of 36 px; for example, `200` renders at `200 / 36` times the Bio text size. Hiding a section also hides its navigation link. Adding a new section is a code change: keep the navigation, section markup, JavaScript section definition, CMS configuration, data shape, title settings, and ordering options in sync.

When editing CMS video behavior, preserve support for YouTube watch links, Shorts links, `youtu.be` links, and public Instagram post/Reel links. The page uses YouTube's privacy-enhanced embed domain and hides Instagram captions in the embedded player. Uploaded MP4 dimensions and the per-video orientation setting control both card and pop-up shape; do not assume vertical videos only appear in the Shorts section.

## Check Pages CMS before changing code

For every request that changes portfolio content or an existing CMS setting, first inspect `.pages.yml` and the relevant JSON file under `data/` to see whether Pages CMS already provides the requested control. Do not start by editing HTML, CSS, JavaScript, or JSON when the owner can make the requested change in Pages CMS.

- If the requested change is available in Pages CMS, tell the owner where to find it using the current group, section, and field labels from `.pages.yml`, and explain the steps to update and save it. For videos, mention the correct section and relevant fields (such as title, link, preview clip, full video, orientation, or button theme). For section visibility, explain that the visibility control also hides or restores its navigation link.
- For adding or editing a video in an existing section, guide the owner to that section's **Videos** list under **Portfolio content**. Explain how to expand and edit an entry or add one, but verify the current CMS config before promising a particular control such as drag-and-drop ordering.
- For whole-section order, direct the owner to **Section ordering** and explain the controls currently configured there.
- For title text, size, or alignment, point to **Site appearance → Section title layout** and explain the corresponding fields. Alignment runs from `-100` (left) through `0` (center) to `100` (right). Size is entered as the Figma font-size value and scales relative to the 36 px Bio text size.
- Before advising how CMS edits are published, check the repository's current Pages CMS/GitHub setup if available. Explain whether saving writes to a branch or directly to the publishing branch; never assume that the CMS uses a PR workflow.
- If the requested setting is not present in `.pages.yml`, say so clearly and offer the appropriate code/configuration change. New sections require synchronized site markup, JavaScript, data, and CMS configuration; do not claim the CMS can add them until those pieces exist.
- If the owner explicitly asks for a code change, proceed with the code change even when a CMS control exists, while noting the CMS route when useful.

For a non-programmer-friendly walkthrough of the Pages CMS and Codex workflows, see [`GETTING_STARTED.md`](GETTING_STARTED.md).

The contact form submits the visitor's email address, optional subject, and message to `https://formspree.io/f/mvkrogor` using JavaScript and displays a success or error banner on the site. The `subject` field sets the notification email's subject; omit it from the JavaScript submission when blank so Formspree uses its default. Disable the send button while sending, reset fields only after success, and preserve the message when submission fails. Keep the standard HTML POST as a no-JavaScript fallback to Formspree's confirmation page. The site has no custom backend. The separate email link still uses `mailto:` and opens the visitor's email app.

## Git workflow

- At the start of each new request, check for existing uncommitted work, an active feature branch, or an open PR. Whenever work is already in progress, ask the owner whether the new request belongs in that same change/PR or should have its own branch and PR; wait for the answer before editing. Do not guess based on whether the changes seem related. If the owner chooses a separate change, branch from the latest `origin/main`; if they choose to combine it, continue on the existing branch and update its PR.
- Start every change from the latest remote `main`: check the worktree, fetch `origin/main`, and create the dedicated branch from `origin/main` (not from a possibly stale local `main`). For example, use `git fetch origin main` followed by `git switch -c docs/short-description origin/main`. Do not commit or push work directly to `main`, and preserve any pre-existing user changes.
- Use short, descriptive, lowercase kebab-case branch names with a type prefix: `feat/`, `fix/`, `docs/`, or `chore/` (for example, `docs/add-agent-guidance`).
- Keep each change focused, review the final diff, and run the appropriate validation before publishing. For documentation-only changes, run `git diff --check`; for visual changes, start and inspect the local preview when requested or available. Avoid unrelated formatting or asset renames.
- Write concise commit subjects in the form `<type>(optional-scope): <imperative summary>`, such as `docs: add agent guidance` or `fix(layout): align portrait with video frames`. Use `feat`, `fix`, `docs`, or `chore` as appropriate.
- If the owner asks to review a preview or result before publication, wait for that approval before committing or pushing. After approval, complete the commit, push, and PR steps without asking again.
- Before pushing, verify GitHub authentication without displaying or copying any token. If `gh` is installed, check `gh auth status --hostname github.com`; `gh auth setup-git --hostname github.com` configures Git to use an authenticated GitHub CLI login. On macOS, if `gh` is not on `PATH`, check common Homebrew locations such as `/opt/homebrew/bin/gh` and `/usr/local/bin/gh`. Never ask the owner to paste a password or token into chat. If authentication is unavailable, explain the specific sign-in step needed and continue once it is ready.
- Push the feature branch to `origin`, confirm the remote branch exists, then open a pull request from that branch into `main`. Opening the PR is part of completing a code change; do not stop after a local commit or branch push. Base the PR title and description on the actual diff, verify the PR's base, head, and open state, and give the owner its URL.
- Create pull requests as open and ready for review by default, not as drafts. Use `gh pr create` without `--draft`, and verify that `isDraft` is `false`. Only create a draft PR when the owner explicitly requests one.
- Do not merge or deploy unless the user asks you to.
- There are no numbered releases or formal version-bump rules at present. Do not invent version numbers or add version files without a request.

## Validation and reporting

- This repository has no automated test suite or build step. Do not add or run tests unless the user asks for testing.
- For documentation-only changes, review the diff and run `git diff --check`.
- For code or visual changes, use the checks appropriate to the request. If visual output matters, inspect a local browser rendering at desktop and mobile sizes when available; do not claim a visual check that was not performed.
- In the final update, state what changed, which branch/commit contains it, what was checked, and any limitation that affects the result. Keep explanations clear for a site owner who is new to programming.

## Writing a pull request description

Base the PR description on the actual branch diff and the user's request. Explain the outcome in plain language so a non-programmer site owner can understand it. Keep it concise and factual:

1. State what the PR changes.
2. Give the reason or user-facing benefit.
3. Mention relevant files or behavior only when that helps review.
4. Say what validation was actually performed. If tests were not run, do not imply they passed.
5. Mention visual/deployment effects or limitations when relevant; avoid unrelated history and speculative future work.

Use this template, removing headings that do not apply:

```markdown
## Summary
- [Describe the user-visible or repository change.]

## Why
- [Explain the request or problem this addresses.]

## Validation
- [List checks actually performed, or say why no checks were needed.]

## Notes
- [Add relevant visual, CMS, or deployment details; omit if there are none.]
```

For the PR that adds this file, a suitable title and description are:

**Title:** `docs: add repository guidance for agents`

```markdown
## Summary
- Add `AGENTS.md` with project-specific design, CMS, and Git workflow guidance.
- Document how to write clear, accurate pull request descriptions.

## Why
- Keep future changes consistent with the portfolio's existing design and the owner's preferred review workflow.

## Validation
- Reviewed the documentation diff.
- `git diff --check` passed.
- No application code changed; no test suite is configured.
```
