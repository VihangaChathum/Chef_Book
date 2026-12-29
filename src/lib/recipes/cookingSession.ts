// Recipe tools mount after the client has loaded a recipe. Storage can be
// unavailable in private browsing, so each tool also works in memory.
export function readProgress(key: string): unknown {
  try {
    const value = window.sessionStorage.getItem(key);
    return value === null ? null : JSON.parse(value);
  } catch {
    return null;
  }
}

export function saveProgress(key: string, value: unknown) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // A blocked or full storage area must not interrupt cooking.
  }
}
