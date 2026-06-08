---
name: InnovatorOS
colors:
  surface: '#121414'
  surface-dim: '#121414'
  surface-bright: '#383939'
  surface-container-lowest: '#0d0e0f'
  surface-container-low: '#1a1c1c'
  surface-container: '#1e2020'
  surface-container-high: '#292a2a'
  surface-container-highest: '#343535'
  on-surface: '#e3e2e2'
  on-surface-variant: '#baccb0'
  inverse-surface: '#e3e2e2'
  inverse-on-surface: '#2f3131'
  outline: '#85967c'
  outline-variant: '#3c4b35'
  surface-tint: '#2ae500'
  primary: '#efffe3'
  on-primary: '#053900'
  primary-container: '#39ff14'
  on-primary-container: '#107100'
  inverse-primary: '#106e00'
  secondary: '#c6c6c6'
  on-secondary: '#303030'
  secondary-container: '#474747'
  on-secondary-container: '#b5b5b5'
  tertiary: '#fdf9f9'
  on-tertiary: '#313030'
  tertiary-container: '#e0dddc'
  on-tertiary-container: '#626161'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#79ff5b'
  primary-fixed-dim: '#2ae500'
  on-primary-fixed: '#022100'
  on-primary-fixed-variant: '#095300'
  secondary-fixed: '#e2e2e2'
  secondary-fixed-dim: '#c6c6c6'
  on-secondary-fixed: '#1b1b1b'
  on-secondary-fixed-variant: '#474747'
  tertiary-fixed: '#e5e2e1'
  tertiary-fixed-dim: '#c8c6c5'
  on-tertiary-fixed: '#1c1b1b'
  on-tertiary-fixed-variant: '#474646'
  background: '#121414'
  on-background: '#e3e2e2'
  surface-variant: '#343535'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Geist
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  mono-label:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  button:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  container-max: 1440px
---

## Brand & Style
The design system is engineered for a high-performance AI SaaS environment, blending the precision of developer tools with the elegance of modern productivity software. The brand personality is "Technical Sophistication"—it is hyper-functional, fast, and forward-leaning. 

The aesthetic leverages **Dark Mode Minimalism** infused with **Glassmorphism**. It evokes an emotional response of focus and empowerment, utilizing high-contrast elements to draw attention to AI-driven insights. The style is inspired by the "Linear-aesthetic": rigorous alignment, subtle depth, and intentional use of vibrant neon accents against a void-like background to create a sense of infinite digital space.

## Colors
The palette is rooted in a "True Black" architecture to maximize OLED efficiency and visual depth. 

- **Primary (#39FF14):** Reserved strictly for primary actions, success states, and active AI processing indicators. It should be used sparingly to maintain its "neon" impact.
- **Surface Layers:** The background uses pure `#000000`. Elevated surfaces (cards, sidebars) use `#121212`.
- **Borders (#2A2A2A):** Used for structural definition. These subtle borders replace heavy shadows to maintain a clean, flat-depth look.
- **Typography:** Titles use pure White for maximum legibility, while secondary metadata uses `#A0A0A0` to establish a clear information hierarchy.

## Typography
This design system utilizes **Geist** for its core typeface, providing a technical yet approachable sans-serif feel that excels in high-density interfaces. 

- **Headlines:** Use tight letter-spacing (-0.02em) for a compact, "engineered" look.
- **Monospaced Accents:** **JetBrains Mono** is used for labels, status tags, and AI-generated snippets to reinforce the "OS" narrative.
- **Scale:** High contrast between display sizes and body text is essential to guide the user through complex data layouts.

## Layout & Spacing
The layout follows a **Fixed Grid** philosophy for dashboard views and a **Fluid Content** model for document editors. 

- **Grid:** A 12-column system is used for desktop. 
- **Rhythm:** All spacing is derived from a 4px baseline. Components generally use 16px (4 units) or 24px (6 units) for internal padding.
- **Responsive Behavior:** On mobile, margins shrink to 16px and the grid collapses to a single column. On desktop, the sidebar is fixed at 240px, while the main content area expands up to 1440px before centering.

## Elevation & Depth
Depth is created through **Tonal Layering** and **Subtle Outlines** rather than traditional shadows.

1.  **Level 0 (Base):** Pure `#000000` background.
2.  **Level 1 (Cards/Sidebar):** `#121212` surface with a 1px solid border of `#2A2A2A`.
3.  **Level 2 (Popovers/Modals):** `#1A1A1A` surface with a slightly brighter border and a very soft, high-blur black shadow (0px 8px 32px rgba(0,0,0,0.8)).

**Glassmorphism** is applied to the top navigation and sidebar using a `backdrop-filter: blur(12px)` and a semi-transparent hex background (`rgba(18, 18, 18, 0.7)`).

## Shapes
The design system uses a "Rounded-Modern" aesthetic. 

- **Cards & Large Containers:** Use a radius of 16px (`rounded-xl` in this system) to soften the high-contrast technical feel.
- **Buttons & Inputs:** Use a radius of 8px (`rounded-lg`) for a precise, clickable appearance.
- **Status Pills:** Use a fully rounded pill shape to distinguish them from interactive buttons.

## Components

- **Glossy Buttons:** Primary buttons use the Neon Green background with black text. Apply a subtle outer glow (`box-shadow: 0 0 15px rgba(57, 255, 20, 0.3)`) on hover. Secondary buttons are transparent with a `#2A2A2A` border.
- **Dashboard Cards:** Use `#121212` backgrounds, 16px corner radius, and 1px borders. Titles within cards should be `headline-md`.
- **Input Fields:** Dark backgrounds (`#080808`) with subtle 1px borders. Focus states should transition the border color to Neon Green.
- **Progress Indicators:** Use thin, 4px-high bars. The "filled" portion should use a gradient from `#39FF14` to a darker forest green to simulate depth.
- **AI Sidebar:** Collapsible, semi-transparent background with a blur effect. Navigation items use `mono-label` for secondary metadata and `body-sm` for primary links.
- **Status Chips:** Small, monospaced text. "Active" states use a small glowing green dot (CSS pulse animation) next to the text.