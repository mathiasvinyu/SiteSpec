export interface EmitFileEntry {
    filePath: string;
    content: string | Buffer;
}
export interface SyncResult {
    filesWritten: string[];
    filesRemoved: string[];
}
export declare function emitProjectFiles(outDir: string, files: EmitFileEntry[], specId: string, specRevision?: string): SyncResult;
