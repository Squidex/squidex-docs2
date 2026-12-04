// @ts-check
// Docusaurus configuration for the Squidex documentation.
// Docs are served at the site root (routeBasePath: '/') to match the former GitBook URLs.

const {themes} = require('prism-react-renderer');

// ---------------------------------------------------------------------------
// Hosting
// ---------------------------------------------------------------------------
// Default: GitHub Pages at https://squidex.github.io/squidex-docs2/
// The docs are referenced on the main site as https://docs.squidex.io — to serve them there:
//   1. set SITE_URL=https://docs.squidex.io and SITE_BASE_URL=/ (or edit the defaults below)
//   2. add a `static/CNAME` file containing `docs.squidex.io`
//   3. point the docs.squidex.io DNS CNAME at squidex.github.io and set the domain in repo Pages settings
const url = process.env.SITE_URL || 'https://squidex.github.io';
const baseUrl = process.env.SITE_BASE_URL || '/squidex-docs2/';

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

  // Surface broken internal links loudly so the migration can be verified.
  onBrokenLinks: 'warn',
  onBrokenAnchors: 'warn',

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
        // Old GitBook redirects ported from .gitbook.yaml
        redirects: [
          {from: '/next/02-api-compatibility', to: '/04-next/3.0-compatibility'},
          {from: '/guides/09-preview', to: '/02-documentation/developer-guides/preview'},
          {from: '/04-guides/02-api', to: '/02-documentation/developer-guides/api-overview/api'},
          {from: '/04-guides/02-api.html', to: '/02-documentation/developer-guides/api-overview/api'},
          {from: '/concepts/rules', to: '/02-documentation/concepts/rules'},
          {from: '/concepts/rules.html', to: '/02-documentation/concepts/rules'},
        ],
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
        appId: process.env.ALGOLIA_APP_ID || 'REPLACE_WITH_ALGOLIA_APP_ID',
        apiKey: process.env.ALGOLIA_API_KEY || 'REPLACE_WITH_ALGOLIA_SEARCH_API_KEY',
        indexName: process.env.ALGOLIA_INDEX_NAME || 'squidex-docs',
        contextualSearch: true,
        // searchParameters: {},
      },
      prism: {
        theme: themes.github,
        darkTheme: themes.dracula,
        additionalLanguages: ['bash', 'json', 'csharp', 'graphql', 'yaml'],
      },
    }),
};

module.exports = config;
