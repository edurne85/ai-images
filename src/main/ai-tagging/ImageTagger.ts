import { type CategoryDefinition, normaliseCategories } from './categories';
import { processImage } from './classifyImage';
import { buildUserPrompt } from './prompt';
import { ClassifyResult, fillOptions, type ClassifyOptions, type FilledOptions } from './types';

type ImageTaggerBuilder = {
    categories: CategoryDefinition[];
    options: ClassifyOptions;
};
/**
 * Wrapper around the core `processImage` method.
 * Avoids repeating book-keeping tasks more than necessary.
 * At initialization, categories are normalized and the prompt is built.
 * This is also done when updating the categories.
 * Also, options are processed (and defaults applied) upon initialization and
 * when they are updated.
 * Calls to `tag()` will reuse these values rather than recompute everything each time
 */
class ImageTagger {
    #prompt: string;
    #categories: CategoryDefinition[];
    #options: FilledOptions;

    constructor({ categories, options }: ImageTaggerBuilder) {
        this.#categories = normaliseCategories(categories);
        this.#options = fillOptions(options);
        this.#options.baseUrl = this.#options.baseUrl.replace(/\/+$/, '');
        this.#prompt = buildUserPrompt(this.#categories);
    }

    get categories(): CategoryDefinition[] {
        return [...this.#categories];
    }
    set categories(categories: CategoryDefinition[]) {
        this.#categories = normaliseCategories(categories);
        this.#prompt = buildUserPrompt(this.#categories);
    }
    get options(): FilledOptions {
        return { ...this.#options };
    }
    set options(options: ClassifyOptions) {
        this.#options = fillOptions(options);
    }

    tag(imagePath: string): Promise<ClassifyResult> {
        return processImage({
            imagePath,
            userPrompt: this.#prompt,
            options: this.#options,
            categories: this.#categories,
        });
    }
}

export { ImageTagger, type ImageTaggerBuilder };
