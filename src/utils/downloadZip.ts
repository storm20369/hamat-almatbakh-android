export async function downloadAndroidProjectZip(): Promise<boolean> {
  try {
    const res = await fetch('/kitchen-fever-android-project.zip', {
      cache: 'no-store',
    });
    if (!res.ok) return false;

    const blob = await res.blob();
    // Verify it is actually a binary archive and not an HTML fallback
    const head = new Uint8Array(await blob.slice(0, 2).arrayBuffer());
    const isZipMagic = head.length === 2 && head[0] === 0x50 && head[1] === 0x4b; // 'PK'
    if (!isZipMagic) {
      return false;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hamat-almatbakh-android.zip';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  } catch {
    return false;
  }
}
