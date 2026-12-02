/**
 * Turning the puzzle input into data.
 *
 * Every puzzle hands you one long string. Almost every solution starts by
 * cutting it into lines, groups or numbers, so these one-liners save you from
 * rewriting the same split and regex every morning.
 *
 * The input your solution receives is already cleaned up (\r\n → \n, no
 * trailing newline), so none of these produce an empty last element.
 *
 * @module
 */

/**
 * Splits the input into its lines.
 *
 * @example
 * lines("#..#\n.##.") // → ["#..#", ".##."]
 */
export const lines = (input: string): string[] => input.split("\n");

/**
 * Splits the input into groups separated by blank lines. Puzzles use this
 * format when the input has sections, e.g. one list per elf, or a set of rules
 * followed by a set of updates.
 *
 * A "blank" line may contain spaces or tabs, which some editors leave behind.
 *
 * @example
 * blocks("12\n7\n\n30") // → ["12\n7", "30"]
 * blocks(input).map(lines)    // → each group as its own list of lines
 */
export const blocks = (input: string): string[] => input.split(/\n[ \t]*\n/);

/**
 * Finds every whole number in a string, including negative ones, and ignores
 * all the text around them. Handy because puzzle lines often mix numbers with
 * words and punctuation.
 *
 * Pitfall: a "-" directly before a digit counts as a minus sign, so ranges
 * like "3-5" come out as [3, -5]. Use {@link uints} for those.
 *
 * @example
 * ints("pos=0,4 vel=3,-3")     // → [0, 4, 3, -3]
 * ints("Move A: X+12, Y+7")    // → [12, 7]
 */
export const ints = (s: string): number[] => (s.match(/-?\d+/g) ?? []).map(Number);

/**
 * Like {@link ints}, but never treats "-" as a minus sign. Use it when the
 * numbers can't be negative and "-" is a separator.
 *
 * @example
 * uints("3-5,10-12") // → [3, 5, 10, 12]
 */
export const uints = (s: string): number[] => (s.match(/\d+/g) ?? []).map(Number);

/**
 * Splits the input into rows of single characters. Note the order: rows come
 * first, so the character at column x of row y is `chars(input)[y][x]`.
 *
 * `[...line]` splits by character, so emoji and other symbols made of two
 * UTF-16 units stay whole (`line.split("")` would break them apart).
 *
 * @example
 * chars("ab\ncd") // → [["a", "b"], ["c", "d"]]
 */
export const chars = (input: string): string[][] => lines(input).map((line) => [...line]);
