import { ipcMain, IpcMainEvent } from 'electron';
import { DbLinks } from '../../DbLinks';
import { TagsRawBuilder, TagsRecord } from '../../schema';
import { ApiHandlersArgs } from '../api/Args';
import { computeSourcePath } from '../filesystem';
import { CategoryDefinition } from './categories';
import { ImageTagger } from './ImageTagger';
import { ClassifyOptions } from './types';

function tagToCategory(tag: TagsRawBuilder | TagsRecord): CategoryDefinition {
    return {
        name: tag.tag,
        description: tag.description,
        evidence: tag.evidence,
    };
}

let imageTagger: ImageTagger | null = null;
function buildImageTagger(options: ClassifyOptions, dataLink: DbLinks): void {
    imageTagger = new ImageTagger({
        options,
        categories: Object.values(dataLink.tags.data).map(tagToCategory),
    });
}
function getTagger(options: ClassifyOptions, dataLink: DbLinks): ImageTagger {
    if (!imageTagger) {
        buildImageTagger(options, dataLink);
    }
    return imageTagger!;
}

function registerAiTaggingHandlers({ config, dataLink }: ApiHandlersArgs): void {
    if (dataLink) {
        ipcMain.on(
            'ai-tagging:tagImage',
            async (event: IpcMainEvent, sourceId: number): Promise<void> => {
                const path = await computeSourcePath(config, dataLink!.files.getEntry(sourceId)!);
                const result = await getTagger({}, dataLink).tag(path)
                if(config.debug) {
                    console.debug('ai-tagging:tagImage result:', result);
                }
                event.returnValue = result;
            }
        );
    }
}

export { registerAiTaggingHandlers };
