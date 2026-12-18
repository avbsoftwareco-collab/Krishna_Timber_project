// Decide whether an item's size is already written in its product name, so
// the PDF does not print it twice ("... 80.70 x 29.93" + 80.7"×29.93").
//
// Names and sizes are typed by hand in different styles (80.70 vs 80.7,
// x vs ×, with or without " and spaces), so the numbers are compared by
// value: the size counts as already in the name when its numbers appear in
// the name one after another, in the same order.

// Names often use fraction characters ("1½", "½") where sizes use decimals.
const FRACTIONS = { "¼": 0.25, "½": 0.5, "¾": 0.75 };

const numbersIn = (text) =>
  (String(text || "").match(/\d+(?:\.\d+)?[¼½¾]?|[¼½¾]/g) || []).map((token) => {
    const frac = FRACTIONS[token.slice(-1)] || 0;
    const whole = frac ? token.slice(0, -1) : token;
    return (whole ? Number(whole) : 0) + frac;
  });

export function sizeAlreadyInName(product, size) {
  // Zeros are padding such as "2.5"×2.5" - 0 ft", never part of the name.
  const sizeNums = numbersIn(size).filter((n) => n !== 0);
  if (!sizeNums.length) return false;
  const nameNums = numbersIn(product);
  for (let i = 0; i + sizeNums.length <= nameNums.length; i++) {
    if (sizeNums.every((n, j) => nameNums[i + j] === n)) return true;
  }
  return false;
}
