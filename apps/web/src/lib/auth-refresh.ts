const baseUrl = import.meta.env.VITE_API_URL;

let refreshPromise: Promise<void> | null;

export function refreshAccessToken(): Promise<void> {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

async function performRefresh(): Promise<void> {
  const response = await fetch(`${baseUrl}/auth/refresh`, {
    credentials: 'include',
    method: 'POST',
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message);
  }
}
