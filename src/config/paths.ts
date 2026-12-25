import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Project root (two levels up from src/config or dist/config)
export const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

// Directory paths
export const SRC_DIR = path.join(PROJECT_ROOT, 'src');
export const DIST_DIR = path.join(PROJECT_ROOT, 'dist');
export const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');

// Environment
const isProduction = process.env.NODE_ENV === 'production';

// View templates
export const VIEWS_DIR = path.join( isProduction ? DIST_DIR : SRC_DIR, 'views');