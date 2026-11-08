import type { ResourceItem } from '@/types/content'

const make = (
  id: string,
  title: string,
  category: string,
  fileType: string,
  fileSizeKB: number,
  updatedAt: string,
): ResourceItem => ({ id, title, category, fileType, fileSizeKB, updatedAt, url: '#sample' })

/**
 * DEV ONLY, synthetic: files that do not exist. Nine items in three categories, enough to show the
 * filter and the search box. Loads only with `?fixture=resources` on a dev server.
 */
export const resourcesFixture: readonly ResourceItem[] = [
  make(
    'sample-handbook-1',
    'Sample handbook one (fixture)',
    'Handbooks',
    'PDF',
    3276,
    '2099-01-10',
  ),
  make('sample-handbook-2', 'Sample handbook two (fixture)', 'Handbooks', 'PDF', 812, '2099-01-09'),
  make(
    'sample-handbook-3',
    'Sample handbook three (fixture)',
    'Handbooks',
    'PDF',
    48,
    '2099-01-08',
  ),
  make(
    'sample-paper-1',
    'Sample past paper one (fixture)',
    'Past papers',
    'PDF',
    1530,
    '2098-06-01',
  ),
  make(
    'sample-paper-2',
    'Sample past paper two (fixture)',
    'Past papers',
    'PDF',
    2204,
    '2098-06-02',
  ),
  make(
    'sample-paper-3',
    'Sample past paper three (fixture)',
    'Past papers',
    'DOCX',
    96,
    '2098-06-03',
  ),
  make('sample-form-1', 'Sample form one (fixture)', 'Forms', 'PDF', 120, '2097-03-01'),
  make('sample-form-2', 'Sample form two (fixture)', 'Forms', 'DOCX', 64, '2097-03-02'),
  make('sample-form-3', 'Sample form three (fixture)', 'Forms', 'PDF', 1024, '2097-03-03'),
]
