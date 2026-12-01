// test/lib/justTools.test.tsx
// tests for src/lib/tools.ts
import { shuffleArray, hasUniqueValues } from "@/lib/tools";

// compare contents regardless of order (also catches lost/duplicated items,
// which expect.arrayContaining does not)
function sorted<T>(a: T[]): T[] {
  return [...a].sort();
}

describe('shuffleArray function', () => {

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ---------------------------------------------------------------
  // 1. Deterministic tests (Math.random mocked where needed)
  // ---------------------------------------------------------------

  it('should keep the same elements', () => {
    const originalArray = [1, 2, 3, 4, 5];
    const arr = [...originalArray];
    shuffleArray(arr);

    expect(arr).toHaveLength(originalArray.length);
    expect(sorted(arr)).toEqual(sorted(originalArray));
  });

  it('should keep the same elements for an array of strings', () => {
    const originalArray = ['a', 'b', 'c', 'd'];
    const arr = [...originalArray];
    shuffleArray(arr);

    expect(arr).toHaveLength(originalArray.length);
    expect(sorted(arr)).toEqual(sorted(originalArray));
  });

  it('should not modify the array length', () => {
    const arr = [10, 20, 30, 40];
    const originalLength = arr.length;
    shuffleArray(arr);

    expect(arr.length).toBe(originalLength);
  });

  it('should reorder elements per Fisher-Yates (Math.random mocked to 0)', () => {
    // Math.random() = 0 → j = 0 every iteration
    jest.spyOn(Math, 'random').mockReturnValue(0);
    const arr = ['a', 'b', 'c', 'd'];
    shuffleArray(arr);

    expect(arr).toEqual(['b', 'c', 'd', 'a']);
  });

  it('should leave array unchanged when Math.random picks j = i every time', () => {
    // Math.random() ≈ 1 → j = i, so every swap is a no-op
    jest.spyOn(Math, 'random').mockReturnValue(0.9999);
    const arr = ['a', 'b', 'c', 'd'];
    shuffleArray(arr);

    expect(arr).toEqual(['a', 'b', 'c', 'd']);
  });

  it('should call Math.random n-1 times', () => {
    const spy = jest.spyOn(Math, 'random');
    shuffleArray([1, 2, 3, 4, 5]);

    expect(spy).toHaveBeenCalledTimes(4);
  });

  it('should return immediately for an empty array', () => {
    const spy = jest.spyOn(Math, 'random');
    const arr: number[] = [];
    shuffleArray(arr);

    expect(arr).toEqual([]); // No changes should be made
    expect(spy).not.toHaveBeenCalled();
  });

  it('should return immediately for a single-element array', () => {
    const spy = jest.spyOn(Math, 'random');
    const arr = [42];
    shuffleArray(arr);

    expect(arr).toEqual([42]); // A single element can't be shuffled
    expect(spy).not.toHaveBeenCalled();
  });

  // ---------------------------------------------------------------
  // 2. Randomness check that's safe to run every time
  // ---------------------------------------------------------------

  it('should eventually produce a different order (real randomness)', () => {
    const originalArray = ['a', 'b', 'c', 'd'];
    let changed = false;

    for (let k = 0; k < 50 && !changed; k++) {
      const arr = [...originalArray];
      shuffleArray(arr);
      changed = arr.some((v, idx) => v !== originalArray[idx]);
    }

    expect(changed).toBe(true); // false-failure chance: (1/24)^50 ≈ 0
  });

  // ---------------------------------------------------------------
  // 3. Distribution test (checks the shuffle is unbiased)
  // ---------------------------------------------------------------

  it('should produce all permutations with roughly equal frequency', () => {
    const counts: Record<string, number> = {};
    const runs = 6000;

    for (let k = 0; k < runs; k++) {
      const arr = ['a', 'b', 'c'];
      shuffleArray(arr);
      const key = arr.join('');
      counts[key] = (counts[key] ?? 0) + 1;
    }

    expect(Object.keys(counts)).toHaveLength(6);
    // expected ≈ 1000 each; 800–1200 is a very loose bound
    Object.values(counts).forEach(c => {
      expect(c).toBeGreaterThan(800);
      expect(c).toBeLessThan(1200);
    });
  });
});

describe('hasUniqueValues', () => {
  it('should return true for an array with unique values', () => {
    const arr = [1, 2, 3, 4, 5];
    expect(hasUniqueValues(arr)).toBe(true);
  });

  it('should return false for an array with duplicate values', () => {
    const arr = [1, 2, 3, 4, 5, 1];
    expect(hasUniqueValues(arr)).toBe(false);
  });

  it('should return true for unique string array', () => {
    const arr = ['a', 'b', 'c', 'd'];
    expect(hasUniqueValues(arr)).toBe(true);
  });

  it('should return false for duplicate string array', () => {
    const arr = ['a', 'b', 'c', 'd', 'a'];
    expect(hasUniqueValues(arr)).toBe(false);
  });
});

// import { shuffleArray, hasUniqueValues } from "@/lib/tools";

// describe('shuffleArray function', () => {
    
//   it('should shuffle an array but keep the same elements', () => {
//     const originalArray = [1, 2, 3, 4, 5];
//     const arr = [...originalArray]; // Copy original array
//     shuffleArray(arr);

//     expect(arr).toEqual(expect.arrayContaining(originalArray)); // Ensure all original elements exist
//     expect(arr).not.toEqual(originalArray); // Should be shuffled
//   });

//   it('should not modify the array length', () => {
//     const arr = [10, 20, 30, 40];
//     const originalLength = arr.length;
//     shuffleArray(arr);

//     expect(arr.length).toBe(originalLength);
//   });

//   it('should return immediately for an empty array', () => {
//     const arr: number[] = [];
//     shuffleArray(arr);

//     expect(arr).toEqual([]); // No changes should be made
//   });

//   it('should return immediately for a single-element array', () => {
//     const arr = [42];
//     shuffleArray(arr);

//     expect(arr).toEqual([42]); // A single element can't be shuffled
//   });

//   it('should handle array of strings', () => {
//     const originalArray = ['a', 'b', 'c', 'd'];
//     const arr = [...originalArray];
//     shuffleArray(arr);

//     expect(arr).toEqual(expect.arrayContaining(originalArray));
//     expect(arr).not.toEqual(originalArray);
//   });
// });

// describe('hasUniqueValues', () => {
//   it('should return true for an array with unique values', () => {
//     const arr = [1, 2, 3, 4, 5];
//     expect(hasUniqueValues(arr)).toBe(true);
//   });

//   it('should return false for an array with duplicate values', () => {
//     const arr = [1, 2, 3, 4, 5, 1];
//     expect(hasUniqueValues(arr)).toBe(false);
//   });

//   it('should return true for unique string array', () => {
//     const arr = ['a', 'b', 'c', 'd'];
//     expect(hasUniqueValues(arr)).toBe(true);
//   });

//   it('should return false for duplicate string array', () => {
//     const arr = ['a', 'b', 'c', 'd', 'a'];
//     expect(hasUniqueValues(arr)).toBe(false);
//   });
// });