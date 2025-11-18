# Quick Start Guide

## 🚀 Get Running in 5 Minutes

### Step 1: Get Your V0 API Key (2 min)

1. Go to https://v0.dev/chat/settings/keys
2. Sign in with your Vercel account
3. Click **"Create API Key"**
4. Copy the key (starts with `v0_`)
5. Keep it safe - you won't see it again!

### Step 2: Configure the App (1 min)

Open `.env.local` and replace the placeholder:

```bash
V0_API_KEY=v0_paste_your_actual_key_here
```

**Important:** Remove `your_v0_api_key_here` and paste your actual key!

### Step 3: Start the Server (2 min)

```bash
npm run dev
```

Wait for:
```
✓ Ready in 2.1s
○ Local:   http://localhost:3000
```

### Step 4: Open the App

Visit: **http://localhost:3000**

You should see:
```
╔════════════════════════════════╗
║  Generative UI Studio          ║
╠════════════════════════════════╣
║  Create, customize, and reuse  ║
║  UI components powered by V0   ║
╚════════════════════════════════╝
```

---

## ✅ First Test

### Try This Example:

1. In the text area, enter:
   ```
   Create a simple card component with a title, description, and button
   ```

2. Click **"Generate Components"**

3. Wait 3-5 seconds for V0 to generate

4. You should see 4 different component variants

5. Click on any variant to select it

6. Click **"Fine-tune Component"** to edit it

7. Or click **"Save as Template"** to save it

---

## 🎯 Example Workflows

### Example 1: Employee Card

**Input:**
```
Create an employee card with:
- Employee name and photo
- Job title and department
- Performance score
- Contact button
```

**Flow:**
1. Generate → Select variant 2 → Edit "Make photo larger" → Save as "employee-card"
2. Next time: "Show employee card for Sarah Chen" → Auto-uses saved template!

### Example 2: Product Card

**Input:**
```
E-commerce product card with image, name, price, rating stars, and add to cart button
```

**Flow:**
1. Generate → Select → Fine-tune colors → Save as "product-card"
2. Reuse with: "Product card for iPhone 15" → Fills with mock data

### Example 3: Dashboard Metric

**Input:**
```
Dashboard metric card showing a title, large number, percentage change with up/down arrow
```

**Flow:**
1. Generate → Select clean design → Save as "metric-card"
2. Reuse for all dashboard metrics with different data

---

## 🔍 Troubleshooting

### Error: "V0_API_KEY is not set"

**Fix:**
```bash
# 1. Check .env.local exists
ls -la .env.local

# 2. Check content
cat .env.local

# 3. Make sure it says:
V0_API_KEY=v0_your_actual_key

# 4. Restart server
npm run dev
```

### Error: "Failed to generate components"

**Possible causes:**
1. Invalid API key → Get new one from v0.dev
2. Network issue → Check internet connection
3. V0 API down → Check v0.dev status

**Debug:**
```bash
# Check if key is loaded
node -e "require('dotenv').config({ path: '.env.local' }); console.log(process.env.V0_API_KEY ? 'Key found' : 'Key missing')"
```

### Components Not Showing

**This is expected!** The V0 response parsing needs to be implemented:

1. Open browser DevTools (F12)
2. Go to Network tab
3. Try generating a component
4. Look at the `/api/generate` response
5. Update `lib/v0-client.ts` based on actual response structure

See `PROJECT_SUMMARY.md` for details.

---

## 📱 Navigation

- **Home** (`/`) - Generate new components
- **Generate** (`/generate`) - Select from variants
- **Editor** (`/editor`) - Fine-tune components
- **Templates** (`/templates`) - Browse saved templates
- **Template Detail** (`/templates/[id]`) - View/use specific template

---

## 🎨 Try These Prompts

### UI Components
- "Modern login form with email and password"
- "Pricing table with 3 tiers"
- "Navigation header with logo and menu items"
- "Footer with social media links"

### Cards
- "Blog post card with image, title, excerpt, and read more"
- "User profile card with avatar and bio"
- "Testimonial card with quote and author"
- "Feature card with icon, title, and description"

### Data Display
- "Table showing user data with name, email, status"
- "Timeline component showing events"
- "Progress tracker with steps"
- "Calendar date picker"

---

## 📖 Learn More

- **Full Documentation**: See `README.md`
- **Architecture**: See `ARCHITECTURE.md`
- **Setup Details**: See `SETUP.md`
- **Project Summary**: See `PROJECT_SUMMARY.md`

---

## 🎉 You're Ready!

Start creating amazing components with AI!

Remember: The more you use it, the better your template library becomes. Each saved template makes future work faster.

**Happy generating! 🚀**
