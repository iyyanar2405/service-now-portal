# Themes and CSS Documentation

## Overview
This folder contains all CSS themes, styles, and visual customization files for the ServiceNow Engagement Center portal.

## File Structure
```
05-themes-css/
├── main-theme.css           # Primary portal theme
├── theme-installer.js       # Automated theme installation
├── custom-components.css    # Widget-specific styles  
├── responsive-overrides.css # Mobile and tablet styles
├── print-styles.css        # Print-friendly styles
├── accessibility.css       # A11y enhancements
├── color-schemes/          # Alternative color themes
│   ├── dark-theme.css     # Dark mode theme
│   ├── blue-theme.css     # Corporate blue theme
│   └── high-contrast.css  # High contrast theme
├── README.md              # This file
└── troubleshooting.md     # CSS troubleshooting guide
```

## Theme Features

### Main Theme (`main-theme.css`)
- **Modern Design**: Clean, professional interface with gradients and shadows
- **CSS Variables**: Customizable color palette and spacing system
- **Responsive Layout**: Mobile-first design with breakpoints
- **Component Library**: Complete UI component styles
- **Accessibility**: WCAG 2.1 AA compliant styling
- **Print Support**: Optimized print styles

### Color Palette
```css
/* Primary Colors */
--primary-color: #667eea      /* Main brand color */
--primary-dark: #5a6fd8       /* Darker shade for hover states */
--primary-light: #8fa4f3      /* Lighter shade for backgrounds */

/* Status Colors */
--success-color: #28a745      /* Success states */
--warning-color: #ffc107      /* Warning states */
--danger-color: #dc3545       /* Error/danger states */
--info-color: #17a2b8         /* Information states */

/* Neutral Colors */
--gray-50 to --gray-900       /* Complete grayscale palette */
```

### Typography Scale
- **Font Family**: Segoe UI system font stack
- **Size Scale**: 0.75rem to 2.25rem (12px to 36px)
- **Weight Scale**: 400 (normal) to 700 (bold)
- **Line Heights**: Tight (1.2) to Relaxed (1.625)

### Spacing System
- **Base Unit**: 1rem (16px)
- **Scale**: xs (0.25rem) to 3xl (4rem)
- **Responsive**: Adjusts based on screen size

## Component Styles

### Buttons
- **Primary**: Gradient background with hover effects
- **Secondary**: Outlined style with subtle fills
- **Sizes**: Small, default, large
- **States**: Normal, hover, focus, disabled
- **Accessibility**: Focus indicators and high contrast support

### Forms
- **Modern Input Design**: Clean borders with focus states
- **Validation States**: Success, error, warning indicators
- **Accessibility**: Proper labels and ARIA attributes
- **Responsive**: Stack on mobile devices

### Cards
- **Subtle Shadows**: Depth without overwhelming
- **Hover Effects**: Gentle elevation changes
- **Flexible Layout**: Header, body, footer sections
- **Responsive**: Adapt to container width

### Tables
- **Striped Rows**: Improve readability
- **Hover States**: Highlight active rows
- **Responsive**: Horizontal scroll on small screens
- **Sortable Headers**: Visual indicators for sorting

### Modals
- **Backdrop**: Semi-transparent overlay
- **Animations**: Smooth fade and scale transitions
- **Responsive**: Full screen on mobile
- **Accessibility**: Focus trap and keyboard navigation

## Installation Methods

### Method 1: CSS Include (Recommended)
1. Navigate to **Service Portal > CSS Includes**
2. Create new CSS Include record:
   - **Name**: "Customer Service Portal Theme"
   - **CSS**: Paste `main-theme.css` content
3. Add to portal configuration:
   - Go to **Service Portal > Portals**
   - Edit your portal
   - Add CSS Include to "CSS Includes" related list

### Method 2: Theme Record
1. Navigate to **Service Portal > Themes**
2. Create new theme record:
   - **Name**: "Customer Service Theme"
   - **CSS Variables**: Define color overrides
3. Apply to portal:
   - Edit portal record
   - Set "Theme" field to new theme

### Method 3: Automated Installation
Run the `theme-installer.js` script:
```javascript
// In System Definition > Scripts - Background
// Paste and run theme-installer.js
```

## Customization

### Color Scheme Customization
Override CSS variables to change colors:

```css
:root {
  /* Custom primary color */
  --primary-color: #your-brand-color;
  --primary-dark: #darker-shade;
  --primary-light: #lighter-shade;
  
  /* Custom accent colors */
  --secondary-color: #accent-color;
  
  /* Custom neutral colors */
  --gray-50: #custom-light;
  --gray-900: #custom-dark;
}
```

### Typography Customization
```css
:root {
  /* Custom fonts */
  --font-family-base: 'Your Font', sans-serif;
  --font-family-headings: 'Heading Font', serif;
  
  /* Custom sizes */
  --font-size-base: 1.125rem;  /* 18px base */
  --font-size-lg: 1.375rem;    /* 22px large */
}
```

### Spacing Customization
```css
:root {
  /* Tighter spacing */
  --spacing-base: 0.75rem;     /* 12px instead of 16px */
  --spacing-lg: 1.125rem;      /* 18px instead of 24px */
  
  /* Looser spacing */
  --spacing-base: 1.25rem;     /* 20px instead of 16px */
  --spacing-lg: 2rem;          /* 32px instead of 24px */
}
```

### Component Overrides
Create specific overrides for widgets:

```css
/* Case Management Widget */
.case-management-widget {
  --card-shadow: var(--shadow-lg);
  --card-border-radius: var(--border-radius-xl);
}

/* Knowledge Search Widget */
.knowledge-search-widget {
  --primary-color: #2196f3;    /* Blue for knowledge */
  --primary-light: #e3f2fd;
}
```

## Responsive Design

### Breakpoints
```css
/* Small devices (576px and up) */
@media (min-width: 576px) { }

/* Medium devices (768px and up) */
@media (min-width: 768px) { }

/* Large devices (992px and up) */
@media (min-width: 992px) { }

/* Extra large devices (1200px and up) */
@media (min-width: 1200px) { }
```

### Mobile Optimizations
- **Touch Targets**: Minimum 44px for buttons and links
- **Navigation**: Collapsible mobile menu
- **Tables**: Horizontal scroll with sticky headers
- **Forms**: Stacked layouts with larger inputs
- **Modals**: Full-screen on small devices

## Dark Mode Support

### Implementation
The theme includes CSS custom properties that can be easily overridden for dark mode:

```css
/* Dark mode overrides */
@media (prefers-color-scheme: dark) {
  :root {
    --white: #1a1a1a;
    --gray-50: #2d2d2d;
    --gray-100: #404040;
    --gray-900: #ffffff;
    
    /* Adjust other colors for dark mode */
  }
}
```

### Manual Toggle
Implement dark mode toggle with class-based approach:

```css
.dark-theme {
  --white: #1a1a1a;
  --gray-50: #2d2d2d;
  /* ... other overrides */
}
```

## Accessibility Features

### WCAG 2.1 AA Compliance
- **Color Contrast**: 4.5:1 minimum for normal text
- **Focus Indicators**: Visible focus outlines
- **Keyboard Navigation**: Tab order and skip links
- **Screen Readers**: Proper ARIA labels and roles

### High Contrast Support
```css
@media (prefers-contrast: high) {
  :root {
    --primary-color: #0000ff;
    --danger-color: #ff0000;
    --success-color: #008000;
  }
}
```

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Print Styles

### Optimizations
- **Remove Navigation**: Hide headers, footers, and navigation
- **Optimize Colors**: Use black text on white background
- **Page Breaks**: Avoid breaking tables and cards
- **Font Sizes**: Adjust for print readability

### Usage
```css
@media print {
  .no-print { display: none !important; }
  .print-only { display: block !important; }
  
  /* Optimize for printing */
  body { font-size: 12pt; }
  h1, h2, h3 { page-break-after: avoid; }
}
```

## Performance Optimization

### CSS Delivery
- **Critical CSS**: Inline above-the-fold styles
- **Non-Critical CSS**: Load asynchronously
- **Minification**: Compress CSS for production
- **Caching**: Set appropriate cache headers

### Selectors
- **Avoid Complex Selectors**: Use simple, specific selectors
- **Class-Based**: Prefer classes over element selectors
- **BEM Methodology**: Use Block Element Modifier naming

### File Organization
```css
/* 1. CSS Variables */
:root { }

/* 2. Reset/Base Styles */
html, body { }

/* 3. Layout Components */
.header, .main, .footer { }

/* 4. UI Components */
.btn, .card, .form { }

/* 5. Utilities */
.text-center, .m-0 { }

/* 6. Media Queries */
@media { }
```

## Browser Support

### Modern Browsers
- **Chrome**: 60+
- **Firefox**: 55+
- **Safari**: 11+
- **Edge**: 79+

### Legacy Support
- **Internet Explorer 11**: Limited support with fallbacks
- **Graceful Degradation**: Core functionality works without CSS

### Feature Detection
```css
/* CSS Grid with fallback */
.grid-container {
  display: flex;
  flex-wrap: wrap;
}

@supports (display: grid) {
  .grid-container {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  }
}
```

## Troubleshooting

### Common Issues

**Styles not applying:**
- Check CSS Include is added to portal
- Verify CSS syntax is valid
- Clear browser cache
- Check for specificity conflicts

**Mobile layout broken:**
- Verify viewport meta tag is present
- Check responsive breakpoints
- Test on actual devices
- Use browser dev tools

**Print styles not working:**
- Check print media queries
- Test print preview
- Verify print-specific classes
- Remove conflicting styles

### Debug Tools
- **Browser DevTools**: Inspect elements and computed styles
- **CSS Validation**: Use W3C CSS Validator
- **Accessibility**: Use axe-core or WAVE
- **Performance**: Use Lighthouse audits

## Maintenance

### Regular Tasks
- **Update Colors**: Refresh brand colors as needed
- **Review Accessibility**: Test with screen readers
- **Performance Audit**: Monitor CSS size and complexity
- **Browser Testing**: Test in supported browsers

### Version Control
- **Track Changes**: Use update sets or source control
- **Documentation**: Update comments and documentation
- **Testing**: Test changes in development environment
- **Deployment**: Follow proper deployment procedures

## Advanced Customization

### CSS-in-JS Integration
For dynamic theming with JavaScript:

```javascript
// Update CSS variables programmatically
document.documentElement.style.setProperty('--primary-color', '#ff6b35');
```

### SCSS/SASS Integration
If using preprocessors:

```scss
// Variables
$primary-color: #667eea;
$spacing-base: 1rem;

// Mixins
@mixin button-style($bg-color) {
  background: $bg-color;
  border: 1px solid darken($bg-color, 10%);
  
  &:hover {
    background: darken($bg-color, 5%);
  }
}
```

### PostCSS Processing
Optimize CSS with PostCSS plugins:
- **Autoprefixer**: Add vendor prefixes
- **PurgeCSS**: Remove unused styles
- **CSSnano**: Minify and optimize
- **PostCSS Preset Env**: Use modern CSS features

## Support and Resources

### Documentation
- [ServiceNow Service Portal Documentation](https://docs.servicenow.com/)
- [CSS Specification (W3C)](https://www.w3.org/Style/CSS/)
- [MDN CSS Reference](https://developer.mozilla.org/en-US/docs/Web/CSS)

### Tools and Utilities
- [CSS Validator](https://jigsaw.w3.org/css-validator/)
- [Can I Use](https://caniuse.com/) - Browser support tables
- [Contrast Ratio Checker](https://webaim.org/resources/contrastchecker/)
- [CSS Grid Generator](https://cssgrid-generator.netlify.app/)

### Community
- ServiceNow Community Forums
- CSS Working Group
- Stack Overflow CSS Tags
- GitHub CSS Projects