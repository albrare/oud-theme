import { useEffect } from 'react';

/**
 * Mounts Salla's `<salla-search>` web component once, from the root layout.
 *
 * The React wrapper (`SallaSearch` from `@salla.sa/twilight-components-react/search`)
 * rendered only its skeleton on the live store and never swapped in the real
 * element, so the header / bottom-bar search buttons (which dispatch
 * `search::open`) opened nothing. The web component itself is already defined by
 * the SDK, so we add it straight to the document after hydration: it listens for
 * `search::open` from anywhere, including the Salla mobile app, which hides the
 * header (Salla review note: the search lives in the root layout, not the header).
 */
export function SearchModal() {
  useEffect(() => {
    if (document.querySelector('salla-search')) return;
    const el = document.createElement('salla-search');
    document.body.appendChild(el);
    return () => {
      el.remove();
    };
  }, []);
  return null;
}
