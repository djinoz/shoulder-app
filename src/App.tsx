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
import { motionTests, rehabModules } from './content/movementTests'

function OverviewPage() {
  return (
    <div className="page-grid">
      <section className="hero-card">
        <span className="eyebrow">Shoulder impingement / rotator cuff explainer</span>
        <h1>Test the restriction, see the anatomy, then follow the matched rehab path.</h1>
        <p className="hero-copy">
          This starter app is scaffolded around the four movement tests extracted from the
          source video. It favors educational clarity over full simulation.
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
        <h1>Four tests, four likely restriction regions.</h1>
        <p>
          The app should guide users from their cleanest-to-most-limited test and then send
          them into the matching explanation and rehab module.
        </p>
      </header>

      <div className="cards-grid">
        {motionTests.map((test, index) => (
          <article key={test.id} className="info-card">
            <div className="card-index">0{index + 1}</div>
            <h2>{test.title}</h2>
            <p>{test.explanation}</p>
            <div className="pill-row">
              <span className="pill">Target region: {test.targetRegionLabel}</span>
              <span className="pill">Normal: {test.normalRangeLabel}</span>
            </div>
            <ul>
              {test.failurePatterns.map((pattern) => (
                <li key={pattern}>{pattern}</li>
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
        <h1>Translate the failed motion into a visual explanation.</h1>
        <p>
          This screen is where the app stops being an anatomy toy and starts becoming useful.
        </p>
      </header>

      <div className="cards-grid">
        {motionTests.map((test) => (
          <article key={test.id} className="info-card">
            <h2>{test.title}</h2>
            <p>{test.whyItHurts}</p>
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
  return (
    <div className="stack-page">
      <header className="section-header">
        <span className="eyebrow">Rehab pathways</span>
        <h1>Each restriction gets an opening drill and a strengthening drill.</h1>
        <p>
          The app copy here should stay educational: setup, cues, common mistakes, and what
          should change when the user retests.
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
            <div className="split-copy">
              <div>
                <h3>Open</h3>
                <p className="mini-title">{module.mobilityDrill.name}</p>
                <p>{module.mobilityDrill.dosage}</p>
              </div>
              <div>
                <h3>Strengthen</h3>
                <p className="mini-title">{module.strengthDrill.name}</p>
                <p>{module.strengthDrill.dosage}</p>
              </div>
            </div>
            <p className="muted">Retest cue: {module.expectedRetestChange}</p>
          </article>
        ))}
      </div>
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
