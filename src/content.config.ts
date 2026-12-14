import { defineCollection } from 'astro:content';
import { githubCNotesLoader } from './content/github-c-notes';

const cNotes = defineCollection({ loader: githubCNotesLoader() });

export const collections = { cNotes };
