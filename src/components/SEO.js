import PropTypes from 'prop-types';
// eslint-disable-next-line import-x/named
import { useStaticQuery, graphql } from 'gatsby';
import { Fragment } from 'react';

function SEO({ description, title }) {
  const { site } = useStaticQuery(graphql`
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

SEO.defaultProps = {
  description: ''
};

SEO.propTypes = {
  description: PropTypes.string,
  lang: PropTypes.string,
  meta: PropTypes.arrayOf(PropTypes.object),
  title: PropTypes.string.isRequired
};

export default SEO;
