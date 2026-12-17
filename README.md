# 1008ism.wiki

Run `node build.mjs --preview` with Node 22 or later and open preview.html. This previews the curated public projects and unlinked descriptions. The live build checks GitHub for public projects.

Everything in articles.json and unlinked.json is public. Use unlinked.json for approved display names and one-line descriptions only. Never add private repository URLs or internal notes. When a project becomes public, remove its unlinked entry and add it to articles.json.

## Publishing

Use a dedicated GitHub repository under 1008ism. Verify domain ownership in GitHub Pages and enable GitHub Actions as the Pages source. Push the tracked files to main and check the Pages deployment. Set the custom domain to 1008ism.wiki in Pages settings. At the authoritative DNS provider, review existing records before configuring the apex for GitHub Pages. Preserve email and verification records. Verify the domain check and enable HTTPS when available.

- [Domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
- [Custom domain and DNS instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

The workflow runs on main pushes, manual dispatch and daily at 03:17 UTC. Run `node --test` and `node build.mjs` locally to test and generate dist with network access. Only dist is deployed. The build queries GitHub anonymously. A failed refresh leaves the previous deployment in place. If a repository becomes private, remove any corresponding public article from source and trigger a fresh deployment immediately. Previously published material may remain in Git history.

## Editing

Each public repository with a description gets a link and one line. To customize it, add an entry to articles.json using the exact repository name and a pair of strings for the display name and short description. Repositories without either description are skipped.
