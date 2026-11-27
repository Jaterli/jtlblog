import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getPostUrl } from "@lib/getPostUrl";

export async function GET(context) {
  const blog = await getCollection("blog");
  // Del más reciente al más antiguo
  const posts = blog.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

  return rss({
    title: "Jaime TL · Blog de Desarrollo Web, IA y Blockchain",
    description:
      "Experiencias en desarrollo web full stack, agentes de IA, blockchain, tutoriales prácticos, certificaciones y reflexiones sobre tecnología.",
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: getPostUrl(post.id),
      categories: post.data.tags,
    })),
    customData: "<language>es-ES</language>",
  });
}
