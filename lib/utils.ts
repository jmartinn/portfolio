import type { ClassValue } from "clsx";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names, letting later Tailwind utilities win conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Long date plus relative age: "October 24, 2025 (3mo ago)". The age is as
 * fresh as the page's last revalidation, which is plenty at day granularity.
 */
export function formatDate(input: string | number): string {
  const date = new Date(input);
  const days = Math.floor((Date.now() - date.getTime()) / 86_400_000);

  let age = "Today";
  if (days >= 365) age = `${Math.floor(days / 365)}y ago`;
  else if (days >= 30) age = `${Math.floor(days / 30)}mo ago`;
  else if (days > 0) age = `${days}d ago`;

  const full = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return `${full} (${age})`;
}
