import type { TFileTypeConfig } from '../types';

const FILE_ICONS_BASE = `../../../assets/images/files`;

const EXTENSION_MAP: Record<string, TFileTypeConfig> = {
  pdf: { src: `${FILE_ICONS_BASE}/pdf.svg`, label: 'PDF' },
  doc: { src: `${FILE_ICONS_BASE}/doc.svg`, label: 'DOC' },
  docx: { src: `${FILE_ICONS_BASE}/doc.svg`, label: 'DOCX' },
  xls: { src: `${FILE_ICONS_BASE}/xls.svg`, label: 'XLS' },
  xlsx: { src: `${FILE_ICONS_BASE}/xls.svg`, label: 'XLSX' },
  csv: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'CSV' },
  ppt: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'PPT' },
  pptx: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'PPTX' },
  txt: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'TXT' },
  png: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'PNG' },
  jpg: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'JPG' },
  jpeg: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'JPEG' },
  gif: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'GIF' },
  webp: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'WEBP' },
  svg: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'SVG' },
  heic: { src: `${FILE_ICONS_BASE}/img.svg`, label: 'HEIC' },
  mp4: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'MP4' },
  mov: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'MOV' },
  avi: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'AVI' },
  mkv: { src: `${FILE_ICONS_BASE}/default.svg`, label: 'MKV' },
};

const DEFAULT_CONFIG: TFileTypeConfig = {
  label: 'FILE',
  src: `${FILE_ICONS_BASE}/default.svg`,
};

export const getFileExtension = (name: string): string => {
  if (!name) return '';
  const idx = name.lastIndexOf('.');
  return idx >= 0 ? name.slice(idx + 1).toLowerCase() : '';
};

export const getFileTypeConfig = (name: string): TFileTypeConfig => {
  const ext = getFileExtension(name);
  return EXTENSION_MAP[ext] || DEFAULT_CONFIG;
};
