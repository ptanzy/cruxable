import { useEffect, useRef, useState } from 'react';
import { ActionLink, Panel } from '@cruxable/ui';
import { resolveRoute } from './routes';
import { copy } from './strings';
export function App() {
    const [hash, setHash] = useState(() => window.location.hash);
    const heading = useRef<HTMLHeadingElement>(null);
    const previousHash = useRef(hash);
    const route = resolveRoute(hash);
    useEffect(() => {
        const onChange = () => setHash(window.location.hash);
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);
    useEffect(() => {
        document.title = `${route === 'math' ? copy.mathTitle : route === 'unknown' ? 'Page not found' : copy.product} | ${copy.brand}`;
        if (previousHash.current !== hash)
            heading.current?.focus();
        previousHash.current = hash;
    }, [hash, route]);
    return <>
    <a className="skip" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>{copy.skip}</a>
    <header className="header"><div className="header-inner">
      <div className="identity"><span aria-hidden="true" className="brand-mark">C</span><div><strong>{copy.brand}</strong><span>{copy.tagline}</span></div></div>
      <nav aria-label="Main navigation"><a href="#/" aria-current={route === 'home' ? 'page' : undefined}>{copy.home}</a><a href="#/math" aria-current={route === 'math' ? 'page' : undefined}>{copy.math}</a></nav>
    </div></header>
    <main id="main-content" tabIndex={-1} className="main">
      <p className="eyebrow">{copy.product} · {copy.status}</p>
      <h1 ref={heading} tabIndex={-1}>{route === 'home' ? copy.welcome : route === 'math' ? copy.mathTitle : copy.unknown}</h1>
      <p className="lead">{route === 'home' ? copy.welcomeBody : route === 'math' ? copy.mathBody : copy.unknownBody}</p>
      {route === 'home' ? <Panel className="subject"><div className="number-art" aria-hidden="true"><span>1</span><span>2</span><span>3</span></div><div><p className="eyebrow">{copy.grade}</p><h2>{copy.math}</h2><p>{copy.mathIntro}</p><ActionLink href="#/math">{copy.preview}</ActionLink></div></Panel> : <Panel><h2>{route === 'math' ? copy.status : copy.home}</h2><p>{route === 'math' ? copy.unavailable : copy.unknownBody}</p><ActionLink href="#/">{copy.back}</ActionLink></Panel>}
      {route === 'home' && <p className="notice">{copy.unavailable}</p>}
    </main>
    <footer className="footer">{copy.brand} · {copy.tagline}</footer>
  </>;
}
