export const compressImage = (
  file: File,
  maxWidth = 1200,
  quality = 0.8
): Promise<string> => {

  return new Promise((resolve, reject) => {

    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();

      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = height * (maxWidth / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        ctx?.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL("image/jpeg", quality);

        resolve(compressed);
      };

      img.src = event.target?.result as string;
    };

    reader.onerror = reject;

    reader.readAsDataURL(file);
  });

};