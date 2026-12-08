type TagSuggestionThresholds = {
    thresholdGood: number;
    thresholdMaybe: number;
    thresholdInclude: number;
};

function checkThresholdsCoherency(thresholds: TagSuggestionThresholds): boolean {
    return (
        thresholds.thresholdGood > thresholds.thresholdMaybe &&
        thresholds.thresholdMaybe > thresholds.thresholdInclude
    );
}

const defaultThresholds: TagSuggestionThresholds = {
    thresholdGood: 0.85,
    thresholdMaybe: 0.65,
    thresholdInclude: 0.01,
};

export { type TagSuggestionThresholds, checkThresholdsCoherency, defaultThresholds };
