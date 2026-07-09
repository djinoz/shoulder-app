import { useMemo, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronRight, Play, Sparkles, TriangleAlert } from 'lucide-react'
import {
  motionTests,
  rehabModules,
  type MovementTest,
  type MovementTestId,
} from '../../content/movementTests'
import {
  useGuidedSessionStore,
  type RetestOutcome,
  type TestResponse,
} from '../../state/guidedSessionStore'
import { useViewerStore } from '../../state/viewerStore'
import { TestDemoModal } from '../anatomy-viewer/TestDemoModal'
import { Test02DemoModal } from '../anatomy-viewer/Test02DemoModal'
import { Test03DemoModal } from '../anatomy-viewer/Test03DemoModal'
import { Test04DemoModal } from '../anatomy-viewer/Test04DemoModal'

const responseCopy: Record<TestResponse, string> = {
  normal: 'Looks normal',
  limited: 'Limited / feels blocked',
}

const retestNextStepCopy: Record<RetestOutcome, string> = {
  improved: 'Nice. Keep this test-drill pair as your first-line reset and recheck it next session.',
  same: 'Reasonable first pass. Repeat the drill pair later, then compare this test against the others again.',
  worse: 'Back off the dose and avoid forcing range. If that pattern keeps worsening, this app should not be your only guide.',
}

const demoModalByIndex = [TestDemoModal, Test02DemoModal, Test03DemoModal, Test04DemoModal] as const

const safetyRedFlags = [
  'Sudden major weakness, a true drop-arm feeling, or rapidly worsening function',
  'Recent trauma, obvious deformity, or inability to raise the arm after injury',
  'Progressively worsening night pain, numbness, fever, or unexplained systemic symptoms',
  'Pain that keeps escalating when you try the drills instead of settling with less load',
] as const

const safetyGreenLight = [
  'Symptoms are mild to moderate and mechanically changeable',
  'You can test and retest without a sharp post-session flare',
  'Range is limited or guarded, but the arm is still usable',
] as const

function SafetyPanel() {
  return (
    <section className="info-card">
      <div className="rehab-head">
        <TriangleAlert size={18} />
        <span>Safety / when to get assessed</span>
      </div>
      <p className="muted">
        This app is best used for mild-to-moderate, mechanically changeable shoulder patterns. Stop
        using self-management alone and get assessed sooner if any of these show up.
      </p>
      <ul>
        {safetyRedFlags.map((flag) => (
          <li key={flag}>{flag}</li>
        ))}
      </ul>
      <p className="muted">Usually reasonable to continue the educational flow when:</p>
      <ul>
        {safetyGreenLight.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  )
}

function EvidencePanel({
  title,
  summary,
  sources,
}: {
  title: string
  summary: string[]
  sources: { label: string; url: string }[]
}) {
  return (
    <section className="info-card">
      <h3>{title}</h3>
      <ul>
        {summary.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="muted">Sources</p>
      <ul>
        {sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noreferrer">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function findTest(testId: MovementTestId | null) {
  return motionTests.find((test) => test.id === testId) ?? null
}

function findRehabModule(test: MovementTest | null) {
  if (!test) {
    return null
  }

  return rehabModules.find((module) => module.targetRegion === test.targetRegion) ?? null
}

export function GuidedSessionPage() {
  const navigate = useNavigate()
  const [showDemo, setShowDemo] = useState<number | null>(null)

  const {
    status,
    currentStep,
    responses,
    primaryRestrictedTestId,
    retestOutcome,
    startSession,
    answerCurrentTest,
    choosePrimaryRestriction,
    openRetest,
    setRetestOutcome,
    resetSession,
  } = useGuidedSessionStore()

  const currentTest = motionTests[currentStep] ?? motionTests[0]
  const primaryRestrictedTest = findTest(primaryRestrictedTestId)
  const rehabModule = findRehabModule(primaryRestrictedTest)

  const limitedTests = useMemo(
    () => motionTests.filter((test) => responses[test.id] === 'limited'),
    [responses],
  )

  const selectionCandidates = limitedTests.length > 0 ? limitedTests : motionTests
  const needsFallbackSelection = limitedTests.length === 0

  const openViewerForPrimaryTest = () => {
    if (!primaryRestrictedTest) {
      return
    }

    const viewerState = useViewerStore.getState()
    viewerState.setSelectedTestId(primaryRestrictedTest.id)
    viewerState.setSceneMode('restricted')
    viewerState.setMotionValue(40)
    navigate('/explore')
  }

  const restartSession = () => {
    resetSession()
    startSession()
  }

  const DemoModal = showDemo !== null ? demoModalByIndex[showDemo] : null

  return (
    <div className="stack-page session-page">
      <header className="section-header session-header-card">
        <span className="eyebrow">Guided session</span>
        <h1>Test the shoulder, match one primary pattern, then retest.</h1>
        <p>
          One loop, one primary focus, one matched rehab pair. This is a conservative educational
          flow, not a diagnosis engine.
        </p>
      </header>

      {status === 'idle' && (
        <section className="hero-card session-start-card">
          <div className="session-start-copy">
            <span className="eyebrow">Start session</span>
            <h2>Run the 4 movement checks and leave with one next step.</h2>
            <p>
              You will mark each test as normal or limited, confirm the most restricted pattern if
              needed, open the matched 3D explainer, then log whether the retest improved.
            </p>
          </div>
          <div className="session-start-actions">
            <button type="button" className="button button-primary" onClick={startSession}>
              Start session <ArrowRight size={18} />
            </button>
            <NavLink to="/tests" className="button button-secondary">
              Review all four tests first
            </NavLink>
          </div>
          <SafetyPanel />
        </section>
      )}

      {status === 'testing' && (
        <section className="hero-card session-flow-card">
          <div className="session-progress-row">
            <span className="pill">Step {currentStep + 1} of {motionTests.length}</span>
            <span className="pill">{motionTests.length - currentStep - 1} tests left after this</span>
          </div>

          <div className="session-question-block">
            <div>
              <span className="eyebrow">Movement test</span>
              <h2>{currentTest.title}</h2>
              <p>{currentTest.explanation}</p>
            </div>
            <button type="button" className="demo-trigger" onClick={() => setShowDemo(currentStep)}>
              <Play size={14} />
              Show me how
            </button>
          </div>

          <div className="pill-row">
            <span className="pill">Focus region: {currentTest.targetRegionLabel}</span>
            <span className="pill">Normal range: {currentTest.normalRangeLabel}</span>
          </div>

          <div className="info-card">
            <p className="muted">Can suggest: {currentTest.canSuggest[0]}</p>
            <p className="muted">Cannot prove: {currentTest.cannotProve[0]}</p>
          </div>

          <div className="session-response-grid">
            <button
              type="button"
              className="session-response-button"
              onClick={() => answerCurrentTest('normal')}
            >
              <strong>{responseCopy.normal}</strong>
              <span>Range looked close enough. Keep moving.</span>
            </button>
            <button
              type="button"
              className="session-response-button session-response-button-limited"
              onClick={() => answerCurrentTest('limited')}
            >
              <strong>{responseCopy.limited}</strong>
              <span>That movement felt blocked, compensated, or clearly short.</span>
            </button>
          </div>

          <ul>
            {currentTest.failurePatterns.map((pattern) => (
              <li key={pattern}>{pattern}</li>
            ))}
          </ul>

          <EvidencePanel
            title="Why this pattern is plausible"
            summary={currentTest.evidenceSummary}
            sources={currentTest.sources}
          />
          <SafetyPanel />
        </section>
      )}

      {status === 'select-primary' && (
        <section className="hero-card session-result-card">
          <div className="session-question-block">
            <div>
              <span className="eyebrow">Pick one primary restriction</span>
              <h2>
                {needsFallbackSelection
                  ? 'You marked all four tests normal. Which movement still feels least clean?'
                  : 'More than one test looked limited. Which one feels most restricted right now?'}
              </h2>
              <p>
                The app only routes one matched rehab path per session, so choose the pattern you want
                to focus on first.
              </p>
            </div>
          </div>

          <div className="cards-grid">
            {selectionCandidates.map((test) => (
              <button
                key={test.id}
                type="button"
                className="info-card session-choice-card"
                onClick={() => choosePrimaryRestriction(test.id)}
              >
                <div className="session-choice-head">
                  <span className="pill">{responses[test.id] === 'limited' ? 'Marked limited' : 'Best fit'}</span>
                  <ChevronRight size={18} />
                </div>
                <h3>{test.title}</h3>
                <p>{test.targetRegionLabel}</p>
              </button>
            ))}
          </div>
        </section>
      )}

      {(status === 'result' || status === 'retest' || status === 'complete') && primaryRestrictedTest && rehabModule && (
        <>
          <section className="hero-card session-result-card">
            <div className="session-question-block">
              <div>
                <span className="eyebrow">Matched pathway</span>
                <h2>{primaryRestrictedTest.title}</h2>
                <p>{primaryRestrictedTest.whyItHurts}</p>
              </div>
              <button type="button" className="button button-secondary" onClick={openViewerForPrimaryTest}>
                Open matched 3D scene
              </button>
            </div>

            <div className="pill-row">
              <span className="pill">Primary pattern</span>
              <span className="pill">Focus region: {primaryRestrictedTest.targetRegionLabel}</span>
            </div>

            <div className="info-card">
              <p className="muted">Can suggest: {primaryRestrictedTest.canSuggest.join(' • ')}</p>
              <p className="muted">Cannot prove: {primaryRestrictedTest.cannotProve.join(' • ')}</p>
            </div>

            <div className="cards-grid rehab-grid">
              <article className="info-card rehab-card">
                <div className="rehab-head">
                  <Sparkles size={18} />
                  <span>Open</span>
                </div>
                <h3>{rehabModule.mobilityDrill.name}</h3>
                <p>{rehabModule.mobilityDrill.dosage}</p>
              </article>
              <article className="info-card rehab-card">
                <div className="rehab-head">
                  <CheckCircle2 size={18} />
                  <span>Strengthen</span>
                </div>
                <h3>{rehabModule.strengthDrill.name}</h3>
                <p>{rehabModule.strengthDrill.dosage}</p>
              </article>
            </div>

            <p className="muted">Why this pair: {rehabModule.rationale}</p>
            <p className="muted">Anatomy Trains cross-check: {rehabModule.anatomyTrainsCrossCheck.join(' • ')}</p>
            <p className="session-retest-cue">
              Retest cue: {rehabModule.expectedRetestChange}
            </p>

            <div className="cards-grid rehab-grid">
              <EvidencePanel
                title="Evidence behind the matched pattern"
                summary={primaryRestrictedTest.evidenceSummary}
                sources={primaryRestrictedTest.sources}
              />
              <EvidencePanel
                title="Why this drill pair is a reasonable first pass"
                summary={rehabModule.evidenceSummary}
                sources={rehabModule.sources}
              />
            </div>
            <SafetyPanel />

            {status === 'result' && (
              <div className="session-start-actions">
                <button type="button" className="button button-primary" onClick={openRetest}>
                  I reviewed the rehab path — retest now
                </button>
                <button type="button" className="button button-secondary" onClick={restartSession}>
                  Restart session
                </button>
              </div>
            )}
          </section>

          {status === 'retest' && (
            <section className="hero-card session-retest-card">
              <span className="eyebrow">Retest outcome</span>
              <h2>After the drill pair, how did {primaryRestrictedTest.title.toLowerCase()} feel?</h2>
              <div className="session-response-grid session-retest-grid">
                {(['improved', 'same', 'worse'] as const).map((outcome) => (
                  <button
                    key={outcome}
                    type="button"
                    className="session-response-button"
                    onClick={() => setRetestOutcome(outcome)}
                  >
                    <strong>{outcome}</strong>
                    <span>
                      {outcome === 'improved' && 'Less blocked, smoother, or more comfortable.'}
                      {outcome === 'same' && 'No clear difference yet.'}
                      {outcome === 'worse' && 'More blocked, more irritable, or less confident.'}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {status === 'complete' && retestOutcome && (
            <section className="hero-card session-summary-card">
              <span className="eyebrow">Session summary</span>
              <h2>{primaryRestrictedTest.title} was your main focus.</h2>
              <div className="cards-grid rehab-grid">
                <article className="info-card">
                  <h3>What you flagged</h3>
                  <p>{primaryRestrictedTest.targetRegionLabel}</p>
                  <p className="muted">Response: {responses[primaryRestrictedTest.id] ?? 'selected as primary focus'}</p>
                </article>
                <article className="info-card">
                  <h3>What you tried</h3>
                  <p>
                    {rehabModule.mobilityDrill.name} + {rehabModule.strengthDrill.name}
                  </p>
                  <p className="muted">Retest outcome: {retestOutcome}</p>
                </article>
              </div>
              <p className="session-next-step">{retestNextStepCopy[retestOutcome]}</p>
              <div className="session-start-actions">
                <button type="button" className="button button-primary" onClick={restartSession}>
                  Run another session
                </button>
                <button type="button" className="button button-secondary" onClick={openViewerForPrimaryTest}>
                  Reopen matched 3D scene
                </button>
                <button type="button" className="button button-secondary" onClick={resetSession}>
                  Clear saved result
                </button>
              </div>
            </section>
          )}
        </>
      )}

      {DemoModal && <DemoModal onClose={() => setShowDemo(null)} />}
    </div>
  )
}
