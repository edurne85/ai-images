import fs from 'fs';
import exif from 'exif-reader';
import { getBaseMetadata } from './base';
import { MediaType, type ExifMetadata } from '../../../schema/metadata';

async function getExifMetadata(
    path: string,
    debug: boolean = false
): Promise<ExifMetadata | undefined> {
    const base = await getBaseMetadata(path);
    if (base?.type !== MediaType.jpg) {
        return undefined;
    }
    try {
        const data = exif(fs.readFileSync(path));
        const result: ExifMetadata = { ...base, ...data };
        return result;
    } catch (err) {
        if (debug) {
            console.error(`Error reading JPG / EXIF metadata: ${err}`);
        }
        return base;
    }
}

export { getExifMetadata };
