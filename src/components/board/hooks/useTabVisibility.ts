import { useEffect, useRef } from "react";

export const useTabVisibility = () => {
  const isTabFocusedRef = useRef(true);

  useEffect(() => {
    const handleVisibilityChange = () => {
      isTabFocusedRef.current = !document.hidden;
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return isTabFocusedRef;
};
