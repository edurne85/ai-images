import path from 'path';
import fs from 'fs';
import { DumpSource, Config, DumpMode } from '../config.defs';
import { pickMapper } from '../Environment';
import { pathMappers } from './pathMappers';
import { getFilesInFolder } from './FolderInfo';

function getSubFolders(mappedPath: string): fs.Dirent[] {
    return fs
        .readdirSync(mappedPath, { withFileTypes: true })
        .filter((f: fs.Dirent) => f.isDirectory());
}

function dumpSource(config: Config, source: DumpSource): void {
    const { rawSourcePath, rawSourceEnvironment, targetFolder, separator, dumpMode } = source;
    const { runningEnvironment, sourcesPathMapper, sourcesPathPrefix } = config;
    const mappedDumpSourcePath =
        pathMappers[pickMapper(runningEnvironment, rawSourceEnvironment)](rawSourcePath);
    const targetPath = path.join(sourcesPathMapper(sourcesPathPrefix), targetFolder);
    for (const subFolder of getSubFolders(mappedDumpSourcePath)) {
        const subFolderPath = path.resolve(subFolder.parentPath, subFolder.name);
        for (const file of getFilesInFolder(subFolderPath)) {
            const targetFileName = `${subFolder.name}${separator}${path.basename(file)}`;
            const targetFullPath = path.join(targetPath, targetFileName);
            const sourceFullPath = path.join(subFolderPath, file);
            try {
                if (dumpMode === DumpMode.move) {
                    fs.copyFileSync(sourceFullPath, targetFullPath);
                    fs.unlinkSync(sourceFullPath);
                } else if (dumpMode === DumpMode.copy) {
                    fs.copyFileSync(sourceFullPath, targetFullPath);
                }
            } catch (err) {
                console.error(err);
            }
        }
    }
}

function dumpSources(config: Config): void {
    const { dumpSources } = config;
    for (const source of dumpSources) {
        dumpSource(config, source);
    }
}

function autoDumpSources(config: Config): void {
    const { autoDump } = config;
    if (autoDump) {
        dumpSources(config);
    }
}

export { dumpSources, autoDumpSources };
