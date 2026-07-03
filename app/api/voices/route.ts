import { NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/lib/auth';

const CURATED_VOICES = [
  { id: '21m00Tcm4TlvDq8ikWAM', name: 'Rachel', description: 'Warm, pleasant female narrator voice' },
  { id: 'piTKgcLEGmPEe242CchD', name: 'Nicole', description: 'Calm, clear reading female voice' },
  { id: '2EiwWnXF2V4jnm76Cnnu', name: 'Clyde', description: 'Deep, expressive male narrative voice' },
  { id: '5Q0t7uMcgpwA5IOmGNND', name: 'Paul', description: 'Classic professional book narrator voice' },
  { id: 'DrewIdDummy1234567890', name: 'Drew', description: 'Casual, conversational male voice' },
];

export async function GET(req: Request) {
  try {
    const user = await getAuthenticatedUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const elevenLabsKey = process.env.ELEVENLABS_API_KEY;

    if (elevenLabsKey) {
      try {
        const response = await fetch('https://api.elevenlabs.io/v1/voices', {
          headers: {
            'xi-api-key': elevenLabsKey,
          },
        });

        if (response.ok) {
          const data = await response.json();
          // Map to uniform output
          const voices = data.voices.map((v: any) => ({
            id: v.voice_id,
            name: v.name,
            description: v.description || v.labels?.accent || 'ElevenLabs voice',
          }));
          return NextResponse.json({ voices });
        }
      } catch (err) {
        console.error('Failed to fetch voices from ElevenLabs API, using fallback:', err);
      }
    }

    // Return the default curated list
    return NextResponse.json({ voices: CURATED_VOICES });
  } catch (error: any) {
    console.error('Voices API error:', error);
    return NextResponse.json({ error: 'Failed to fetch voices' }, { status: 500 });
  }
}
