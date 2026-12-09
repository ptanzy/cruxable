import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ActionLink, Panel } from '@cruxable/ui';
import { resolveRoute } from './routes';
import { copy } from './strings';
const HomeHub = lazy(() => import('./HomeHub'));
const MathHub = lazy(() => import('./MathHub'));
const NumberBuilder = lazy(() => import('./number-builder/NumberBuilder'));
const FactoryBuild = lazy(() => import('./factory-build/FactoryBuild'));
const FactoryBreak = lazy(() => import('./factory-break/FactoryBreak'));
const MakeTen = lazy(() => import('./make-ten/MakeTen'));
const NumberJump = lazy(() => import('./number-jump/NumberJump'));
const BalanceIt = lazy(() => import('./balance-it/BalanceIt'));
const NumberExplorer = lazy(() => import('./number-explorer/NumberExplorer'));
class RouteBoundary extends Component<{children: ReactNode},{failed:boolean}> {
    state={failed:false};
    static getDerivedStateFromError(){return {failed:true};}
    render(){return this.state.failed?<Panel><h2>We couldn’t load this activity.</h2><p>Return home or reload the page to try again.</p><ActionLink href="#/">Back to home</ActionLink></Panel>:this.props.children;}
}
export function App() {
    const [hash, setHash] = useState(() => window.location.hash);
    const heading = useRef<HTMLHeadingElement>(null);
    const previousHash = useRef(hash);
    const route = resolveRoute(hash);
    const title = route==='home'?copy.welcome:route==='math'?copy.mathTitle:route==='number-builder'?'Number Builder':route==='factory-build'?'The Factory: Build It Up':route==='factory-break'?'The Factory: Break It Down':route==='make-ten'?'Make Ten':route==='number-jump'?'Number Jump':route==='balance-it'?'Balance It':route==='number-explorer'?'Number Explorer':copy.unknown;
    useEffect(() => {
        const onChange = () => setHash(window.location.hash);
        window.addEventListener('hashchange', onChange);
        return () => window.removeEventListener('hashchange', onChange);
    }, []);
    useEffect(() => {
        document.title = `${title} | ${copy.brand}`;
        if (previousHash.current !== hash) heading.current?.focus();
        previousHash.current = hash;
    }, [hash,title]);
    return <>
    <a className="skip" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>{copy.skip}</a>
    <header className="header"><div className="header-inner"><div className="identity"><span aria-hidden="true" className="brand-mark">C</span><div><strong>{copy.brand}</strong><span>{copy.tagline}</span></div></div>
    <nav aria-label="Main navigation"><a href="#/" aria-current={route==='home'?'page':undefined}>{copy.home}</a><a href="#/math" aria-current={route==='math'?'page':undefined}>{copy.math}</a></nav></div></header>
    <main id="main-content" tabIndex={-1} className={`main route-${route}`}><p className="eyebrow">{copy.product} · First grade · Engineering POC</p><h1 ref={heading} tabIndex={-1}>{title}</h1>
    <RouteBoundary key={route}><Suspense fallback={<p role="status">Loading learning space…</p>}>{route==='home'?<HomeHub/>:route==='math'?<MathHub/>:route==='number-builder'?<NumberBuilder/>:route==='factory-build'?<FactoryBuild/>:route==='factory-break'?<FactoryBreak/>:route==='make-ten'?<MakeTen/>:route==='number-jump'?<NumberJump/>:route==='balance-it'?<BalanceIt/>:route==='number-explorer'?<NumberExplorer/>:<Panel><p>{copy.unknownBody}</p><ActionLink href="#/">{copy.back}</ActionLink></Panel>}</Suspense></RouteBoundary></main>
    <footer className="footer">{copy.brand} · {copy.tagline} · Synthetic practice, not yet approved for instructional release.</footer></>;
}
