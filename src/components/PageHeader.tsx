import type { Child } from "hono/jsx";

interface Props {
  title: string;
  children: Child;
}

/*
 * Header for subpages: the isfree.se word mark in the usual logo spot, top
 * left, above the page title.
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
