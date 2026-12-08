import AssistantIcon from '@mui/icons-material/Assistant';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import React, { useState } from 'react';
import { type ClassifyResult } from '../../../../schema/ai-tagging';

type TagsInferButtonProps = {
    sourceId: number;
    onDone: (result: ClassifyResult) => void;
};
function TagsInferButton({ sourceId, onDone }: TagsInferButtonProps): React.JSX.Element {
    const [inferring, setInferring] = useState(false);
    const infer = (): void => {
        // TODO: Consider implementing some error handling
        setInferring(true);
        const result = window.api.aiTagging.tagImage(sourceId);
        onDone(result);
        setInferring(false);
    };
    return inferring ? (
        <HourglassTopIcon style={{ cursor: 'wait', verticalAlign: 'bottom' }} />
    ) : (
        <AssistantIcon style={{ cursor: 'pointer', verticalAlign: 'bottom' }} onClick={infer} />
    );
}

export { type TagsInferButtonProps, TagsInferButton };
