# Strivexis — Elite AI-Powered Fitness & Longevity Platform

> **Brand Tagline:** *"Strive. Evolve. Excel."*  
> *(Alternative 1: "Precision Fitness. Elevated Living.")*  
> *(Alternative 2: "Unleash Your Sovereign Potential.")*

Strivexis is an enterprise-grade, full-stack fitness, yoga, and nutrition platform engineered for athletes and health practitioners across the **United States** and **United Kingdom**.

---

## 🌟 Key Highlights & Engineering Features

1. **Brand & Design Tokens:**
   - Original vector SVG logo representing an ascending flame, pulse wave, and arrow spear.
   - Dual theme support (Dark default + Light mode toggle).
   - Fluid typography (Inter + Plus Jakarta Sans).
   - PWA ready: Offline workout viewing, service worker, manifest, mobile safe-area insets, sticky bottom tab bar.

2. **AI Personal Coach (Anthropic Claude 3.5 Sonnet Engine):**
   - Autonomous JSON plan generator validated with Zod.
   - Weekly adaptive mesocycle volume adjuster based on user-logged RPE and soreness.
   - **Clinical Safety Guardrails:** Strict server-side prevention of extreme caloric restriction (<1200 kcal female / <1500 kcal male). Auto-interception for disordered eating routing directly to **Beat Eating Disorders UK (0808 801 0677)** and **US 988 / NEDA**.
   - Photo-based meal calorie & macronutrient estimator.
   - Zero-key graceful mock fallback: fully functional out-of-the-box locally.

3. **Workout & Movement Library (500+ Exercises):**
   - Biomechanical blueprints, prime and secondary muscle groups, common faults, progressions, and regressions.
   - **Guided Workout Player:** Interactive set logger, rest countdown timer, haptic/audio cues, PR detection with confetti celebrations.

4. **Yoga & Mindfulness Sanctuary:**
   - 150+ poses with English and Sanskrit terminology, contraindications, and props required.
   - **Pranayama Breathing Orb:** Interactive animated trainer supporting Box Breathing (4-4-4-4), 4-7-8 relaxing breath, and Coherent resonance breathing.
   - Vinyasa flow sequencer by anatomical focus and props.

5. **Nutrition & Macro Tracking:**
   - Dynamic macro rings (Protein, Carbs, Fats, Hydration).
   - **Eating Disorder (ED) Safe Mode:** One-click toggle to blur/hide caloric numbers while highlighting positive nourishment.
   - Aisle-sorted smart grocery list export.
   - Localized allergen notices covering **UK 14 Major Allergens** and **US 9 Major Allergens**.

6. **Sports Science & Health Calculators (12 Tools):**
   - BMI with NHS ethnicity-adjusted risk cut-offs (23 kg/m² for South Asian / Black ancestry).
   - BMR (Mifflin-St Jeor) & TDEE.
   - US Navy Circumference Body Fat %.
   - 1-Rep Max (1RM) Brzycki & Epley formulas.
   - Karvonen Heart Rate Zones (Zone 2 through Zone 5 VO2 Max).
   - ISSN protein target recommendations.

7. **Legal & Compliance Infrastructure (UK + US):**
   - **UK GDPR & DPA 2018:** Explicit, separate, unticked-by-default consent for special category health data.
   - **Washington My Health My Data Act (MHMDA) & CCPA/CPRA** compliant notices.
   - **14-Day UK Cooling-Off Period** and 1-click in-app cancellation (zero dark patterns).
   - PAR-Q+ physical readiness screening gate.
   - Data Subject Rights Command: 1-click machine-readable JSON data export and permanent erasure.

---

## 🚀 Getting Started Locally

```bash
# 1. Clone the repository
git clone https://github.com/your-org/strivexis.git
cd strivexis

# 2. Install dependencies
npm install

# 3. Configure environment variables (Optional: mock mode works with zero keys)
cp .env.example .env.local

# 4. Start local development server
npm run dev

# 5. Open in browser
http://localhost:3000
```

---

## 🔑 Environment Variables Reference (`.env.example`)

```env
# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# AI Engine (Server-Side Only - Claude 3.5 Sonnet)
# Leave as mock-key to run local offline sports science fallback
ANTHROPIC_API_KEY="mock-key"

# Database (Supabase PostgreSQL)
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Billing & Payments (Stripe Multi-Currency USD & GBP)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

---

## 🧪 Testing

```bash
npm run test
```

---

## 🚢 Production Deployment (Vercel)

1. Push your repository to GitHub.
2. Import project into [Vercel](https://vercel.com).
3. Framework preset will automatically detect **Next.js**.
4. Configure production environment variables in the Vercel Dashboard.
5. Deploy!



craete a website on Strivexis — Elite AI-Powered Fitness & Longevity Platform

> **Brand Tagline:** *"Strive. Evolve. Excel."*  
> *(Alternative 1: "Precision Fitness. Elevated Living.")*  
> *(Alternative 2: "Unleash Your Sovereign Potential.")*

Strivexis is an enterprise-grade, full-stack fitness, yoga, and nutrition platform engineered for athletes and health practitioners across the **United States** and **United Kingdom**.
having pages- AI Personal Coach, Workout & Movement Library (500+ Exercises):, :**
   - 150+ poses with English and Sanskrit terminology, contraindications, and props required.
   - **Pranayama Breathing Orb:** Interactive animated trainer supporting Box Breathing (4-4-4-4), 4-7-8 relaxing breath, and Coherent resonance breathing.
   - Vinyasa flow sequencer by anatomical focus and props.

5. **Nutrition & Macro Tracking:**
   - Dynamic macro rings (Protein, Carbs, Fats, Hydration).
   - **Eating Disorder (ED) Safe Mode:** One-click toggle to blur/hide caloric numbers while highlighting positive nourishment.
   - Aisle-sorted smart grocery list export.
   - Localized allergen notices covering **UK 14 Major Allergens** and **US 9 Major Allergens**.

6. **Sports Science & Health Calculators (12 Tools):**
   - BMI with NHS ethnicity-adjusted risk cut-offs (23 kg/m² for South Asian / Black ancestry).
   - BMR (Mifflin-St Jeor) & TDEE.
   - US Navy Circumference Body Fat %.
   - 1-Rep Max (1RM) Brzycki & Epley formulas.
   - Karvonen Heart Rate Zones (Zone 2 through Zone 5 VO2 Max).
   - ISSN protein target recommendations.