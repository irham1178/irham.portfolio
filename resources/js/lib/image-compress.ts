type CompressOptions = {
    maxWidth?: number;
    maxBytes?: number;
    quality?: number;
};

const DEFAULT_MAX_WIDTH = 1920;
const DEFAULT_MAX_BYTES = 1_400_000;
const DEFAULT_QUALITY = 0.88;

function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve(img);
        };

        img.onerror = (error) => {
            URL.revokeObjectURL(objectUrl);
            reject(error);
        };

        img.src = objectUrl;
    });
}

function canvasToBlob(
    canvas: HTMLCanvasElement,
    mimeType: string,
    quality: number,
): Promise<Blob | null> {
    return new Promise((resolve) => {
        canvas.toBlob((blob) => resolve(blob), mimeType, quality);
    });
}

function replaceExtension(filename: string, ext: string): string {
    const dotIndex = filename.lastIndexOf('.');
    const stem = dotIndex > 0 ? filename.slice(0, dotIndex) : filename;
    return `${stem}.${ext}`;
}

export async function compressImageForUpload(
    file: File,
    options: CompressOptions = {},
): Promise<File> {
    const maxWidth = options.maxWidth ?? DEFAULT_MAX_WIDTH;
    const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
    const initialQuality = options.quality ?? DEFAULT_QUALITY;

    if (typeof document === 'undefined' || file.size <= maxBytes) {
        return file;
    }

    try {
        const img = await loadImage(file);
        const scale =
            img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
        const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return file;
        }

        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        const mimeType =
            file.type === 'image/jpeg' ? 'image/jpeg' : 'image/webp';
        const ext = mimeType === 'image/jpeg' ? 'jpg' : 'webp';

        let blob = await canvasToBlob(canvas, mimeType, initialQuality);

        if (blob && blob.size > maxBytes) {
            blob = await canvasToBlob(canvas, mimeType, 0.76);
        }

        if (blob && blob.size > maxBytes) {
            blob = await canvasToBlob(canvas, mimeType, 0.64);
        }

        if (!blob || blob.size >= file.size) {
            return file;
        }

        return new File([blob], replaceExtension(file.name, ext), {
            type: mimeType,
            lastModified: Date.now(),
        });
    } catch {
        return file;
    }
}
