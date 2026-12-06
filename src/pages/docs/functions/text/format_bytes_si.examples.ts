import type { CodeExample } from '@/lib/examples/types';

export const textFormatBytesSiInlineExample: CodeExample = {
    id: 'text-format_bytes_si-inline',
    title: 'Format bytes (SI)',
    code: `map {text::format_bytes_si(cast(1000000, int32))}`,
  };

export const functionsTextFormatBytesSiExamples: CodeExample[] = [
  textFormatBytesSiInlineExample,
];
