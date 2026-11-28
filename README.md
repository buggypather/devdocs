# [DevDocs](https://devdocs.io) — API Documentation Browser

## This fork (buggypather/devdocs, branch `main-custom-docs`)

This is [freeCodeCamp's DevDocs](https://github.com/freeCodeCamp/devdocs) with these additions,
kept up to date with the original. Everything below this section is the original README.

**Doc packs: documentation added by link.** Under **Preferences → Doc packs**, paste the address
of a pack (a GitHub repository's address, whose `pack` branch is used when that's where the docs are, any HTTPS site that allows it, or
`http://localhost:<port>` on your own computer) and its docs join the doc list, to be enabled,
installed for offline reading and updated like DevDocs' own. Packs are kept per browser; the
address is previewed as you type, and a failed one says why. See [docs/doc-packs.md](docs/doc-packs.md).
Packs are built with [devdocs-pack-builder](https://github.com/buggypather/devdocs-pack-builder)
(from Markdown, Jupyter notebooks, Python docstrings or an `llms.txt`), or with this repository's
scrapers. Some packs:

| Pack | Address to paste |
| --- | --- |
| Firebase JavaScript SDK | `https://github.com/buggypather/devdocs-pack-firebase/tree/pack` |
| Firebase guides | `https://github.com/buggypather/devdocs-pack-firebase-guides/tree/pack` |
| Google Cloud | `https://github.com/buggypather/devdocs-pack-google-cloud/tree/pack` |
| Android Open Source Project | `https://github.com/buggypather/devdocs-pack-aosp/tree/pack` |
| Chromium | `https://github.com/buggypather/devdocs-pack-chromium/tree/pack` |
| Google Colab | `https://github.com/buggypather/devdocs-pack-colab/tree/pack` |

**Reading:**
- **Doc bar**: a button pinned at the top left names the opened doc and opens its contents, over
  the page, in the sidebar's order. Beside it: **bookmarks** (grouped by doc, kept in this browser),
  **Previous / Next** to read a doc like a book, and **Help**. On phones they sit at the end of the
  search bar.
- **Categories**: docs are sorted into ten categories (Languages, Web platform, Frameworks &
  platforms, Libraries, Testing, Tools, Databases, AI & data, Servers & services, Other). The sidebar
  and the doc list group by them, and typing a category (`db`, `web`…) then Tab searches only its docs.
- **Resume where you left off**: opening DevDocs reopens the page you were reading, at the same
  place (a preference turns it off).

**Building docs:**
- Scrapers for Google's devsite sites: Firebase guides, Android developers' guides, the Android
  Open Source Project and Google Cloud, sharing one set of filters (`lib/docs/scrapers/devsite.rb`).
- Icons for docs: `npm run icon -- <slug> <website>` fetches a site's icon for a doc or a pack.
- Runs on Windows (`fiddle` for Ruby 4.0's console).
- Docker builds take `--build-arg DOCS=…`: `--default` (a handful of DevDocs' own docs, the
  default here), `--all`, or a list of slugs.

**Running it on Windows:** install **Ruby+Devkit 4.0.9-1 (x64)** from
[rubyinstaller.org](https://rubyinstaller.org/downloads/) (keep "Run ridk install" ticked and accept
its defaults), then double-click **`start-devdocs.cmd`** in this folder. The first time it installs
what DevDocs needs, which takes a few minutes; after that it just starts, and opens
[localhost:9292](http://localhost:9292). Close its window to stop DevDocs.

**With Docker (Windows, macOS or Linux):** install
[Docker Desktop](https://www.docker.com/products/docker-desktop/), then in this folder:

```sh
docker build -t devdocs-custom .
docker run --name devdocs -d -p 9292:9292 --restart unless-stopped devdocs-custom
```

Open [localhost:9292](http://localhost:9292). It starts by itself whenever Docker Desktop runs. To
update: `git pull`, then `docker rm -f devdocs`, and the two commands again (your packs, bookmarks
and offline docs are kept in the browser).

---

DevDocs combines multiple developer documentations in a clean and organized web UI with instant search, offline support, mobile version, dark theme, keyboard shortcuts, and more.

DevDocs was created by [Thibaut Courouble](https://thibaut.me) and is operated by [freeCodeCamp](https://www.freecodecamp.org).

## We are currently searching for maintainers

Please reach out to the community on [Discord](https://discord.gg/PRyKn3Vbay) if you would like to join the team!

Keep track of development news:

* Join the `#contributors` chat room on [Discord](https://discord.gg/PRyKn3Vbay)
* Watch the repository on [GitHub](https://github.com/freeCodeCamp/devdocs/subscription)

**Table of Contents:** [Quick Start](#quick-start) · [Vision](#vision) · [App](#app) · [Scraper](#scraper) · [Commands](#available-commands) · [Contributing](#contributing) · [Documentation](#documentation) · [Related Projects](#related-projects) · [License](#copyright--license) · [Questions?](#questions)

## Quick Start

Unless you wish to contribute to the project, we recommend using the hosted version at [devdocs.io](https://devdocs.io). It's up-to-date and works offline out-of-the-box.

### Using Docker (Recommended)

The easiest way to run DevDocs locally is using Docker:

```sh
docker run --name devdocs -d -p 9292:9292 ghcr.io/freecodecamp/devdocs:latest
```

This will start DevDocs at [localhost:9292](http://localhost:9292). We provide both regular and Alpine-based images:
- `ghcr.io/freecodecamp/devdocs:latest` - Standard image
- `ghcr.io/freecodecamp/devdocs:latest-alpine` - Alpine-based (smaller size)

Images are automatically built and updated monthly with the latest documentation.

Alternatively, you can build the image yourself:

```sh
git clone https://github.com/freeCodeCamp/devdocs.git && cd devdocs
docker build -t devdocs .
docker run --name devdocs -d -p 9292:9292 devdocs
```

### Manual Installation

DevDocs is made of two pieces: a Ruby scraper that generates the documentation and metadata, and a JavaScript app powered by a small Sinatra app.

DevDocs requires Ruby 4.0.9 (defined in [`Gemfile`](./Gemfile)), libcurl, webp, bsdtar (included in macOS, the `libarchive-tools` package on Debian and Alpine), and a JavaScript runtime supported by [ExecJS](https://github.com/rails/execjs#readme) (included in OS X and Windows; [Node.js](https://nodejs.org/en/) on Linux). On Arch Linux run `pacman -S ruby ruby-bundler ruby-erb ruby-irb`.

Once you have these installed, run the following commands:

```sh
git clone https://github.com/freeCodeCamp/devdocs.git && cd devdocs
gem install bundler
bundle install
bundle exec thor docs:download --default
bundle exec rackup
```

Finally, point your browser at [localhost:9292](http://localhost:9292) (the first request will take a few seconds to compile the assets). You're all set.

The `thor docs:download` command is used to download pre-generated documentations from DevDocs's servers (e.g. `thor docs:download html css`). You can see the list of available documentations and versions by running `thor docs:list`. To update all downloaded documentations, run `thor docs:download --installed`. To download and install all documentation this project has available, run `thor docs:download --all`.

**Note:** there is currently no update mechanism other than `git pull origin main` to update the code and `thor docs:download --installed` to download the latest version of the docs. To stay informed about new releases, be sure to [watch](https://github.com/freeCodeCamp/devdocs/subscription) this repository.

## Vision

DevDocs aims to make reading and searching reference documentation fast, easy and enjoyable.

The app's main goals are to:

* Keep load times as short as possible
* Improve the quality, speed, and order of search results
* Maximize the use of caching and other performance optimizations
* Maintain a clean and readable user interface
* Be fully functional offline
* Support full keyboard navigation
* Reduce “context switch” by using a consistent typography and design across all documentations
* Reduce clutter by focusing on a specific category of content (API/reference) and indexing only the minimum useful to most developers.

**Note:** DevDocs is neither a programming guide nor a search engine. All our content is pulled from third-party sources and the project doesn't intend to compete with full-text search engines. Its backbone is metadata; each piece of content is identified by a unique, "obvious" and short string. Tutorials, guides and other content that don't meet this requirement are outside the scope of the project.

## App

The web app is all client-side JavaScript, powered by a small [Sinatra](http://www.sinatrarb.com)/[Sprockets](https://github.com/rails/sprockets) application. It relies on files generated by the [scraper](#scraper).

Many of the code's design decisions were driven by the fact that the app uses XHR to load content directly into the main frame. This includes stripping the original documents of most of their HTML markup (e.g. scripts and stylesheets) to avoid polluting the main frame, and prefixing all CSS class names with an underscore to prevent conflicts.

Another driving factor is performance and the fact that everything happens in the browser. A service worker (which comes with its own set of constraints) and `localStorage` are used to speed up the boot time, while memory consumption is kept in check by allowing the user to pick his/her own set of documentations. The search algorithm is kept simple because it needs to be fast even searching through 100,000 strings.

DevDocs being a developer tool, the browser requirements are high:

* Recent versions of Firefox, Chrome, or Opera
* Safari 16.4+
* Edge 89+
* iOS 16.4+

The app is served as ES modules resolved through an import map, which is the
newest thing it relies on and what sets the versions above. This allows the code
to take advantage of the latest DOM and HTML5 APIs and make developing DevDocs a
lot more fun!

## Scraper

The scraper is responsible for generating the documentation and index files (metadata) used by the [app](#app). It's written in Ruby under the `Docs` module.

There are currently two kinds of scrapers: `UrlScraper` which downloads files via HTTP and `FileScraper` which reads them from the local filesystem. They both make copies of HTML documents, recursively following links that match a set of rules and applying all sorts of modifications along the way, in addition to building an index of the files and their metadata. Documents are parsed using [Nokogiri](http://nokogiri.org).

Modifications made to each document include:

* removing content such as the document structure (`<html>`, `<head>`, etc.), comments, empty nodes, etc.
* fixing links (e.g. to remove duplicates)
* replacing all external (not scraped) URLs with their fully qualified counterpart
* replacing all internal (scraped) URLs with their unqualified and relative counterpart
* adding content, such as a title and link to the original document
* ensuring correct syntax highlighting using [Prism](http://prismjs.com/)
* converting math markup to native MathML using [KaTeX](https://katex.org/)

These modifications are applied via a set of filters using the [HTML::Pipeline](https://github.com/jch/html-pipeline) library. Each scraper includes filters specific to itself, one of which is tasked with figuring out the pages' metadata.

The end result is a set of normalized HTML partials and two JSON files (index + offline data). Because the index files are loaded separately by the [app](#app) following the user's preferences, the scraper also creates a JSON manifest file containing information about the documentations currently available on the system (such as their name, version, update date, etc.).

More information about [scrapers](./docs/scraper-reference.md) and [filters](./docs/filter-reference.md) is available in the `docs` folder.

## Available Commands

The command-line interface uses [Thor](http://whatisthor.com). To see all commands and options, run `thor list` from the project's root.

```sh
# Server
rackup              # Start the server (ctrl+c to stop)
rackup --help       # List server options

# Docs
thor docs:list      # List available documentations
thor docs:download  # Download one or more documentations
thor docs:manifest  # Create the manifest file used by the app
thor docs:generate  # Generate/scrape a documentation
thor docs:page      # Generate/scrape a documentation page
thor docs:package   # Package a documentation for use with docs:download
thor docs:clean     # Delete documentation packages and cached responses

# Console
thor console        # Start a REPL
thor console:docs   # Start a REPL in the "Docs" module

# Tests can be run quickly from within the console using the "test" command.
# Run "help test" for usage instructions.
thor test:all       # Run all tests
thor test:docs      # Run "Docs" tests
thor test:app       # Run "App" tests
thor test:coverage  # Run coverage report for core tests

# Assets
thor assets:compile # Compile assets (not required in development mode)
thor assets:clean   # Clean old assets
```

If multiple versions of Ruby are installed on your system, commands must be run through `bundle exec`.

## Contributing

Contributions are welcome. Please read the [contributing guidelines](./.github/CONTRIBUTING.md).

## Documentation

* [Adding documentations to DevDocs](./docs/adding-docs.md)
* [Scraper Reference](./docs/scraper-reference.md)
* [Filter Reference](./docs/filter-reference.md)
* [Maintainers’ Guide](./docs/maintainers.md)

## DevDocs Quick Usage Cheatsheet

Below are some helpful shortcuts and usage tips that are not immediately obvious to new users:

- Press <kbd>/</kbd> or <kbd>Ctrl + K</kbd> to instantly focus the search bar.
- Press <kbd>?</kbd> to open DevDocs’ built-in help overlay.
- Press <kbd>↑</kbd> or <kbd>↓</kbd> to navigate search results without touching the mouse.
- Press <kbd>Enter</kbd> to open the highlighted search result.
- Press <kbd>Backspace</kbd> to go back to the previously viewed page.
- Press <kbd>Shift + S</kbd> to toggle the sidebar visibility.
- Press <kbd>A</kbd> to open the list of all installed documentation sets.
- Press <kbd>Esc</kbd> to close popups, overlays, and search.
- Use the **⚡ Offline Mode toggle** to download docs for offline use.
- You can pin specific documentation sets to the sidebar for quicker access.

These shortcuts make DevDocs faster to navigate and more efficient for daily use.


## Related Projects

Looking for desktop apps, editor integrations, or other tools built around DevDocs? Browse the [`devdocs` topic on GitHub](https://github.com/topics/devdocs). Made something cool? Add the `devdocs` topic to your repository.

## Copyright / License

Copyright 2013–2026 Thibaut Courouble and [other contributors](https://github.com/freeCodeCamp/devdocs/graphs/contributors)

This software is licensed under the terms of the Mozilla Public License v2.0. See the [COPYRIGHT](./COPYRIGHT) and [LICENSE](./LICENSE) files.

Please do not use the name DevDocs to endorse or promote products derived from this software without the maintainers' permission, except as may be necessary to comply with the notice/attribution requirements.

We also wish that any documentation file generated using this software be attributed to DevDocs. Let's be fair to all contributors by giving credit where credit's due. Thanks!

## Questions?

If you have any questions, please feel free to ask them on the `#contributors` chat room on [Discord](https://discord.gg/PRyKn3Vbay).
