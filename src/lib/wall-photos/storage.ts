import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

import type { PhotoMeta, Wall } from './types';

/**
 * Wall photos live as plain files under Documents/walls, one folder per wall:
 *
 *   walls/<wallId>/wall.json
 *   walls/<wallId>/<photoId>.jpg
 *   walls/<wallId>/<photoId>.json
 *
 * On iOS the Documents folder shows in the Files app (app.json `UIFileSharingEnabled`); on
 * Android `exportWalls` copies the tree into a folder the user picks. Nothing leaves the
 * phone any other way.
 */

const WALL_FILE = 'wall.json';
const SAFE_ID = /^[a-z0-9_-]+$/i;
const unsupported = () => Platform.OS === 'web';

function assertSafeId(id: string): string {
  if (!SAFE_ID.test(id)) throw new Error('Invalid wall photo id');
  return id;
}

function root(): Directory {
  const dir = new Directory(Paths.document, 'walls');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

function wallDir(id: string): Directory {
  return new Directory(root(), assertSafeId(id));
}

/** Photo ids start with the time they were taken, so they sort by it. */
export type StoredPhoto = { id: string; uri: string };

function readJson<T>(file: File): T | null {
  try {
    return JSON.parse(file.textSync()) as T;
  } catch {
    return null;
  }
}

/** Writes text via a temp file in the same directory so a crash never truncates the real file. */
function writeTextAtomic(dir: Directory, name: string, content: string) {
  const tmp = new File(dir, `${name}.tmp`);
  if (tmp.exists) tmp.delete();
  tmp.create();
  tmp.write(content);
  const dest = new File(dir, name);
  if (dest.exists) dest.delete();
  tmp.moveSync(dest);
}

/** Extracts the display leaf name from both file:// URIs and Android SAF content:// tree URIs. */
function entryLeafName(entry: Directory | File): string {
  try {
    const decoded = decodeURIComponent(entry.uri).replace(/\/+$/, '');
    const leaf = decoded.split(/[/:]/).pop();
    return leaf || entry.name;
  } catch {
    return entry.name;
  }
}

export function listWalls(): Wall[] {
  if (unsupported()) return [];
  return root()
    .list()
    .filter((entry): entry is Directory => entry instanceof Directory)
    .map((dir) => readJson<Wall>(new File(dir, WALL_FILE)))
    .filter((wall): wall is Wall => wall !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getWall(id: string): Wall | null {
  if (unsupported() || !SAFE_ID.test(id)) return null;
  const file = new File(wallDir(id), WALL_FILE);
  return file.exists ? readJson<Wall>(file) : null;
}

export function saveWall(wall: Wall) {
  if (unsupported()) return;
  const dir = wallDir(wall.id);
  if (!dir.exists) dir.create({ intermediates: true });
  writeTextAtomic(dir, WALL_FILE, JSON.stringify(wall, null, 2));
  // Keep every existing photo sidecar's embedded wall labels in sync with wall.json.
  const { id: _id, createdAt: _createdAt, ...wallSnapshot } = wall;
  for (const entry of dir.list()) {
    if (!(entry instanceof File)) continue;
    if (!entry.name.endsWith('.json') || entry.name === WALL_FILE || entry.name.endsWith('.tmp')) {
      continue;
    }
    const meta = readJson<PhotoMeta>(entry);
    if (!meta) continue;
    writeTextAtomic(dir, entry.name, JSON.stringify({ ...meta, wall: wallSnapshot }));
  }
}

export function deleteWall(id: string) {
  if (unsupported() || !SAFE_ID.test(id)) return;
  const dir = wallDir(id);
  if (dir.exists) dir.delete();
}

/** A wall's photos, newest first. */
export function listPhotos(wallId: string): StoredPhoto[] {
  if (unsupported() || !SAFE_ID.test(wallId)) return [];
  const dir = wallDir(wallId);
  if (!dir.exists) return [];
  return dir
    .list()
    .filter((entry): entry is File => entry instanceof File && entry.uri.endsWith('.jpg'))
    .map((file) => ({ id: file.name.replace(/\.jpg$/, ''), uri: file.uri }))
    .sort((a, b) => b.id.localeCompare(a.id));
}

export function countPhotos(wallId: string): number {
  return listPhotos(wallId).length;
}

export function getPhotoMeta(wallId: string, photoId: string): PhotoMeta | null {
  if (unsupported() || !SAFE_ID.test(wallId) || !SAFE_ID.test(photoId)) return null;
  const file = new File(wallDir(wallId), `${photoId}.json`);
  return file.exists ? readJson<PhotoMeta>(file) : null;
}

/** Writes the sidecar first, then moves the camera's temp photo so no orphan .jpg is left behind. */
export function savePhoto(tempUri: string, meta: PhotoMeta): StoredPhoto {
  if (unsupported()) throw new Error('Wall photos are not supported on web');
  assertSafeId(meta.wallId);
  assertSafeId(meta.id);
  const dir = wallDir(meta.wallId);
  if (!dir.exists) dir.create({ intermediates: true });
  const sidecarName = `${meta.id}.json`;
  writeTextAtomic(dir, sidecarName, JSON.stringify(meta));
  const photo = new File(dir, meta.file);
  try {
    new File(tempUri).moveSync(photo);
  } catch (error) {
    const sidecar = new File(dir, sidecarName);
    if (sidecar.exists) sidecar.delete();
    throw error;
  }
  return { id: meta.id, uri: photo.uri };
}

export function deletePhoto(wallId: string, photoId: string) {
  if (unsupported() || !SAFE_ID.test(wallId) || !SAFE_ID.test(photoId)) return;
  for (const name of [`${photoId}.jpg`, `${photoId}.json`]) {
    const file = new File(wallDir(wallId), name);
    if (file.exists) file.delete();
  }
}

/**
 * Copies every wall into a folder the user picks (Android's folder picker), as
 * `rivet-walls/<wallId>/…`. Photos already there are skipped and the JSON is recreated fresh
 * (Android 10+ SAF mode "w" does not truncate existing files), so exporting again adds new photos
 * and keeps labels clean. Returns the number of new photos copied.
 */
export async function exportWalls(): Promise<{ written: number; partial?: boolean }> {
  if (unsupported()) return { written: 0 };
  const target = await Directory.pickDirectoryAsync();
  const into = (parent: Directory, name: string) =>
    parent
      .list()
      .find((e): e is Directory => e instanceof Directory && entryLeafName(e) === name) ??
    parent.createDirectory(name);
  const out = into(target, 'rivet-walls');
  let written = 0;
  try {
    for (const dir of root().list()) {
      if (!(dir instanceof Directory)) continue;
      const dest = into(out, entryLeafName(dir));
      const there = new Map(
        dest.list().flatMap((e) => (e instanceof File ? [[entryLeafName(e), e] as const] : []))
      );
      for (const file of dir.list()) {
        if (!(file instanceof File)) continue;
        const name = entryLeafName(file);
        if (name.endsWith('.tmp')) continue;
        const photo = name.endsWith('.jpg');
        // Photos never change once taken; JSON labels can, so recreate JSON cleanly to avoid SAF truncation bugs.
        if (photo && there.has(name)) continue;
        const existing = there.get(name);
        if (existing) existing.delete();
        const copy = dest.createFile(name, photo ? 'image/jpeg' : 'application/json');
        const bytes = await file.bytes();
        copy.write(bytes);
        if (photo) written += 1;
        // Yield briefly between large files so the UI thread stays responsive.
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    return { written };
  } catch (error) {
    if (written > 0) return { written, partial: true };
    throw error;
  }
}
