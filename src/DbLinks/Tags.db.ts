import { TagsRecord, Tags, type TagsData } from '../schema';
import { type DbLink, DbTableLinkBase } from './base';

type TagsRow = {
    ID: number;
    Tag: string;
    Description: string;
    Evidence: string;
};

class TagsLink extends DbTableLinkBase<TagsRecord, TagsRow, number> {
    constructor(dbLink: DbLink) {
        super({
            dbLink,
            data: Tags,
            tableName: 'Tags',
            keyFieldName: 'ID',
        });
    }

    objFromRow(row: TagsRow): TagsRecord {
        return new TagsRecord({
            action: 'none',
            id: row.ID,
            tag: row.Tag,
            description: row.Description,
            evidence: row.Evidence,
        });
    }

    getKey(record: TagsRecord): TagsRecord['id'] {
        return record.id;
    }

    async applyUpdates(): Promise<void> {
        const query = `UPDATE Tags SET ID = ?, Tag = ?, Description = ?, Evidence = ? WHERE ID = ?`;
        for (const record of Object.values(this.data).filter((r) => r.action === 'update')) {
            await this.dbLink.run(query, [
                record.id,
                record.tag,
                record.description,
                record.evidence,
                record.id,
            ]);
            record.updated(); // Reset action after update
        }
    }

    async applyInsertions(): Promise<void> {
        const query = `INSERT INTO Tags (ID, Tag, Description, Evidence) VALUES (?, ?, ?, ?)`;
        for (const record of Object.values(this.data).filter((r) => r.action === 'insert')) {
            await this.dbLink.run(query, [
                record.id,
                record.tag,
                record.description,
                record.evidence,
            ]);
            record.updated(); // Reset action after insertion
        }
    }

    async refreshData(newData: TagsData): Promise<TagsData> {
        this.data = newData;
        return await this.refresh();
    }
}

export { type TagsRow, TagsLink };
