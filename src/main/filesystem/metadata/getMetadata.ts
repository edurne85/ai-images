import { getBaseMetadata, MetadataProvider } from './base';
import { getExifMetadata } from './exifMetadata';
import { getMediaType, MediaType, type AnyMediaMetadata } from '../../../schema/metadata';
import { getPngMetadata } from './pngMetadata';

const providers: { [mediaType in MediaType]: MetadataProvider<AnyMediaMetadata> } = {
    [MediaType.jpg]: getExifMetadata,
    [MediaType.png]: getPngMetadata,
    [MediaType.mp4]: getBaseMetadata,
};

async function getMetadata(path: string): Promise<AnyMediaMetadata | undefined> {
    const type = getMediaType(path);
    if (!type) {
        return undefined;
    }
    const provider = providers[type];
    return provider(path);
}

export { getMetadata };
