# Public Site (zems.dev)

The source of the project website, <https://zems.dev>. It is a Vite and React app that renders the repo's public
markdown. The app is prerendered to static files, which GitHub Pages serves from the public mirror
([zems-public](https://github.com/mzingg/zems-public)). Every page is also served as raw markdown at its page URL plus
`.md`, and `llms.txt` indexes those twins.

## Run it

```bash
npm install
npm run dev        # dev server with hot reload at http://127.0.0.1:40201 (pages only, no markdown twins)
```

To preview the deployable static site:

```bash
npm run build      # writes the pages, the markdown twins and llms.txt to target/site
npm run start      # serves target/site at http://127.0.0.1:40201
```

## Editing content

The site holds no content of its own. Edit the root `README.md` and `docs/*.md` for the suite pages. For a multi-page
section such as an essay, edit a folder `docs/<section>/` with its own `README.md`. For a library's area, edit its
`README.md` and `docs/*.md`. A library appears on the site once its POM is marked `<zems.public>true</zems.public>`. A
relative link that points at nothing published fails the build.
