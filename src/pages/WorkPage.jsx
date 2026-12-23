import Band from '../components/Band.jsx'
import Rows from '../components/Rows.jsx'
import { PROJECTS } from '../data.js'
import { TONE } from '../tones.js'

const BREAKS = [['WORK']]

export default function WorkPage() {
  return (
    <>
      <Band title="Work" breaks={BREAKS} tone={TONE.work} here="Work" />
      <div className="sheet">
        <p className="lead">Seven projects, from games you play with your body to a dashboard for Australia’s electricity market.</p>
        <Rows projects={PROJECTS} />
      </div>
    </>
  )
}
