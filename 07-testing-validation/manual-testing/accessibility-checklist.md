# Accessibility Testing Checklist (WCAG 2.1 AA Compliance)

## Overview
This checklist ensures the ServiceNow Customer Service Portal meets Web Content Accessibility Guidelines (WCAG) 2.1 Level AA standards, making it accessible to users with disabilities.

## Testing Environment Setup

### Required Tools
- **Screen Readers**: NVDA (free), JAWS, VoiceOver (Mac)
- **Browser Extensions**: axe DevTools, WAVE, Lighthouse
- **Color Analyzers**: Color Contrast Analyzer, WebAIM Contrast Checker
- **Keyboard Testing**: Standard keyboard, no mouse
- **Mobile Testing**: iOS/Android with accessibility features enabled

### Testing Browsers
- Chrome (latest) with accessibility developer tools
- Firefox (latest) with accessibility inspector
- Safari (latest) with VoiceOver
- Edge (latest) with Narrator

---

## WCAG 2.1 Level A Compliance

### 1. Images and Media

#### **1.1 Non-text Content (A)**

**Test ID**: A11Y-001
**Requirement**: All images have appropriate alt text
**Priority**: Critical

**Test Steps**:
1. Navigate through all portal pages
2. Right-click on each image → Inspect element
3. Verify `alt` attribute present and meaningful
4. Check decorative images have `alt=""` or `role="presentation"`

**Pass Criteria**:
- [ ] All functional images have descriptive alt text
- [ ] Decorative images have empty alt attributes
- [ ] Complex images (charts) have detailed descriptions
- [ ] Alt text is concise but informative (< 150 characters)

**Test Results**:
- **Images tested**: ___
- **Images with alt text**: ___
- **Issues found**: ___

---

#### **1.2 Media Alternatives (A)**

**Test ID**: A11Y-002
**Requirement**: Time-based media has alternatives
**Priority**: High

**Test Steps**:
1. Identify any videos or audio content
2. Check for captions on videos
3. Verify transcripts for audio-only content
4. Test audio descriptions for video content

**Pass Criteria**:
- [ ] All videos have synchronized captions
- [ ] Audio content has text transcripts
- [ ] Complex videos have audio descriptions
- [ ] Media controls accessible via keyboard

---

### 2. Form Accessibility

#### **2.1 Form Labels (A)**

**Test ID**: A11Y-003
**Requirement**: All form inputs have labels
**Priority**: Critical

**Test Steps**:
1. Navigate to all forms (case creation, login, profile)
2. Inspect each form field
3. Verify `<label>` elements properly associated
4. Check placeholder text doesn't replace labels

**Pass Criteria**:
- [ ] All form fields have visible labels
- [ ] Labels properly associated using `for` attribute or wrapping
- [ ] Required fields clearly marked
- [ ] Error messages associated with relevant fields

**Forms to Test**:
- [ ] Login form
- [ ] Case creation form  
- [ ] User profile form
- [ ] Search forms
- [ ] Contact forms
- [ ] Knowledge article forms

---

#### **2.2 Error Messages (A)**

**Test ID**: A11Y-004
**Requirement**: Error messages are accessible
**Priority**: High

**Test Steps**:
1. Submit forms with invalid data
2. Verify error messages are announced by screen reader
3. Check error messages are associated with relevant fields
4. Test that focus moves to first error

**Pass Criteria**:
- [ ] Error messages announced by screen reader
- [ ] Errors associated with specific fields using `aria-describedby`
- [ ] Focus management on error states
- [ ] Clear instructions on how to fix errors

---

### 3. Keyboard Navigation

#### **3.1 Keyboard Accessible (A)**

**Test ID**: A11Y-005
**Requirement**: All functionality available from keyboard
**Priority**: Critical

**Test Steps**:
1. Disconnect mouse or don't use it
2. Navigate entire portal using only keyboard
3. Test all interactive elements (buttons, links, form fields)
4. Verify no keyboard traps exist

**Navigation Keys to Test**:
- **Tab**: Forward navigation
- **Shift + Tab**: Backward navigation  
- **Enter**: Activate buttons and links
- **Space**: Activate buttons, check checkboxes
- **Arrow keys**: Navigate menus and radio buttons
- **Escape**: Close modals and menus

**Pass Criteria**:
- [ ] All interactive elements reachable via keyboard
- [ ] Logical tab order maintained
- [ ] No keyboard traps encountered
- [ ] Skip links available for main content
- [ ] Focus indicators clearly visible

**Pages to Test**:
- [ ] Home/Dashboard
- [ ] Case list and details
- [ ] Knowledge base
- [ ] User profile
- [ ] Search results
- [ ] Navigation menus

---

#### **3.2 Focus Management (A)**

**Test ID**: A11Y-006
**Requirement**: Focus indicators are visible
**Priority**: Critical

**Test Steps**:
1. Tab through all interactive elements
2. Verify focus indicators are clearly visible
3. Test focus management in dynamic content
4. Check focus doesn't disappear unexpectedly

**Pass Criteria**:
- [ ] Focus indicators have sufficient contrast (3:1 minimum)
- [ ] Focus indicators clearly outline focused element
- [ ] Focus management works in modals and dynamic content
- [ ] Focus returns to logical location when modals close

---

### 4. Content Structure

#### **4.1 Headings (A)**

**Test ID**: A11Y-007
**Requirement**: Proper heading structure
**Priority**: High

**Test Steps**:
1. Use browser accessibility tools to view heading structure
2. Verify logical heading hierarchy (H1 → H2 → H3, etc.)
3. Check that headings describe following content
4. Test screen reader heading navigation

**Pass Criteria**:
- [ ] Only one H1 per page
- [ ] Headings follow logical hierarchy
- [ ] Headings are descriptive of content
- [ ] Heading levels not skipped (H1 → H3)

---

#### **4.2 Lists (A)**

**Test ID**: A11Y-008
**Requirement**: Lists properly marked up
**Priority**: Medium

**Test Steps**:
1. Identify visual lists in the interface
2. Verify proper use of `<ul>`, `<ol>`, and `<li>` elements
3. Check definition lists use `<dl>`, `<dt>`, `<dd>`
4. Test screen reader list announcements

**Pass Criteria**:
- [ ] Visual lists use proper list markup
- [ ] Navigation menus use list structure
- [ ] List items properly nested
- [ ] Screen reader announces list structure correctly

---

## WCAG 2.1 Level AA Compliance

### 5. Color and Contrast

#### **5.1 Color Contrast (AA)**

**Test ID**: A11Y-009
**Requirement**: Sufficient color contrast ratios
**Priority**: Critical

**Contrast Requirements**:
- **Normal text**: 4.5:1 minimum
- **Large text** (18pt+ or 14pt+ bold): 3:1 minimum
- **UI components**: 3:1 minimum
- **Graphical objects**: 3:1 minimum

**Test Steps**:
1. Use color contrast analyzer on all text elements
2. Test UI component colors (buttons, borders, icons)
3. Check link colors in various states
4. Verify error and success message colors

**Elements to Test**:
- [ ] Body text on white background
- [ ] Navigation text and backgrounds
- [ ] Button text and backgrounds  
- [ ] Link colors (normal, visited, hover, focus)
- [ ] Error messages
- [ ] Success messages
- [ ] Form field borders and text
- [ ] Table headers and data

**Pass Criteria**:
- [ ] All text meets minimum contrast requirements
- [ ] UI components meet 3:1 contrast requirement
- [ ] Links distinguishable from surrounding text
- [ ] Focus indicators meet contrast requirements

---

#### **5.2 Use of Color (AA)**

**Test ID**: A11Y-010
**Requirement**: Information not conveyed by color alone
**Priority**: High

**Test Steps**:
1. View portal in grayscale/high contrast mode
2. Identify areas where color conveys information
3. Verify additional indicators present (icons, patterns, text)
4. Test with color blindness simulators

**Pass Criteria**:
- [ ] Required fields marked with text/symbols, not just color
- [ ] Error states use icons or text, not just red color
- [ ] Status indicators use text/icons with color
- [ ] Charts and graphs have pattern or texture alternatives

---

### 6. Responsive and Zoom

#### **6.1 Reflow (AA)**

**Test ID**: A11Y-011
**Requirement**: Content reflows at 320px width
**Priority**: High

**Test Steps**:
1. Set browser width to 320px (or zoom to 400%)
2. Navigate through all portal content
3. Verify all content accessible without horizontal scrolling
4. Check that no information is lost

**Pass Criteria**:
- [ ] All content accessible at 320px width
- [ ] No horizontal scrolling required
- [ ] All functionality remains available
- [ ] Text remains readable at narrow widths

---

#### **6.2 Text Resize (AA)**

**Test ID**: A11Y-012
**Requirement**: Text can be resized to 200% without loss of functionality
**Priority**: High

**Test Steps**:
1. Zoom browser to 200%
2. Navigate through all portal functions
3. Verify all text remains readable
4. Check that no functionality is lost

**Pass Criteria**:
- [ ] All text readable at 200% zoom
- [ ] No horizontal scrolling required
- [ ] All buttons and links remain functional
- [ ] Forms remain usable

---

### 7. Input Assistance

#### **7.1 Labels or Instructions (AA)**

**Test ID**: A11Y-013
**Requirement**: Clear labels and instructions for inputs
**Priority**: High

**Test Steps**:
1. Review all form inputs for clear labeling
2. Check for helpful instructions where needed
3. Verify format requirements are clearly stated
4. Test error prevention and correction guidance

**Pass Criteria**:
- [ ] All inputs have clear, descriptive labels
- [ ] Format requirements clearly stated
- [ ] Helpful instructions provided where needed
- [ ] Error messages suggest corrections

---

#### **7.2 Error Prevention (AA)**

**Test ID**: A11Y-014
**Requirement**: Error prevention for important submissions
**Priority**: Medium

**Test Steps**:
1. Test form validation (client and server-side)
2. Check for confirmation steps on important actions
3. Verify data can be reviewed before final submission
4. Test undo functionality where appropriate

**Pass Criteria**:
- [ ] Real-time validation prevents errors
- [ ] Important actions have confirmation steps
- [ ] Users can review data before submission
- [ ] Reversible actions or clear undo process

---

## Screen Reader Testing

### 8. Screen Reader Compatibility

#### **8.1 Screen Reader Navigation (AA)**

**Test ID**: A11Y-015
**Requirement**: Full functionality via screen reader
**Priority**: Critical

**Screen Readers to Test**:
- **NVDA** (Windows - free)
- **JAWS** (Windows - commercial)  
- **VoiceOver** (macOS - built-in)
- **TalkBack** (Android - built-in)

**Test Steps**:
1. Navigate portal using only screen reader
2. Test all major user workflows
3. Verify all content is announced appropriately
4. Check that dynamic content updates are announced

**Workflows to Test**:
- [ ] Login process
- [ ] Case creation and management
- [ ] Knowledge base search
- [ ] Dashboard navigation
- [ ] Form completion
- [ ] Error handling

**Pass Criteria**:
- [ ] All content accessible via screen reader
- [ ] Navigation landmarks properly announced
- [ ] Form fields clearly identified
- [ ] Dynamic content updates announced
- [ ] Context changes announced appropriately

---

#### **8.2 ARIA Implementation (AA)**

**Test ID**: A11Y-016
**Requirement**: Proper ARIA attributes used
**Priority**: High

**ARIA Attributes to Validate**:
- `aria-label` and `aria-labelledby`
- `aria-describedby`
- `aria-expanded` for collapsible elements
- `aria-live` for dynamic content
- `role` attributes for custom components

**Test Steps**:
1. Inspect elements using browser developer tools
2. Verify ARIA attributes are appropriate and accurate
3. Test that ARIA labels are announced by screen reader
4. Check dynamic content uses `aria-live` regions

**Pass Criteria**:
- [ ] ARIA attributes enhance accessibility
- [ ] Labels are descriptive and unique
- [ ] Dynamic regions properly announced
- [ ] Custom components have appropriate roles

---

## Mobile Accessibility

### 9. Mobile and Touch Accessibility

#### **9.1 Touch Target Size (AA)**

**Test ID**: A11Y-017
**Requirement**: Touch targets at least 44px × 44px
**Priority**: High

**Test Steps**:
1. Test portal on mobile devices or browser mobile view
2. Measure touch targets (buttons, links, form controls)
3. Verify adequate spacing between targets
4. Test with assistive touch features enabled

**Pass Criteria**:
- [ ] All touch targets at least 44px × 44px
- [ ] Adequate spacing between adjacent targets
- [ ] Touch targets work with assistive touch
- [ ] Gestures have alternative input methods

---

#### **9.2 Mobile Screen Reader (AA)**

**Test ID**: A11Y-018
**Requirement**: Mobile screen readers fully functional
**Priority**: High

**Test Steps**:
1. Enable VoiceOver (iOS) or TalkBack (Android)
2. Navigate portal using touch gestures
3. Test all major workflows on mobile
4. Verify content scales appropriately

**Mobile Screen Reader Gestures**:
- **Swipe right**: Next element
- **Swipe left**: Previous element
- **Double tap**: Activate element
- **Swipe up/down**: Navigate by headings/links

**Pass Criteria**:
- [ ] All content accessible via mobile screen reader
- [ ] Touch gestures work correctly
- [ ] Content scales without losing functionality
- [ ] Mobile-specific features accessible

---

## Advanced Accessibility Features

### 10. Advanced WCAG Features

#### **10.1 Animation and Motion (AAA)**

**Test ID**: A11Y-019
**Requirement**: Animation can be disabled
**Priority**: Medium

**Test Steps**:
1. Enable "Reduce motion" system preference
2. Navigate portal and verify animations respect setting
3. Check for auto-playing content
4. Test that essential information isn't conveyed only through motion

**Pass Criteria**:
- [ ] Animations respect "reduce motion" preference
- [ ] No auto-playing content or user controls provided
- [ ] Essential information not conveyed only through motion
- [ ] Transitions enhance but don't hinder experience

---

#### **10.2 Context Changes (AA)**

**Test ID**: A11Y-020
**Requirement**: Context changes are predictable
**Priority**: Medium

**Test Steps**:
1. Test all form interactions
2. Verify focus changes are predictable
3. Check that new windows/tabs are announced
4. Test navigation consistency

**Pass Criteria**:
- [ ] Focus changes are logical and predictable
- [ ] New windows clearly announced
- [ ] Navigation behaves consistently
- [ ] Users warned of significant context changes

---

## Testing Documentation

### Test Result Recording

#### **For Each Test**:
- [ ] Test ID
- [ ] Pass/Fail/Not Applicable  
- [ ] Date tested
- [ ] Tester name
- [ ] Browser/assistive technology used
- [ ] Screenshots of issues (if any)
- [ ] Detailed issue description
- [ ] Severity level (Critical/High/Medium/Low)

#### **Issue Severity Levels**:

**Critical**: Prevents access to essential functionality
- Cannot login with screen reader
- Cannot create case with keyboard only
- Color contrast below minimum standards

**High**: Significantly impacts usability
- Difficult navigation with assistive technology
- Missing form labels
- Inadequate focus indicators

**Medium**: Impacts some users' experience  
- Non-descriptive link text
- Missing skip links
- Minor contrast issues

**Low**: Best practice improvements
- Could improve experience
- Enhancement opportunities
- Future consideration items

---

## Accessibility Testing Schedule

### Pre-Development Testing
- [ ] Design mockups reviewed for accessibility
- [ ] Color palettes tested for contrast
- [ ] Wireframes include accessibility considerations

### During Development Testing
- [ ] Weekly accessibility reviews
- [ ] Automated testing integrated into build process
- [ ] Developer accessibility training completed

### Pre-Release Testing
- [ ] Comprehensive manual testing completed
- [ ] Screen reader testing by experienced users
- [ ] Mobile accessibility validation
- [ ] Third-party accessibility audit (recommended)

### Post-Release Monitoring
- [ ] User feedback collection system
- [ ] Regular accessibility audits scheduled
- [ ] Accessibility improvement roadmap maintained

---

## Sign-off and Compliance

### Accessibility Approval Criteria

#### **Must Pass (100%)**:
- All Critical severity issues resolved
- WCAG 2.1 Level AA compliance verified
- Screen reader functionality confirmed
- Keyboard navigation fully functional

#### **Should Pass (90%)**:
- High severity issues resolved
- Mobile accessibility verified
- Color contrast standards met
- Form accessibility confirmed

#### **Enhancement Opportunities**:
- Medium and Low issues documented
- Future improvement roadmap created
- User feedback collection planned

### Legal and Compliance Considerations

#### **Compliance Standards**:
- **Section 508** (US Federal)
- **ADA** (Americans with Disabilities Act)
- **EN 301 549** (European Standard)
- **AODA** (Ontario, Canada)

#### **Documentation Requirements**:
- Accessibility testing results
- Remediation plans for any issues
- User feedback and complaint process
- Regular review and update schedule

### Final Accessibility Sign-off

**Approved by**:
- [ ] Accessibility Testing Lead
- [ ] Legal/Compliance Officer  
- [ ] User Experience Lead
- [ ] Development Team Lead
- [ ] Project Manager

**Date**: ________________

**Notes**: 
_Any conditions, exceptions, or future commitments should be documented here._

---

*This accessibility checklist should be used in conjunction with automated testing tools and should be regularly updated to reflect current WCAG guidelines and organizational requirements.*