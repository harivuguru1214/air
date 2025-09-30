
export interface Strength {
  area: string;
  reason: string;
}

export interface Weakness {
  area: string;
  reason: string;
}

export interface ScreeningResult {
  matchScore: number;
  summary: string;
  strengths: Strength[];
  weaknesses: Weakness[];
}

export interface HistoryEntry {
  id: string;
  fileName: string;
  jobTitle: string;
  timestamp: number;
  result: ScreeningResult;
}
