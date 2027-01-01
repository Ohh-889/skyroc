import { describe, expect, it } from 'vitest';

import { findComponent, findExample, searchComponents, suggestComponents } from '../src/query';
import { libraryData } from './fixtures/library';

describe('query', () => {
  it('finds a component by any spelling and by its exports', () => {
    expect(findComponent(libraryData, 'AlertDialog')?.name).toBe('alert-dialog');
    expect(findComponent(libraryData, 'alert_dialog')?.name).toBe('alert-dialog');
    expect(findComponent(libraryData, 'ButtonIcon')?.name).toBe('button');
  });

  it('suggests close names', () => {
    expect(suggestComponents(libraryData, 'Buttn')).toEqual(['button']);
    expect(suggestComponents(libraryData, 'dailog')).toEqual(['dialog']);
    expect(suggestComponents(libraryData, 'zzzzz')).toEqual([]);
  });

  it('finds an example without the component prefix', () => {
    expect(findExample(findComponent(libraryData, 'button')!, 'loading')?.name).toBe('ButtonLoading');
  });

  it('uses advice written on other components when searching', () => {
    expect(searchComponents(libraryData, 'confirm deletion')[0]?.component.name).toBe('alert-dialog');
    expect(searchComponents(libraryData, '删除确认')[0]?.component.name).toBe('alert-dialog');
  });
});
