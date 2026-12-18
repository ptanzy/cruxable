import background from './assets/artwork/mathematics-hub.webp';
import duo from './assets/artwork/duo-waving.webp';
import { mathModes } from './math-modes';
export default function MathHub() {
    return <section className="hub-hero math-hero" style={{backgroundImage:`url(${background})`}}>
        <div className="math-mode-choices" aria-label="Choose how to learn math">
            {mathModes.map(mode=><a key={mode.id} className={`math-mode-card mode-${mode.id}`} href={`#/math/${mode.id}`} aria-label={mode.title}>
                <span className="mode-card-copy"><strong>{mode.title}</strong><span>{mode.description}</span></span><span aria-hidden="true">›</span>
            </a>)}
        </div>
        <img className="hub-guides" src={duo} width="830" height="840" alt=""/>
    </section>;
}
