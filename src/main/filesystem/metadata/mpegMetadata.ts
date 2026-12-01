import ffprobe from 'ffprobe';
import ffprobeStatic from 'ffprobe-static';
import { getBaseMetadata } from './base';
import { MediaType, type MpegMetadata } from '../../../schema/metadata';

async function getMpegMetadata(path: string): Promise<MpegMetadata | undefined> {
    const base = await getBaseMetadata(path);
    if (base?.type !== MediaType.jpg) {
        return undefined;
    }
    try {
        const data = await ffprobe(path, { path: ffprobeStatic.path });
        return { ...base, ...data };
    } catch (err) {
        console.error(`Error reading JPG / EXIF metadata: ${err}`);
        return base;
    }
}

export { getMpegMetadata };
