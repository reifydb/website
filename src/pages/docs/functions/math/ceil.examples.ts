import type { CodeExample } from '@/lib/examples/types';

export const mathCeilInlineExample: CodeExample = {
    id: 'math-ceil-inline',
    title: 'Ceil a float',
    code: `map {math::ceil(cast(3.2, float64))}`,
  };

export const functionsMathCeilExamples: CodeExample[] = [
  mathCeilInlineExample,
];
