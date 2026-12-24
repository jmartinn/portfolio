import { SPOTIFY_TOKEN_TTL } from "@/lib/constants";

type Track = {
  isPlaying: boolean;
  artist: string;
  song: string;
  cover: string;
  songUrl: string;
};

const IDLE: Track = {
  isPlaying: false,
  artist: "",
  song: "",
  cover: "",
  songUrl: "",
};

function respond(trackInfo: Track) {
  return Response.json(
    { trackInfo },
    // One upstream call per window, however many visitors are polling.
    { headers: { "Cache-Control": "public, s-maxage=30" } }
  );
}

/** Access tokens last an hour; Next's data cache holds each one until then. */
async function getAccessToken(): Promise<string> {
  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${process.env.SPOTIFY_AUTH_TOKEN}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: process.env.SPOTIFY_REFRESH_TOKEN ?? "",
    }).toString(),
    next: { revalidate: SPOTIFY_TOKEN_TTL },
  });

  if (!response.ok) {
    // 400 invalid_grant means the refresh token was revoked: re-authorize.
    throw new Error(
      `token refresh failed: ${response.status} ${await response.text()}`
    );
  }

  const { access_token } = await response.json();
  return access_token;
}

export async function GET() {
  try {
    const response = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        headers: { Authorization: `Bearer ${await getAccessToken()}` },
        cache: "no-store",
      }
    );

    // 204: nothing playing. 403: Spotify requires Premium for this endpoint.
    if (response.status === 204 || response.status === 403) {
      return respond(IDLE);
    }
    if (!response.ok) {
      throw new Error(`currently-playing failed: ${response.status}`);
    }

    const data = await response.json();
    // Podcasts and ads come back without a track item.
    if (!data?.item?.artists?.length) return respond(IDLE);

    return respond({
      isPlaying: data.is_playing,
      artist: data.item.artists[0].name,
      song: data.item.name,
      cover: data.item.album.images[0]?.url ?? "",
      songUrl: data.item.external_urls?.spotify ?? "",
    });
  } catch (error) {
    // The widget is decoration: log the cause, show visitors the idle state.
    console.error("Spotify:", error);
    return respond(IDLE);
  }
}
