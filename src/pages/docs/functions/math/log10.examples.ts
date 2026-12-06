import type { CodeExample } from '@/lib/examples/types';

export const mathLog10InlineExample: CodeExample = {
    id: 'math-log10-inline',
    title: 'Calculate base-10 logarithm',
    code: `map {math::log10(cast(100.0, float64))}`,
  };

export const functionsMathLog10Examples: CodeExample[] = [
  mathLog10InlineExample,
];
