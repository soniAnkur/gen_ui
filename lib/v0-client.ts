import { v0 } from 'v0-sdk';

export interface V0GenerationOptions {
  message: string;
  count?: number;
}

export interface V0ComponentVariant {
  id: string;
  code: string;
  preview?: string;
}

export interface V0ChatResponse {
  id: string;
  webUrl?: string;
  variants: V0ComponentVariant[];
}

class V0Client {
  constructor() {
    const apiKey = process.env.V0_API_KEY;
    if (!apiKey) {
      throw new Error('V0_API_KEY is not set in environment variables');
    }

    // V0 SDK automatically uses V0_API_KEY from environment
    // No need to explicitly pass it
  }

  /**
   * Generate multiple component variants based on user prompt
   */
  async generateVariants(options: V0GenerationOptions): Promise<V0ChatResponse> {
    const { message, count = 4 } = options;

    try {
      const variants: V0ComponentVariant[] = [];
      let firstChatId = '';
      let webUrl = '';

      // Generate style variations
      const styleVariations = [
        'Create a modern and minimalist version',
        'Create a colorful and vibrant version',
        'Create a professional and corporate version',
        'Create a creative and unique version',
      ];

      // Create multiple chats with different style variations
      const variantPromises = styleVariations.slice(0, count).map(async (styleHint, index) => {
        const variantPrompt = `${message}. ${styleHint}.`;

        console.log(`Generating variant ${index + 1} with prompt: ${variantPrompt}`);

        const chat = await v0.chats.create({
          message: variantPrompt,
          system: 'You are an expert React and Tailwind CSS developer. Generate clean, modern, and production-ready components with unique designs.',
        });

        return { chat, index };
      });

      // Wait for all variants to be generated
      const results = await Promise.all(variantPromises);

      // Process results
      for (const { chat, index } of results) {
        console.log(`V0 Chat Response for variant ${index + 1}:`, JSON.stringify(chat, null, 2));

        // Store first chat ID
        if (index === 0 && 'id' in chat) {
          firstChatId = chat.id;
          webUrl = 'webUrl' in chat ? chat.webUrl || '' : '';
        }

        // Type guard: check if it's a ChatDetail (not streaming)
        if ('latestVersion' in chat && chat.latestVersion?.files && chat.latestVersion.files.length > 0) {
          const mainFile = chat.latestVersion.files[0];

          variants.push({
            id: `variant-${index + 1}`,
            code: mainFile.content,
            preview: chat.latestVersion.demoUrl || ('webUrl' in chat ? chat.webUrl : undefined),
          });
        }
      }

      return {
        id: firstChatId,
        webUrl,
        variants,
      };
    } catch (error) {
      console.error('Error generating variants with V0:', error);
      throw new Error('Failed to generate component variants');
    }
  }

  /**
   * Edit/refine a specific component using natural language
   */
  async editComponent(chatId: string, componentCode: string, editPrompt: string): Promise<string> {
    try {
      // Send a follow-up message to modify the component
      const response = await v0.chats.sendMessage({
        chatId,
        message: editPrompt,
      });

      console.log('V0 Edit Response:', JSON.stringify(response, null, 2));

      // Extract updated code from response with type guard
      if ('latestVersion' in response && response.latestVersion?.files && response.latestVersion.files.length > 0) {
        return response.latestVersion.files[0].content;
      }

      return componentCode; // Fallback to original
    } catch (error) {
      console.error('Error editing component with V0:', error);
      throw new Error('Failed to edit component');
    }
  }

  /**
   * Get chat details by ID
   */
  async getChat(chatId: string) {
    try {
      return await v0.chats.getById({ chatId });
    } catch (error) {
      console.error('Error fetching chat:', error);
      throw new Error('Failed to fetch chat details');
    }
  }
}

// Singleton instance
let v0ClientInstance: V0Client | null = null;

export function getV0Client(): V0Client {
  if (!v0ClientInstance) {
    v0ClientInstance = new V0Client();
  }
  return v0ClientInstance;
}

export default V0Client;
