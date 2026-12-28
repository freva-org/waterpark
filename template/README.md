# My data hub

A website for climate data on S3, built with
[Waterpark](https://github.com/freva-org/waterpark). The
[guides](https://github.com/freva-org/waterpark-template/wiki) explain every step.

## Start

1. **Use this template** (the green button) to make a repository of your own.
2. Settings > Pages > Source: **GitHub Actions**. Then start the workflow
   *Site* (Actions > Site > Run workflow). It shows data of
   [waterpark.dkrz.de](https://waterpark.dkrz.de) until you put in your own.
3. Change these files:

| File | |
|---|---|
| `waterpark.config.mjs` | title, address of your S3 storage and of the catalogue |
| `buckets.toml` | the buckets on the landing page |
| `src/content/docs/index.mdx` | the landing page: title, text, picture |
| `src/content/docs/` | all other pages, in Markdown or MDX |
| `src/assets/`, `public/favicon.svg`, `src/theme.css` | logo, picture, icon and colours |

Your storage must allow other websites to read it (CORS):
[what to set](https://github.com/freva-org/waterpark/tree/main/landingpage/packages/waterpark#your-storage-must-allow-the-website-cors).

## The catalogue

The STAC Browser shows any static STAC catalogue or STAC API. If you have one,
put its address into `waterpark.config.mjs`. If not, the workflow *Catalogue*
can make one from your Zarr stores:

1. Describe your datasets in `drs/datasets.toml`.
2. Start the workflow *Catalogue*. It writes the catalogue to the branch
   `catalogues`.
3. Put its address into `waterpark.config.mjs`.

You do not need this workflow; delete it and `drs/` if you have a catalogue.

## Announcements

To show a notice above the header, for example for a maintenance window:

1. Once: switch `announcements` on in `waterpark.config.mjs`.
2. Start the workflow *Announcement* and fill in the form. Without a text, it
   removes the notice.

The repository has to be public for this.

## On your computer

Needs [Node](https://nodejs.org) 22.23.4 or newer.

```sh
npm install
npm run dev      # http://localhost:4321, reloads when you change something
npm run build    # the finished site, in dist/
```

Commit the `package-lock.json` that `npm install` writes, so that every build
uses the same versions.

`dist/` is plain files: any web server can host it. Set `site` and `base` in
`astro.config.mjs` for that, or let the workflow *Site* write the site to a
branch that the server fetches: see the comments in
`.github/workflows/site.yml`. The build fails if a link leads nowhere.
