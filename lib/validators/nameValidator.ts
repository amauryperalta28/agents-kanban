import { ValidationError } from '../errors';

const ILLEGAL_CHARS = /[/\\:*?"<>|]/;
const RESERVED_NAMES = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i;
const DOTS_ONLY = /^\.+$/;

export function validateName(name: string): void {
  if (!name || name.trim().length === 0) {
    throw new ValidationError('Name cannot be empty');
  }
  if (ILLEGAL_CHARS.test(name)) {
    throw new ValidationError('Name contains illegal characters: / \\ : * ? " < > |');
  }
  if (RESERVED_NAMES.test(name.trim())) {
    throw new ValidationError(`"${name}" is a reserved system name`);
  }
  if (DOTS_ONLY.test(name.trim())) {
    throw new ValidationError('Name cannot consist only of dots');
  }
  if (name.trim().endsWith('.')) {
    throw new ValidationError('Name cannot end with a dot');
  }
  if (name.trim().length > 200) {
    throw new ValidationError('Name is too long (max 200 characters)');
  }
}

export function validateFileName(name: string): void {
  validateName(name);
  if (!name.endsWith('.md')) {
    throw new ValidationError('Only .md files are supported');
  }
}

export function toFolderSlug(name: string): string {
  return name.trim().replace(/\s+/g, '_');
}

export function fromFolderSlug(slug: string): string {
  return slug.replace(/_/g, ' ');
}

export function columnDisplayName(columnFolder: string): string {
  const withoutPrefix = columnFolder.replace(/^\d+-/, '');
  return fromFolderSlug(withoutPrefix);
}

export function columnFolderName(name: string, order: number): string {
  const prefix = String(order).padStart(2, '0');
  const slug = toFolderSlug(name);
  return `${prefix}-${slug}`;
}

export function parseColumnFolder(folder: string): { name: string; order: number } {
  const match = folder.match(/^(\d+)-(.+)$/);
  if (!match) {
    return { name: fromFolderSlug(folder), order: 0 };
  }
  const order = parseInt(match[1], 10);
  const name = fromFolderSlug(match[2]);
  return { name, order };
}
