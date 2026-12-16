import type { JSX } from 'react';

import { createPortal } from 'react-dom';
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import classNames from 'classnames';

import type { TTooltipPlacement } from './utils';
import type { TTooltipProps } from './types';

import { GAP, getTooltipPlacement } from './utils';
import { Positions } from './types';
import { Text } from '../Text';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const getAnchor = (id: TTooltipProps['id'], elemRef: TTooltipProps['elemRef']) =>
  id ? document.getElementById(id.toString()) : elemRef;

export const Tooltip = (props: TTooltipProps): JSX.Element | null => {
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const tooltipId = useId();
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

  const [isOpen, setIsOpen] = useState(false);
  const [placement, setPlacement] = useState<(TTooltipPlacement & { zIndex: number }) | null>(null);

  useEffect(() => {
    setIsOpen(hovered);
  }, [hovered]);

  useEffect(() => {
    let isMultiTouch = false;

    const crossesAnchor = (event: PointerEvent | FocusEvent) => {
      const anchor = getAnchor(id, elemRef);
      return anchor?.contains(event.target as Node) && !anchor.contains(event.relatedTarget as Node | null);
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && crossesAnchor(event)) {
        setIsOpen(true);
      }
    };

    const onPointerOut = (event: PointerEvent) => {
      if (event.pointerType === 'mouse' && crossesAnchor(event)) {
        setIsOpen(false);
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      isMultiTouch = !event.isPrimary;
    };

    const onPointerUp = (event: PointerEvent) => {
      if (isMultiTouch) {
        return;
      }

      if (!getAnchor(id, elemRef)?.contains(event.target as Node)) {
        setIsOpen(false);
      } else if (event.pointerType !== 'mouse') {
        setIsOpen(true);
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (crossesAnchor(event) && (event.target as Element).matches(':focus-visible')) {
        setIsOpen(true);
      }
    };

    const onFocusOut = (event: FocusEvent) => {
      if (crossesAnchor(event)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerover', onPointerOver);
    document.addEventListener('pointerout', onPointerOut);
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);

    return () => {
      document.removeEventListener('pointerover', onPointerOver);
      document.removeEventListener('pointerout', onPointerOut);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
    };
  }, [id, elemRef]);

  useIsomorphicLayoutEffect(() => {
    const tooltip = tooltipRef.current;
    const anchor = getAnchor(id, elemRef);
    const { visualViewport } = window;

    if (!isOpen || !tooltip || !anchor || !visualViewport) {
      return;
    }

    let zIndex = Number(getComputedStyle(tooltip).zIndex) || 0;
    for (let element: HTMLElement | null = anchor; element; element = element.parentElement) {
      zIndex = Math.max(zIndex, (Number(getComputedStyle(element).zIndex) || 0) + 1);
    }

    const update = () => {
      if (!anchor.getClientRects().length) {
        setPlacement(null);
        return;
      }

      tooltip.style.maxWidth = `min(var(--ds-tooltip-max-width), ${visualViewport.width - GAP * 2}px)`;

      const rect = anchor.getBoundingClientRect();
      const next = getTooltipPlacement({
        anchor: new DOMRect(
          rect.x + window.scrollX - visualViewport.pageLeft + visualViewport.offsetLeft,
          rect.y + window.scrollY - visualViewport.pageTop + visualViewport.offsetTop,
          rect.width,
          rect.height
        ),
        tooltip: tooltip.getBoundingClientRect(),
        viewport: visualViewport,
        position,
        arrowSize: size === 'small' ? 8 : 16,
      });
      const pixelRatio = window.devicePixelRatio;

      setPlacement({
        ...next,
        top: Math.round(next.top * pixelRatio) / pixelRatio,
        left: Math.round(next.left * pixelRatio) / pixelRatio,
        zIndex,
      });
    };

    const onScroll = (event: Event) => {
      if ((event.target as Node).contains(anchor)) {
        setIsOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    update();

    const describedBy = anchor.getAttribute('aria-describedby');
    anchor.setAttribute('aria-describedby', describedBy ? `${describedBy} ${tooltipId}` : tooltipId);

    const resizeObserver = new ResizeObserver(update);
    resizeObserver.observe(anchor);
    resizeObserver.observe(tooltip);
    visualViewport.addEventListener('resize', update);
    visualViewport.addEventListener('scroll', update);
    document.addEventListener('scroll', onScroll, true);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      resizeObserver.disconnect();
      visualViewport.removeEventListener('resize', update);
      visualViewport.removeEventListener('scroll', update);
      document.removeEventListener('scroll', onScroll, true);
      document.removeEventListener('keydown', onKeyDown);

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

      setPlacement(null);
    };
  }, [isOpen, position, size, id, elemRef, tooltipId]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div
      id={tooltipId}
      role="tooltip"
      ref={tooltipRef}
      data-id={dataId}
      className={classNames(`tooltip tooltip--${size} tooltip--${placement?.position ?? position}`, className)}
      style={
        placement
          ? { zIndex: placement.zIndex, transform: `translate(${placement.left}px, ${placement.top}px)` }
          : { visibility: 'hidden' }
      }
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
      <span className="tooltip__arrow" style={placement?.arrowStyle} />
    </div>,
    document.body
  );
};
