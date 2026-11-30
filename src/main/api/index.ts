import { registerDbApiHandlers } from './db';
import { registerFileSystemApiHandlers } from '../filesystem';
import { ApiHandlersArgs } from './Args';

function registerApiHandlers(args: ApiHandlersArgs): void {
    registerDbApiHandlers(args);
    registerFileSystemApiHandlers(args);
}

export { registerApiHandlers };
