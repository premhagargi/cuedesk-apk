export interface CandidateProfile {
  role: string
  techStack: string
  projects: string
}

export declare const DEFAULT_CANDIDATE_PROFILE: CandidateProfile
export declare function formatCandidateContext(profile?: CandidateProfile): string
export declare const DEFAULT_CANDIDATE_CONTEXT: string
