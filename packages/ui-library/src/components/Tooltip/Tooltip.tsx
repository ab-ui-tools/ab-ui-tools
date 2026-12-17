import type { JSX } from 'react';
import type { Middleware } from '@floating-ui/react';

import { createPortal } from 'react-dom';
import { useEffect, useId, useRef, useState } from 'react';
import classNames from 'classnames';
import {
  arrow,
  autoUpdate,
  flip,
  hide,
  offset,
  shift,
  size as sizeMiddleware,
  useDismiss,
  useFloating,
  useHover,
  useInteractions,
} from '@floating-ui/react';

import type { TTooltipProps } from './types';

import { Positions } from './types';
import { ARROW_INSET, ARROW_SIZE, GAP, PLACEMENTS } from './consts';
import { Text } from '../Text';

const getZIndex = (anchor: Element, tooltip: HTMLElement) => {
  let zIndex = Number(getComputedStyle(tooltip).zIndex) || 0;
  for (let element: Element | null = anchor; element; element = element.parentElement) {
    zIndex = Math.max(zIndex, (Number(getComputedStyle(element).zIndex) || 0) + 1);
  }
  return zIndex;
};

const getArrowCenter = (arrowSize: number, tooltipWidth: number) =>
  Math.min(ARROW_INSET + arrowSize / 2, tooltipWidth / 2);

const pinArrow = (arrowSize: number): Middleware => ({
  name: 'pinArrow',
  fn: ({ x, placement, rects: { reference, floating } }) => {
    const alignment = placement.split('-')[1];
    if (!alignment) {
      return {};
    }

    const center = reference.x + reference.width / 2;
    const inset = getArrowCenter(arrowSize, floating.width);
    const target =
      alignment === 'start'
        ? Math.min(reference.x + inset, center)
        : Math.max(reference.x + reference.width - inset, center);
    return { data: { x: Math.min(Math.max(target - arrowSize / 2 - x, GAP), floating.width - GAP - arrowSize) } };
  },
});

export const Tooltip = (props: TTooltipProps): JSX.Element | null => {
  const {
    size = 'large',
    text,
    className = '',
    position = Positions.BOTTOM_LEFT,
    dataId = '',
    id,
    elemRef,
    hovered = false,
  } = props;
  const tooltipId = useId();
  const arrowRef = useRef<HTMLSpanElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const { refs, elements, floatingStyles, context, placement, middlewareData } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: PLACEMENTS[position],
    strategy: 'fixed',
    whileElementsMounted: (reference, floating, update) => {
      floating.style.zIndex = String(getZIndex(reference as Element, floating));
      return autoUpdate(reference, floating, update);
    },
    middleware: [
      offset(({ rects }) => ({
        mainAxis: GAP,
        alignmentAxis: Math.min(0, rects.reference.width / 2 - getArrowCenter(ARROW_SIZE[size], rects.floating.width)),
      })),
      flip({ crossAxis: false, padding: GAP }),
      shift({ crossAxis: true, padding: GAP }),
      sizeMiddleware({
        padding: GAP,
        apply: ({ availableWidth, elements: { floating } }) => {
          floating.style.maxWidth = `min(var(--ds-tooltip-max-width), ${availableWidth}px)`;
        },
      }),
      arrow({ element: arrowRef, padding: GAP }),
      pinArrow(ARROW_SIZE[size]),
      hide(),
    ],
  });
  const hover = useHover(context);
  const dismiss = useDismiss(context, { ancestorScroll: true, outsidePressEvent: 'mousedown' });
  const { getFloatingProps } = useInteractions([hover, dismiss]);
  const anchor = elements.domReference as HTMLElement | null;

  useEffect(() => {
    const element = id ? document.getElementById(String(id)) : (elemRef ?? null);
    if (element !== anchor) {
      refs.setReference(element);
    }
  });

  useEffect(() => {
    setIsOpen(hovered);
  }, [hovered]);

  useEffect(() => {
    if (!anchor) {
      return;
    }

    const onFocusIn = (event: FocusEvent) => {
      if ((event.target as Element).matches(':focus-visible')) {
        setIsOpen(true);
      }
    };
    const onFocusOut = (event: FocusEvent) => {
      if (!anchor.contains(event.relatedTarget as Node | null)) {
        setIsOpen(false);
      }
    };

    anchor.addEventListener('focusin', onFocusIn);
    anchor.addEventListener('focusout', onFocusOut);
    return () => {
      anchor.removeEventListener('focusin', onFocusIn);
      anchor.removeEventListener('focusout', onFocusOut);
    };
  }, [anchor]);

  useEffect(() => {
    if (!isOpen || !anchor) {
      return;
    }

    const describedBy = anchor.getAttribute('aria-describedby');
    anchor.setAttribute('aria-describedby', describedBy ? `${describedBy} ${tooltipId}` : tooltipId);

    return () => {
      const restDescribedBy = anchor
        .getAttribute('aria-describedby')
        ?.split(' ')
        .filter(item => item !== tooltipId)
        .join(' ');
      if (restDescribedBy) {
        anchor.setAttribute('aria-describedby', restDescribedBy);
      } else {
        anchor.removeAttribute('aria-describedby');
      }
    };
  }, [isOpen, anchor, tooltipId]);

  if (!isOpen || !anchor) {
    return null;
  }

  const actualPosition = Object.values(Positions).find(item => PLACEMENTS[item] === placement);

  return createPortal(
    <div
      id={tooltipId}
      role="tooltip"
      ref={refs.setFloating}
      data-id={dataId}
      className={classNames(`tooltip tooltip--${size} tooltip--${actualPosition}`, className)}
      style={{ ...floatingStyles, visibility: middlewareData.hide?.referenceHidden ? 'hidden' : undefined }}
      {...getFloatingProps()}
    >
      <Text
        dataId={`${dataId}-text`}
        className="tooltip__inner"
        type="primary"
        weight="regular"
        size={size === 'small' ? 'xsmall' : 'small'}
      >
        {text}
      </Text>
      <span
        ref={arrowRef}
        className="tooltip__arrow"
        style={{ left: middlewareData.pinArrow?.x ?? middlewareData.arrow?.x, top: middlewareData.arrow?.y }}
      />
    </div>,
    document.body
  );
};
