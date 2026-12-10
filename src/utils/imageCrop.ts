// Crop and compress any selected image into a crisp square JPEG data URL (~10KB)
// so profile photos sync fast across MQTT, LocalStorage, and .vault backups.
export async function processProfilePhotoFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih berkas gambar (JPG, PNG, atau WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Gagal membaca foto.'));
    };
    reader.onerror = () => reject(new Error('Gagal membuka foto dari perangkat.'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia di perangkat ini.'));
          return;
        }

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        let compressed = canvas.toDataURL('image/jpeg', 0.8);
        if (compressed.length > 26000) {
          compressed = canvas.toDataURL('image/jpeg', 0.65);
        }
        resolve(compressed);
      } catch {
        reject(new Error('Gagal memproses foto profil.'));
      }
    };
    img.onerror = () => reject(new Error('Format gambar tidak dapat dibaca.'));
    img.src = dataUrl;
  });
}
