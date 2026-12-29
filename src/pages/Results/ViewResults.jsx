import { Link } from 'react-router-dom'

export default function ViewResults() {
  return (
    <main className="results-container">
      <h1>Matokeo yaliyotangazwa</h1>
      <p>Utafutaji wa matokeo sasa hutumia utambulisho wa shule kwenye domain ya tovuti hii.</p>
      <Link to="/matokeo" className="back-btn">← Rudi kwenye utafutaji wa matokeo</Link>
    </main>
  )
}
