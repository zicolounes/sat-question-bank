import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';

const FullTestLockContext = React.createContext(null);

const LOCKED_MODES = new Set(['rw-1', 'rw-2', 'break', 'math-1', 'math-2']);

export function isFullTestLockedMode(mode) {
  return LOCKED_MODES.has(mode);
}

export function useFullTestLock() {
  const ctx = React.useContext(FullTestLockContext);
  if (!ctx) {
    throw new Error('useFullTestLock must be used within FullTestLockProvider');
  }
  return ctx;
}

export function useFullTestLockOptional() {
  return React.useContext(FullTestLockContext);
}

function LeaveTestModal({ open, onStay, onExitTest }) {
  return (
    <Dialog open={open} onClose={onStay} title="Leave this test?">
      <p className="mt-3 text-ink-muted">
        Your answers so far will be deleted and this test won&apos;t get a score. To keep it, go back and
        finish. The timer is still running.
      </p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <Button onClick={onStay}>Keep testing</Button>
        <Button variant="secondary" onClick={onExitTest}>
          Leave and delete answers
        </Button>
      </div>
    </Dialog>
  );
}

function isModifiedClick(event) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

function pathFromHref(href) {
  if (!href || href.startsWith('#')) return null;
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return null;
  try {
    const url = new URL(href, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

export function FullTestLockProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [locked, setLocked] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const actionsRef = React.useRef({
    exitTest: null,
  });
  const pendingNavRef = React.useRef(null);

  const registerTestActions = React.useCallback((actions) => {
    actionsRef.current = {
      exitTest: actions?.exitTest ?? null,
    };
  }, []);

  const currentPath = location.pathname + location.search + location.hash;

  const openLeaveModal = React.useCallback((pendingPath) => {
    pendingNavRef.current = pendingPath ?? null;
    setModalOpen(true);
  }, []);

  const clearPendingNav = React.useCallback(() => {
    pendingNavRef.current = null;
  }, []);

  // Intercept in-app link clicks while the test is locked (BrowserRouter has no useBlocker).
  React.useEffect(() => {
    if (!locked) return undefined;

    const handleClick = (event) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;

      const anchor = event.target.closest('a[href]');
      if (!anchor || anchor.target === '_blank') return;

      const nextPath = pathFromHref(anchor.getAttribute('href'));
      if (!nextPath || nextPath === currentPath) return;

      event.preventDefault();
      event.stopPropagation();
      openLeaveModal(nextPath);
    };

    document.addEventListener('click', handleClick, true);
    return () => document.removeEventListener('click', handleClick, true);
  }, [locked, currentPath, openLeaveModal]);

  // Trap browser back while locked.
  React.useEffect(() => {
    if (!locked) return undefined;

    window.history.pushState({ fullTestLock: true }, '', window.location.href);

    const onPopState = () => {
      window.history.pushState({ fullTestLock: true }, '', window.location.href);
      openLeaveModal('__BACK__');
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [locked, openLeaveModal]);

  React.useEffect(() => {
    if (!locked) return undefined;
    const handler = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [locked]);

  const promptLeaveTest = React.useCallback(() => {
    openLeaveModal(null);
  }, [openLeaveModal]);

  const handleStay = React.useCallback(() => {
    clearPendingNav();
    setModalOpen(false);
  }, [clearPendingNav]);

  const handleExitTest = React.useCallback(() => {
    const pending = pendingNavRef.current;
    clearPendingNav();
    actionsRef.current.exitTest?.();
    setModalOpen(false);

    if (pending === '__BACK__') {
      navigate(-1);
    } else if (pending) {
      navigate(pending);
    }
  }, [clearPendingNav, navigate]);

  const value = React.useMemo(
    () => ({
      locked,
      setLocked,
      registerTestActions,
      promptLeaveTest,
    }),
    [locked, registerTestActions, promptLeaveTest]
  );

  return (
    <FullTestLockContext.Provider value={value}>
      {children}
      <LeaveTestModal
        open={modalOpen}
        onStay={handleStay}
        onExitTest={handleExitTest}
      />
    </FullTestLockContext.Provider>
  );
}
