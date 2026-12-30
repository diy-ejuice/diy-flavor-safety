import { Fragment } from 'react';
import PropTypes from 'prop-types';
// eslint-disable-next-line import-x/named
import { useStaticQuery, graphql } from 'gatsby';

import Footer from 'components/Footer';
import Header from 'components/Header';

const Layout = ({ children }) => {
  const data = useStaticQuery(graphql`
    query SiteTitleQuery {
      site {
        siteMetadata {
          title
        }
      }
    }
  `);

  return (
    <Fragment>
      <Header siteTitle={data.site.siteMetadata.title} />
      <main className="mt-3">{children}</main>
      <Footer siteTitle={data.site.siteMetadata.title} />
    </Fragment>
  );
};

Layout.propTypes = {
  children: PropTypes.node.isRequired
};

export default Layout;
