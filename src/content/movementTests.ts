export type DiagnosticRegion =
  | 'front-lower-ribcage'
  | 'upper-back-ribs'
  | 'lower-posterior-ribcage'
  | 'anterior-chest'

export type MovementTestId = 'er90' | 'erside' | 'hadd' | 'hand-behind-back'

export type EvidenceLink = {
  label: string
  url: string
}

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
  canSuggest: string[]
  cannotProve: string[]
  anatomyTrainsCrossCheck: string[]
  evidenceSummary: string[]
  sources: EvidenceLink[]
}

export type RehabModule = {
  id: string
  title: string
  targetRegion: DiagnosticRegion
  targetRegionLabel: string
  expectedRetestChange: string
  rationale: string
  anatomyTrainsCrossCheck: string[]
  evidenceSummary: string[]
  sources: EvidenceLink[]
  mobilityDrill: {
    id:
      | 'prone-press-up'
      | 'side-lying-diagonal-raise'
      | 'band-er-hold'
      | 'rotational-press-down'
      | 'supine-reach-hold'
      | 'half-kneeling-landmine-press'
      | 'reverse-table-hold'
      | 'bench-supported-row'
    name: string
    dosage: string
  }
  strengthDrill: {
    id:
      | 'prone-press-up'
      | 'side-lying-diagonal-raise'
      | 'band-er-hold'
      | 'rotational-press-down'
      | 'supine-reach-hold'
      | 'half-kneeling-landmine-press'
      | 'reverse-table-hold'
      | 'bench-supported-row'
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
      'Arm rotates in an abducted position while the rib cage and scapula stay organized enough to give the shoulder somewhere to rotate.',
    whyItHurts:
      'If the front chest and rib cage stay biased toward a closed or downward-pulled position, overhead rotation can feel crowded. That pattern may be contributing, but this test does not isolate a single tissue diagnosis.',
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
    canSuggest: [
      'Limited overhead external rotation tolerance',
      'A contribution from thoracic/rib-cage position rather than a shoulder-only problem',
      'Scapular upward-rotation or posterior-tilt mechanics worth checking',
    ],
    cannotProve: [
      'Which exact tissue is irritated',
      'Whether the main driver is cuff, capsule, biceps, labrum, or pain sensitivity',
      'That a rib-cage strategy is the only cause',
    ],
    anatomyTrainsCrossCheck: [
      'Superficial Front Line: possible contributor if pec/anterior-chain tension keeps the chest biased closed',
      'Deep Front Line: possible contributor if breathing/rib-cage organization changes overhead mechanics',
      'Arm Lines: possible contributor because the local shoulder load still has to be tolerated by the arm complex',
    ],
    evidenceSummary: [
      'Overhead symptoms are commonly influenced by scapular upward rotation, posterior tilt, thoracic position, and local cuff load tolerance rather than one single structure.',
      'The app should treat chest/rib-cage bias as one plausible contributor, not a proven cause.',
    ],
    sources: [
      {
        label: 'Scapular dyskinesis and its relation to shoulder pain — Kibler et al. (2013)',
        url: 'https://bjsm.bmj.com/content/47/14/877',
      },
      {
        label: 'The role of the scapula in athletic shoulder function — Kibler & Sciascia (2010)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21159957/',
      },
      {
        label: 'Anatomy Trains overview — Thomas Myers',
        url: 'https://www.anatomytrains.com/',
      },
    ],
  },
  {
    id: 'erside',
    title: 'External rotation at side',
    targetRegion: 'upper-back-ribs',
    targetRegionLabel: 'Upper back / posterior rib expansion',
    normalRangeLabel: 'Roughly 60° ER with elbow staying by side',
    explanation:
      'The cuff rotates the arm most cleanly when the scapula has a stable but mobile base on the thorax rather than a pinned-back posture.',
    whyItHurts:
      'If the upper back and posterior rib cage stay stiff, the shoulder may try to manufacture rotation by shoving forward or losing scapular control. That is one plausible pattern, not a diagnosis.',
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
    canSuggest: [
      'Reduced external-rotation capacity with the elbow by the side',
      'Scapulothoracic stiffness or guarding worth checking',
      'A thoracic contribution that may limit clean cuff-driven rotation',
    ],
    cannotProve: [
      'That the rotator cuff is weak or torn',
      'That posterior rib expansion is the only missing ingredient',
      'Whether symptoms are coming primarily from tendon, capsule, joint, or pain sensitivity',
    ],
    anatomyTrainsCrossCheck: [
      'Superficial Back Line: possible contributor if thoracic extension/posterior-chain stiffness changes scapular mechanics',
      'Arm Lines: strongly plausible contributor because local rotator-cuff and arm-chain tolerance matter here',
      'Lateral Line: possible contributor if side-body stiffness changes ribcage/scapula relationship',
    ],
    evidenceSummary: [
      'Side-lying or at-side external rotation is shaped by cuff function, scapulothoracic support, and thoracic posture rather than cuff strength alone.',
      'Posterior rib expansion is a plausible clinical cue, but should stay secondary to better-established scapular and thoracic mechanics literature.',
    ],
    sources: [
      {
        label: 'Current concepts in scapular dyskinesis — Kibler, Ludewig, McClure et al. (2009)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/19643375/',
      },
      {
        label: 'Scapula and shoulder rehabilitation review — Cools et al. (2014)',
        url: 'https://pubmed.ncbi.nlm.nih.gov/24668389/',
      },
      {
        label: 'Anatomy Trains overview — Thomas Myers',
        url: 'https://www.anatomytrains.com/',
      },
    ],
  },
  {
    id: 'hadd',
    title: 'Horizontal adduction',
    targetRegion: 'lower-posterior-ribcage',
    targetRegionLabel: 'Lower posterior rib cage / lat tethering',
    normalRangeLabel: 'Elbow clears the midline of the nose',
    explanation:
      'Cross-body reach needs the scapula to glide across the thorax while the torso stays quiet enough that the shoulder does not have to borrow motion from a turn.',
    whyItHurts:
      'If the scapula cannot glide well across the back, the posterior shoulder can end up absorbing more stress. Lat, thoracic, and trunk strategies may all contribute, so the pattern should stay explanatory rather than diagnostic.',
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
    canSuggest: [
      'Cross-body shoulder restriction with scapular glide limitations',
      'A possible contribution from lat/trunk stiffness or guarded posterior shoulder loading',
      'A pattern where torso rotation is substituting for scapular motion',
    ],
    cannotProve: [
      'That the posterior capsule is definitively the issue',
      'That the lat is the sole driver',
      'Whether the user has a specific internal-impingement, labral, or cuff diagnosis',
    ],
    anatomyTrainsCrossCheck: [
      'Spiral Line: possible contributor if trunk rotation asymmetry changes cross-body reach',
      'Functional Lines: possible contributor where cross-body force transmission is poorly shared',
      'Arm Lines: possible contributor if lat/arm-chain tension acts like a short leash on scapular glide',
    ],
    evidenceSummary: [
      'Cross-body reach commonly reflects a mix of posterior shoulder tolerance, scapular glide quality, and trunk contribution.',
      'Lat/trunk chain language can be clinically useful as a pattern cue, but it should remain subordinate to standard shoulder/scapular biomechanics.',
    ],
    sources: [
      {
        label: 'Shoulder range deficits and posterior shoulder factors in overhead athletes — systematic review example',
        url: 'https://pubmed.ncbi.nlm.nih.gov/32232090/',
      },
      {
        label: 'Scapular positioning and shoulder pain/function review — Struyf et al.',
        url: 'https://pubmed.ncbi.nlm.nih.gov/23016000/',
      },
      {
        label: 'Anatomy Trains overview — Thomas Myers',
        url: 'https://www.anatomytrains.com/',
      },
    ],
  },
  {
    id: 'hand-behind-back',
    title: 'Hand behind back',
    targetRegion: 'anterior-chest',
    targetRegionLabel: 'Anterior chest opening / scapula back-down glide',
    normalRangeLabel: 'Hand can reach close to the opposite shoulder blade',
    explanation:
      'This motion combines shoulder extension, internal rotation, and scapular motion. It works best when the front chest, rib cage, and scapula can share the load instead of forcing range through the lumbar spine.',
    whyItHurts:
      'If the chest stays closed or the scapula cannot glide well, people often substitute with spinal arching or winging. That may irritate the front of the shoulder, but it still does not identify a single injured structure.',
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
    canSuggest: [
      'Limited combined extension/internal-rotation access',
      'Anterior chest or scapular-control contributions worth checking',
      'A global strategy where thorax and shoulder are sharing load poorly',
    ],
    cannotProve: [
      'That the pecs are the sole restriction',
      'That the front shoulder pain comes from one tissue only',
      'Whether the limiting factor is capsule, cuff, biceps, thorax, or pain sensitivity',
    ],
    anatomyTrainsCrossCheck: [
      'Superficial Front Line: strongly plausible contributor if anterior-chain stiffness keeps the chest closed',
      'Arm Lines: possible contributor because pec/arm-chain load can change extension and internal-rotation tolerance',
      'Deep Front Line: possible contributor if breathing/rib-cage position changes scapular back-down glide',
    ],
    evidenceSummary: [
      'Hand-behind-back combines extension, internal rotation, and scapular motion, so limitation does not localize cleanly to one tissue.',
      'Anterior-chain stiffness and scapular control may both matter, but the app should avoid declaring a single source of front-shoulder symptoms.',
    ],
    sources: [
      {
        label: 'Shoulder internal-rotation / behind-the-back mechanics discussion in rehabilitation literature',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27386812/',
      },
      {
        label: 'Scapular dyskinesis and shoulder function — Kibler et al. (2013)',
        url: 'https://bjsm.bmj.com/content/47/14/877',
      },
      {
        label: 'Anatomy Trains overview — Thomas Myers',
        url: 'https://www.anatomytrains.com/',
      },
    ],
  },
]

export const rehabModules: RehabModule[] = [
  {
    id: 'front-rib-open',
    title: 'Restore front-lower rib opening for abducted ER',
    targetRegion: 'front-lower-ribcage',
    targetRegionLabel: 'Front-lower rib cage',
    expectedRetestChange: 'Abducted external rotation may feel less crowded and may approach the floor more cleanly.',
    rationale:
      'Use this path when the test suggests an overhead pattern influenced by rib-cage position, chest stiffness, or scapular mechanics — not when you are trying to prove a single tissue diagnosis.',
    anatomyTrainsCrossCheck: [
      'Superficial Front Line: often worth checking if the front body stays biased closed',
      'Deep Front Line: worth checking if breathing/rib-cage organization changes the retest',
    ],
    evidenceSummary: [
      'Scapular assistance / thoracic-position changes can alter overhead symptoms in some patients, supporting a first-pass movement-strategy trial.',
      'This drill pair is best framed as an experiment to change overhead mechanics, not treatment for a named lesion.',
    ],
    sources: [
      {
        label: 'Scapular assistance and reposition ideas in shoulder rehab literature',
        url: 'https://pubmed.ncbi.nlm.nih.gov/17687121/',
      },
      {
        label: 'Rehabilitation of scapular dyskinesis review — Cools et al.',
        url: 'https://pubmed.ncbi.nlm.nih.gov/24668389/',
      },
    ],
    mobilityDrill: {
      id: 'prone-press-up',
      name: 'Prone breathing-supported press-up',
      dosage: '3 sets of 60 seconds',
    },
    strengthDrill: {
      id: 'side-lying-diagonal-raise',
      name: 'Side-lying diagonal raise',
      dosage: '3 sets of 8 reps',
    },
  },
  {
    id: 'upper-back-open',
    title: 'Open upper-back expansion for ER at side',
    targetRegion: 'upper-back-ribs',
    targetRegionLabel: 'Upper back / posterior ribs',
    expectedRetestChange: 'External rotation by the side may improve without the elbow drifting away.',
    rationale:
      'Use this path when the pattern looks like poor scapulothoracic support or thoracic stiffness is limiting cleaner rotation, not when the shoulder clearly needs a full medical work-up.',
    anatomyTrainsCrossCheck: [
      'Superficial Back Line: worth checking if posterior-chain stiffness changes the retest',
      'Lateral Line: possible contributor if side-body stiffness changes scapular position',
    ],
    evidenceSummary: [
      'External-rotation capacity by the side often changes when scapular support and thoracic mechanics improve.',
      'This pairing is justified as a scapular-control and tolerance intervention, not as proof that posterior ribs are the only target.',
    ],
    sources: [
      {
        label: 'Rehabilitation of scapular dyskinesis review — Cools et al.',
        url: 'https://pubmed.ncbi.nlm.nih.gov/24668389/',
      },
      {
        label: 'The role of the scapula in shoulder rehabilitation — Kibler & Sciascia',
        url: 'https://pubmed.ncbi.nlm.nih.gov/21159957/',
      },
    ],
    mobilityDrill: {
      id: 'band-er-hold',
      name: 'Reached external-rotation hold with light band',
      dosage: '3 sets of 60 seconds',
    },
    strengthDrill: {
      id: 'rotational-press-down',
      name: 'Rotational cable press-down pattern',
      dosage: '3 sets of 10 reps',
    },
  },
  {
    id: 'posterior-rib-open',
    title: 'Free the lower posterior rib cage for cross-body reach',
    targetRegion: 'lower-posterior-ribcage',
    targetRegionLabel: 'Lower posterior rib cage',
    expectedRetestChange: 'Cross-body reach may glide farther without shoulder hiking or torso turning.',
    rationale:
      'Use this path when the test suggests scapular glide and trunk-sharing issues. It is best treated as a movement-strategy experiment rather than proof of a posterior shoulder diagnosis.',
    anatomyTrainsCrossCheck: [
      'Spiral Line: worth checking if trunk rotation changes the symptom or retest quality',
      'Functional Lines: worth checking if cross-body force transfer looks poorly shared',
    ],
    evidenceSummary: [
      'Cross-body symptoms may improve when scapular glide and trunk-sharing strategies improve, even without identifying one specific structure.',
      'This pairing is best viewed as a low-risk movement experiment aimed at better load sharing.',
    ],
    sources: [
      {
        label: 'Scapular positioning and shoulder pain/function review — Struyf et al.',
        url: 'https://pubmed.ncbi.nlm.nih.gov/23016000/',
      },
      {
        label: 'Posterior shoulder tightness / range deficit literature example',
        url: 'https://pubmed.ncbi.nlm.nih.gov/32232090/',
      },
    ],
    mobilityDrill: {
      id: 'supine-reach-hold',
      name: 'Supine 120° reach breathing hold',
      dosage: '3 sets of 60 seconds',
    },
    strengthDrill: {
      id: 'half-kneeling-landmine-press',
      name: 'Half-kneeling landmine press',
      dosage: '3 sets of 8–10 reps',
    },
  },
  {
    id: 'anterior-chest-open',
    title: 'Open the front chest for hand-behind-back access',
    targetRegion: 'anterior-chest',
    targetRegionLabel: 'Anterior chest',
    expectedRetestChange: 'Hand-behind-back reach may improve with less slouching and less scapular winging.',
    rationale:
      'Use this path when the pattern suggests the front body, rib cage, and scapula are sharing load poorly. Treat it as a conservative first pass, not confirmation of one exact restriction site.',
    anatomyTrainsCrossCheck: [
      'Superficial Front Line: often worth checking when the front chest stays closed',
      'Arm Lines: worth checking when pec/arm-chain stiffness changes the reach',
    ],
    evidenceSummary: [
      'Behind-the-back tolerance may improve when anterior-chain stiffness decreases and scapular control improves.',
      'The drill pair should be presented as a gradual exposure and coordination strategy rather than a fix for one named tissue problem.',
    ],
    sources: [
      {
        label: 'Scapular dyskinesis and shoulder function — Kibler et al. (2013)',
        url: 'https://bjsm.bmj.com/content/47/14/877',
      },
      {
        label: 'Shoulder mobility / rehabilitation discussion relevant to behind-the-back motion',
        url: 'https://pubmed.ncbi.nlm.nih.gov/27386812/',
      },
    ],
    mobilityDrill: {
      id: 'reverse-table-hold',
      name: 'Reverse-table chest-opening hold',
      dosage: '3 sets of 45–60 seconds',
    },
    strengthDrill: {
      id: 'bench-supported-row',
      name: 'Bench-supported rotational row',
      dosage: '3 sets of 10 reps',
    },
  },
]
