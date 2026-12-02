/**
 * Counts the occurrences of each unique value in an array
 * @param arr
 * @returns A map where the keys are the unique values from the original array with their corresponding counts as values
 *
 * @example
 * countOccurrences([1, 2, 2, 3, 3, 3]) // → Map { 1 => 1, 2 => 2, 3 => 3 }
 * countOccurrences(['a', 'b', 'a']) // → Map { 'a' => 2, 'b' => 1 }
 */
export function countOccurrences<T>(arr: T[]): Map<T, number> {
  const occurrences = new Map<T, number>();
  for (const value of arr) {
    const currentCount = occurrences.get(value) ?? 0;
    occurrences.set(value, currentCount + 1);
  }
  return occurrences;
}
