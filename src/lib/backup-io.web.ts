export type SaveFileResult = { canceled: true } | { canceled: false; location: string };
export type PickFileResult = { canceled: true } | { canceled: false; name: string; text: string };

/** Triggers a plain local browser download. */
export async function saveTextFile(
  name: string,
  content: string,
  mimeType: string
): Promise<SaveFileResult> {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { canceled: false, location: name };
}

/** Opens the browser file picker for a JSON backup. */
export async function pickBackupText(): Promise<PickFileResult> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    let settled = false;
    const finish = (result: PickFileResult) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return finish({ canceled: true });
      void file
        .text()
        .then((text) => finish({ canceled: false, name: file.name, text }))
        .catch(() => finish({ canceled: true }));
    };
    input.oncancel = () => finish({ canceled: true });
    input.click();
  });
}
