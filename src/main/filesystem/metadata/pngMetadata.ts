import fs from 'fs';
import extract from 'png-chunks-extract';
import pngText from 'png-chunk-text';
import { getBaseMetadata } from './base';
import { MediaType, type PngMetadata } from '../../../schema/metadata';

async function getPngMetadata(
    path: string,
    debug: boolean = false
): Promise<PngMetadata | undefined> {
    const base = await getBaseMetadata(path);
    if (base?.type !== MediaType.png) {
        return undefined;
    }
    try {
        const texts = extract(fs.readFileSync(path))
            .filter((ch) => ch.name === 'tEXt')
            .map((ch) => pngText.decode(ch.data))
            .reduce(
                (acc, current) => {
                    acc[current.keyword] = current.text;
                    return acc;
                },
                {} as Record<string, string>
            );
        return { ...base, texts };
    } catch (err) {
        if (debug) {
            console.error(`Error reading PNG metadata: ${err}`);
        }
        return { ...base, texts: {} };
    }
}

export { type PngMetadata, getPngMetadata };
