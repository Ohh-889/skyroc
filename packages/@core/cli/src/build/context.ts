import path from 'node:path';

import type { Locale, LocalizedText } from '../schema';
import type { BuildConfig } from './config';
import type { MarkdownDocument } from './markdown';
import type { ExportEntry } from './modules';

export interface BuildContext {
  componentNames: Set<string>;
  config: BuildConfig;
  cwd: string;
  entryExports: { exports: Map<string, ExportEntry>; path: string }[];
  errors: string[];
  warnings: string[];
}

export interface SourceDocument extends MarkdownDocument {
  file: string;
}

export type Documents = Partial<Record<Locale, SourceDocument>>;

export const LOCALES: Locale[] = ['en', 'zh'];

export function detectLocale(text: string): Locale {
  return /[\u4E00-\u9FFF]/.test(text) ? 'zh' : 'en';
}

export function toText(text: string | undefined): LocalizedText {
  return text ? { [detectLocale(text)]: text } : {};
}

export function relative(context: BuildContext, file: string) {
  return path.relative(context.cwd, file);
}
