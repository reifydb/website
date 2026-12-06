import type { CodeExample } from '@/lib/examples/types';

export const mathAtanInlineExample: CodeExample = {
    id: 'math-atan-inline',
    title: 'Calculate arctangent',
    code: `map {math::atan(cast(1.0, float64))}`,
  };

export const functionsMathAtanExamples: CodeExample[] = [
  mathAtanInlineExample,
];
