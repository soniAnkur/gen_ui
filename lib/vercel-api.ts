/**
 * Vercel API client for fetching user's V0 API keys
 */

export interface V0ApiKey {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt?: string;
}

export class VercelAPI {
  private accessToken: string;

  constructor(accessToken: string) {
    this.accessToken = accessToken;
  }

  /**
   * Fetch user's V0 API keys from Vercel
   * Note: This endpoint may need adjustment based on actual Vercel API structure
   */
  async getV0ApiKeys(): Promise<V0ApiKey[]> {
    try {
      // This is a placeholder - the actual endpoint for V0 API keys may differ
      // You'll need to check Vercel's API documentation for the correct endpoint
      const response = await fetch('https://api.vercel.com/v1/integrations/v0/keys', {
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Vercel API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.keys || [];
    } catch (error) {
      console.error('Error fetching V0 API keys:', error);
      throw new Error('Failed to fetch V0 API keys from Vercel');
    }
  }

  /**
   * Get the primary/default V0 API key
   */
  async getPrimaryV0ApiKey(): Promise<string | null> {
    const keys = await this.getV0ApiKeys();

    // Return the most recently used or first available key
    if (keys.length === 0) return null;

    const sortedKeys = keys.sort((a, b) => {
      if (!a.lastUsedAt) return 1;
      if (!b.lastUsedAt) return -1;
      return new Date(b.lastUsedAt).getTime() - new Date(a.lastUsedAt).getTime();
    });

    // Note: The actual API key value may be in a different property
    // This is a placeholder - adjust based on actual API response
    return sortedKeys[0].id;
  }

  /**
   * Create a new V0 API key for the user
   */
  async createV0ApiKey(name: string = 'Generative UI Studio'): Promise<string> {
    try {
      const response = await fetch('https://api.vercel.com/v1/integrations/v0/keys', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create V0 API key: ${response.statusText}`);
      }

      const data = await response.json();
      return data.key || data.id;
    } catch (error) {
      console.error('Error creating V0 API key:', error);
      throw new Error('Failed to create V0 API key');
    }
  }
}

/**
 * Helper function to get V0 API key from session
 */
export async function getV0ApiKeyFromSession(accessToken: string): Promise<string> {
  const vercelAPI = new VercelAPI(accessToken);

  // Try to get existing key first
  let apiKey = await vercelAPI.getPrimaryV0ApiKey();

  // If no key exists, create one
  if (!apiKey) {
    apiKey = await vercelAPI.createV0ApiKey();
  }

  return apiKey;
}
