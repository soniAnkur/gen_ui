# Generative UI Studio

A powerful Next.js application that lets you create, customize, and reuse UI components using V0's AI-powered generation capabilities. Think of it as your personal component design system that learns and adapts to your needs.

## Features

- **AI-Powered Generation**: Generate 4 component variants from natural language prompts using V0
- **Interactive Editor**: Fine-tune components with inline editing and natural language instructions
- **Smart Template System**: Save and automatically reuse templates with dynamic data binding
- **Template Library**: Manage your saved component templates with search and filtering
- **Mock Data Generation**: Preview components with realistic placeholder data
- **Type Safety**: Full TypeScript support throughout the application

## How It Works

1. **Generate**: Describe your component (e.g., "employee card with performance history")
2. **Select**: Choose from 4 AI-generated template variants
3. **Fine-tune**: Use the editor to refine components with natural language prompts
4. **Save**: Store templates for future reuse with automatic placeholder detection
5. **Reuse**: Smart matching suggests saved templates for similar queries

## Prerequisites

- Node.js 18+
- npm/yarn/pnpm
- V0 API Key from [v0.dev](https://v0.dev/chat/settings/keys)

## Quick Start

### 1. Installation

```bash
npm install
```

### 2. Environment Setup

Create a `.env.local` file in the project root:

```bash
V0_API_KEY=your_v0_api_key_here
```

Get your V0 API key from: https://v0.dev/chat/settings/keys

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

```
gen_ui/
├── app/
│   ├── api/              # API routes
│   │   ├── generate/     # V0 component generation
│   │   ├── edit/         # Component editing
│   │   └── templates/    # Template CRUD operations
│   ├── editor/           # Component editor page
│   ├── generate/         # Variant selection page
│   ├── templates/        # Template management pages
│   └── page.tsx          # Home page
├── components/           # React components
│   ├── GenerateForm.tsx  # Component generation form
│   └── TemplateList.tsx  # Template list display
├── lib/                  # Core utilities
│   ├── v0-client.ts      # V0 SDK wrapper
│   ├── template-manager.ts # Template storage & retrieval
│   └── data-binder.ts    # Dynamic data binding engine
└── templates/            # Saved template storage (JSON files)
```

## Usage Examples

### Example 1: Employee Card

**Prompt**: "Create an employee card with performance history, photo, leave of absence, and employee open cases"

1. Enter prompt on home page
2. Select from 4 generated variants
3. Fine-tune: "Make the performance section larger"
4. Save as "employee-card" template
5. Next query: "Show employee card for John Doe" → Automatically uses saved template

### Example 2: Flight Details

**Prompt**: "Flight details from Delhi to San Francisco with departure time, arrival time, duration, and seat info"

1. Generate and select preferred variant
2. Fine-tune layout and styling
3. Save as "flight-details" template
4. Reuse for any flight with: "Show flight from Delhi to Mumbai"

## Key Technologies

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **AI Generation**: V0 SDK
- **State Management**: React Hooks + SessionStorage
- **Data Storage**: File-based (JSON)

## API Routes

- `POST /api/generate` - Generate component variants
- `POST /api/edit` - Edit existing components
- `GET /api/templates` - List all templates
- `POST /api/templates` - Save new template
- `GET /api/templates/[id]` - Get specific template
- `PATCH /api/templates/[id]` - Update template
- `DELETE /api/templates?id=[id]` - Delete template

## Important Notes

### V0 Response Parsing

The V0 SDK integration in `lib/v0-client.ts` contains placeholder code for parsing V0 responses. You'll need to update the `generateVariants` and `editComponent` methods based on the actual V0 API response structure:

```typescript
// TODO: Update these methods in lib/v0-client.ts
// based on actual V0 API response format
```

### Template Matching

The smart template matching system uses keyword-based scoring. For production use, consider implementing:
- Semantic search with embeddings
- Machine learning-based classification
- User feedback loops

## Development

### Adding New Template Types

1. Update `extractTypeFromPrompt` in relevant pages
2. Add mock data generators in `lib/data-binder.ts`
3. Update placeholder detection patterns if needed

### Customizing Mock Data

Edit `lib/data-binder.ts` to customize mock data generation for your specific use cases.

## Troubleshooting

**V0 API Key Not Working**
- Verify key is correctly set in `.env.local`
- Restart development server after adding key
- Check key has not expired at v0.dev

**Templates Not Saving**
- Ensure `templates/` directory exists and is writable
- Check browser console for errors
- Verify API route permissions

**Component Generation Fails**
- Check V0 API key is valid
- Review network tab for API errors
- Verify prompt format and length

## Future Enhancements

- [ ] Real-time component preview rendering
- [ ] Collaborative template sharing
- [ ] Version control for templates
- [ ] Advanced component composition
- [ ] Integration with design systems
- [ ] Export to various frameworks (Vue, Svelte, etc.)

## Contributing

This is a custom project. Feel free to fork and adapt for your needs.

## License

MIT
