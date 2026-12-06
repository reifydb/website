import type { CodeExample } from '@/lib/examples/types';

export const mathPowerInlineExample: CodeExample = {
    id: 'math-power-inline',
    title: 'Calculate power',
    code: `map {math::power(cast(2, int32), cast(3, int32))}`,
  };

export const functionsMathPowerExamples: CodeExample[] = [
  mathPowerInlineExample,
];
