const decimalPrefixes = ['', 'k', 'M', 'G', 'T', 'P', 'E', 'Z', 'Y'];
const decimalRatio = 1000; // 10³
const decimalMaxSteps = decimalPrefixes.length - 1;
const binaryPrefixes = ['', 'Ki', 'Mi', 'Gi', 'Ti', 'Pi', 'Ei', 'Zi', 'Yi'];
const binaryRatio = 1024; // 2¹⁰
const binaryMaxSteps = binaryPrefixes.length - 1;
const defaultUnit = 'B';

function sizeAsDecimal(value: number, unit: string = defaultUnit): string {
    let steps = 0;
    while (value >= decimalRatio && steps < decimalMaxSteps) {
        value /= decimalRatio;
        steps++;
    }
    return `${value.toFixed(2)}${decimalPrefixes[steps]}${unit}`;
}

function sizeAsBinary(value: number, unit: string = defaultUnit): string {
    let steps = 0;
    while (value >= binaryRatio && steps < binaryMaxSteps) {
        value /= binaryRatio;
        steps++;
    }
    return `${value.toFixed(2)}${binaryPrefixes[steps]}${unit}`;
}

function fileSizeMixed(value: number): string {
    const decimal = sizeAsDecimal(value);
    const binary = sizeAsBinary(value);
    return `${binary} (${decimal}; ${value} bytes)`;
}

type ImageSize = { width: number; height: number };

function imageSizeMixed({ width, height }: ImageSize): string {
    const total = sizeAsDecimal(width * height, 'px');
    return `${width}px ⨉ ${height}px (${total})`;
}

export { sizeAsDecimal, sizeAsBinary, fileSizeMixed, imageSizeMixed };
