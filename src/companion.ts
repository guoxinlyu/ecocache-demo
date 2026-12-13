import { Site } from './types';

export type CompanionReply = {
  text: string;
  citation?: string;
};

export function answerFromSite(site: Site, question: string): CompanionReply {
  const normalized = question.trim().toLowerCase();
  if (!normalized) {
    return { text: '先写下想问的问题。' };
  }

  let bestScore = 0;
  let bestTitle = '';
  let bestText = '';
  for (const fact of site.facts) {
    let score = 0;
    for (const keyword of fact.keywords) {
      if (normalized.includes(keyword.toLowerCase())) {
        score += keyword.length;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTitle = fact.title;
      bestText = fact.text;
    }
  }

  if (bestScore === 0) {
    return {
      text: '这个问题超出了这个地点的资料，我不能靠猜测回答。可以换一个和这种生物或这片环境有关的问题。',
    };
  }

  return {
    text: bestText,
    citation: `来源：${site.name}资料 · ${bestTitle}`,
  };
}
