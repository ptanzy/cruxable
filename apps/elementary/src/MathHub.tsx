import { ActionLink } from '@cruxable/ui';
import background from './assets/artwork/mathematics-hub.webp';
import duo from './assets/artwork/duo-waving.webp';
import thumbnail from './assets/artwork/number-builder-thumbnail.webp';
import build from './assets/artwork/factory-build-thumbnail.webp';
import split from './assets/artwork/factory-break-thumbnail.webp';
import ten from './assets/artwork/make-ten-thumbnail.webp';
import jump from './assets/artwork/number-jump-thumbnail.webp';
import balance from './assets/artwork/balance-it-thumbnail.webp';
import explorer from './assets/artwork/number-explorer-thumbnail.webp';
export default function MathHub() {
    return <><section className="hub-hero math-hero" style={{backgroundImage:`url(${background})`}}><div className="hub-welcome"><p className="eyebrow">First grade · Mathematics</p><h2>Discover the world of numbers</h2><p>Practice making numbers in different ways.</p></div><img className="hub-guides" src={duo} width="830" height="840" alt=""/></section><section className="destinations"><h2>Choose an activity</h2><article className="activity-card"><img src={thumbnail} width="480" height="270" alt=""/><div><p className="eyebrow">Number composition</p><h3>Number Builder</h3><p>Make numbers with groups of tens, fives and ones.</p><ActionLink href="#/math/number-builder">Play Number Builder</ActionLink></div></article>{[{id:'factory-build',title:'The Factory: Build It Up',skill:'Grouping',description:'Join smaller pieces to make a bigger piece.',image:build},{id:'factory-break',title:'The Factory: Break It Down',skill:'Decomposition',description:'Separate a piece into smaller groups.',image:split},{id:'make-ten',title:'Make Ten',skill:'Number bonds',description:'Fill the ten-frame to make ten.',image:ten},{id:'number-jump',title:'Number Jump',skill:'Number lines',description:'Jump forward and backward across sky platforms.',image:jump},{id:'balance-it',title:'Balance It',skill:'Equality',description:'Make both sides of the scale equal.',image:balance},{id:'number-explorer',title:'Number Explorer',skill:'Number relationships',description:'Discover numbers, order and patterns.',image:explorer}].map(a=><article key={a.id} className="activity-card" style={{marginTop:'1rem'}}><img src={a.image} width="640" height="360" alt=""/><div><p className="eyebrow">{a.skill}</p><h3>{a.title}</h3><p>{a.description}</p><ActionLink href={`#/math/${a.id}`}>Play {a.title}</ActionLink></div></article>)}<p className="notice">More learning activities are planned but not available yet.</p></section></>;
}
