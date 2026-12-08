import React, { Fragment } from 'react';
import { type TagRecordEntry, type TagsRecord, getTagRecord } from '../../../../schema';

type TagInlineEntryProps = {
    tag: TagsRecord;
};

function TagInlineEntry({ tag }: TagInlineEntryProps): React.JSX.Element {
    return <span title={tag.description}>{tag.tag}</span>;
}

type TagsInlineListProps = {
    tags: TagRecordEntry[];
    Separator?: React.ReactNode;
};

function TagsInlineList({
    tags: rawTags,
    Separator = ', ',
}: TagsInlineListProps): React.JSX.Element {
    const tags = rawTags.map(getTagRecord);
    const length = tags.length;
    return (
        <>
            {tags.map((tag, index) => {
                const key = `${tag.tag}${index}`;
                return (
                    <Fragment key={key}>
                        <TagInlineEntry tag={tag} />
                        {index < length - 1 && Separator}
                    </Fragment>
                );
            })}
        </>
    );
}

export { type TagsInlineListProps, TagsInlineList };
