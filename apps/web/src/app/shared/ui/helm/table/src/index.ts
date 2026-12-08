import { HlmCaption } from './lib/hlm-table';
import { HlmTable } from './lib/hlm-table';
import { HlmTableContainer } from './lib/hlm-table';
import { HlmTBody } from './lib/hlm-table';
import { HlmTd } from './lib/hlm-table';
import { HlmTFoot } from './lib/hlm-table';
import { HlmTh } from './lib/hlm-table';
import { HlmTHead } from './lib/hlm-table';
import { HlmTr } from './lib/hlm-table';

export * from './lib/hlm-table';

export const HlmTableImports = [
  HlmCaption,
  HlmTable,
  HlmTableContainer,
  HlmTBody,
  HlmTd,
  HlmTFoot,
  HlmTh,
  HlmTHead,
  HlmTr,
] as const;
