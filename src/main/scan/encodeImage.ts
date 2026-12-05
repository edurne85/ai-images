import { promises as fs } from 'node:fs';

import sharp from 'sharp';
import { ScanError } from './types';

async function encodeImage(
    filePath: string,
    resizeLongEdge: number,
    maxBytes: number,
    onDebug: (m: string, e?: unknown) => void
): Promise<{ base64: string; bytes: number; resized: boolean }> {
    let buf: Buffer;
    try {
        buf = await fs.readFile(filePath);
    } catch (e) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const err = e as any;
        if (err?.code === 'ENOENT')
            throw new ScanError('image_not_found', `Image not found: ${filePath}`, err);
        throw new ScanError('image_not_found', `Cannot read image: ${filePath}`, err);
    }

    if (buf.length === 0) {
        throw new ScanError('image_too_large', `Image is empty: ${filePath}`);
    }
    if (buf.length > maxBytes && resizeLongEdge <= 0) {
        onDebug(
            `Image is ${(buf.length / 1e6).toFixed(1)} MB; consider resizeLongEdge > 0.`,
            undefined
        );
    }

    if (resizeLongEdge > 0) {
        try {
            const jpeg: Buffer = await sharp(buf)
                .rotate() // applies EXIF orientation, then drops it
                .resize({
                    width: resizeLongEdge,
                    height: resizeLongEdge,
                    fit: 'inside',
                    withoutEnlargement: true,
                })
                .jpeg({ quality: 85 })
                .toBuffer();
            return { base64: jpeg.toString('base64'), bytes: jpeg.length, resized: true };
        } catch (err) {
            onDebug('sharp failed to process image; sending original bytes.', err);
        }
    }

    return { base64: buf.toString('base64'), bytes: buf.length, resized: false };
}

export { encodeImage };
