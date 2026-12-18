import { useEffect, useRef, useState } from 'react';

export const useHideOnResize = (hide: () => void) => {
  const widthRef = useRef(typeof window === 'undefined' ? 0 : window.innerWidth);
  const [, setWindowHeight] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth === widthRef.current) {
        setWindowHeight(window.innerHeight);
        return;
      }
      widthRef.current = window.innerWidth;
      hide();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [hide]);
};
