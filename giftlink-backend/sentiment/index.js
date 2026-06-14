import natural from "natural";

const analyzer = new natural.SentimentAnalyzer("English", natural.PorterStemmer, "afinn");
const tokenizer = new natural.WordTokenizer();

export function analyzeSentiment(text) {
  const score = analyzer.getSentiment(tokenizer.tokenize(text || ""));
  if (score > 0) return "positive";
  if (score < 0) return "negative";
  return "neutral";
}
