import { tmpdir } from 'os';

// Vercel's deployment directory is read-only; only the OS temp dir is writable.
export const UPLOAD_DIR = process.env.VERCEL ? tmpdir() : './tmp';
