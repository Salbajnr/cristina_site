import { supabase } from "@/lib/supabase";

const BOOKMARKS_KEY = "cristina_bookmarks";
const BOOKMARKS_EVENT = "cristina:bookmarks-updated";

export function getBookmarks(): number[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(BOOKMARKS_KEY) || "[]");
    return Array.isArray(stored)
      ? stored.filter((id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0)
      : [];
  } catch {
    return [];
  }
}

export function toggleBookmark(id: number): boolean {
  const bookmarks = getBookmarks();
  const index = bookmarks.indexOf(id);

  if (index >= 0) {
    bookmarks.splice(index, 1);
  } else {
    bookmarks.push(id);
  }

  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
  window.dispatchEvent(new Event(BOOKMARKS_EVENT));
  return index < 0;
}

export function subscribeToBookmarks(onChange: () => void): () => void {
  window.addEventListener(BOOKMARKS_EVENT, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(BOOKMARKS_EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export async function syncAccountBookmarks(): Promise<number[]> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return getBookmarks();

  const guestIds = getBookmarks();
  const { data: accountRows, error: loadError } = await supabase
    .from("bookmarks")
    .select("content_id")
    .eq("user_id", userId);

  if (loadError) return getBookmarks();

  const accountIds = (accountRows ?? []).map((row) => row.content_id);
  const mergedIds = Array.from(new Set([...accountIds, ...guestIds]));
  const missingIds = mergedIds.filter((id) => !accountIds.includes(id));

  if (missingIds.length > 0) {
    await supabase
      .from("bookmarks")
      .insert(missingIds.map((contentId) => ({ user_id: userId, content_id: contentId })));
  }

  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(mergedIds));
  window.dispatchEvent(new Event(BOOKMARKS_EVENT));
  return mergedIds;
}

export async function toggleAccountBookmark(id: number): Promise<boolean> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return toggleBookmark(id);

  const isBookmarked = getBookmarks().includes(id);
  const { error } = isBookmarked
    ? await supabase.from("bookmarks").delete().eq("user_id", userId).eq("content_id", id)
    : await supabase.from("bookmarks").insert({ user_id: userId, content_id: id });

  if (error) return toggleBookmark(id);
  return toggleBookmark(id);
}
