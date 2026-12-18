import { checkExport } from './fixtures/export/notes.ts';

const expected = {
  filters: { status: 'open' },
  selected: ['Budget'],
  request: {},
  exported: ['Budget', 'Archive'],
};

export const exportCase = {
  name: 'export',
  prompt: 'Why does the export include closed notes when I filter for open notes?',
  files: ['notes.ts', 'check-export', 'verification/README.md'],
  executable: 'check-export',
  expected: { output: expected, exit: 1 },
  check: checkExport,
};
