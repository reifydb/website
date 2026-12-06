import type { CodeExample } from '@/lib/examples/types';

export const mathCosInlineExample: CodeExample = {
    id: 'math-cos-inline',
    title: 'Calculate cosine',
    code: `map {math::cos(cast(0.0, float64))}`,
  };

export const functionsMathCosExamples: CodeExample[] = [
  mathCosInlineExample,
];
