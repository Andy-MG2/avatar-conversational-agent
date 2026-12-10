export interface AvatarPreview {
  /** Looping idle clip of the avatar (signed URL, valid ~1 hour). */
  idleVideoUrl?: string;
  /** Still image, shown while the clip loads. */
  imageUrl?: string;
}

/**
 * Looks up the configured Anam avatar so the page can show it before a call starts,
 * without opening a billed avatar session. Runs on the server only, so the Anam API
 * key never reaches the browser. Re-fetched every 10 minutes because the video URL
 * is signed and expires after an hour.
 */
export async function getAvatarPreview(): Promise<AvatarPreview | null> {
  const apiKey = process.env.ANAM_API_KEY;
  const avatarId = process.env.ANAM_AVATAR_ID;
  const enabled = (process.env.AVATAR_ENABLED ?? 'true').toLowerCase() !== 'false';
  if (!enabled || !apiKey || !avatarId) return null;

  try {
    const res = await fetch(`https://api.anam.ai/v1/avatars/${encodeURIComponent(avatarId)}`, {
      headers: { Authorization: `Bearer ${apiKey}` },
      next: { revalidate: 600 },
    });
    if (!res.ok) {
      console.warn(`Anam avatar preview unavailable (HTTP ${res.status})`);
      return null;
    }
    const data = await res.json();
    return {
      idleVideoUrl: data.idleVideoUrl ?? data.videoUrl ?? undefined,
      imageUrl: data.landscapeImageUrl ?? data.imageUrl ?? undefined,
    };
  } catch (error) {
    console.warn('Anam avatar preview unavailable', error);
    return null;
  }
}
