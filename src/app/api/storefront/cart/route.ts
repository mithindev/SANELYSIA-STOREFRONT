import { backendClient } from '@/lib/backend/client';
import { getOrCreateSessionToken } from '@/lib/backend/session';
import { handleBffError, jsonWithSession } from '@/lib/backend/bff';

export async function GET() {
  try {
    const session = await getOrCreateSessionToken();
    const cart = await backendClient.getCart(session.token);
    return jsonWithSession(cart, session);
  } catch (err) {
    return handleBffError(err);
  }
}
