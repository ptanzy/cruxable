/** Explicit local operator opt-in, in the existing fictional-auth build only.
 * Use a disposable browser profile; never import real learner records. */
export function assessmentDatabase(synthetic:boolean):string|undefined{
 return synthetic&&import.meta.env.MODE==='synthetic'&&location.origin==='http://127.0.0.1:5175'&&new URLSearchParams(location.search).get('assessment-lab')==='1'?'cruxable-b2-lab-operator':undefined;
}
