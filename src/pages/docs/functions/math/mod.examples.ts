import type { CodeExample } from '@/lib/examples/types';

export const mathModInlineExample: CodeExample = {
    id: 'math-mod-inline',
    title: 'Modulo operation',
    code: `map {math::mod(cast(7, int32), cast(3, int32))}`,
  };

export const functionsMathModExamples: CodeExample[] = [
  mathModInlineExample,
];
