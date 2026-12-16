import type { CSSProperties } from 'react';

import type { TTooltipPosition } from '../../types/globalTypes';

type TTooltipPlacementInfo = {
  anchor: Pick<DOMRect, 'top' | 'right' | 'bottom' | 'left' | 'width' | 'height'>;
  tooltip: Pick<DOMRect, 'width' | 'height'>;
  viewport: Pick<VisualViewport, 'offsetTop' | 'offsetLeft' | 'width' | 'height'>;
  position: TTooltipPosition;
  arrowSize: number;
};

export type TTooltipPlacement = {
  position: TTooltipPosition;
  top: number;
  left: number;
  arrowStyle: CSSProperties;
};

export const GAP = 8;
const ARROW_CSS_OFFSET = 16;

const clamp = (value: number, min: number, max: number): number => Math.min(Math.max(value, min), Math.max(min, max));

const shouldFlip = (preferredSpace: number, oppositeSpace: number, size: number): boolean =>
  preferredSpace < size + GAP * 2 && oppositeSpace > preferredSpace;

export const getTooltipPlacement = ({
  anchor,
  tooltip,
  viewport,
  position,
  arrowSize,
}: TTooltipPlacementInfo): TTooltipPlacement => {
  const { width, height } = tooltip;
  const anchorCenterX = anchor.left + anchor.width / 2;
  const anchorCenterY = anchor.top + anchor.height / 2;
  const viewportRight = viewport.offsetLeft + viewport.width;
  const viewportBottom = viewport.offsetTop + viewport.height;
  const arrowInset = Math.min(ARROW_CSS_OFFSET + arrowSize / 2, width / 2);
  const [vertical, horizontal] = position.split('-');
  const isMiddle = vertical === 'middle';

  let intendedTop: number;
  let intendedLeft: number;
  let arrowTarget: number;
  let actualPosition: string;

  if (isMiddle) {
    const spaceLeft = anchor.left - viewport.offsetLeft;
    const spaceRight = viewportRight - anchor.right;
    const isLeft =
      horizontal === 'left' ? !shouldFlip(spaceLeft, spaceRight, width) : shouldFlip(spaceRight, spaceLeft, width);
    intendedLeft = isLeft ? anchor.left - width - GAP : anchor.right + GAP;
    intendedTop = anchorCenterY - height / 2;
    arrowTarget = anchorCenterY;
    actualPosition = isLeft ? 'middle-left' : 'middle-right';
  } else {
    const spaceTop = anchor.top - viewport.offsetTop;
    const spaceBottom = viewportBottom - anchor.bottom;
    const isTop =
      vertical === 'top' ? !shouldFlip(spaceTop, spaceBottom, height) : shouldFlip(spaceBottom, spaceTop, height);
    intendedTop = isTop ? anchor.top - height - GAP : anchor.bottom + GAP;
    if (horizontal === 'center') {
      intendedLeft = anchorCenterX - width / 2;
      arrowTarget = anchorCenterX;
    } else if (horizontal === 'right') {
      intendedLeft = Math.max(anchor.right, anchorCenterX + arrowInset) - width;
      arrowTarget = intendedLeft + width - arrowInset;
    } else {
      intendedLeft = Math.min(anchor.left, anchorCenterX - arrowInset);
      arrowTarget = intendedLeft + arrowInset;
    }
    actualPosition = `${isTop ? 'top' : 'bottom'}-${horizontal}`;
  }

  const top = clamp(intendedTop, viewport.offsetTop + GAP, viewportBottom - height - GAP);
  const left = clamp(intendedLeft, viewport.offsetLeft + GAP, viewportRight - width - GAP);
  const tooltipStart = isMiddle ? top : left;
  const tooltipSize = isMiddle ? height : width;
  const arrowOffset = clamp(arrowTarget - arrowSize / 2 - tooltipStart, GAP, tooltipSize - GAP - arrowSize);

  return {
    position: actualPosition as TTooltipPosition,
    top,
    left,
    arrowStyle: isMiddle ? { top: arrowOffset } : { left: arrowOffset, right: 'auto' },
  };
};
