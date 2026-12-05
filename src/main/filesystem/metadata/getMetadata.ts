import { MetadataProvider } from './base';
import { getExifMetadata } from './exifMetadata';
import { getMediaType, MediaType, type AnyMediaMetadata } from '../../../schema/metadata';
import { getPngMetadata } from './pngMetadata';
import { getMpegMetadata } from './mpegMetadata';

const providers: { [mediaType in MediaType]: MetadataProvider<AnyMediaMetadata> } = {
    [MediaType.jpg]: getExifMetadata,
    [MediaType.png]: getPngMetadata,
    [MediaType.mp4]: getMpegMetadata,
};

async function getMetadata(
    path: string,
    debug: boolean = false
): Promise<AnyMediaMetadata | undefined> {
    const type = getMediaType(path);
    if (!type) {
        return undefined;
    }
    const provider = providers[type];
    return provider(path, debug);
}

export { getMetadata };
