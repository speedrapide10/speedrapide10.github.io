import { en, type Dict } from './en';
import { fr } from './fr';

export type Lang = 'en' | 'fr';
const dicts: Record<Lang, Dict> = { en, fr };

export const t = (lang: Lang): Dict => dicts[lang];
export const home = (lang: Lang) => (lang === 'en' ? '/' : '/fr/');
export const projectUrl = (lang: Lang, slug: string) => `${home(lang)}projects/${slug}/`;
