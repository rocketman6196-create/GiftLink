const positive = ["great", "good", "love", "perfect", "useful", "excellent", "nice", "clean", "helpful"];
const negative = ["bad", "broken", "dirty", "hate", "poor", "damaged", "awful", "unsafe"];

export function analyzeSentiment(text) {
  const words = text.toLowerCase().match(/[a-z']+/g) || [];
  const score = words.reduce((total, word) => {
    if (positive.includes(word)) return total + 1;
    if (negative.includes(word)) return total - 1;
    return total;
  }, 0);
  if (score > 0) return "positive";
  if (score < 0) return "negative";
  return "neutral";
}
