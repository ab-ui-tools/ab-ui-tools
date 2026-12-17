import type { Placement } from '@floating-ui/react';

import { Positions } from './types';

export const GAP = 8;

export const ARROW_INSET = 16;

export const ARROW_SIZE = { large: 16, small: 8 };

export const PLACEMENTS: Record<Positions, Placement> = {
  [Positions.TOP_LEFT]: 'top-start',
  [Positions.TOP_CENTER]: 'top',
  [Positions.TOP_RIGHT]: 'top-end',
  [Positions.BOTTOM_LEFT]: 'bottom-start',
  [Positions.BOTTOM_CENTER]: 'bottom',
  [Positions.BOTTOM_RIGHT]: 'bottom-end',
  [Positions.MIDDLE_LEFT]: 'left',
  [Positions.MIDDLE_RIGHT]: 'right',
};
