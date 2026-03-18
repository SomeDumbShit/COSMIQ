export type Category = 'physics' | 'biology' | 'mathematics' | 'technology' | 'medicine' | 'arts' | 'astronomy' | 'philosophy';
export type Era = 'ancient' | 'medieval' | 'renaissance' | 'industrial' | 'modern' | 'digital';

export interface Discovery {
  id: string;
  name: string;
  year: number;
  yearLabel: string;
  category: Category;
  era: Era;
  inventor?: string;
  description: string;
  longDescription: string;
  impact: number; // 1-10
  connections: string[];
  icon: string;
  quote?: string;
  quoteAuthor?: string;
  funFact?: string;
}

export interface EraData {
  id: Era;
  name: string;
  period: string;
  color: string;
  glowColor: string;
  position: [number, number, number];
  description: string;
}
