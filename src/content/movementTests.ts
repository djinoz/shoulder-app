export type DiagnosticRegion =
  | 'front-lower-ribcage'
  | 'upper-back-ribs'
  | 'lower-posterior-ribcage'
  | 'anterior-chest'

export type MovementTestId = 'er90' | 'erside' | 'hadd' | 'hand-behind-back'

export type MovementTest = {
  id: MovementTestId
  title: string
  targetRegion: DiagnosticRegion
  targetRegionLabel: string
  normalRangeLabel: string
  explanation: string
  whyItHurts: string
  failurePatterns: string[]
  overlayNotes: string[]
}

export type RehabModule = {
  id: string
  title: string
  targetRegion: DiagnosticRegion
  targetRegionLabel: string
  expectedRetestChange: string
  mobilityDrill: {
    name: string
    dosage: string
  }
  strengthDrill: {
    name: string
    dosage: string
  }
}

export const motionTests: MovementTest[] = [
  {
    id: 'er90',
    title: 'External rotation at 90°',
    targetRegion: 'front-lower-ribcage',
    targetRegionLabel: 'Front-lower rib cage / sternum mechanics',
    normalRangeLabel: 'Approaches floor with roughly 30° wrist bend',
    explanation:
      'Arm rotates in abducted position while the front-lower rib cage stays open instead of being dragged down.',
    whyItHurts:
      'If the sternum stays pulled down, the shoulder has less clean space to rotate overhead and users often report a pinchy, crowded feeling.',
    failurePatterns: [
      'Arm cannot fall back far enough',
      'Arm slides up or down to find range',
      'User needs compensation instead of true rotation',
    ],
    overlayNotes: [
      'Highlight sternum and front-lower rib cage opening',
      'Show scapula + humerus losing clean overhead mechanics',
      'Use pressure overlay near crowded overhead range',
    ],
  },
  {
    id: 'erside',
    title: 'External rotation at side',
    targetRegion: 'upper-back-ribs',
    targetRegionLabel: 'Upper back / posterior rib expansion',
    normalRangeLabel: 'Roughly 60° ER with elbow staying by side',
    explanation:
      'The upper back should expand behind the scapula so the cuff can rotate the arm without the whole system shoving forward.',
    whyItHurts:
      'When the upper back stays closed, cuff drills can just reinforce a compressed shoulder strategy instead of restoring clean rotation.',
    failurePatterns: [
      'Range is far short of normal',
      'Arm drifts away from the midline',
      'Elbow straightens to fake the motion',
    ],
    overlayNotes: [
      'Show posterior rib expansion arrows',
      'Show medial scapular border failing to move away cleanly',
      'Compare reached vs pinned-back shoulder posture',
    ],
  },
  {
    id: 'hadd',
    title: 'Horizontal adduction',
    targetRegion: 'lower-posterior-ribcage',
    targetRegionLabel: 'Lower posterior rib cage / lat tethering',
    normalRangeLabel: 'Elbow clears the midline of the nose',
    explanation:
      'Cross-body reach requires the scapula to glide across the back while the lower posterior rib cage gives it room to move.',
    whyItHurts:
      'If that region is locked down, the scapula acts like it is on a short leash and the back of the shoulder has to absorb the restriction.',
    failurePatterns: [
      'Arm rotates upward instead of gliding across',
      'Shoulder hikes',
      'Torso turns to manufacture the motion',
    ],
    overlayNotes: [
      'Show scapula translation across thorax',
      'Emphasize lower-back rib region and lat line',
      'Ghost the torso-turn compensation',
    ],
  },
  {
    id: 'hand-behind-back',
    title: 'Hand behind back',
    targetRegion: 'anterior-chest',
    targetRegionLabel: 'Anterior chest opening / scapula back-down glide',
    normalRangeLabel: 'Hand can reach close to the opposite shoulder blade',
    explanation:
      'This motion needs the front of the chest to open while the scapula glides backward and downward instead of winging or forcing through the spine.',
    whyItHurts:
      'If the chest stays closed, the user substitutes lumbar arching or scapular winging and the front of the shoulder often gets irritated.',
    failurePatterns: [
      'User slouches during the reach',
      'Back arches to cheat range',
      'Scapula wings excessively',
    ],
    overlayNotes: [
      'Show anterior chest expansion cue',
      'Show scapular back-down glide path',
      'Ghost the slouch/arch compensation pattern',
    ],
  },
]

export const rehabModules: RehabModule[] = [
  {
    id: 'front-rib-open',
    title: 'Restore front-lower rib opening for abducted ER',
    targetRegion: 'front-lower-ribcage',
    targetRegionLabel: 'Front-lower rib cage',
    expectedRetestChange: 'Abducted external rotation should feel less crowded and approach the floor more cleanly.',
    mobilityDrill: {
      name: 'Prone breathing-supported press-up',
      dosage: '3 sets of 60 seconds',
    },
    strengthDrill: {
      name: 'Side-lying diagonal raise',
      dosage: '3 sets of 8 reps',
    },
  },
  {
    id: 'upper-back-open',
    title: 'Open upper-back expansion for ER at side',
    targetRegion: 'upper-back-ribs',
    targetRegionLabel: 'Upper back / posterior ribs',
    expectedRetestChange: 'External rotation by the side should improve without the elbow drifting away.',
    mobilityDrill: {
      name: 'Reached external-rotation hold with light band',
      dosage: '3 sets of 60 seconds',
    },
    strengthDrill: {
      name: 'Rotational cable press-down pattern',
      dosage: '3 sets of 10 reps',
    },
  },
  {
    id: 'posterior-rib-open',
    title: 'Free the lower posterior rib cage for cross-body reach',
    targetRegion: 'lower-posterior-ribcage',
    targetRegionLabel: 'Lower posterior rib cage',
    expectedRetestChange: 'Cross-body reach should glide farther without shoulder hiking or torso turning.',
    mobilityDrill: {
      name: 'Supine 120° reach breathing hold',
      dosage: '3 sets of 60 seconds',
    },
    strengthDrill: {
      name: 'Half-kneeling landmine press',
      dosage: '3 sets of 8–10 reps',
    },
  },
  {
    id: 'anterior-chest-open',
    title: 'Open the front chest for hand-behind-back access',
    targetRegion: 'anterior-chest',
    targetRegionLabel: 'Anterior chest',
    expectedRetestChange: 'Hand-behind-back reach should improve with less slouching and less scapular winging.',
    mobilityDrill: {
      name: 'Reverse-table chest-opening hold',
      dosage: '3 sets of 45–60 seconds',
    },
    strengthDrill: {
      name: 'Bench-supported rotational row',
      dosage: '3 sets of 10 reps',
    },
  },
]
