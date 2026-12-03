import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Experiment = CollectionEntry<'experiments'>;

export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

export async function getExperiments(): Promise<Experiment[]> {
  const all = await getCollection('experiments', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** "1" → "01" — catalog numbering */
export const num = (n: number) => String(n).padStart(2, '0');

/** true when an .mdx body has real content (MDX comments don't count) */
export function hasBody(body: string | undefined): boolean {
  if (!body) return false;
  const stripped = body
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/^import .*$/gm, '')
    .trim();
  return stripped.length > 0;
}

/** Inline emphasis for the hero: **bold**, *italic*, __underline__. */
export function inline(text: string): { t: string; k: 'b' | 'i' | 'u' | 'n' }[] {
  return text
    .split(/(\*\*[^*]+\*\*|__[^_]+__|\*[^*]+\*)/g)
    .filter(Boolean)
    .map((t) =>
      t.startsWith('**') ? { t: t.slice(2, -2), k: 'b' as const }
      : t.startsWith('__') ? { t: t.slice(2, -2), k: 'u' as const }
      : t.startsWith('*') ? { t: t.slice(1, -1), k: 'i' as const }
      : { t, k: 'n' as const },
    );
}
