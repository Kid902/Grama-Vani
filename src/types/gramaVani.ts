export type SupportedLanguage = 'hi-IN' | 'kn-IN' | 'mr-IN';

export type FSMState =
  | 'GREETING'
  | 'CAPTURE_ISSUE'
  | 'CAPTURE_LOCATION'
  | 'CAPTURE_IDENTITY'
  | 'READBACK_CONFIRM'
  | 'CORRECTION_MODE'
  | 'SUBMITTED';

export type GrievanceType = 'CPGRAMS' | 'RTI';

export type UrgencyLevel = 'High' | 'Medium' | 'Standard';

export type CorrectionSlot = 'applicantName' | 'location' | 'issueSummary' | null;

/**
 * Exact canonical state schema rendered in the Government Portal JSON inspector.
 */
export interface CanonicalGrievanceState {
  callId: string;
  state: FSMState;
  language: SupportedLanguage;
  grievanceType: GrievanceType;
  department: string | null;
  applicantName: string | null;
  village: string | null;
  district: string | null;
  contactNumber: string | null;
  issueSummary: string | null;
  retryCount: number;
  trackingId: string | null;
}

export interface NormalizationHit {
  rawPhrase: string;
  normalizedValue: string;
  category: 'Phonetic Dialect' | 'Spoken Number' | 'Code-Mix Routing' | 'DTMF Rescue';
}

export interface ExtendedPortalMeta {
  departmentLocal: string | null;
  ministry: string | null;
  category: string | null;
  urgency: UrgencyLevel;
  issueSummaryHindi: string | null;
  registrationNumber: string | null;
  rtiInformationSought: string | null;
  rtiInformationSoughtHindi: string | null;
  submittedAt: string | null;
  correctionTarget: CorrectionSlot;
  dtmfRescueActive: boolean;
  normalizations: NormalizationHit[];
  lastUpdatedFields: string[];
  nluEngine: 'Gemini AI' | 'OpenAI' | 'Local Deterministic';
}

export interface TranscriptEntry {
  id: string;
  speaker: 'agent' | 'citizen' | 'system';
  text: string;
  timestamp: string;
  confidence?: number;
  stateAtTurn: FSMState;
  normalizations?: NormalizationHit[];
  isNoiseRejection?: boolean;
}

export interface TurnRequestPayload {
  transcript: string;
  confidence: number;
  canonicalState: CanonicalGrievanceState;
  meta: ExtendedPortalMeta;
  dtmfChoice?: 1 | 2 | 3;
}

export interface TurnResponsePayload {
  canonicalState: CanonicalGrievanceState;
  meta: ExtendedPortalMeta;
  agentReply: string;
  normalizedHits: NormalizationHit[];
  isLowConfidence: boolean;
  engineUsed: 'Gemini AI' | 'OpenAI' | 'Local Deterministic';
}

export interface DTMFOption {
  digit: 1 | 2 | 3;
  label: string;
  localLabel: Record<SupportedLanguage, string>;
  spokenUtterance: Record<SupportedLanguage, string>;
  category: string;
  department: string;
  departmentLocal: string;
  ministry: string;
  grievanceType: GrievanceType;
  urgency: UrgencyLevel;
  defaultSummary: string;
  defaultSummaryHindi: string;
}

export interface DemoScenarioStep {
  utterance: string;
  confidence: number;
  delayMs?: number;
  label: string;
}

export interface DemoScenario {
  id: 'scenario-a' | 'scenario-b' | 'scenario-c';
  shortTitle: string;
  description: string;
  language: SupportedLanguage;
  callId: string;
  steps: DemoScenarioStep[];
}

export interface VoiceCapabilities {
  geminiConfigured: boolean;
  sarvamConfigured: boolean;
  openaiConfigured: boolean;
}
