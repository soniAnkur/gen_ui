# System Architecture

## High-Level Overview

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────┐
│         Next.js App                 │
│  ┌───────────────────────────────┐ │
│  │  Pages (App Router)           │ │
│  │  - Home                       │ │
│  │  - Generate (Variant Select)  │ │
│  │  - Editor                     │ │
│  │  - Templates                  │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  API Routes                   │ │
│  │  - /api/generate              │ │
│  │  - /api/edit                  │ │
│  │  - /api/templates             │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  Core Libraries               │ │
│  │  - v0-client.ts               │ │
│  │  - template-manager.ts        │ │
│  │  - data-binder.ts             │ │
│  └───────────────────────────────┘ │
└─────────────────────────────────────┘
       │                    │
       ▼                    ▼
┌─────────────┐    ┌─────────────┐
│  V0 API     │    │  File System│
│  (External) │    │  (templates)│
└─────────────┘    └─────────────┘
```

## Component Flow

### 1. Generation Flow

```
User Input
    ↓
GenerateForm Component
    ↓
POST /api/generate
    ↓
V0Client.generateVariants()
    ↓
V0 API (chats.create)
    ↓
Parse Response → Extract Variants
    ↓
Return to Frontend
    ↓
Navigate to /generate
    ↓
Display 4 Variants
    ↓
User Selects Variant
```

### 2. Editing Flow

```
Selected Variant
    ↓
Navigate to /editor
    ↓
User Enters Edit Prompt
    ↓
POST /api/edit
    ↓
V0Client.editComponent()
    ↓
V0 API (chats.sendMessage)
    ↓
Parse Response → Extract Updated Code
    ↓
Update Editor Preview
    ↓
Repeat Until Satisfied
```

### 3. Template Save Flow

```
Final Component Code
    ↓
User Clicks "Save Template"
    ↓
POST /api/templates
    ↓
TemplateManager.saveTemplate()
    ↓
- Generate Unique ID
- Extract Placeholders
- Add Metadata
    ↓
Write to templates/[id].json
    ↓
Confirm Save
    ↓
Navigate to /templates
```

### 4. Template Reuse Flow

```
User Query (e.g., "employee card for John")
    ↓
Check for Existing Templates
    ↓
GET /api/templates?query=...
    ↓
TemplateManager.findBestMatch()
    ↓
- Keyword Matching
- Score Calculation
- Return Best Match
    ↓
If Match Found:
    ↓
DataBinder.bindTemplate()
    ↓
- Generate Mock Data
- Replace Placeholders
- Return Bound Component
    ↓
Display Component
```

## Data Flow

### Template Storage Format

```json
{
  "id": "employee-card-1234567890",
  "name": "Employee Card with Performance",
  "type": "employee-card",
  "description": "Employee card showing...",
  "code": "export default function Component() {...}",
  "placeholders": [
    { "key": "employeeName", "type": "string" },
    { "key": "employeePhoto", "type": "image" },
    { "key": "performance", "type": "array" }
  ],
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z",
  "chatId": "v0-chat-id-xyz"
}
```

### API Request/Response Formats

#### Generate Request
```typescript
POST /api/generate
{
  "prompt": "Create employee card...",
  "count": 4
}
```

#### Generate Response
```typescript
{
  "id": "chat-id",
  "variants": [
    {
      "id": "variant-1",
      "code": "export default...",
      "preview": "optional-preview-url"
    }
  ]
}
```

#### Edit Request
```typescript
POST /api/edit
{
  "chatId": "chat-id",
  "componentCode": "current code...",
  "editPrompt": "Make title larger"
}
```

#### Edit Response
```typescript
{
  "updatedCode": "modified code..."
}
```

## Module Dependencies

```
app/page.tsx
├── components/GenerateForm.tsx
└── components/TemplateList.tsx

app/generate/page.tsx
└── (uses sessionStorage for data)

app/editor/page.tsx
└── (uses sessionStorage for data)

app/templates/page.tsx
└── (fetches from API)

app/templates/[id]/page.tsx
├── GET /api/templates/[id]
└── lib/data-binder.ts (for preview)

API Routes
├── /api/generate
│   └── lib/v0-client.ts
├── /api/edit
│   └── lib/v0-client.ts
└── /api/templates
    ├── lib/template-manager.ts
    └── lib/data-binder.ts

Core Libraries
├── lib/v0-client.ts
│   └── v0-sdk package
├── lib/template-manager.ts
│   └── fs/promises (Node.js)
└── lib/data-binder.ts
    └── lib/template-manager.ts
```

## State Management

### Client State
- **SessionStorage**: Used for passing data between pages (generation results, editor data)
- **React useState**: Local component state
- **No Global State**: Each page is independent

### Server State
- **File System**: Templates stored as JSON files
- **No Database**: Serverless-friendly approach

## Security Architecture

```
Client (Browser)
    ↓ (HTTPS)
Next.js API Routes (Server-side)
    ↓ (Authenticated with API Key)
V0 API
```

**Key Points:**
- API keys never exposed to client
- All V0 calls from server-side routes
- Environment variables for secrets
- Input validation needed (TODO)

## Deployment Architecture

### Recommended: Vercel

```
┌──────────────────────────┐
│  Vercel Edge Network     │
│  (CDN for Static Assets) │
└──────────┬───────────────┘
           │
           ▼
┌──────────────────────────┐
│  Vercel Serverless       │
│  Functions (API Routes)  │
└──────────┬───────────────┘
           │
           ├──────────────────┐
           │                  │
           ▼                  ▼
    ┌──────────┐      ┌──────────┐
    │ V0 API   │      │ Vercel   │
    │          │      │ KV/Blob  │
    └──────────┘      │ Storage  │
                      └──────────┘
```

### Alternative: Self-hosted

```
┌──────────────┐
│  Reverse     │
│  Proxy       │
│  (nginx)     │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│  Node.js     │
│  Server      │
│  (next start)│
└──────┬───────┘
       │
       ├────────────┐
       │            │
       ▼            ▼
┌──────────┐  ┌──────────┐
│ V0 API   │  │ Local FS │
└──────────┘  └──────────┘
```

## Performance Considerations

### Optimizations
- **Static Pages**: Home, templates list pre-rendered
- **Dynamic Routes**: Only template details are dynamic
- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Next.js Image component

### Potential Bottlenecks
1. **V0 API Response Time**: 2-5 seconds per generation
2. **Template Matching**: O(n) search through templates
3. **File System I/O**: Reading/writing JSON files

### Scaling Solutions
1. **Caching**: Add Redis for template cache
2. **Database**: Move to PostgreSQL for better querying
3. **CDN**: Serve templates from CDN
4. **Rate Limiting**: Prevent API abuse

## Error Handling Flow

```
Error Occurs
    ↓
Try/Catch Block
    ↓
Log to Console (server-side)
    ↓
Return Error Response
    ↓
Frontend Catches Error
    ↓
Display User-Friendly Message
    ↓
Allow Retry
```

## Testing Strategy (Recommended)

### Unit Tests
- Template manager functions
- Data binder logic
- Placeholder extraction

### Integration Tests
- API route handlers
- V0 client methods
- Template CRUD operations

### E2E Tests
- Complete generation flow
- Editor functionality
- Template save/reuse

## Monitoring Points

### Key Metrics to Track
1. V0 API response times
2. Template match accuracy
3. User session flows
4. Error rates by endpoint
5. Template usage patterns

### Logging Strategy
- API call logs
- Template operations
- User actions
- Error traces

## Extension Points

### Easy to Add
1. New template types
2. Custom mock data generators
3. Additional API routes
4. New UI pages

### Requires Architecture Changes
1. Multi-user support
2. Real-time collaboration
3. Template versioning
4. Component rendering

---

This architecture provides a solid foundation for a generative UI system while remaining simple, maintainable, and scalable.
