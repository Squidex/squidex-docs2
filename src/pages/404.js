import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

// Custom 404 page. Many legacy GitBook URLs are redirected (see
// docusaurus.config.js); this page helps when a redirect is missed.
const links = [
  {to: '/', label: 'Documentation home'},
  {to: '/01-getting-started/installation/', label: 'Installation instructions'},
  {to: '/02-documentation/developer-guides/api-overview/', label: 'API overview'},
  {to: '/02-documentation/concepts/rules', label: 'Rules'},
  {to: '/02-documentation/concepts/schemas/', label: 'Schemas'},
  {to: '/02-documentation/software-development-kits/', label: 'SDKs'},
];

export default function NotFound() {
  return (
    <Layout title="Page not found" description="The page you were looking for could not be found.">
      <main className="container margin-vert--xl">
        <div className="row">
          <div className="col col--8 col--offset-2">
            <h1 className="hero__title">Page not found</h1>
            <p>
              The page you were looking for does not exist. It may have moved, or the
              link that brought you here may be out of date.
            </p>
            <p>
              Try the search box at the top of the page, or pick up from one of these
              starting points:
            </p>
            <ul>
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
            <p>
              If you followed a link from the{' '}
              <Link to="https://support.squidex.io">support forum</Link> that no longer
              works, please let us know there.
            </p>
          </div>
        </div>
      </main>
    </Layout>
  );
}
