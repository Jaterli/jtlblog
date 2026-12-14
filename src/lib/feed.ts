import { getCollection } from "astro:content";
import { getPostUrl } from "./getPostUrl";
import { getProjectUrl } from "./getProjectUrl";

/**
 * Listado unificado del blog: posts y casos de proyecto en un único feed.
 * Las URLs no cambian; solo se unifica la forma de presentarlos.
 */

export type FeedKind = "proyecto" | "articulo" | "practica" | "certificado";

export interface FeedItem {
  kind: FeedKind;
  title: string;
  description: string;
  heroImage?: string;
  badge?: string;
  pubDate: Date;
  tags: string[];
  url: string;
}

export interface FeedFilter {
  /** Segmento de la URL (/blog/<slug>/); vacío para "Todo" */
  slug: string;
  label: string;
  icon: string;
  kinds: FeedKind[];
}

export const FEED_FILTERS: FeedFilter[] = [
  { slug: "", label: "Todo", icon: "mdi:view-grid-outline", kinds: ["proyecto", "articulo", "practica", "certificado"] },
  { slug: "proyectos", label: "Casos de proyecto", icon: "mdi:briefcase-outline", kinds: ["proyecto"] },
  { slug: "articulos", label: "Artículos", icon: "mdi:text-box-outline", kinds: ["articulo"] },
  { slug: "practicas", label: "Prácticas", icon: "mdi:school-outline", kinds: ["practica"] },
  { slug: "certificados", label: "Certificados", icon: "mdi:certificate-outline", kinds: ["certificado"] },
];

/** Etiqueta visible en las tarjetas (los artículos no la llevan) */
export const KIND_LABELS: Record<FeedKind, { label: string; icon: string } | undefined> = {
  proyecto: { label: "Caso de proyecto", icon: "mdi:briefcase-outline" },
  practica: { label: "Práctica", icon: "mdi:school-outline" },
  certificado: { label: "Certificado", icon: "mdi:certificate-outline" },
  articulo: undefined,
};

export const FEED_PAGE_SIZE = 9;

const hasTag = (tags: string[], tag: string) => tags.some((t) => t.toLowerCase() === tag);

// El tipo de un post sale de sus tags: "Práctica" y "Certificado" lo marcan; el resto son artículos
function postKind(tags: string[]): FeedKind {
  if (hasTag(tags, "práctica")) return "practica";
  if (hasTag(tags, "certificado")) return "certificado";
  return "articulo";
}

export async function getFeed(): Promise<FeedItem[]> {
  const [posts, projects] = await Promise.all([getCollection("blog"), getCollection("projects")]);

  const items: FeedItem[] = [
    ...posts.map((post) => ({
      kind: postKind(post.data.tags ?? []),
      title: post.data.title,
      description: post.data.description,
      heroImage: post.data.heroImage,
      badge: post.data.badge,
      pubDate: post.data.pubDate,
      tags: post.data.tags ?? [],
      url: getPostUrl(post.id),
    })),
    ...projects.map((project) => ({
      kind: "proyecto" as const,
      title: project.data.title,
      description: project.data.description,
      heroImage: project.data.heroImage,
      badge: project.data.badge,
      pubDate: project.data.pubDate,
      tags: project.data.tags ?? [],
      url: getProjectUrl(project.id),
    })),
  ];

  return items.sort((a, b) => b.pubDate.valueOf() - a.pubDate.valueOf());
}

export const filterFeed = (feed: FeedItem[], filter: FeedFilter) =>
  feed.filter((item) => filter.kinds.includes(item.kind));
