import crypto from 'crypto';

const VAPI_API_URL = 'https://api.vapi.ai';
const VAPI_PRIVATE_API_KEY = process.env.VAPI_PRIVATE_API_KEY;

export interface VapiAssistantConfig {
  name: string;
  firstMessage: string;
  systemPrompt: string;
  voiceId?: string;
}

export async function createVapiAssistant(config: VapiAssistantConfig) {
  if (!VAPI_PRIVATE_API_KEY) {
    console.warn('VAPI_PRIVATE_API_KEY is not defined. Returning mock assistant ID.');
    return { id: `mock-assistant-${Date.now()}` };
  }

  const voiceId = config.voiceId || '21m00Tcm4TlvDq8ikWAM'; // Default ElevenLabs voice Rachel/Rachel-similar

  const body = {
    name: config.name,
    firstMessage: config.firstMessage,
    model: {
      provider: 'openai',
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: config.systemPrompt,
        },
      ],
    },
    voice: {
      provider: 'elevenlabs',
      voiceId: voiceId,
    },
    // We can also configure a server URL for webhooks at assistant level if needed:
    serverUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/webhooks/vapi`,
  };

  const response = await fetch(`${VAPI_API_URL}/assistant`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${VAPI_PRIVATE_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to create Vapi assistant: ${response.statusText} - ${errorText}`);
  }

  return response.json();
}

export async function updateVapiAssistant(assistantId: string, config: Partial<VapiAssistantConfig>) {
  if (!VAPI_PRIVATE_API_KEY) {
    console.warn('VAPI_PRIVATE_API_KEY is not defined. Skipping update.');
    return { id: assistantId };
  }

  // Build patch request body
  const body: any = {};
  if (config.name) body.name = config.name;
  if (config.firstMessage) body.firstMessage = config.firstMessage;
  if (config.systemPrompt) {
    body.model = {
      provider: 'openai',
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: config.systemPrompt,
        },
      ],
    };
  }
  if (config.voiceId) {
    body.voice = {
      provider: 'elevenlabs',
      voiceId: config.voiceId,
    };
  }

  const response = await fetch(`${VAPI_API_URL}/assistant/${assistantId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${VAPI_PRIVATE_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Failed to update Vapi assistant: ${response.statusText} - ${errorText}`);
  }

  return response.json();
}

export async function deleteVapiAssistant(assistantId: string) {
  if (!VAPI_PRIVATE_API_KEY) {
    console.warn('VAPI_PRIVATE_API_KEY is not defined. Skipping delete.');
    return { success: true };
  }

  if (assistantId.startsWith('mock-')) {
    return { success: true };
  }

  const response = await fetch(`${VAPI_API_URL}/assistant/${assistantId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${VAPI_PRIVATE_API_KEY}`,
    },
  });

  if (!response.ok && response.status !== 404) {
    const errorText = await response.text();
    throw new Error(`Failed to delete Vapi assistant: ${response.statusText} - ${errorText}`);
  }

  return { success: true };
}

export function verifyVapiWebhookSignature(signature: string, rawBody: string, secret: string): boolean {
  if (!signature || !secret) return false;
  try {
    const hash = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    // Simple comparison or timing-safe comparison
    return crypto.timingSafeEqual(Buffer.from(hash), Buffer.from(signature));
  } catch (e) {
    return false;
  }
}
