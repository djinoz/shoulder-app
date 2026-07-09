import { useState } from 'react'
import { NavLink, Route, Routes } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Bone,
  Dumbbell,
  Play,
  SearchCheck,
  Stethoscope,
} from 'lucide-react'
import { ViewerPanel } from './features/anatomy-viewer/ViewerPanel'
import { TestDemoModal } from './features/anatomy-viewer/TestDemoModal'
import { Test02DemoModal } from './features/anatomy-viewer/Test02DemoModal'
import { Test03DemoModal } from './features/anatomy-viewer/Test03DemoModal'
import { Test04DemoModal } from './features/anatomy-viewer/Test04DemoModal'
import { GuidedSessionPage } from './features/guided-session/GuidedSessionPage'
import { RehabDemoModal } from './features/rehab-demos/RehabDemoModal'
import { motionTests, rehabModules, type RehabModule } from './content/movementTests'

const appCommitHead = __APP_COMMIT_HEAD__
const appBuildTargetLabel = __APP_BUILD_TARGET__ === 'vercel' ? 'Vercel' : 'Local dev'
const appBuildStateLabel = {
  clean: 'clean tree',
  dirty: 'dirty tree',
  deployed: 'deployed build',
  unknown: 'workspace state unknown',
} as const satisfies Record<typeof __APP_BUILD_STATE__, string>
const appBuildTimestamp = new Date(__APP_BUILD_STAMP__).toLocaleString(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

function OverviewPage() {
  return (
    <div className="page-grid">
      <section className="hero-card">
        <span className="eyebrow">Shoulder restriction explainer</span>
        <h1>Test the pattern, see the anatomy, then try one matched first-pass pathway.</h1>
        <p className="hero-copy">
          This starter app is scaffolded around four educational movement checks extracted from the
          source video. It is meant to suggest plausible movement-pattern contributors, not diagnose
          a single injured tissue.
        </p>
        <div className="hero-actions">
          <NavLink to="/session" className="button button-primary">
            Start session <ArrowRight size={18} />
          </NavLink>
          <NavLink to="/explore" className="button button-secondary">
            Open 3D explorer
          </NavLink>
          <NavLink to="/tests" className="button button-secondary">
            Review diagnostic flow
          </NavLink>
        </div>
      </section>

      <section className="feature-list">
        <article className="feature-card">
          <SearchCheck size={20} />
          <h2>Four diagnostic modules</h2>
          <p>ER at 90°, ER at side, horizontal adduction, and hand-behind-back.</p>
        </article>
        <article className="feature-card">
          <Bone size={20} />
          <h2>Layered anatomy viewer</h2>
          <p>Toggle bones, rib cage, cuff zone, and pain overlays while scrubbing motion.</p>
        </article>
        <article className="feature-card">
          <Activity size={20} />
          <h2>Cause-and-effect narration</h2>
          <p>Every scene answers what should move, what is stuck, and why that matters.</p>
        </article>
        <article className="feature-card">
          <Dumbbell size={20} />
          <h2>Rehab pathway pairing</h2>
          <p>Each failed test maps to one opening drill and one strengthening drill.</p>
        </article>
      </section>
    </div>
  )
}

function ExplorePage() {
  return <ViewerPanel />
}

function TestRestrictionPage() {
  const [showDemo, setShowDemo] = useState<number | null>(null)

  return (
    <div className="stack-page">
      <header className="section-header">
        <span className="eyebrow">Diagnostic flow</span>
        <h1>Four tests, four likely pattern buckets.</h1>
        <p>
          The app should guide users from their cleanest-to-most-limited test and then send
          them into a matching explanation and conservative first-pass pathway. These tests can
          suggest contributors; they do not prove a diagnosis.
        </p>
      </header>

      <div className="cards-grid">
        {motionTests.map((test, index) => (
          <article key={test.id} className="info-card">
            <div className="card-index">0{index + 1}</div>
            <h2>{test.title}</h2>
            <p>{test.explanation}</p>
            <div className="pill-row">
              <span className="pill">Focus region: {test.targetRegionLabel}</span>
              <span className="pill">Normal: {test.normalRangeLabel}</span>
            </div>
            <ul>
              {test.failurePatterns.map((pattern) => (
                <li key={pattern}>{pattern}</li>
              ))}
            </ul>
            <p className="muted">Can suggest: {test.canSuggest[0]}</p>
            <p className="muted">Cannot prove: {test.cannotProve[0]}</p>
            <p className="muted">Evidence: {test.evidenceSummary[0]}</p>
            <ul>
              {test.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            <button className="demo-trigger" onClick={() => setShowDemo(index)}>
              <Play size={14} />
              Show me how
            </button>
          </article>
        ))}
      </div>

      {showDemo === 0 && <TestDemoModal onClose={() => setShowDemo(null)} />}
      {showDemo === 1 && <Test02DemoModal onClose={() => setShowDemo(null)} />}
      {showDemo === 2 && <Test03DemoModal onClose={() => setShowDemo(null)} />}
      {showDemo === 3 && <Test04DemoModal onClose={() => setShowDemo(null)} />}
    </div>
  )
}

function WhyItHurtsPage() {
  return (
    <div className="stack-page">
      <header className="section-header">
        <span className="eyebrow">Pain mechanism scenes</span>
        <h1>Translate the failed motion into a plausible explanation.</h1>
        <p>
          This screen should explain what may be contributing locally and globally without pretending
          the app has identified one exact tissue diagnosis.
        </p>
      </header>

      <div className="cards-grid">
        {motionTests.map((test) => (
          <article key={test.id} className="info-card">
            <h2>{test.title}</h2>
            <p>{test.whyItHurts}</p>
            <p className="muted">Can suggest: {test.canSuggest.join(' • ')}</p>
            <p className="muted">Cannot prove: {test.cannotProve.join(' • ')}</p>
            <h3>Anatomy Trains cross-check</h3>
            <ul>
              {test.anatomyTrainsCrossCheck.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <h3>Evidence layer</h3>
            <ul>
              {test.evidenceSummary.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <ul>
              {test.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            <h3>Scene overlays</h3>
            <ul>
              {test.overlayNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  )
}

function RehabPathwaysPage() {
  const [activeDemo, setActiveDemo] = useState<{
    drillId: RehabModule['mobilityDrill']['id']
  } | null>(null)

  return (
    <div className="stack-page">
      <header className="section-header">
        <span className="eyebrow">Rehab pathways</span>
        <h1>Each pattern gets a conservative opening drill and strengthening drill.</h1>
        <p>
          The app copy here should stay educational: setup, cues, common mistakes, what the pair is
          trying to change, and when the user should stop relying on self-management alone.
        </p>
      </header>

      <div className="cards-grid rehab-grid">
        {rehabModules.map((module) => (
          <article key={module.id} className="info-card rehab-card">
            <div className="rehab-head">
              <Stethoscope size={18} />
              <span>{module.targetRegionLabel}</span>
            </div>
            <h2>{module.title}</h2>
            <p>{module.rationale}</p>
            <ul>
              {module.evidenceSummary.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <div className="split-copy">
              <div>
                <h3>Open</h3>
                <p className="mini-title">{module.mobilityDrill.name}</p>
                <p>{module.mobilityDrill.dosage}</p>
                <button
                  className="demo-trigger"
                  onClick={() =>
                    setActiveDemo({
                      drillId: module.mobilityDrill.id,
                    })
                  }
                >
                  <Play size={14} />
                  Show me how
                </button>
              </div>
              <div>
                <h3>Strengthen</h3>
                <p className="mini-title">{module.strengthDrill.name}</p>
                <p>{module.strengthDrill.dosage}</p>
                <button
                  className="demo-trigger"
                  onClick={() =>
                    setActiveDemo({
                      drillId: module.strengthDrill.id,
                    })
                  }
                >
                  <Play size={14} />
                  Show me how
                </button>
              </div>
            </div>
            <p className="muted">Anatomy Trains cross-check: {module.anatomyTrainsCrossCheck.join(' • ')}</p>
            <ul>
              {module.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
            <p className="muted">Retest cue: {module.expectedRetestChange}</p>
            <p className="muted">Escalate if pain worsens, major weakness appears, or the pattern stays highly irritable.</p>
          </article>
        ))}
      </div>

      {activeDemo && <RehabDemoModal drillId={activeDemo.drillId} onClose={() => setActiveDemo(null)} />}
    </div>
  )
}

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="brand-kicker">Education-first prototype</p>
          <h2 className="brand">ShoulderPath</h2>
        </div>
        <nav className="nav-list" aria-label="Primary">
          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Overview
          </NavLink>
          <NavLink to="/session" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Start session
          </NavLink>
          <NavLink to="/explore" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Explore anatomy
          </NavLink>
          <NavLink to="/tests" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Test restriction
          </NavLink>
          <NavLink to="/mechanics" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Why it hurts
          </NavLink>
          <NavLink to="/rehab" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Rehab pathways
          </NavLink>
        </nav>
        <p className="build-version">
          <span>Build {appCommitHead}</span>
          <span>{appBuildTargetLabel} · {appBuildStateLabel[__APP_BUILD_STATE__]} · {appBuildTimestamp}</span>
        </p>
      </aside>

      <main className="main-panel">
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/session" element={<GuidedSessionPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/tests" element={<TestRestrictionPage />} />
          <Route path="/mechanics" element={<WhyItHurtsPage />} />
          <Route path="/rehab" element={<RehabPathwaysPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
