export interface LotResult {
  poem: string[];
  title: string;
  meaning: string;
  interpretation: string;
}

export type PoeResultType = 'holy' | 'laughing' | 'negative';

export interface PoeResult {
  block1: 'flat' | 'round';
  block2: 'flat' | 'round';
  type: PoeResultType;
}
