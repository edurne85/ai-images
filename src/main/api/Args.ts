import { type Config } from '../config.defs';
import { type DbLinks } from '../../DbLinks';

type ApiHandlersArgs = {
    config: Config;
    dataLink: DbLinks | null;
};

export { type ApiHandlersArgs };
