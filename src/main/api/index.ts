import { registerDbApiHandlers } from './db';
import { registerFileSystemApiHandlers } from '../filesystem';
import { ApiHandlersArgs } from './Args';
import { registerAiTaggingHandlers } from '../ai-tagging';

function registerApiHandlers(args: ApiHandlersArgs): void {
    registerDbApiHandlers(args);
    registerFileSystemApiHandlers(args);
    registerAiTaggingHandlers(args);
}

export { registerApiHandlers };
