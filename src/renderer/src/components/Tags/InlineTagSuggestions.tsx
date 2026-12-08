import React, { Fragment, PropsWithChildren } from 'react';
import styled from 'styled-components';
import { getTagRecord, type TagsRecord } from '../../../../schema';
import { type CategoryScores } from '../../../../schema/ai-tagging';
import { checkThresholdsCoherency, type TagSuggestionThresholds } from './TagSuggestionThresholds';

const GoodTag = styled.span`
    color: #090;
`;

const MaybeTag = styled.span`
    color: #a93;
`;

const BadTag = styled.span`
    color: #999;
`;

const ErrorSpan = styled.span`
    color: #f00;
`;

type InlineTagSuggestionProps = TagSuggestionThresholds & {
    tag: TagsRecord;
    confidence: number;
};

function InlineTagSuggestion({
    tag,
    confidence,
    thresholdGood,
    thresholdMaybe,
    thresholdInclude,
}: InlineTagSuggestionProps): React.JSX.Element {
    let Span: React.ComponentType<PropsWithChildren<{ className: string; title: string }>> | null =
        null;
    if (confidence >= thresholdGood) {
        Span = GoodTag;
    } else if (confidence >= thresholdMaybe) {
        Span = MaybeTag;
    } else if (confidence >= thresholdInclude) {
        Span = BadTag;
    } else {
        return <></>;
    }
    const c = (Math.round(confidence * 100) / 100).toFixed(2);

    return (
        <Span className="tag-suggestion" title={`(${c}) ${tag.description}`}>
            {tag.tag}
        </Span>
    );
}

type InlineTagSuggestionsProps = TagSuggestionThresholds & {
    scores: CategoryScores;
    Separator?: React.ReactNode;
};
function InlineTagSuggestions({
    scores,
    Separator = ', ',
    ...thresholds
}: InlineTagSuggestionsProps): React.JSX.Element {
    if (!checkThresholdsCoherency(thresholds)) {
        return (
            <ErrorSpan>
                <b>Error</b>: Incoherent thresholds
            </ErrorSpan>
        );
    }
    const sortedKeys = Object.keys(scores).sort((a, b) => scores[b] - scores[a]);
    const tagElementProps = sortedKeys
        .filter((key) => scores[key] >= thresholds.thresholdInclude)
        .map((key): InlineTagSuggestionProps => ({
            tag: getTagRecord(key),
            confidence: scores[key],
            ...thresholds,
        }));
    const length = tagElementProps.length;
    return (
        <>
            {tagElementProps.map((props, index) => {
                const key = `tag-suggestion-${props.tag}-${index}`;
                return (
                    <Fragment key={key}>
                        <InlineTagSuggestion {...props} />
                        {index < length - 1 && Separator}
                    </Fragment>
                );
            })}
        </>
    );
}

export { type InlineTagSuggestionsProps, InlineTagSuggestions };
