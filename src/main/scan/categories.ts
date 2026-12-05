import { ScanError } from './types';

/**
 * Non-exclusive theme categories. Values are the instructions handed to the model.
 * Keys are used verbatim as JSON keys in score objects.
 * ToDo: replace with data from the `tags` table in the DB. Requires adding `description` and `evidence` columns.
 */
const categories = {
    cold: `
        the scene depicts a clearly COLD-WEATHER SETTING. Evidence: snow on the ground or roofs,
        ice, frost, frozen lakes, ski slopes, bare snowy landscape, grey/blue winter daylight, people 
        in heavy coats, scarves, gloves or hats outdoors, breath in cold air, a cold outdoor climate.
        Judge the actual weather and setting, not the mood.
    `,
    winterVibe: `
        the image has a WINTERLY OR COSY-COLD MOOD, regardless of outdoor weather. Evidence: fireplaces,
        wood stoves, knitwear/jumpers/woollens, blankets, candles, hot drinks or mugs, cosy interiors,
        hygge, snow visible through a window, warm lamplight set against cold outside, ski-lodge or cabin
        interiors, evergreen and holly table settings, festive tablescapes.
    `,
    holiday: `
        CHRISTMAS or holiday-season tradition is depicted, regardless of weather or season. Evidence:
        Christmas tree, baubles, tinsel, fairy lights, wreaths, Santa or Father Christmas, reindeer,
        stockings hung over a fireplace, wrapped presents, Advent calendars, nutcrackers, Christmas
        cards, seasonal food and drink, festive costumes, holiday greeting imagery.
    `,
};

type CategoryKey = keyof typeof categories;
type CategoryKeys = CategoryKey[];

const categoryKeys = Object.keys(categories) as CategoryKeys;

// Cleanup line breaks and excess space
for (const key of categoryKeys) {
    categories[key] = categories[key].replace(/\s+/g, ' ').trim();
}

const defaultCategoryKeys: CategoryKeys = ['cold', 'winterVibe', 'holiday'];

const DEFAULT_CATEGORIES = defaultCategoryKeys.reduce(
    (prev, current) => {
        prev[current] = categories[current];
        return prev;
    },
    {} as Partial<typeof categories>
);

interface CategoryDefinition {
    /** Display/key name for the category. */
    name: string;
    /** What counts as this category. Free text, injected into the prompt. */
    description?: string;
}

/** Either a plain name → description map, or an array of definitions. */
type CategoryInput = Readonly<Record<string, string>> | readonly (string | CategoryDefinition)[];

/** One confidence score per category name. */
type CategoryScores = Record<string, number>;
function normaliseCategories(input?: CategoryInput): CategoryDefinition[] {
    if (input === undefined) {
        return Object.entries(DEFAULT_CATEGORIES).map(([name, description]) => ({
            name,
            description,
        }));
    }

    let defs: CategoryDefinition[];
    if (Array.isArray(input)) {
        defs = (input as readonly (string | CategoryDefinition)[]).map((c) =>
            typeof c === 'string' ? { name: c } : { ...c }
        );
    } else {
        defs = Object.entries(input as Record<string, string>).map(([name, description]) => ({
            name,
            description,
        }));
    }

    const clean = defs.filter((c) => typeof c.name === 'string' && c.name.trim().length > 0);
    if (clean.length === 0) {
        throw new ScanError('invalid_categories', 'No categories supplied (all names empty).');
    }
    return clean;
}

export {
    categories,
    categoryKeys,
    DEFAULT_CATEGORIES,
    DEFAULT_CATEGORIES as defaultCategories,
    defaultCategoryKeys,
    normaliseCategories,
    type CategoryKey,
    type CategoryKeys,
    type CategoryDefinition,
    type CategoryInput,
    type CategoryScores,
};
