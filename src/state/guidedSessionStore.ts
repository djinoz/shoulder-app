import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { motionTests, type MovementTestId } from '../content/movementTests'

export type TestResponse = 'normal' | 'limited'
export type RetestOutcome = 'improved' | 'same' | 'worse'
export type SessionStatus = 'idle' | 'testing' | 'select-primary' | 'result' | 'retest' | 'complete'

export type GuidedSessionSnapshot = {
  status: SessionStatus
  currentStep: number
  responses: Partial<Record<MovementTestId, TestResponse>>
  primaryRestrictedTestId: MovementTestId | null
  retestOutcome: RetestOutcome | null
  startedAt: string | null
  completedAt: string | null
}

type GuidedSessionState = GuidedSessionSnapshot & {
  startSession: () => void
  answerCurrentTest: (response: TestResponse) => void
  choosePrimaryRestriction: (testId: MovementTestId) => void
  openRetest: () => void
  setRetestOutcome: (outcome: RetestOutcome) => void
  resetSession: () => void
}

const initialState: GuidedSessionSnapshot = {
  status: 'idle',
  currentStep: 0,
  responses: {},
  primaryRestrictedTestId: null,
  retestOutcome: null,
  startedAt: null,
  completedAt: null,
}

const selectPrimaryCandidates = (responses: Partial<Record<MovementTestId, TestResponse>>) => {
  const limitedTests = motionTests.filter((test) => responses[test.id] === 'limited')

  if (limitedTests.length > 0) {
    return limitedTests.map((test) => test.id)
  }

  return motionTests.map((test) => test.id)
}

export const useGuidedSessionStore = create<GuidedSessionState>()(
  persist(
    (set) => ({
      ...initialState,
      startSession: () =>
        set({
          ...initialState,
          status: 'testing',
          startedAt: new Date().toISOString(),
        }),
      answerCurrentTest: (response) =>
        set((state) => {
          const currentTest = motionTests[state.currentStep]

          if (!currentTest) {
            return state
          }

          const responses = {
            ...state.responses,
            [currentTest.id]: response,
          }

          const isLastTest = state.currentStep >= motionTests.length - 1

          if (!isLastTest) {
            return {
              responses,
              currentStep: state.currentStep + 1,
            }
          }

          const primaryCandidates = selectPrimaryCandidates(responses)

          if (primaryCandidates.length === 1) {
            return {
              responses,
              primaryRestrictedTestId: primaryCandidates[0],
              status: 'result',
            }
          }

          return {
            responses,
            primaryRestrictedTestId: null,
            status: 'select-primary',
          }
        }),
      choosePrimaryRestriction: (primaryRestrictedTestId) =>
        set({
          primaryRestrictedTestId,
          status: 'result',
        }),
      openRetest: () => set({ status: 'retest' }),
      setRetestOutcome: (retestOutcome) =>
        set({
          retestOutcome,
          status: 'complete',
          completedAt: new Date().toISOString(),
        }),
      resetSession: () => set(initialState),
    }),
    {
      name: 'shoulder-guided-session',
      partialize: (state) => ({
        status: state.status,
        currentStep: state.currentStep,
        responses: state.responses,
        primaryRestrictedTestId: state.primaryRestrictedTestId,
        retestOutcome: state.retestOutcome,
        startedAt: state.startedAt,
        completedAt: state.completedAt,
      }),
    },
  ),
)
