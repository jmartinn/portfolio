import { setTimeout as sleep } from "node:timers/promises";

import { COVER_REVALIDATE_SECONDS, SITE_URL } from "@/lib/constants";

type Track = {
  isPlaying: boolean;
  artist: string;
  song: string;
  cover: string;
  songUrl: string;
};

type Listen = {
  track_metadata: {
    artist_name: string;
    track_name: string;
    release_name?: string;
  };
};

type AppleSong = {
  artistName: string;
  trackName: string;
  collectionName?: string;
  artworkUrl100?: string;
  trackViewUrl?: string;
  collectionViewUrl?: string;
};

/** Reading listens is public: ListenBrainz needs no key for it. */
async function getListen(path: string): Promise<Listen | undefined> {
  const user = encodeURIComponent(process.env.LISTENBRAINZ_USERNAME ?? "");
  const response = await fetch(
    `https://api.listenbrainz.org/1/user/${user}/${path}`,
    {
      headers: { "User-Agent": `portfolio/1.0 ( ${SITE_URL} )` },
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    }
  );
  if (!response.ok) throw new Error(`${path} failed: ${response.status}`);

  const { payload } = await response.json();
  return payload.listens[0];
}

/** Drops accents, punctuation and "(feat. X)" so names compare loosely. */
function simplify(name = ""): string {
  const strip = (text: string) =>
    text
      .normalize("NFD")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]/gu, "");
  return strip(name.replace(/[([].*?[)\]]/g, "")) || strip(name);
}

function overlaps(a: string, b: string): boolean {
  return a !== "" && b !== "" && (a.includes(b) || b.includes(a));
}

/** Credits differ between apps ("A feat. B", "A & B"): one shared name will do. */
function sameArtist(a: string, b: string): boolean {
  const names = (artist: string) =>
    artist
      .split(/[,&•]|\b(?:feat|ft|featuring|with|x)\b/i)
      .map(simplify)
      .filter(Boolean);
  const others = names(b);
  return (
    names(a).some((name) => others.includes(name)) ||
    overlaps(simplify(a), simplify(b))
  );
}

async function searchSongs(term: string): Promise<AppleSong[]> {
  const query = new URLSearchParams({
    term,
    entity: "song",
    country: "US",
    limit: "25",
  });
  const response = await fetch(`https://itunes.apple.com/search?${query}`, {
    next: { revalidate: COVER_REVALIDATE_SECONDS },
    signal: AbortSignal.timeout(5_000),
  });
  if (!response.ok) throw new Error(`song search failed: ${response.status}`);

  const { results } = await response.json();
  return results;
}

/** Finds the song in Apple's catalogue, for its artwork and a link. */
async function findSong({
  artist_name,
  track_name,
  release_name,
}: Listen["track_metadata"]): Promise<AppleSong | undefined> {
  const title = simplify(track_name);
  const album = simplify(release_name);
  const byArtist = (song: AppleSong) =>
    sameArtist(song.artistName, artist_name);
  const onAlbum = (song: AppleSong) =>
    album !== "" && simplify(song.collectionName) === album;

  // The search is fuzzy, and a wrong cover is worse than none.
  const matches = (await searchSongs(`${artist_name} ${track_name}`)).filter(
    (song) => byArtist(song) && overlaps(simplify(song.trackName), title)
  );
  const match =
    matches.find(onAlbum) ??
    matches.find((song) => simplify(song.trackName) === title);
  if (match || !album) return match ?? matches[0];

  // The search misses some songs, but another one on the album has its cover.
  const sibling = (await searchSongs(`${artist_name} ${release_name}`)).find(
    (song) => byArtist(song) && onAlbum(song)
  );
  return sibling
    ? { ...sibling, trackViewUrl: sibling.collectionViewUrl }
    : matches[0];
}

async function getTrack(): Promise<Track | null> {
  if (!process.env.LISTENBRAINZ_USERNAME) return null;

  const playing = await getListen("playing-now");
  // ListenBrainz blocks clients that make more than one call per second.
  if (!playing) await sleep(1_000);
  const listen = playing ?? (await getListen("listens?count=1"));
  if (!listen) return null;

  const song = await findSong(listen.track_metadata).catch((error) => {
    console.error("Album art:", error);
    return undefined;
  });

  return {
    isPlaying: playing !== undefined,
    artist: listen.track_metadata.artist_name,
    song: listen.track_metadata.track_name,
    cover: song?.artworkUrl100?.replace("100x100", "200x200") ?? "",
    songUrl: song?.trackViewUrl ?? "",
  };
}

export async function GET() {
  // The widget is decoration: log the cause, show visitors the idle state.
  const trackInfo = await getTrack().catch((error) => {
    console.error("ListenBrainz:", error);
    return null;
  });

  return Response.json(
    { trackInfo },
    // One upstream call per window, however many visitors are polling.
    { headers: { "Cache-Control": "public, s-maxage=30" } }
  );
}
