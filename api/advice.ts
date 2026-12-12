import { GoogleGenAI } from '@google/genai';

interface VercelRequest {
  method?: string;
  body?: {
    section?: 'onion_potato' | 'grain';
    metrics?: Record<string, number>;
  };
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (payload: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (req.method === 'GET') {
    res.status(200).json({ configured: Boolean(apiKey) });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  if (!apiKey) {
    res.status(503).json({ error: 'Advisory service not configured' });
    return;
  }

  const section = req.body?.section;
  const metrics = req.body?.metrics;

  if (
    (section !== 'onion_potato' && section !== 'grain') ||
    !metrics ||
    typeof metrics !== 'object'
  ) {
    res.status(400).json({ error: 'Invalid section or metrics payload' });
    return;
  }

  // Strictly isolate prompt context to only the requested section's metrics
  const prompt =
    section === 'onion_potato'
      ? `You are an agritech post-harvest storage advisor. Give a concise 2-3 sentence advisory note for an Onion & Potato storage bin using ONLY these numbers (do not mention insects or acoustics): Temperature ${metrics.temp} C, Humidity ${metrics.hum}% RH, Fill ${metrics.fill}%, Gas Index ${metrics.gasIdx}x (relative clean-air baseline 1.00, early warning >= 1.25), Device Alert Level ${metrics.lvl} (0 normal, 1 early warning, 2 confirmed alert), Ventilation Fan ${metrics.fan ? 'ON' : 'OFF'}. End with a note that this is advisory only.`
      : `You are an agritech post-harvest storage advisor. Give a concise 2-3 sentence advisory note for a Grain storage bin using ONLY these numbers: Temperature ${metrics.temp} C, Humidity ${metrics.hum}% RH, Fill ${metrics.fill}%, Gas Index ${metrics.gasIdx}x (relative clean-air baseline 1.00, early warning >= 1.25), Sound ${metrics.snd} dBFS (quiet baseline ${metrics.sndBase} dBFS, recent hits ${metrics.sndHits}/10), Device Alert Level ${metrics.lvl} (0 normal, 1 early warning, 2 confirmed alert), Ventilation Fan ${metrics.fan ? 'ON' : 'OFF'}. End with a note that this is advisory only.`;

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
    });
    res.status(200).json({ advice: response.text ?? '' });
  } catch {
    res.status(502).json({ error: 'Upstream advisory request failed' });
  }
}
