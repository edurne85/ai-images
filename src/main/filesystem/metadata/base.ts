import fs from 'fs';
import { imageSizeFromFile } from 'image-size/fromFile';
import { getMediaType, isVideo, type MetadataBase } from '../../../schema/metadata';

const defaultSize = { width: 0, height: 0 };

async function getBaseMetadata(path: string): Promise<MetadataBase | undefined> {
    const type = getMediaType(path);
    if (!type) {
        return undefined;
    }
    try {
        // TODO: Improve handling of video metadata
        const { width, height } = isVideo(path) ? defaultSize : await imageSizeFromFile(path);
        const { size } = fs.statSync(path);
        return {
            width,
            height,
            type,
            size,
        };
    } catch (err) {
        console.error(`Error reading metadata: ${err}`);
        return undefined;
    }
}

type MetadataProvider<T extends MetadataBase> = (
    path: string,
    debug?: boolean
) => Promise<T | undefined>;

export { type MetadataProvider, getBaseMetadata };
