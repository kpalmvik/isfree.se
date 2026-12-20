import type { Child } from "hono/jsx";

interface Props {
  title: string;
  children: Child;
}

/*
 * Header for subpages: the page title with the isfree.se word mark to its
 * right. The word mark comes first in the HTML, like a site logo, and the
 * grid places it visually on the right.
 */
const PageHeader = ({ title, children }: Props) => (
  <header className="page-header">
    <a href="/" className="page-header__wordmark">
      isfree.se
    </a>
    <h1 className="title page-header__title">{title}</h1>
    <p className="instructions page-header__intro">{children}</p>
  </header>
);

export default PageHeader;
