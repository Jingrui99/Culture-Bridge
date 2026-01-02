
export interface EpistemicElement {
  element: string;
  confidence: number;
  reason?: string;
  source_of_confusion?: string;
  alternative_readings?: string[];
  reason_for_refusal?: string;
}

export interface EpistemicTransparency {
  understood: EpistemicElement[];
  misunderstood: EpistemicElement[];
  refused: EpistemicElement[];
  questions_for_humans: string[];
}

export interface GesturalTrace {
  pitch: string;
  duration: number; // in beats
  time: number;     // start time in beats
  intensity: number; // 0 to 1
  epistemic_state: 'stable' | 'ambiguous' | 'conflicted' | 'refused';
}

export interface TemporalAnchor {
  pitches: string[];
  duration: number;
  time: number;
}

export interface StructuralProposition {
  id: string;
  label: string;
  description: string;
  tempo: number;
  key: string;
  structuralTraces: GesturalTrace[];
  temporalAnchors: TemporalAnchor[];
  epistemic_state: 'stable' | 'ambiguous' | 'conflicted' | 'refused';
}

export interface DialogueResult {
  transparency: EpistemicTransparency;
  proposals: StructuralProposition[];
}

export enum CultureType {
  CHINESE = 'chinese',
  WESTERN = 'western',
  INDIAN = 'indian',
  JAZZ = 'jazz',
  MIDDLE_EASTERN = 'middle_eastern'
}

export interface AppState {
  lang: 'en' | 'zh';
  sourceCulture: CultureType;
  targetCulture: CultureType;
  userInput: string;
  isLoading: boolean;
  result: DialogueResult | null;
  selectedProposalIndex: number;
  isPlaying: boolean;
}

// Support for MIDI Utils
export interface MusicalNote {
  note: string;
  duration: number;
  time: number;
  velocity: number;
}

export interface MusicalChord {
  notes: string[];
  duration: number;
  time: number;
}
