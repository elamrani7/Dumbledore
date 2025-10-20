export interface Spell {
  name: string;
  pronunciation: string;
  description: string;
}

export interface GeminiResponse {
  identifiedSpellName: string | null;
  feedback: string;
}
