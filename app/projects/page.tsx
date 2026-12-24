import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Side projects and experiments — things I build to learn, explore, and have fun.",
};

const projects = [
  {
    title: "Cadence",
    description:
      "A native iOS subscription tracker with month-end balance forecasting. Local-first, built with SwiftUI and SwiftData.",
    tech: ["Swift", "SwiftUI", "SwiftData"],
    href: "https://github.com/jmartinn/cadence",
  },
  {
    title: "Threshold",
    description:
      "A self-hosted web client for my building's Fermax Blue smart intercom. Reverse-engineered over a Saturday.",
    tech: ["TypeScript", "Next.js", "WebRTC", "Socket.IO"],
    href: "/blog/reverse-engineering-my-doorbell",
  },
  {
    title: "Markdown Renderer",
    description:
      "A simple, Vercel-inspired markdown editor and previewer. Live at markdown.jmartinn.net.",
    tech: ["TypeScript", "Next.js", "Playwright"],
    href: "https://github.com/jmartinn/markdown-renderer",
  },
  {
    title: "Strapex",
    description:
      "An open-source payment gateway inspired by Stripe. Currently on ice.",
    tech: ["TypeScript", "Next.js", "PostgreSQL"],
    href: "https://github.com/jmartinn/strapex",
  },
  {
    title: "Portfolio",
    description: "This website. Perpetually being tweaked.",
    tech: ["Next.js", "TypeScript", "Tailwind CSS", "MDX"],
    href: "https://github.com/jmartinn/portfolio",
  },
  {
    title: "Video to ASCII",
    description:
      "A C++ experiment that converts video frames to ASCII art in real-time. Pure fun.",
    tech: ["C++", "OpenCV"],
    href: "https://github.com/jmartinn/video-to-ascii",
  },
];

export default function ProjectsPage() {
  return (
    <>
      <section className="mb-12">
        <h1 className="mb-4 font-serif text-2xl font-medium tracking-tight text-foreground">
          Projects
        </h1>
        <p className="text-muted-foreground">
          Things I&apos;ve built or I&apos;m building. Some are finished, most
          aren&apos;t.
        </p>
      </section>

      <section>
        <div className="flex flex-col gap-2">
          {projects.map((project) => (
            <ProjectCard key={project.title} {...project} />
          ))}
        </div>

        <p className="mt-12 text-sm text-muted-foreground">
          More projects on{" "}
          <Link
            href="https://github.com/jmartinn"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground underline decoration-muted-foreground/40 underline-offset-2 transition-colors duration-200 hover:text-foreground hover:decoration-accent"
          >
            GitHub
          </Link>
          .
        </p>
      </section>
    </>
  );
}

function ProjectCard({
  title,
  description,
  tech,
  href,
}: {
  title: string;
  description: string;
  tech: string[];
  href?: string;
}) {
  const content = (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
      <div className="min-w-0 flex-1">
        <h2 className="font-medium text-foreground transition-colors duration-200 group-hover:text-accent">
          {title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {tech.map((t) => (
            <span
              key={t}
              className="rounded-md bg-foreground/4 px-2 py-0.5 text-xs text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      </div>
      {href && (
        <div className="flex shrink-0 items-center gap-2 self-start">
          <svg
            aria-hidden="true"
            className="size-4 text-muted opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-0.5 group-hover:opacity-100"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M7 17L17 7M17 7H7M17 7v10"
            />
          </svg>
        </div>
      )}
    </div>
  );

  if (href) {
    const isInternal = href.startsWith("/");
    const cardClassName =
      "group -mx-3 block rounded-lg px-3 py-4 transition-colors duration-200 hover:bg-muted/15";

    if (isInternal) {
      return (
        <Link href={href} className={cardClassName}>
          {content}
        </Link>
      );
    }

    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cardClassName}
      >
        {content}
      </a>
    );
  }

  return <div className="-mx-3 px-3 py-4">{content}</div>;
}
