import type React from "react";
import type { AnchorHTMLAttributes } from "react";
import { createElement } from "react";

import type { MDXComponents } from "mdx/types";
import type { ImageProps } from "next/image";
import Image from "next/image";
import Link from "next/link";

import { ForecastTimeline } from "@/components/blog/diagrams/forecast-timeline";
import { WebRTCFlow } from "@/components/blog/diagrams/webrtc-flow";
import { Figure } from "@/components/blog/figure";
import { MarginNote, Sidenote } from "@/components/blog/sidenote";
import { Asset } from "@/components/mdx/asset";
import { CodeBlock } from "@/components/mdx/code-block";

interface TableProps {
  data: {
    headers: string[];
    rows: string[][];
  };
}

function Table({ data }: TableProps) {
  const headers = data.headers.map((header, index) => (
    <th key={index}>{header}</th>
  ));
  const rows = data.rows.map((row, index) => (
    <tr key={index}>
      {row.map((cell, cellIndex) => (
        <td key={cellIndex}>{cell}</td>
      ))}
    </tr>
  ));

  return (
    <table>
      <thead>
        <tr>{headers}</tr>
      </thead>
      <tbody>{rows}</tbody>
    </table>
  );
}

type CustomLinkProps = AnchorHTMLAttributes<HTMLAnchorElement>;

function CustomLink(props: CustomLinkProps) {
  const href: string = props.href!;

  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {props.children}
      </Link>
    );
  }

  if (href.startsWith("#")) {
    return <a {...props} />;
  }

  return <a target="_blank" rel="noopener noreferrer" {...props} />;
}

function RoundedImage({ ...props }: ImageProps) {
  return <Image className="rounded-lg" {...props} alt={props.alt ?? ""} />;
}

function slugify(str: string | number) {
  return str
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/&/g, "-and-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}

function createHeading(level: number): React.FC<{ children: React.ReactNode }> {
  const Component: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const slug = slugify(children as string);
    return createElement(
      `h${level}`,
      { id: slug },
      createElement("a", {
        href: `#${slug}`,
        key: `link-${slug}`,
        className: "anchor",
      }),
      children
    );
  };
  Component.displayName = `Heading${level}`;
  return Component;
}

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: createHeading(1),
    h2: createHeading(2),
    h3: createHeading(3),
    h4: createHeading(4),
    h5: createHeading(5),
    h6: createHeading(6),
    Image: RoundedImage,
    a: CustomLink,
    Figure,
    Sidenote,
    MarginNote,
    Asset,
    WebRTCFlow,
    ForecastTimeline,
    code: (props: React.HTMLAttributes<HTMLElement>) => {
      if (props.className?.includes("language-")) {
        return <code {...props} />;
      }
      return (
        <code
          className="relative rounded bg-muted px-1.5 py-0.5 font-mono text-sm text-foreground"
          {...props}
        />
      );
    },
    pre: CodeBlock,
    Table,
    ...components,
  };
}
