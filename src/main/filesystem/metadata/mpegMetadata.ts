import ffprobe from 'ffprobe';
import ffprobeStatic from 'ffprobe-static';
import { getBaseMetadata } from './base';
import { MediaType, type MpegMetadata } from '../../../schema/metadata';

async function getMpegMetadata(
    path: string,
    debug: boolean = false
): Promise<MpegMetadata | undefined> {
    const base = await getBaseMetadata(path);
    if (base?.type !== MediaType.mp4) {
        return undefined;
    }
    try {
        const data = await ffprobe(path, { path: ffprobeStatic.path });
        if (data.streams && data.streams.length > 0) {
            const { height, width } = data.streams[0];
            if (height && !base.height) {
                base.height = height;
            }
            if (width && !base.width) {
                base.width = width;
            }
        }
        return { ...base, ...data };
    } catch (err) {
        if (debug) {
            console.error(`Error reading JPG / EXIF metadata: ${err}`);
        }
        return base;
    }
}

export { getMpegMetadata };
