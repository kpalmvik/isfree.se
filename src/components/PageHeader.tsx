import type { Child } from "hono/jsx";
import Wordmark from "./Wordmark";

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
    <Wordmark />
    <h1 className="title page-header__title">{title}</h1>
    <p className="instructions page-header__intro">{children}</p>
  </header>
);

export default PageHeader;
