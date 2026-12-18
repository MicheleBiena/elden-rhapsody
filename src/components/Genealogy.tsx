import { genealogy, unplacedFamily } from '../data/genealogy'
import './genealogy.css'

export function Genealogy() {
  return <section className="genealogy" aria-labelledby="genealogy-title">
    <h3 id="genealogy-title">Parentele conosciute</h3>
    <p>Ogni riquadro mostra soltanto i legami indicati; la distanza fra i rami non suggerisce altre parentele.</p>
    <div className="genealogy-branches">
      {genealogy.map(branch => <section className="genealogy-branch" key={branch.id} aria-label={branch.title}>
        <h4>{branch.title} <span>· {branch.certainty}</span></h4>
        <div className="genealogy-people" aria-label="Persone">{branch.partners.map(person => <span className="genealogy-person" key={person}>{person}</span>)}</div>
        <p className="genealogy-relation">{branch.relationship}</p>
        {branch.descendants.length > 0 && <div className="genealogy-people genealogy-children" aria-label="Discendenti">{branch.descendants.map(person => <span className="genealogy-person" key={person}>{person}</span>)}</div>}
      </section>)}
    </div>
    <p><strong>Rami da collocare:</strong> {unplacedFamily.join(', ')}.</p>
  </section>
}
