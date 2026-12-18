# Nipun Anuradha – Portfolio

A static portfolio (HTML, CSS, vanilla JS). No backend, no build step, no API keys.
All content lives in `js/data/*.js`; you never need to touch `main.js`.

## Deploy on GitHub Pages
1. Create a public repository and upload everything in this folder (keep `index.html` at the top level).
2. Repository **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`.
3. Open `https://YOUR-USERNAME.github.io/YOUR-REPO/` after a minute or two.
4. Replace `YOUR-USERNAME/YOUR-REPO` in `robots.txt` and `sitemap.xml` with your real URL.

To preview locally, open `index.html` in a browser.

## Editing content
| Task | What to do |
|---|---|
| Change profile picture | Replace `assets/images/profile.jpg` (portrait, about 4:5, under 300 KB). |
| Edit name, email, links, intro | `js/data/personal.js` |
| Update skills | `js/data/skills.js`. Add `{name:"X", learning:true}` for skills you are still learning. |
| Add a project | Copy a block in `js/data/projects.js` and fill it in. |
| Add project screenshots | Put images in `assets/images/projects/`, then list them in `images: [...]`. |
| Add a GitHub link | Set `github: "https://github.com/you/repo"`. Leave `""` to hide the button. |
| Add a qualification | Add a certificate in `js/data/certificates.js` (see below). The degree is in `education.js`. |
| Replace CV | Replace `assets/documents/cv.pdf`, keeping the same filename. |
| Experience, hobbies | `js/data/experience.js`, `js/data/hobbies.js` |

## Adding a certificate
1. Copy the image and/or PDF into `assets/certificates/`.
2. In `js/data/certificates.js`, uncomment and fill in the example entry. `category` must match one of the five names in `CERT_CATEGORIES`.
3. Commit. The gallery, filters, and summary counts update automatically. With no entries, the section shows an empty state, so no fake certificates appear.

## Contact form
It builds a `mailto:` link, so it opens the visitor's email app. Nothing is sent to a server.

## Checklist before publishing
- [ ] Email, GitHub, and LinkedIn in `personal.js`
- [ ] `assets/images/profile.jpg`
- [ ] `assets/images/graduation.jpg`, plus completion year and GPA in `education.js`
- [ ] `assets/documents/cv.pdf`
- [ ] Employment dates (and optional logos) in `experience.js`
- [ ] Project text, status, screenshots, and links in `projects.js` (the text is sample wording; verify every line)
- [ ] Hobby photos in `assets/images/hobbies/`
- [ ] Your real certificates in `certificates.js`
- [ ] URLs in `robots.txt` and `sitemap.xml`
- [ ] Optional: add `assets/images/og.jpg` and point `og:image` at the full URL for link previews
