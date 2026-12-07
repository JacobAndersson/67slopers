import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export type SaveFileResult = { canceled: true } | { canceled: false; location: string };
export type PickFileResult = { canceled: true } | { canceled: false; name: string; text: string };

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

/**
 * Saves a UTF-8 text file locally:
 * - On iOS: writes atomically to `Documents/backups/<name>`, visible in the Files app under
 *   "On My iPhone › Rivet › backups".
 * - On Android: lets the user pick a destination folder via the system folder picker (SAF).
 */
export async function saveTextFile(
  name: string,
  content: string,
  mimeType: string
): Promise<SaveFileResult> {
  if (Platform.OS === 'ios') {
    const dir = new Directory(Paths.document, 'backups');
    if (!dir.exists) dir.create({ intermediates: true });
    const tmp = new File(dir, `${name}.tmp`);
    if (tmp.exists) tmp.delete();
    tmp.create();
    tmp.write(content);
    const dest = new File(dir, name);
    if (dest.exists) dest.delete();
    tmp.moveSync(dest);
    return { canceled: false, location: `Files › Rivet › backups › ${name}` };
  }

  let dir: Directory;
  try {
    dir = await Directory.pickDirectoryAsync();
  } catch {
    return { canceled: true };
  }
  const existing = dir
    .list()
    .find((entry): entry is File => entry instanceof File && entryLeafName(entry) === name);
  if (existing) existing.delete();
  const created = dir.createFile(name, mimeType);
  created.write(content);
  return { canceled: false, location: name };
}

/** Opens the system document picker and returns the chosen backup file's text. */
export async function pickBackupText(): Promise<PickFileResult> {
  try {
    const picked = await File.pickFileAsync({
      mimeTypes: ['application/json', 'text/plain', '*/*'],
    });
    if (picked.canceled || !picked.result) return { canceled: true };
    const text = await picked.result.text();
    return { canceled: false, name: entryLeafName(picked.result), text };
  } catch {
    return { canceled: true };
  }
}
