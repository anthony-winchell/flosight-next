// Whether clicking a link with this href and target moves the current tab
// to another page of this app. Those clicks are handled by Next.js inside
// the page (no reload), so the browser's "unsaved changes" prompt
// (beforeunload) never fires for them, and the editor must ask itself.
//
// Not counted: links that open a new tab, links to the same page (only the
// #part differs), and links to other sites or mailto:/tel:, which either
// keep this page or unload it (where beforeunload already asks).
export function leavesPage(href: string, target: string | null, currentUrl: string): boolean {
  if (target && target !== "_self") return false;
  const here = new URL(currentUrl);
  const to = new URL(href, here);
  if (to.origin !== here.origin) return false;
  return to.pathname !== here.pathname || to.search !== here.search;
}
