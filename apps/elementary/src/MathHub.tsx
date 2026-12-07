import { ActionLink } from '@cruxable/ui';
import background from './assets/artwork/mathematics-hub.webp';
import duo from './assets/artwork/duo-waving.webp';
import thumbnail from './assets/artwork/number-builder-thumbnail.webp';
export default function MathHub() {
    return <><section className="hub-hero math-hero" style={{backgroundImage:`url(${background})`}}><div className="hub-welcome"><p className="eyebrow">First grade · Mathematics</p><h2>Discover the world of numbers</h2><p>Practice making numbers in different ways.</p></div><img className="hub-guides" src={duo} width="830" height="840" alt=""/></section><section className="destinations"><h2>Choose an activity</h2><article className="activity-card"><img src={thumbnail} width="480" height="270" alt=""/><div><p className="eyebrow">Number composition</p><h3>Number Builder</h3><p>Make numbers with groups of tens, fives and ones.</p><ActionLink href="#/math/number-builder">Play Number Builder</ActionLink></div></article><p className="notice">More learning activities are planned but not available yet.</p></section></>;
}
