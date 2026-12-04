export const communityPostPath = (id: string) => `/community/posts/${encodeURIComponent(id)}`;

export const communityPostReturnPath = (state: unknown): string | undefined => {
  if (typeof state !== "object" || state === null || !("from" in state)) return undefined;
  const from = state.from;
  if (typeof from !== "object" || from === null || !("pathname" in from) || typeof from.pathname !== "string") return undefined;
  return /^\/community\/posts\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(from.pathname)
    ? from.pathname : undefined;
};
