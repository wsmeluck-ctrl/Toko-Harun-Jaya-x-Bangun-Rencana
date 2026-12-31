export function getDemoImage(id: string): string | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem('bangunrencana_demo_images');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.[id] === 'string' ? parsed[id] : null;
  } catch {
    return null;
  }
}
