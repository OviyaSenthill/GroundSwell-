/**
 * Calls `onChange(true)` only while `el` is on screen and the tab is visible.
 * Returns a cleanup function.
 */
export function watchVisibility(
  el: Element,
  onChange: (visible: boolean) => void,
) {
  let onScreen = false;
  let current = false;
  const update = () => {
    const next = onScreen && !document.hidden;
    if (next === current) return;
    current = next;
    onChange(next);
  };
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  });
  observer.observe(el);
  document.addEventListener("visibilitychange", update);
  return () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", update);
  };
}
