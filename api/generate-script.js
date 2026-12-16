/**
 * Serverless Gemini API endpoint for generating creator scripts.
 * Reads GEMINI_API_KEY strictly from server environment variables.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error:
        'GEMINI_API_KEY is not configured. Add GEMINI_API_KEY to .env.local (for local dev) or Vercel Environment Variables.',
    });
  }

  const { topic, platform = 'Instagram', tone = 'Engaging', duration = '60 sec', audience = 'Creators' } =
    req.body || {};

  if (!topic || !String(topic).trim()) {
    return res.status(400).json({ error: 'Topic is required.' });
  }

  const prompt = `You are an expert short-form and social media scriptwriter for ${platform}.
Create a high-retention creator script with the following parameters:
- Topic: ${String(topic).trim()}
- Platform: ${platform}
- Tone: ${tone}
- Target Duration: ${duration}
- Target Audience: ${audience}

Return strictly valid JSON with this exact structure:
{
  "hook": "Scroll-stopping opening line (first 2-3 seconds)",
  "talkingPoints": [
    "Point 1 with concise delivery cue",
    "Point 2 with concise delivery cue",
    "Point 3 with concise delivery cue"
  ],
  "cta": "Clear, platform-appropriate call to action",
  "caption": "Short companion caption with 3-5 relevant hashtags"
}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent?key=${encodeURIComponent(
        apiKey
      )}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.75,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    const payload = await response.json();
    if (!response.ok) {
      const msg = payload?.error?.message || 'Gemini API request failed.';
      return res.status(response.status).json({ error: msg });
    }

    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return res.status(502).json({ error: 'Empty response received from Gemini.' });
    }

    const parsed = JSON.parse(rawText);
    return res.status(200).json({
      hook: parsed.hook || '',
      talkingPoints: Array.isArray(parsed.talkingPoints) ? parsed.talkingPoints : [],
      cta: parsed.cta || '',
      caption: parsed.caption || '',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to generate script.' });
  }
}
