# Contributing

- [Where things are](#where-things-are)
- [Try it on your computer](#try-it-on-your-computer)
- [Change the website](#change-the-website): pages, shared pages, examples
- [Before a pull request](#before-a-pull-request)
- [Releases](#releases): npm package, catalogue action, template

**You want to add a dataset?** That happens in
[waterpark-recipes](https://github.com/freva-org/waterpark-recipes).

**You want a website for your own data?** Use
[waterpark-template](https://github.com/freva-org/waterpark-template). You do not
need this repository for that.

## Where things are

| | |
|---|---|
| `landingpage/` | the website of DKRZ: its pages, content and options |
| `landingpage/packages/waterpark/` | [`@freva-org/waterpark`](landingpage/packages/waterpark/README.md), the npm package it is built with: components, theme, integration |
| `catalogue/` | [the tools](catalogue/README.md) that crawl the stores and build the catalogues |
| `actions/catalogue/` | [a GitHub action](actions/catalogue/README.md) that does the same for other hubs |
| `template/` | the content of [waterpark-template](https://github.com/freva-org/waterpark-template). Change it here, see [Template](#template) |
| `listmonk/` | our templates for the emails and pages of listmonk |
| `.dev/` | the development stack |
| `justfile` | all commands; `just` lists them |

The text or look of our own website: `landingpage/`. Something that other hubs
should get, too: the package. Nothing in the package may point to services of
DKRZ, a test looks for that.

## Try it on your computer

### The website alone

You need [just](https://just.systems), Node 22.23.4 or newer, and Python 3.

```sh
just site::serve     # http://localhost:8000, reloads when you change something
```

The first start takes about ten minutes, because it builds Python and the
notebook. This is enough for most changes. Announcements and newsletter do not
work in it.

### Everything

With containers and behind a proxy, as in production. You need just, and Docker
or Podman.

```sh
just dev             # in the foreground, Ctrl-C stops it
just up              # in the background
```

With Podman: `COMPOSE=podman-compose just dev`.

| | |
|---|---|
| <http://localhost:8000> | the website |
| <http://localhost:8000/admin> | listmonk; user and password are in `.dev/compose.yml` |
| <http://localhost:8000/mailbox/> | all emails. None leaves your computer, so you can sign up with any address |

`just announce` shows a test notice for four hours.

Only the proxy can be reached from outside. It is Caddy here and nginx in
production, and both have to pass on the same addresses: if you change
`.dev/Caddyfile`, change the nginx configuration in dkrz-deployments, too.

```sh
just logs listmonk   # follow one service, or all without a name
just restart docs    # after a change in landingpage/shared/ or examples/
just mail            # what the mailbox has caught
just down            # stop, keep the data
just nuke            # delete everything, the database, too (asks first)
```

### If it does not work

Start with `just doctor`. It prints the configuration, the containers and their
last messages.

- **A 404 or 502.** If the page says "This came from Caddy", a container does not
  answer. If not, the website itself does not have that page.
- **Nothing on port 8000.** Something else may use it: `pgrep -af "astro dev"`.
- **No Python, notebook, tree, STAC or Data Browser.** Run `just site::prepare`,
  then `just restart docs`.

## Change the website

| | |
|---|---|
| pages | `landingpage/src/content/docs/`, `.md`, or `.mdx` for components. `index.mdx` is the landing page |
| sidebar and menus | `landingpage/src/nav.mjs`. The label of a page is its title |
| title, storage, catalogue, features | `landingpage/waterpark.config.mjs`. [All options](landingpage/packages/waterpark/README.md#options) |
| list of buckets | `landingpage/buckets.toml` |
| colours and type | `src/styles/theme.css` in the package |
| tree, STAC Browser, Data Browser, Python | `integrations/freva.mjs` in the package |

### Shared pages

The pages in `landingpage/shared/` belong to
[grid-doctor](https://github.com/freva-org/grid-doctor). **Change them there.** A
change here fails the check and is overwritten by the next update. The workflow
`sync-shared` looks for a new version every day.

```sh
just site::shared           # did somebody change them here?
just site::shared-update    # get the newest version
```

### Examples

`landingpage/examples/` has short, complete programs, and the build turns them
into pages. Each has to run on its own, with nothing but
`examples/requirements.txt`.

```sh
just site::examples 03      # run one and refresh its figure; all without a number
just site::examples-check   # which figures are older than their example?
```

Commit the figures in `landingpage/assets/examples/`, too. The build of the website
never reads the data on S3. So a bucket that is being moved shows up as a failed
run of `examples`, and does not stop other changes.

A new example gets into the menus by itself, in the order of the number in its file
name. The overview is `landingpage/examples/index.md`.

## Before a pull request

```sh
just hooks           # once: checks before every commit
just check           # what CI runs for the website; needs tox
```

| You changed | Also run |
|---|---|
| the package or `template/` | `cd landingpage; packages/waterpark/scripts/test-template.sh` |
| `catalogue/bin/` | `pip install -r catalogue/tests/requirements.txt; pytest catalogue/tests` |
| `actions/catalogue/` | `cd actions/catalogue; pip install -e ".[tests]"; pytest` |

A pull request that others will notice in the package needs a line in its
[`CHANGELOG.md`](landingpage/packages/waterpark/CHANGELOG.md).

## Releases

The website of DKRZ has none: `main` is what is online. These three have:

| | How others get it | Release |
|---|---|---|
| [npm package](#npm-package) | npmjs.com | tag `waterpark-npm-v<version>` |
| [catalogue action](#catalogue-action) | GitHub, from this repository | tags `catalogue-v<version>` and `catalogue-v1` |
| [template](#template) | the button "Use this template" | a commit to `waterpark-template` |

### npm package

1. In a pull request:
   - Set the new version in `landingpage/packages/waterpark/package.json`,
     `landingpage/package.json` and `template/package.json`.
   - Run `npm install` in `landingpage/`, which updates `package-lock.json`.
   - Write what changed into
     [`CHANGELOG.md`](landingpage/packages/waterpark/CHANGELOG.md), under
     `## <version>`. It becomes the text of the GitHub release.
2. After the merge, push the tag:

   ```sh
   git switch main
   git pull
   git tag waterpark-npm-v2612.1.0
   git push origin waterpark-npm-v2612.1.0
   ```

3. The workflow *Publish npm package* tests the package, publishes it and creates
   the GitHub release. If the environment `npm` has reviewers, one of them has to
   approve the run.
4. Check it: `npm view @freva-org/waterpark version`
5. Update the [template](#template).

A version number is year and month, then a number for new features and one for
fixes. npm accepts each only once.

To test everything without publishing, start the workflow by hand.

**If publishing fails** with `ENEEDAUTH` or 404, npm did not accept the workflow.
Compare the settings below, then choose "Re-run failed jobs". You do not need a
new tag.

<details>
<summary>Setup, needed only once</summary>

There is no token. npm trusts this workflow:

1. GitHub: Settings > Environments > New environment `npm`. With "Required
   reviewers", somebody has to approve every release.
2. npmjs.com: the package > Settings > Trusted Publisher > GitHub Actions, with
   the organization `freva-org`, the repository `waterpark`, the workflow
   `publish-npm.yml` and the environment `npm`.

npm can only trust a workflow for a package that exists. So the first version of a
new package has to be published by hand, in `landingpage/`:

```sh
npm ci
npm login
npm publish -w @freva-org/waterpark
```

This is also the way out if the workflow cannot publish. Push the tag afterwards:
the workflow sees that the version is on npm and only creates the GitHub release.

</details>

### Catalogue action

There is nothing to publish, GitHub takes the action from the tag. See
[its README](actions/catalogue/README.md#release).

### Template

`template/` is tested here together with the package.
[waterpark-template](https://github.com/freva-org/waterpark-template) is the copy
that people use. After a release of the npm package, or a change in `template/`,
copy it over. With both repositories next to each other:

```sh
cd waterpark-template
git switch main
git pull
git switch -c update
git -C ../waterpark fetch
git -C ../waterpark archive origin/main:template | tar x
npm install
npm run build
git add -A
git commit -m "Update to 2612.1.0"
```

Delete by hand what was deleted in `template/`.

Only do this when the new version is on npm, or `npm install` fails. If something
changed for users, update the
[guides](https://github.com/freva-org/waterpark-template/wiki), too.
