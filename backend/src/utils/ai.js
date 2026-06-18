const SENTIMENT_KEYWORDS = {
  POSITIVE: ['interested', 'excited', 'enroll', 'confirmed', 'yes', 'great', 'happy', 'looking forward'],
  HESITANT: ['maybe', 'unsure', 'think about', 'not sure', 'hesitant', 'concerned', 'worried', 'expensive'],
};

async function polishNotes(notes) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return polishNotesLocally(notes);
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: `Polish these call notes for a university admission office. Keep facts accurate, fix grammar, be professional and concise. Return only the polished notes:\n\n${notes}`,
        }],
      }),
    });

    if (!response.ok) throw new Error('AI API error');
    const data = await response.json();
    return data.content?.[0]?.text?.trim() || polishNotesLocally(notes);
  } catch {
    return polishNotesLocally(notes);
  }
}

function polishNotesLocally(notes) {
  if (!notes) return '';
  return notes
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/([.!?])\s*([a-z])/g, (_, p, c) => `${p} ${c.toUpperCase()}`)
    .replace(/^./, (c) => c.toUpperCase());
}

function analyzeSentiment(notes) {
  if (!notes) return 'NEUTRAL';
  const lower = notes.toLowerCase();
  const scores = { POSITIVE: 0, HESITANT: 0 };

  for (const [sentiment, keywords] of Object.entries(SENTIMENT_KEYWORDS)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[sentiment]++;
    }
  }

  if (scores.POSITIVE > scores.HESITANT && scores.POSITIVE > 0) return 'POSITIVE';
  if (scores.HESITANT > scores.POSITIVE && scores.HESITANT > 0) return 'HESITANT';
  return 'NEUTRAL';
}

async function draftMessage(studentName, program, notes) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const base = `Dear ${studentName},\n\nThank you for speaking with us about the ${program} program at our university. We appreciate your interest and are here to answer any questions you may have.\n\nBest regards,\nUniversity Admissions Office`;

  if (!apiKey) return base;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-3-5-haiku-20241022',
        max_tokens: 400,
        messages: [{
          role: 'user',
          content: `Draft a brief professional follow-up message for a prospective university student named ${studentName} interested in ${program}. Context from call: ${notes || 'general inquiry'}. Keep it under 150 words.`,
        }],
      }),
    });

    if (!response.ok) return base;
    const data = await response.json();
    return data.content?.[0]?.text?.trim() || base;
  } catch {
    return base;
  }
}

module.exports = { polishNotes, analyzeSentiment, draftMessage };
