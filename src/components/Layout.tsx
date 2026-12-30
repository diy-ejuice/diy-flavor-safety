import { Fragment, type PropsWithChildren } from 'react';
import { useStaticQuery, graphql } from 'gatsby';

import Footer from 'components/Footer';
import Header from 'components/Header';
import type { SiteData } from 'types';

const Layout = ({ children }: PropsWithChildren) => {
  const data = useStaticQuery<SiteData>(graphql`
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

export default Layout;
