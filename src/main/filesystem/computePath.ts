import path from 'path';
import { FilesRecord } from '../../schema';
import { type Config } from '../config.defs';

function computeSourcePath(config: Config, source: FilesRecord): string {
    const sourcesMappedPath = config.sourcesPathMapper(config.sourcesPathPrefix);
    return path.join(sourcesMappedPath, source.folder.name, source.name);
}

export { computeSourcePath };
