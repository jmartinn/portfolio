import { RESUME_REVALIDATE_SECONDS } from "@/lib/constants";

/**
 * Serves the PDF that the jmartinn/resume workflow uploads to Vercel Blob on
 * every push, so updating the resume never needs a deploy here.
 */
export async function GET() {
  const base = process.env.NEXT_PUBLIC_BLOB_BASE_URL?.replace(/\/$/, "");
  const response = await fetch(`${base}/resume/main.pdf`, {
    next: { revalidate: RESUME_REVALIDATE_SECONDS },
  }).catch(() => null);

  if (!response?.ok) {
    console.error("Resume unavailable:", response?.status ?? "fetch failed");
    return new Response("The resume is unavailable right now.\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  return new Response(response.body, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        'attachment; filename="juan-pedro-martin-resume.pdf"',
    },
  });
}
