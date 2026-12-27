// @ts-check
// Docusaurus configuration for the Squidex documentation.
// Docs are served at the site root (routeBasePath: '/') to match the former GitBook URLs.

const {themes} = require('prism-react-renderer');

// ---------------------------------------------------------------------------
// Hosting
// ---------------------------------------------------------------------------
// Hosted at the custom domain https://docs.squidex.io (served from GitHub Pages).
// The domain is published via static/CNAME. To make it live:
//   1. point a DNS CNAME record for docs.squidex.io at squidex.github.io
//   2. in the repo: Settings -> Pages -> Source = GitHub Actions, Custom domain = docs.squidex.io
// To build for the project-pages URL instead, set SITE_URL/SITE_BASE_URL env vars, e.g.
//   SITE_URL=https://squidex.github.io SITE_BASE_URL=/squidex-docs2/
const url = process.env.SITE_URL || 'https://docs.squidex.io';
const baseUrl = process.env.SITE_BASE_URL || '/';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Squidex',
  tagline: 'Headless CMS and content management hub',
  favicon: 'img/favicon.svg',

  url,
  baseUrl,

  organizationName: 'Squidex',
  projectName: 'squidex-docs2',
  trailingSlash: false,

  // The migration is verified and the build is clean, so fail the build on any
  // broken internal link or anchor to prevent regressions.
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'throw',

  markdown: {
    // .md -> CommonMark (tolerant of stray `<`/`{` from the GitBook source),
    // .mdx -> MDX (used by pages that need the Tabs component).
    format: 'detect',
    hooks: {
      onBrokenMarkdownLinks: 'warn',
      onBrokenMarkdownImages: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  // Squidex brand fonts: Lexend (headings) + Roboto (body).
  stylesheets: [
    {href: 'https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&family=Roboto:wght@400;500;700&display=swap', rel: 'stylesheet'},
  ],

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          routeBasePath: '/',
          sidebarPath: require.resolve('./sidebars.js'),
          editUrl: 'https://github.com/Squidex/squidex-docs2/tree/master/',
          // Keep the "01-", "02-", "04-" folder prefixes in doc ids and URLs so the
          // former GitBook paths (and the redirects below) stay valid.
          numberPrefixParser: false,
          // Show git-based "Last updated" info. The deploy workflow checks out with
          // fetch-depth: 0, so the full history is available for accurate timestamps.
          showLastUpdateTime: true,
          showLastUpdateAuthor: true,
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  plugins: [
    [
      '@docusaurus/plugin-client-redirects',
      {
        // Old GitBook redirects ported from .gitbook.yaml, plus legacy paths still
        // linked from the Squidex support forum (https://support.squidex.io).
        redirects: [
          {from: '/next/02-api-compatibility', to: '/04-next/3.0-compatibility'},
          {from: '/guides/09-preview', to: '/02-documentation/developer-guides/preview'},
          {from: '/04-guides/02-api', to: '/02-documentation/developer-guides/api-overview/api'},
          {from: '/04-guides/02-api.html', to: '/02-documentation/developer-guides/api-overview/api'},
          {from: '/concepts/rules', to: '/02-documentation/concepts/rules'},
          {from: '/concepts/rules.html', to: '/02-documentation/concepts/rules'},
          // Legacy GitBook top-level guide/architecture paths linked from the forum.
          {from: '/guides/01-cli', to: '/02-documentation/developer-guides/automation-tools'},
          {from: '/guides/02-api', to: '/02-documentation/developer-guides/api-overview/api'},
          {from: '/guides/07-custom-editors', to: '/02-documentation/developer-guides/editors'},
          {from: '/architecture/02-extensions', to: '/01-getting-started/contributing-and-developing/extensions'},
          // Pages that were renamed/moved since the forum links were posted.
          {from: '/01-getting-started/installation/install-windows-iis', to: '/01-getting-started/installation/platforms/install-on-iis'},
          {from: '/02-documentation/user-guides/how-to-manage-your-team-in-squidex', to: '/02-documentation/concepts/teams'},
          // Outdated duplicate of the Docker platform guide, removed in favour of it.
          {from: '/01-getting-started/installation/install-docker', to: '/01-getting-started/installation/platforms/install-on-docker'},
          // The blog samples have been replaced by the starters.
          {from: '/01-getting-started/quick-start-guides/angular-blog-with-squidex', to: '/01-getting-started/quick-start-guides/run-a-starter'},
          {from: '/01-getting-started/quick-start-guides/react.js-blog-with-squidex', to: '/01-getting-started/quick-start-guides/run-a-starter'},
          {from: '/01-getting-started/quick-start-guides/vue.js-blog-with-squidex', to: '/01-getting-started/quick-start-guides/run-a-starter'},
        ],
        // Two broken-link patterns show up throughout the forum (and anywhere GitBook
        // URLs were copied), so handle them site-wide rather than one URL at a time:
        //   1. GitBook prefixed every numbered top-level section with "id-", e.g.
        //      /id-02-documentation/concepts/rules -> /02-documentation/concepts/rules
        //   2. The .NET SDK page was slugified from ".net-standard" to "net-standard".
        createRedirects(existingPath) {
          const out = [];
          const add = (p) => {
            if (p && p !== existingPath && !out.includes(p)) out.push(p);
          };
          // ".net-standard" (leading dot) variant of the .NET SDK pages.
          const dotPath = existingPath.includes('/software-development-kits/net-standard')
            ? existingPath.replace(
                '/software-development-kits/net-standard',
                '/software-development-kits/.net-standard',
              )
            : null;
          add(dotPath);
          // GitBook "id-" prefixed variant for any path whose first segment is numbered.
          [existingPath, dotPath].forEach((p) => {
            if (p && /^\/\d/.test(p)) add('/id-' + p.slice(1));
          });
          return out.length ? out : undefined;
        },
      },
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        logo: {
          alt: 'Squidex',
          src: 'img/logo.png',
          srcDark: 'img/logo-dark.png',
          href: '/',
        },
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docs',
            position: 'left',
            label: 'Documentation',
          },
          {
            href: 'https://support.squidex.io',
            label: 'Community',
            position: 'right',
          },
          {
            href: 'https://github.com/squidex/squidex',
            label: 'GitHub',
            position: 'right',
          },
          {
            href: 'https://cloud.squidex.io',
            label: 'Squidex Cloud',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {label: 'Getting Started', to: '/01-getting-started/squidex-cloud'},
              {label: 'Introduction', to: '/02-documentation/introduction-and-use-case'},
              {label: 'Developer Guides', to: '/02-documentation/developer-guides'},
            ],
          },
          {
            title: 'Community',
            items: [
              {label: 'Support Forum', href: 'https://support.squidex.io'},
              {label: 'GitHub', href: 'https://github.com/squidex/squidex'},
              {label: 'Status', href: 'https://status.squidex.io'},
            ],
          },
          {
            title: 'More',
            items: [
              {label: 'Squidex Cloud', href: 'https://cloud.squidex.io'},
              {label: 'Website', href: 'https://squidex.io'},
              {label: 'Blog', href: 'https://medium.com/squidex'},
              {label: 'X (Twitter)', href: 'https://twitter.com/squidexcms'},
              {label: 'LinkedIn', href: 'https://www.linkedin.com/company/squidex'},
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} Squidex. Built with Docusaurus.`,
      },
      // Algolia DocSearch. Get these three values by applying to the free DocSearch
      // program (https://docsearch.algolia.com/apply/ — it crawls the live site), or
      // from your own Algolia app + crawler. The apiKey here is the PUBLIC search-only
      // key (safe to commit); never put an admin/write key in this file.
      // Set them via env vars for the build, or replace the fallback strings below.
      algolia: {
        appId: process.env.ALGOLIA_APP_ID || 'OSNWZHPLBD',
        apiKey: process.env.ALGOLIA_API_KEY || '22ab38bdb8d0d153a7752bbfc6b871a9',
        indexName: process.env.ALGOLIA_INDEX_NAME || 'Squidex Docs',
        contextualSearch: true,
        // searchParameters: {},
      },
      prism: {
        theme: themes.github,
        darkTheme: themes.dracula,
        // Fence languages used in docs/ that the default Prism bundle lacks; without them
        // those blocks render as plain text. Not 'liquid': its hooks call the global Prism
        // at render time, which Docusaurus removes, so every page with code fails to build.
        additionalLanguages: ['bash', 'json', 'csharp', 'graphql', 'yaml', 'php', 'java', 'groovy'],
      },
    }),
};

module.exports = config;
