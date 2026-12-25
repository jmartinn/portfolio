// Application-wide configuration: timeouts, intervals, and limits.

export const SITE_URL = "https://www.jmartinn.com";

// Matches how long /api/track is cached, so faster polling gains nothing.
export const TRACK_POLL_INTERVAL = 30_000;

// SWR dedup window; requests within it reuse cached data.
export const TRACK_DEDUP_INTERVAL = 5_000;

// A song's artwork doesn't change; look each one up once a week at most.
export const COVER_REVALIDATE_SECONDS = 604_800;

// ISR: regenerate blog posts at most once per hour.
export const BLOG_REVALIDATE_SECONDS = 3_600;

export const RESUME_REVALIDATE_SECONDS = 3_600;

export const READING_SPEED_WPM = 200;

// Keep OG titles within the image layout and guard against abuse.
export const OG_TITLE_MAX_LENGTH = 100;

export const MAX_SLUG_LENGTH = 100;
