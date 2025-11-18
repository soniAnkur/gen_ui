# Setup Guide for Generative UI Studio

## Step-by-Step Setup

### 1. Get Your V0 API Key

1. Visit https://v0.dev/chat/settings/keys
2. Sign in with your Vercel account
3. Click "Create API Key"
4. Copy your API key (it starts with `v0_`)
5. Store it securely - you won't be able to see it again

### 2. Configure Environment

Open the `.env.local` file in the project root and replace the placeholder:

```bash
V0_API_KEY=v0_your_actual_api_key_here
```

**Important**: Never commit your `.env.local` file to git. It's already in `.gitignore`.

### 3. Install Dependencies

```bash
npm install
```

This will install:
- `v0-sdk` - Official V0 SDK for AI component generation
- `next` - Next.js framework
- `react` & `react-dom` - React libraries
- `typescript` - TypeScript support
- `tailwindcss` - Styling

### 4. Start Development Server

```bash
npm run dev
```

The app will be available at http://localhost:3000

### 5. Verify Setup

1. Open http://localhost:3000
2. You should see the "Generative UI Studio" home page
3. Try entering a prompt like "Create a simple card component"
4. Click "Generate Components"

If you see 4 component variants, congratulations! Your setup is complete.

## Understanding the V0 Integration

### What Needs to Be Updated

The V0 SDK wrapper in `lib/v0-client.ts` contains placeholder code that needs to be updated based on actual V0 API responses. Look for `TODO` comments:

```typescript
// lib/v0-client.ts

// TODO: Parse chat response to extract component variants
// This is a placeholder - actual implementation depends on V0 API response structure
```

### V0 API Response Structure

When you make your first real API call, inspect the response structure:

```typescript
const chat = await this.client.chats.create({
  message: 'Create a button component',
});

console.log('V0 Response:', JSON.stringify(chat, null, 2));
```

The response will likely contain:
- Chat ID
- Generated code
- Metadata
- Possibly multiple variants

Update the `generateVariants()` method to parse this correctly.

### Testing V0 Integration

Create a test file to validate V0 responses:

```typescript
// test-v0.ts
import { getV0Client } from './lib/v0-client';

async function test() {
  const client = getV0Client();
  const result = await client.generateVariants({
    message: 'Create a simple button',
  });
  console.log('Result:', result);
}

test();
```

Run with:
```bash
npx tsx test-v0.ts
```

## Common Setup Issues

### Issue: "V0_API_KEY is not set"

**Solution**:
- Check `.env.local` exists in project root
- Verify the key name is exactly `V0_API_KEY`
- Restart the dev server after adding the key

### Issue: "Module not found: v0-sdk"

**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: Templates not saving

**Solution**:
- Verify `templates/` directory exists
- Check file permissions: `chmod 755 templates`
- Check browser console for errors

### Issue: Component generation returns empty

**Solution**:
- This is expected initially - the V0 response parsing needs to be implemented
- Check the Network tab in browser DevTools
- Look at the actual V0 API response structure
- Update `lib/v0-client.ts` accordingly

## Next Steps

1. **Update V0 Integration**: Parse actual V0 responses in `lib/v0-client.ts`
2. **Test Component Generation**: Generate a few components and verify they work
3. **Customize Mock Data**: Edit `lib/data-binder.ts` for your use cases
4. **Add Template Types**: Extend type detection in generation pages
5. **Style Customization**: Modify Tailwind classes to match your brand

## Development Workflow

### Creating a New Component

1. Home page → Enter description
2. Generate page → Select variant
3. Editor page → Fine-tune with prompts
4. Save as template
5. Reuse for similar components

### Managing Templates

- View all: `/templates`
- View specific: `/templates/[id]`
- Delete: Click delete button on template card
- Search: Use search bar on templates page

### API Testing

Use tools like Postman or curl to test API routes:

```bash
# Generate components
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Create a button"}'

# List templates
curl http://localhost:3000/api/templates

# Get specific template
curl http://localhost:3000/api/templates/[id]
```

## Production Deployment

### Environment Variables

Set `V0_API_KEY` in your hosting platform:
- Vercel: Project Settings → Environment Variables
- Netlify: Site Settings → Environment
- Railway: Variables tab

### Build Command

```bash
npm run build
```

### Start Command

```bash
npm run start
```

## Getting Help

- V0 Documentation: https://v0.dev/docs
- V0 SDK GitHub: https://github.com/vercel/v0-sdk
- Next.js Docs: https://nextjs.org/docs

## Security Notes

- **Never commit `.env.local`** - It's in `.gitignore` by default
- **Rotate API keys regularly** - Generate new keys at v0.dev/chat/settings/keys
- **Validate user input** - All prompts should be sanitized before sending to V0
- **Rate limiting** - Consider implementing rate limits for API routes
