import Vapi from '@vapi-ai/web';

let vapiInstance: Vapi | null = null;

export function getVapiClient(): Vapi | null {
  if (typeof window !== 'undefined' && !vapiInstance) {
    const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || 'dummy-public-key';
    vapiInstance = new Vapi(publicKey);
  }
  return vapiInstance;
}
