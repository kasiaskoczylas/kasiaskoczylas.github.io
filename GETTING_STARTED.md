# Getting started with the portfolio

This guide is for Kasia when she wants to update the portfolio herself or ask Codex to help with a design or code change. You do not need to use VS Code.

## For content updates: use Pages CMS

Use Pages CMS for routine edits to content and settings that already appear in its editor. Open the portfolio repository in Pages CMS, then choose the relevant group. The names below match the current repository configuration; the editor can change over time.

### Portfolio content

Choose **Bio** to edit the paragraphs, or choose **Shorts**, **Music Videos**, **Social Campaigns**, **Corporate**, **Animation**, or **Podcast** to edit a portfolio section.

- To change a project, expand its video entry and edit the fields shown, such as its title, YouTube or Instagram link, preview clip, full video, orientation, or button theme.
- To add a project, use the section's **Videos** list and add an entry. Fill in the required title and link. A hover preview and a full MP4 file are optional.
- To upload an MP4, choose the relevant file field and upload/select it in the video library. The full video is used in the pop-up; the preview clip is the short muted clip used on hover.
- Use **Show this section and its navigation link** to hide or restore a section and its navigation link together.
- Shorts, Music Videos, Social Campaigns, and Corporate also have fields for project overview, role, creative approach, and how many videos appear before that section's **show more** button.

### Section ordering

Choose **Section ordering** and drag the six portfolio sections into the order you want. **Bio** and **Contact** stay in their fixed positions. Save the change in Pages CMS.

### Site appearance

Under **Site appearance**, choose **Section title layout** to edit the existing section titles and CV label. The title size uses the Figma font-size value, scaled against the Bio text size of 36 px. Alignment ranges from `-100` (left) to `0` (center) to `100` (right). Other configured appearance settings, such as colors and backgrounds, are also managed here.

The CMS only offers controls that are configured in this repository. If you cannot find a setting or section in the editor, it may require a code/configuration change. In particular, adding a new portfolio section requires development work. Check whether the CMS shows a **Section ordering** control before expecting to reorder whole sections.

After saving, check the live site once the CMS's GitHub changes have been published. The CMS may be configured to save directly to a branch or to use a review workflow; follow the workflow shown for this repository.

## For design or feature changes: use Codex

### One-time setup

1. Install [GitHub Desktop](https://desktop.github.com/) and sign in with your GitHub account.
2. In GitHub Desktop, clone `https://github.com/kasiaskoczylas/kasiaskoczylas.github.io.git` to your Mac.
3. Install and open the ChatGPT desktop app, sign in, select **Codex**, and open the cloned portfolio folder.

### Each time you want a code change

1. In GitHub Desktop, fetch the latest changes. Update your local `main`, then create a new branch for the change. Do not work directly on `main`.
2. In Codex, describe the change in everyday language. You can attach a screenshot or image as a reference. Ask Codex to follow this repository's `AGENTS.md` instructions.
3. Ask Codex to start a local preview. Open <http://localhost:8000> in your browser to see it. If needed, the preview can be started from the repository folder with:

   ```sh
   python3 -m http.server 8000
   ```

   Stop the preview with `Ctrl+C` in the Terminal window running it. Do not open `index.html` by double-clicking it; the site loads data files that need a local web server.
4. Review the preview and the change summary. Ask for adjustments if needed.
5. Commit and push the branch, then open a Pull Request on GitHub. Once the PR is reviewed and merged into `main`, GitHub Pages publishes the update.

You can start with this prompt:

> Read `AGENTS.md` and follow the repository instructions. Please make this change: [describe the change]. Work on a new branch based on the latest `main`, start a local preview so I can check it in my browser, and explain what changed. Do not edit `main`. Once I approve the result, help me commit the branch and open a Pull Request.

## Which route should I use?

- **Pages CMS:** change an existing title, video, link, description, visibility setting, title size/alignment, or other setting already shown in the CMS.
- **Codex:** change how the site looks or works, fix a layout issue, add a feature, or create a new section or CMS control.

If you are unsure, ask Codex to check whether the request can be done in Pages CMS before changing code.
