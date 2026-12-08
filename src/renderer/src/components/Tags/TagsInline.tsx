import { useState } from 'react';
import { getFilesRecord } from '../../../../schema';
import { ClassifyResult } from '../../../../schema/ai-tagging';
import { TagsInferButton } from './TagsInferButton';
import { TagsInlineList } from './TagsInlineList';
import { InlineTagSuggestions } from './InlineTagSuggestions';
import { defaultThresholds, TagSuggestionThresholds } from './TagSuggestionThresholds';

type TagsInlineProps = Partial<TagSuggestionThresholds> & {
    sourceId: number;
    Separator?: React.ReactNode;
};

function TagsInline({ sourceId, Separator = ', ', ...rawThresholds }: TagsInlineProps): React.JSX.Element {
    const [suggestions, setSuggestions] = useState<ClassifyResult | null>();
    function onInferDone(result: ClassifyResult | null): void {
        setSuggestions(result || {});
    }
    const tags = getFilesRecord(sourceId).tags;
    const thresholds = {
        ...defaultThresholds,
        ...rawThresholds,
    }
    return (
        <p>
            <b>Tags</b>:{' '}
            <TagsInferButton sourceId={sourceId} onDone={onInferDone} />
            <TagsInlineList tags={tags} Separator={Separator} />
            {suggestions && (
                <InlineTagSuggestions
                    scores={suggestions}
                    Separator={Separator}
                    {...thresholds}
                />
            )}
        </p>
    );
}

export { type TagsInlineProps, TagsInline };
