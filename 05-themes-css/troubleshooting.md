# CSS Theming Troubleshooting Guide

## Common CSS and Theme Issues

### 1. Theme Not Loading

**Problem**: Theme files are not being applied to the portal

**Symptoms**:
- Portal appears with default styling
- CSS variables not working
- Theme switcher has no effect

**Solutions**:

```javascript
// Check if theme CSS is included in portal
var themeCss = new GlideRecord('sp_css_include');
themeCss.addQuery('name', 'CONTAINS', 'theme');
themeCss.query();
while (themeCss.next()) {
    gs.print('Theme CSS: ' + themeCss.name + ' - Active: ' + themeCss.active);
}
```

**Diagnostic Script**:
```javascript
// Run in Scripts - Background
var portalId = 'your_portal_id'; // Replace with your portal ID
var portal = new GlideRecord('sp_portal');
if (portal.get(portalId)) {
    gs.print('Portal Theme: ' + portal.theme);
    gs.print('Portal CSS: ' + portal.css);
    
    // Check theme record
    var theme = new GlideRecord('sp_theme');
    if (theme.get(portal.theme)) {
        gs.print('Theme Name: ' + theme.name);
        gs.print('Theme CSS: ' + theme.css);
    }
}
```

### 2. CSS Variables Not Working

**Problem**: CSS custom properties (variables) are not being recognized

**Symptoms**:
- Colors appear as default browser colors
- Layout breaks with missing spacing values
- Components not styled properly

**Solutions**:

1. **Check Browser Support**:
```css
/* Fallback for older browsers */
.btn-primary {
    background-color: #007bff; /* Fallback */
    background-color: var(--primary-color); /* CSS Variable */
}
```

2. **Verify Variable Declaration**:
```css
/* Ensure variables are declared in :root */
:root {
    --primary-color: #007bff;
    --secondary-color: #6c757d;
}
```

3. **Check Theme Scope**:
```css
/* Make sure theme variables are properly scoped */
[data-theme="dark"] {
    --primary-color: #4f46e5;
}
```

### 3. Theme Switching Not Working

**Problem**: Theme switcher doesn't change appearance

**Diagnostic Steps**:

1. **Check Theme Switcher Code**:
```javascript
// Client Script - Theme Switcher Widget
function setTheme(themeName) {
    // Set data attribute on document
    document.documentElement.setAttribute('data-theme', themeName);
    
    // Store preference
    localStorage.setItem('preferred-theme', themeName);
    
    // Update portal theme if needed
    var portal = $sp.getPortalRecord();
    if (portal) {
        $sp.update(portal, {theme: themeName});
    }
}
```

2. **Verify CSS Theme Classes**:
```css
/* Ensure all theme variants are defined */
:root { /* Default theme */ }
[data-theme="dark"] { /* Dark theme */ }
[data-theme="blue"] { /* Blue theme */ }
[data-theme="high-contrast"] { /* High contrast theme */ }
```

### 4. Responsive Design Issues

**Problem**: Layout breaks on mobile devices

**Debugging Tools**:
```css
/* Add debug borders to troubleshoot layout */
.debug * {
    border: 1px solid red !important;
}

/* Check viewport meta tag */
<meta name="viewport" content="width=device-width, initial-scale=1">
```

**Common Fixes**:
```css
/* Ensure proper responsive containers */
.container-fluid {
    max-width: 100%;
    overflow-x: hidden;
}

/* Fix common responsive issues */
@media (max-width: 768px) {
    .table-responsive {
        display: block;
        width: 100%;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
    }
}
```

### 5. Print Styles Not Working

**Problem**: Print styles are not applied when printing

**Solutions**:

1. **Check Media Query**:
```css
@media print {
    /* Print styles here */
    .no-print { display: none !important; }
}
```

2. **Verify CSS Include**:
```javascript
// Ensure print CSS is included
var printCss = new GlideRecord('sp_css_include');
printCss.addQuery('name', 'print-styles');
printCss.query();
if (printCss.next()) {
    gs.print('Print CSS Active: ' + printCss.active);
}
```

### 6. Accessibility Issues

**Problem**: Theme doesn't meet accessibility standards

**Diagnostic Script**:
```javascript
// Check color contrast ratios
function checkContrast() {
    var elements = document.querySelectorAll('*');
    elements.forEach(function(el) {
        var style = getComputedStyle(el);
        var bg = style.backgroundColor;
        var color = style.color;
        
        // Use contrast checking library or manual calculation
        console.log('Element:', el.tagName, 'BG:', bg, 'Color:', color);
    });
}
```

**Solutions**:
```css
/* Ensure sufficient contrast ratios */
:root {
    --text-primary: #212529; /* 16.06:1 contrast ratio */
    --text-secondary: #6c757d; /* 4.54:1 contrast ratio */
}

/* Add focus indicators */
:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
}
```

### 7. Performance Issues

**Problem**: CSS files cause slow page loading

**Optimization Techniques**:

1. **Minimize CSS**:
```javascript
// Server Script to minify CSS
function minifyCss(cssContent) {
    return cssContent
        .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
        .replace(/\s+/g, ' ') // Collapse whitespace
        .replace(/;\s*}/g, '}') // Remove unnecessary semicolons
        .trim();
}
```

2. **Critical CSS**:
```css
/* Inline critical CSS for above-the-fold content */
.header, .navigation, .hero {
    /* Critical styles here */
}
```

3. **Lazy Load Non-Critical CSS**:
```javascript
// Load non-critical CSS after page load
function loadCSS(href) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.media = 'print';
    link.onload = function() {
        this.media = 'all';
    };
    document.head.appendChild(link);
}
```

### 8. Browser Compatibility

**Problem**: Theme doesn't work in specific browsers

**Feature Detection**:
```css
/* CSS Grid fallback */
.grid-container {
    display: flex; /* Fallback */
    flex-wrap: wrap;
}

@supports (display: grid) {
    .grid-container {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    }
}
```

**Browser-Specific Fixes**:
```css
/* Internet Explorer 11 fixes */
@media screen and (-ms-high-contrast: active), (-ms-high-contrast: none) {
    .ie11-fix {
        /* IE11 specific styles */
    }
}

/* Safari fixes */
@media not all and (min-resolution:.001dpcm) {
    @supports (-webkit-appearance:none) {
        .safari-fix {
            /* Safari specific styles */
        }
    }
}
```

## Diagnostic Commands

### ServiceNow Script Commands

```javascript
// 1. List all portal themes
var themes = new GlideRecord('sp_theme');
themes.query();
while (themes.next()) {
    gs.print('Theme: ' + themes.name + ' (ID: ' + themes.sys_id + ')');
}

// 2. Check portal configuration
var portal = new GlideRecord('sp_portal');
portal.addQuery('url_suffix', 'csm'); // Replace with your portal
portal.query();
if (portal.next()) {
    gs.print('Portal Theme: ' + portal.theme);
    gs.print('Portal CSS Includes: ' + portal.css);
}

// 3. Verify CSS includes
var cssIncludes = new GlideRecord('sp_css_include');
cssIncludes.addQuery('active', true);
cssIncludes.query();
while (cssIncludes.next()) {
    gs.print('CSS Include: ' + cssIncludes.name + ' - Order: ' + cssIncludes.order);
}

// 4. Check widget CSS
var widget = new GlideRecord('sp_widget');
widget.addQuery('name', 'CONTAINS', 'theme');
widget.query();
while (widget.next()) {
    gs.print('Widget: ' + widget.name);
    gs.print('CSS Length: ' + widget.css.length);
}
```

### Browser Console Commands

```javascript
// 1. Check current theme
console.log('Current theme:', document.documentElement.getAttribute('data-theme'));

// 2. List CSS custom properties
function listCSSVariables() {
    var allCSS = Array.from(document.styleSheets);
    var cssVars = [];
    
    allCSS.forEach(function(sheet) {
        try {
            var rules = Array.from(sheet.cssRules || sheet.rules);
            rules.forEach(function(rule) {
                if (rule.style) {
                    for (var i = 0; i < rule.style.length; i++) {
                        var prop = rule.style[i];
                        if (prop.startsWith('--')) {
                            cssVars.push(prop + ': ' + rule.style.getPropertyValue(prop));
                        }
                    }
                }
            });
        } catch (e) {
            console.log('Cannot access stylesheet:', sheet.href);
        }
    });
    
    return [...new Set(cssVars)];
}

// 3. Test theme switching
function testThemes() {
    var themes = ['default', 'dark', 'blue', 'high-contrast'];
    var current = 0;
    
    setInterval(function() {
        document.documentElement.setAttribute('data-theme', themes[current]);
        console.log('Switched to theme:', themes[current]);
        current = (current + 1) % themes.length;
    }, 3000);
}

// 4. Check computed styles
function checkElementStyle(selector) {
    var element = document.querySelector(selector);
    if (element) {
        var computed = getComputedStyle(element);
        console.log('Element styles for', selector);
        console.log('Color:', computed.color);
        console.log('Background:', computed.backgroundColor);
        console.log('Border:', computed.border);
    }
}
```

## Performance Monitoring

### CSS Performance Metrics

```javascript
// Measure CSS loading performance
function measureCSSPerformance() {
    var perfEntries = performance.getEntriesByType('resource');
    var cssFiles = perfEntries.filter(entry => entry.name.includes('.css'));
    
    cssFiles.forEach(css => {
        console.log('CSS File:', css.name);
        console.log('Load Time:', css.responseEnd - css.requestStart, 'ms');
        console.log('Size:', css.transferSize, 'bytes');
    });
}

// Monitor theme switching performance
function benchmarkThemeSwitch() {
    var start = performance.now();
    document.documentElement.setAttribute('data-theme', 'dark');
    var end = performance.now();
    console.log('Theme switch took:', end - start, 'milliseconds');
}
```

## Common Error Messages and Solutions

### 1. "CSS variable not defined"
**Solution**: Ensure the variable is declared in the `:root` or appropriate theme scope.

### 2. "Theme CSS not loading"
**Solution**: Check CSS include records and portal configuration.

### 3. "Responsive breakpoints not working"
**Solution**: Verify viewport meta tag and media query syntax.

### 4. "Print styles ignored"
**Solution**: Ensure `@media print` is used and CSS is included in portal.

### 5. "High contrast mode not accessible"
**Solution**: Use proper color contrast ratios and test with accessibility tools.

## Validation Tools

### Accessibility Testing
- **WAVE**: Web accessibility evaluation tool
- **axe**: Automated accessibility testing
- **Lighthouse**: Performance and accessibility audits

### CSS Validation
- **W3C CSS Validator**: Validate CSS syntax
- **PurifyCSS**: Remove unused CSS
- **Critical**: Extract critical CSS

### Browser Testing
- **BrowserStack**: Cross-browser testing
- **Can I Use**: Check feature support
- **Autoprefixer**: Add vendor prefixes

## Best Practices

1. **Use CSS Custom Properties** for theming
2. **Test in Multiple Browsers** and devices
3. **Validate Accessibility** regularly
4. **Optimize Performance** with minification and compression
5. **Document Theme Variables** for maintainability
6. **Use Semantic Class Names** for clarity
7. **Test Print Styles** regularly
8. **Monitor Performance Metrics** for CSS loading