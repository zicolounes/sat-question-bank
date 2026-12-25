import React from 'react';

export function useMediaQuery(query) {
  const [matches, setMatches] = React.useState(() => Boolean(window.matchMedia?.(query)?.matches));
  React.useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return undefined;
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}
