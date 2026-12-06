# imageScan.ts

score a single image against a set of theme categories using a vision model served by Ollama (e.g. Qwen-VL).

This code was mostly written by AI (Qwen4 running locally), and later refactored and cleaned up manyally. Use with caution.

## Requirements:

- Node >= 18 (native fetch)
- TypeScript >= 4.5.
- sharp (for downscaling + EXIF orientation correction)

## Usage:

```ts
import { classifyImage, DEFAULT_CATEGORIES, ScanError } from './imageScan';

// Default winter categories
const scores = await classifyImage('C:\\Users\\you\\Pictures\\snow.jpg');
// → { 'Cold': 0.95, 'Winter vibe': 0.42, 'Holiday': 0.05 }

// Your own category set — pass a map, or an array if you need per-category control
const custom = await classifyImage(
    'photo.png',
    [ Beach: {
        description: 'sand, sea, sun...',
        evidence: 'sand, sea, sun...',
    }],
    {
        model: 'qwen2.5vl',
        resizeLongEdge: 1024,
    }
);

try {
    const s = await classifyImage(file);
} catch (err) {
    if (err instanceof ScanError && err.code === 'model_not_found') {
        // ...
    }
}
```
