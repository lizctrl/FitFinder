/** A best-effort browser warning. Never write, discard, or retry during unload. */
export function protectPendingExit(target: Pick<Window, 'addEventListener' | 'removeEventListener'>, hasPending: () => boolean): () => void {
  const warn = (event: BeforeUnloadEvent): void => {
    if (!hasPending()) return;
    event.preventDefault();
    // Legacy browsers require returnValue; wording is controlled by the browser.
    event.returnValue = '';
  };
  target.addEventListener('beforeunload', warn);
  return () => target.removeEventListener('beforeunload', warn);
}
