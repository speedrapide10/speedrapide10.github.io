import { existsSync } from 'node:fs';
import { execSync } from 'node:child_process';

export const EMAIL = 'karemoussama10+pro@gmail.com';
export const LINKEDIN = 'https://www.linkedin.com/in/oussama-karem/';
export const GITHUB = 'https://github.com/speedrapide10';
export const STATUS_PAGE = 'https://upptime.speednight.win';
export const REPO = `${GITHUB}/speedrapide10.github.io`;

/** True once public/cv.pdf is in the repository. */
export const HAS_CV = existsSync('public/cv.pdf');

function commit(): string {
  if (process.env.CF_PAGES_COMMIT_SHA) return process.env.CF_PAGES_COMMIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    return '';
  }
}
export const COMMIT = commit();
