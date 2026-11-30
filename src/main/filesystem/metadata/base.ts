import fs from 'fs';
import { imageSizeFromFile } from 'image-size/fromFile';
import { getMediaType, type MetadataBase } from '../../../schema/metadata';

async function getBaseMetadata(path: string): Promise<MetadataBase | undefined> {
    const type = getMediaType(path);
    if (!type) {
        return undefined;
    }
    try {
        const { width, height } = await imageSizeFromFile(path);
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

type MetadataProvider<T extends MetadataBase> = (path: string) => Promise<T | undefined>;

export { type MetadataProvider, getBaseMetadata };
