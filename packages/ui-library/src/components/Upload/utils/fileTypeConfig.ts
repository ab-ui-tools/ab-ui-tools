import type { TFileTypeConfig } from '../types';

import xlsIcon from '../../../assets/images/files/xls.svg';
import pdfIcon from '../../../assets/images/files/pdf.svg';
import imgIcon from '../../../assets/images/files/img.svg';
import docIcon from '../../../assets/images/files/doc.svg';
import defaultIcon from '../../../assets/images/files/default.svg';

const EXTENSION_MAP: Record<string, TFileTypeConfig> = {
  pdf: { src: pdfIcon, label: 'PDF' },
  doc: { src: docIcon, label: 'DOC' },
  docx: { src: docIcon, label: 'DOCX' },
  xls: { src: xlsIcon, label: 'XLS' },
  xlsx: { src: xlsIcon, label: 'XLSX' },
  xlsm: { src: xlsIcon, label: 'XLSM' },
  csv: { src: defaultIcon, label: 'CSV' },
  ppt: { src: defaultIcon, label: 'PPT' },
  pptx: { src: defaultIcon, label: 'PPTX' },
  txt: { src: defaultIcon, label: 'TXT' },
  png: { src: imgIcon, label: 'PNG' },
  jpg: { src: imgIcon, label: 'JPG' },
  jpeg: { src: imgIcon, label: 'JPEG' },
  gif: { src: imgIcon, label: 'GIF' },
  webp: { src: imgIcon, label: 'WEBP' },
  svg: { src: imgIcon, label: 'SVG' },
  heic: { src: imgIcon, label: 'HEIC' },
  mp4: { src: defaultIcon, label: 'MP4' },
  mov: { src: defaultIcon, label: 'MOV' },
  avi: { src: defaultIcon, label: 'AVI' },
  mkv: { src: defaultIcon, label: 'MKV' },
};

const DEFAULT_CONFIG: TFileTypeConfig = {
  label: 'FILE',
  src: defaultIcon,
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
