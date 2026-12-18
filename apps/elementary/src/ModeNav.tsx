import {mathModes} from './math-modes';
import type {MathMode} from './routes';
export default function ModeNav({current}:{current:MathMode}) {
    return <nav aria-label="Math modes" className="math-mode-nav">
        {mathModes.map(mode=><a key={mode.id} href={`#/math/${mode.id}`} aria-current={current===mode.id?'page':undefined}>{mode.title}</a>)}
    </nav>;
}
