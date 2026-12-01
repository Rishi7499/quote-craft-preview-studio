# Quote Craft Preview Studio

Build a hyper-modern, fluidly animated SaaS web application called "QuoteAI" based closely on the attached UI mockup image. Use a crisp pure white (#FFFFFF) and soft off-white (#F8FAFC) main workspace paired with a deep jet charcoal (#141518) left sidebar and vibrant orange (#F97316) primary accents.

CRITICAL ANIMATION & MOTION DESIGN REQUIREMENTS (Use Framer Motion throughout):
- *Fluid Layout Transitions:* Use AnimatePresence and shared layoutId spring physics for switching sidebar navigation items, top preview tabs ("Preview", "Data Preview", "Activity Log"), and Login/Sign Up tabs so highlights glide smoothly like liquid.
- *3D Tilt & Floating Parallax:* On the Login screen, add continuous gentle floating levitation (y axis oscillation) to the laptop mockup and subtle parallax wave motion in the background. On template cards and dashboard panels, add subtle mouse-tracking 3D tilt/hover elevation and soft orange ambient border glows.
- *Interactive AI Processing Pipeline:* When clicking "Generate Quotation ✨", trigger a smooth animated sequence: the circular progress ring animates smoothly from 0% to 100% with an SVG stroke-dashoffset transition, while each step ("Analyzing data", "Fixing errors", "Applying your template", "Generating PDF") sequentially lights up, pulses, and snaps into a green checkmark with spring physics, followed by the A4 quotation preview smoothly sliding/morphing into view with staggered row reveals.
- *Micro-Interactions:* Add tactile spring press/hover scale (whileHover={{ scale: 1.02 }}, whileTap={{ scale: 0.98 }}) on all CTAs, animated drag-and-drop pulse border on the Excel upload zone, and animated number counters for totals and usage bars.
- *Performance:* Keep all animations 60fps GPU-accelerated (transform and opacity only) and include a smooth animated Light/Dark mode theme toggle in the top header.

Build these 4 complete, interactive views:

1. *Authentication Screen (Login / Sign Up):*
   - Left side: Animated flowing orange-and-white wave background, QuoteAI logo, bold headline "Turn Messy Data into Professional Quotations" with staggered text entrance, 3 animated feature badges (AI Error Fixing, Your Template Your Style, Instant PDF Output), and a floating 3D-tilted laptop preview.
   - Right side: Frosted glassmorphism card (backdrop-blur-md) with spring-animated Login / Sign Up switcher, Email & Password inputs with focus glow, Remember me, Forgot password, vibrant orange "Sign In" button with shimmer hover effect, and Google / Microsoft OAuth buttons.

2. *Main Dashboard (Split-Screen Workspace):*
   - Left Sidebar: QuoteAI logo, navigation links (Dashboard, Templates, History, Billing, Settings) with sliding layoutId orange pill highlight, a bottom dark "Pro Plan" upgrade card with subtle crown shimmer, Support, and Logout.
   - Top Header: Global search bar (⌘ + K), animated Sun/Moon Light/Dark mode toggle, and User Profile dropdown.
   - Center Upload & AI Panel: Interactive drag-and-drop Excel/CSV upload dropzone (.xlsx, .xls, .csv) with dashed-border animation on file hover, optional "Your Template" selector dropdown, vibrant orange "Generate Quotation ✨" CTA button, and the live animated "AI Processing..." card.
   - Right Live Preview Panel: Sliding tabs for "Preview", "Data Preview" (editable clean table), and "Activity Log", plus an orange "Download PDF" button. Render a crisp A4 quotation sheet preview with company header/logos, quotation metadata, itemized product table in INR (₹) with Subtotal, GST (18%), and Grand Total.

3. *Templates & Branding Hub:*
   - Smooth sliding tabs for "Templates", "Branding Assets", and "Stamps & Signatures", plus a top-right "+ Add New Template" button.
   - Staggered-entrance grid featuring an animated "Upload Template (.docx, .pdf)" dropzone card and interactive template preview cards with hover lift and "Use Template" buttons.
   - Bottom "Branding Assets" row allowing users to upload/change their Company Logo, Company Stamp, and Authorized Signature.

4. *History & Billing Page:*
   - Staggered-row "Quotation History" table with Quotation ID, Date, File Name, pulsing green "Generated" status badge, and orange "Download" button, plus a "Last 3 Months" filter.
   - Bottom "Your Plan" card with an animated filling progress bar (Free Plan: 3/10 Quotations Used) and a right-side dark "Upgrade to Pro" card with subtle glow and orange "Upgrade Now" button.

Make the app fully responsive, interactive with realistic dummy state transitions so every click feels alive, and cleanly structured for Supabase integration.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/74232191-b989-4837-804e-b0ced2edd93c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
