# Gulnara Toregeldi: immigration guide

A static site (no build step) that works on GitHub Pages.

## Put it online

1. On GitHub, create a new repository, for example `immigration`.
2. Upload every file and the `img` folder (`index.html`, `style.css`, `app.js`, `data.js`, `config.js`, `engine.js`, `workbench.js`, `pathways.js`, `README.md`, `img/`). On GitHub's upload page you can drag the whole unzipped folder contents in, including `img`.
3. Repository **Settings > Pages**. Under "Build and deployment" choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
4. After a minute the site is at `https://<your-username>.github.io/<repo-name>/`.

To preview locally: open `index.html` in a browser.

## Files

| File | What to edit |
|---|---|
| `config.js` | Your email, languages, status wording, and the switches that control what the site claims about your services. **Start here.** |
| `data.js` | Every pathway: text, emoji sticker, animation, and which temporary visas lead to which green card paths. |
| `index.html` | Page text such as the hero, "My story", and the "Stay safe" list. |
| `img/` | Your photos. Replace a file with the same name to swap a picture. `hero-cutout.png` is the transparent silhouette. |
| `style.css` | Colors (top of file), fonts, animations. |
| `engine.js` | The questionnaire rules: which pathways match a person's answers, and the warnings. |
| `workbench.js` | The checklist window (Check yourself, Documents, Steps and forms, Watch out), saving, printing. |
| `pathways.js` | The checklist content for every pathway, with source links and a list of items not fully confirmed. Review before launch; it carries a `PATHWAYS_CHECKED` date. |
| `app.js` | Logic. You rarely need to touch it. |

## Before you promote this publicly

- **Who can give U.S. immigration advice.** Representing people in U.S. immigration matters generally requires admission to a U.S. state bar, or working under a DOJ-accredited organization. A foreign law license does not give that authority. Keep `admittedInUS` and `consultationsOpen` set to `false` until that is true, and check your state bar's advertising rules (for Connecticut, the Rules of Professional Conduct on communications about legal services).
- **Feedback.** Only publish feedback from real clients who agreed to be quoted, and check your bar's rules on testimonials. The section stays hidden until you add some.
- **Confidential information.** GitHub Pages is a static site. Do not add forms that collect case details. When you offer paid, private services, use a proper secure intake and client portal.
- **Accuracy.** Immigration fees, forms and wait times change. The site keeps wording general on purpose. Review each pathway in `data.js` before launch and add the date you last checked.

## Switches in config.js

- `admittedInUS`: `false` shows "immigration guide" wording. `true` switches the welcome to "law firm" wording and shows representation as available. Set it only when it is true, and fill in `statusNotePractice` with your real admission details.
- `demoBanner`: shows "Course project prototype" at the top. Keep it on if you present the site for class with `admittedInUS` set to `true`.
- `feedback`: add real quotes from real people who agreed to be named. The "What people say" section appears only when there is at least one.

- **Pathway content.** `pathways.js` was compiled on Dec 8, 2026 from official and secondary sources. Several USCIS pages could not be opened during compilation, so each pathway lists what is not fully confirmed under Watch out. Re-check those items against uscis.gov and update the date. No fee amounts are hard-coded; the tool links to the USCIS fee calculator.
