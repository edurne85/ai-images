import { ScanError } from './types';

/**
 * Non-exclusive theme categories. Values are the instructions handed to the model.
 * Keys are used verbatim as JSON keys in score objects.
 * ToDo: replace with data from the `tags` table in the DB. Requires adding `description` and `evidence` columns.
 */
const categoryExamples = [
    {
        name: 'cold',
        description: 'the scene depicts a clearly COLD-WEATHER SETTING',
        evidence: `
            snow on the ground or roofs, ice, frost, frozen lakes, ski slopes, bare snowy landscape,
            grey/blue winter daylight, people in heavy coats, scarves, gloves or hats outdoors,
            breath in cold air, a cold outdoor climate. Judge the actual weather and setting, not the mood.
        `,
    },
    {
        name: 'winter',
        description: 'the image has a WINTERLY OR COSY-COLD MOOD, regardless of outdoor weather.',
        evidence: `
            fireplaces, wood stoves, knitwear/jumpers/woollens, blankets, candles, hot drinks or mugs, warm
            interiors, cosy interiors, hygge, snow visible through a window, warm lamplight set against
            cold outside, ski-lodge or cabin interiors, evergreen and holly table settings, festive tablescapes.
        `,
    },
    {
        name: 'christmas',
        description: 'CHRISTMAS tradition is depicted, regardless of weather or season.',
        evidence: `
            Christmas tree, baubles, tinsel, fairy lights, wreaths, Santa or Father Christmas,
            reindeer, stockings hung over a fireplace, wrapped presents, Advent calendars,
            nutcrackers, Christmas cards, Christmas food and drink.
        `,
    },
];
// Cleanup line breaks and excess space
for (const category of categoryExamples) {
    category.description = category.description.replace(/\s+/g, ' ').trim();
    category.evidence = category.evidence.replace(/\s+/g, ' ').trim();
}

interface CategoryDefinition {
    /** Display/key name for the category. */
    name: string;
    /** What counts as this category. Free text, injected into the prompt. */
    description: string;
    /** Key elements to check for when assessing an image for this category. */
    evidence: string;
}

type CategoryEntry = Omit<CategoryDefinition, 'name'>;

/** One confidence score per category name. */
type CategoryScores = Record<string, number>;
function normaliseCategories(input?: CategoryDefinition[]): CategoryDefinition[] {
    if (input === undefined) {
        return [...categoryExamples];
    }

    let defs: CategoryDefinition[];
    if (Array.isArray(input)) {
        defs = input;
    } else {
        defs = Object.entries(input as Record<string, CategoryEntry>).map(
            ([name, { description, evidence }]) => ({
                name,
                description,
                evidence,
            })
        );
    }

    const clean = defs.filter((c) => typeof c.name === 'string' && c.name.trim().length > 0);
    if (clean.length === 0) {
        throw new ScanError('invalid_categories', 'No categories supplied (all names empty).');
    }
    return clean;
}

export { categoryExamples, normaliseCategories, type CategoryDefinition, type CategoryScores };
