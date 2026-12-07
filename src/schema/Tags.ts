import { RecordBase, type Serializable, type RecordBaseBuilder } from './base';

type TagsRawBuilder = RecordBaseBuilder & {
    id: number;
    tag: string;
    description: string;
    evidence: string;
};

class TagsRecord extends RecordBase implements Serializable<TagsRawBuilder> {
    #id: number;
    #tag: string;
    #description: string;
    #evidence: string;

    constructor({ id, tag, description, evidence, ...rest }: TagsRawBuilder) {
        super(rest);
        this.#id = id;
        this.#tag = tag;
        this.#description = description;
        this.#evidence = evidence;
    }

    get id(): number {
        return this.#id;
    }

    get tag(): string {
        return this.#tag;
    }

    set tag(value: string) {
        this.#tag = value;
        this.action = 'update';
    }

    get description(): string {
        return this.#description;
    }

    set description(value: string) {
        this.#description = value;
        this.action = 'update';
    }

    get evidence(): string {
        return this.#evidence;
    }

    set evidence(value: string) {
        this.#evidence = value;
        this.action = 'update';
    }

    get $key(): number {
        return this.#id;
    }

    get $serialized(): TagsRawBuilder {
        return {
            ...super.$serialized,
            id: this.#id,
            tag: this.#tag,
            description: this.#description,
            evidence: this.#evidence,
        };
    }
}

const Tags: Record<TagsRecord['id'], TagsRecord> = {};
const TagsByTag: Record<TagsRecord['tag'], TagsRecord> = {};

type TagsData = typeof Tags;
type TagsByTagData = typeof TagsByTag;

type TagRecordEntry = TagsRecord | number | string;

function getTagRecord(entry: TagRecordEntry): TagsRecord {
    if (entry instanceof TagsRecord) {
        return entry;
    }
    if (typeof entry === 'number') {
        const tagRecord = Tags[entry];
        if (!tagRecord) {
            throw new Error(`Tag with id ${entry} does not exist.`);
        }
        return tagRecord;
    }
    if (typeof entry === 'string') {
        const tagRecord = TagsByTag[entry];
        if (!tagRecord) {
            throw new Error(`Tag "${entry}" does not exist.`);
        }
        return tagRecord;
    }
    throw new Error(`Invalid tag entry: ${entry}`);
}

export {
    type TagsRawBuilder,
    TagsRecord,
    Tags,
    TagsByTag,
    type TagsData,
    type TagsByTagData,
    type TagRecordEntry,
    getTagRecord,
};
