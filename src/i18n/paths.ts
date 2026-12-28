import { getCollection } from 'astro:content';
import type { Lang } from './index';

export async function projectPaths(lang: Lang) {
  const all = (await getCollection('projects', (p) => p.id.startsWith(`${lang}/`))).sort((a, b) => a.data.order - b.data.order);
  return all.map((project, i) => ({
    params: { slug: project.id.split('/')[1] },
    props: { project, next: all[(i + 1) % all.length] },
  }));
}
