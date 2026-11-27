import { Environment } from './Environment';

enum DumpMode {
    copy = 'copy',
    move = 'move',
}

type DumpSource = {
    rawSourcePath: string;
    rawSourceEnvironment: Environment;
    targetFolder: string;
    // Currently only suports depth = 1
    minDepth?: 1;
    maxDepth?: 1;
    dumpMode: DumpMode;
    separator: string;
};

export { DumpMode, type DumpSource };
