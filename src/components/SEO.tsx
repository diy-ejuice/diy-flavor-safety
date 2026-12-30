import { useStaticQuery, graphql } from 'gatsby';
import { Fragment } from 'react';

import type { SiteData } from 'types';

interface SEOProps {
  description?: string;
  title: string;
}

function SEO({ description, title }: SEOProps) {
  const { site } = useStaticQuery<SiteData>(graphql`
    query {
      site {
        siteMetadata {
          title
          description
          author
        }
      }
    }
  `);

  const metaDescription = description || site.siteMetadata.description;

  return (
    <Fragment>
      <title>
        {site.siteMetadata.title} | {title}
      </title>
      <meta name="og:title" content={title} />
      <meta name="og:type" content="website" />
      <meta name="description" content={metaDescription} />
      <meta name="og:description" content={metaDescription} />
    </Fragment>
  );
}

export default SEO;
