# Shoals Insight Group website

A single-page static site: everything (pages, styles, logo) is inside `index.html`.
No build step is needed.

## Deploy with GitHub + Cloudflare Pages

1. Create a new repository on GitHub (for example `shoals-insight-group-website`).
2. Upload the contents of this folder (`index.html`, `logo.png`, `README.md`) to the repository and commit.
3. In Cloudflare, go to **Workers & Pages → Create → Pages → Connect to Git** and pick the repository.
4. Build settings: Framework preset **None**, build command **(leave empty)**, output directory **/**.
5. Deploy, then under **Custom domains** add `shoalsinsightgroup.com` and `www.shoalsinsightgroup.com`
   (move them off the old project first if they are attached there).

## Before going live

- The contact form shows a thank-you message but does not send anywhere yet. Connect it to a form
  service (for example Formspree, Basin, or a Cloudflare Pages Function) to receive submissions.
- The "Privacy policy" links point to `#`. Add a privacy page or link.
