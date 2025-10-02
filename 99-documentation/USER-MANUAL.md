# ServiceNow Engagement Center - User Manual

## Table of Contents

1. [Getting Started](#getting-started)
2. [Portal Navigation](#portal-navigation)
3. [Case Management](#case-management)
4. [Knowledge Base](#knowledge-base)
5. [Dashboard and Analytics](#dashboard-and-analytics)
6. [User Profile Management](#user-profile-management)
7. [Mobile Access](#mobile-access)
8. [Troubleshooting](#troubleshooting)
9. [FAQ](#frequently-asked-questions)

## Getting Started

### Overview

The ServiceNow Engagement Center is your comprehensive portal for customer service operations. Whether you're a customer service agent, manager, or customer, this portal provides all the tools you need to efficiently manage and resolve service requests.

### System Requirements

**Supported Browsers**:
- Google Chrome 80+ (Recommended)
- Mozilla Firefox 75+
- Safari 13+
- Microsoft Edge 80+ (Chromium-based)

**Screen Resolution**: Minimum 1024x768, optimized for 1920x1080
**Internet Connection**: Broadband connection recommended
**JavaScript**: Must be enabled
**Cookies**: Must be enabled for authentication

### Accessing the Portal

1. **Portal URL**: Navigate to `https://[your-instance].service-now.com/customer_engagement_portal`
2. **Login**: Use your ServiceNow credentials
3. **First-Time Setup**: Complete your profile setup if prompted
4. **Browser Bookmarking**: Save the portal URL for quick access

### User Roles and Permissions

The portal supports different user types with specific capabilities:

#### Customer Service Agent
- View and manage assigned cases
- Create new cases for customers
- Search and browse knowledge base
- Access personal dashboard and metrics
- Update case status and add work notes

#### Customer Service Manager
- All agent capabilities
- View team performance dashboards
- Manage team case assignments
- Approve knowledge articles
- Access advanced reporting features
- Bulk case operations

#### Customer (Portal User)
- View their own cases
- Create new service requests
- Search knowledge base for self-service
- Update case information
- Communicate with support agents

#### Knowledge Manager
- Create and edit knowledge articles
- Manage article approval workflow
- Organize knowledge categories
- Monitor article usage analytics
- Maintain article accuracy and relevance

## Portal Navigation

### Main Navigation Menu

The portal features a responsive navigation menu accessible from any page:

#### Desktop Navigation
Located in the header, the main menu includes:
- **Home**: Portal dashboard and overview
- **My Cases**: Case management interface
- **Knowledge Base**: Article search and browsing
- **Create Case**: Quick case creation form
- **Dashboard** (Managers): Team performance metrics
- **Profile**: Personal settings and preferences

#### Mobile Navigation
On mobile devices, access the menu via the hamburger icon (☰):
- Tap the menu icon to expand navigation options
- All desktop features available in mobile-friendly format
- Swipe gestures supported for navigation

### Breadcrumb Navigation

Navigate efficiently using breadcrumb trails:
```
Home > My Cases > Case Details > Case CS0001234
```
- Click any breadcrumb level to navigate back
- Shows your current location in the portal
- Available on all pages except the home page

### Quick Actions Sidebar

Access common actions from the sidebar:
- **Create Case**: Open case creation form
- **Quick Search**: Search across cases and knowledge
- **Recent Items**: Access recently viewed cases/articles
- **Favorites**: Access bookmarked items

## Case Management

### Viewing Cases

#### Case List View
The default view displays cases in a tabular format:

**Columns Displayed**:
- **Case Number**: Unique case identifier (e.g., CS0001234)
- **Summary**: Short description of the issue
- **Status**: Current case state (New, In Progress, Resolved, Closed)
- **Priority**: Case priority level (Low, Medium, High, Critical)
- **Created**: Date and time case was opened
- **Assigned To**: Currently assigned agent
- **Last Updated**: Most recent activity timestamp

**Sorting and Filtering**:
- Click column headers to sort
- Use filter dropdowns for Status, Priority, Assignment
- Search bar for text-based filtering
- Date range filters for created/updated dates

#### Alternative View Modes

**Grid View**: 
- Card-based layout showing case details
- Better for visual browsing
- Displays case thumbnails and key metrics
- Switch using the view toggle buttons

**Kanban Board**:
- Drag-and-drop case management
- Columns represent case states
- Visual workflow management
- Drag cases between columns to update status

### Creating Cases

#### Quick Case Creation
1. Click **"Create Case"** from main menu or sidebar
2. Fill in required information:
   - **Caller**: Customer requesting service
   - **Short Description**: Brief summary of the issue
   - **Category**: Type of service request
   - **Priority**: Urgency level
   - **Description**: Detailed problem description

3. **Optional Fields**:
   - **Assignment Group**: Specific team to handle case
   - **Assigned To**: Specific agent
   - **Due Date**: Expected resolution date
   - **Tags**: Keywords for categorization

4. Click **"Submit"** to create the case

#### Advanced Case Creation
Access advanced options by clicking **"Advanced Options"**:
- **Related Items**: Link to existing cases or articles
- **Attachments**: Upload relevant files
- **Custom Fields**: Organization-specific fields
- **Approval Requirements**: Cases requiring manager approval

### Case Details and Updates

#### Viewing Case Details
Click any case number to access the detailed view:

**Information Tabs**:
- **Overview**: Case summary and current status
- **Description**: Full problem description and resolution
- **Activity**: Timeline of all case activities
- **Attachments**: Related files and documents
- **Related Records**: Linked cases, articles, or other items

#### Updating Cases
Agents and managers can update case information:

1. **Status Updates**:
   - Change case state using the status dropdown
   - Add work notes explaining actions taken
   - Update resolution information when closing

2. **Assignment Changes**:
   - Reassign to different agents or groups
   - Add yourself to case watch list
   - Transfer ownership with notes

3. **Priority Adjustments**:
   - Escalate or de-escalate based on business impact
   - Document reasoning for priority changes
   - Automatic notifications for priority changes

#### Case Communication
Communicate with customers and team members:

**Work Notes** (Internal):
- Add internal comments visible only to agents
- Document troubleshooting steps
- Coordinate with team members

**Customer Updates**:
- Send updates visible to customers
- Request additional information
- Provide status updates and resolutions

### Bulk Case Operations

Managers and authorized agents can perform bulk operations:

1. **Select Cases**: Check boxes next to case numbers
2. **Choose Action**: Select from available bulk actions:
   - **Bulk Assignment**: Assign multiple cases to agent/group
   - **Bulk Status Update**: Change status of multiple cases
   - **Bulk Priority Change**: Adjust priority levels
   - **Export to Excel**: Download case data for analysis

3. **Confirm Changes**: Review and confirm bulk operation
4. **Monitor Progress**: View operation status and results

### Case Analytics

Access case-related analytics and reporting:

#### Personal Metrics (Agents)
- Cases assigned to you
- Cases resolved this week/month
- Average resolution time
- Customer satisfaction scores

#### Team Metrics (Managers)
- Team performance dashboard
- SLA compliance rates
- Case volume trends
- Agent productivity metrics

## Knowledge Base

### Searching Knowledge Articles

#### Basic Search
1. **Search Box**: Enter keywords in the search field
2. **Search Results**: Articles ranked by relevance
3. **Quick Preview**: Hover over results for content preview
4. **Full Article**: Click title to view complete article

#### Advanced Search Options
- **Category Filter**: Browse by article categories
- **Date Filter**: Find recently updated articles
- **Rating Filter**: Show highly-rated articles only
- **Language**: Multi-language support where available

#### Search Tips
- Use specific keywords for better results
- Include error messages in quotes for exact matches
- Try synonyms if initial search doesn't find results
- Use category browsing for exploratory searches

### Browsing Knowledge Categories

Navigate knowledge by category:

1. **Main Categories**: Click category names to browse
2. **Subcategories**: Drill down to specific topics
3. **Article Lists**: View all articles in a category
4. **Related Categories**: Find similar topics

**Common Categories**:
- **Getting Started**: Basic how-to guides
- **Troubleshooting**: Problem resolution steps
- **Frequently Asked Questions**: Common questions and answers
- **Procedures**: Step-by-step process guides
- **Best Practices**: Recommended approaches

### Article Features

#### Article Content
Knowledge articles include:
- **Title**: Clear, descriptive article name
- **Summary**: Brief overview of content
- **Content**: Detailed instructions or information
- **Attachments**: Related files, screenshots, videos
- **Tags**: Keywords for easier discovery
- **Related Articles**: Links to similar content

#### Article Interactions
- **Rating**: Rate articles (1-5 stars) for quality
- **Comments**: Add feedback or suggestions
- **Share**: Copy link to share with others
- **Print**: Generate printer-friendly version
- **Bookmark**: Save articles to your favorites

#### Article History
- **Version History**: View article revision history
- **Last Updated**: See when article was last modified
- **Author Information**: Contact article creators
- **Usage Statistics**: View how often article is accessed

### Creating Knowledge Articles (Authorized Users)

#### Article Creation Process
1. Click **"Create Article"** (if authorized)
2. **Select Template**: Choose appropriate article type
3. **Fill Content**:
   - Title and short description
   - Detailed content with formatting
   - Categories and tags
   - Related articles and attachments

4. **Preview**: Review article before submission
5. **Submit for Approval**: Send to knowledge managers for review

#### Content Guidelines
- **Clear Titles**: Use descriptive, searchable titles
- **Structured Content**: Use headers, bullet points, numbered lists
- **Screenshots**: Include relevant images where helpful
- **Step-by-Step**: Break complex procedures into steps
- **Keywords**: Include relevant search terms naturally

## Dashboard and Analytics

### Personal Dashboard (All Users)

Access your personal dashboard from the Home page:

#### Key Metrics Display
- **My Open Cases**: Current cases assigned to you
- **Recent Activity**: Latest case updates and comments
- **Knowledge Usage**: Articles you've viewed and created
- **Performance Summary**: Personal metrics and achievements

#### Quick Actions Panel
- **Create Case**: Fast case creation
- **Search Knowledge**: Quick knowledge search
- **View Calendar**: Upcoming deadlines and appointments
- **Recent Items**: Recently accessed cases and articles

### Team Dashboard (Managers)

Managers have access to additional analytics:

#### Team Performance Metrics
- **Case Volume**: Number of cases by status
- **Resolution Times**: Average time to resolve cases
- **SLA Compliance**: Percentage meeting service level agreements
- **Customer Satisfaction**: Average ratings and feedback

#### Workload Distribution
- **Agent Assignments**: Cases per team member
- **Queue Status**: Unassigned cases awaiting assignment
- **Priority Distribution**: Cases by priority level
- **Escalation Tracking**: Cases approaching or exceeding SLAs

### Custom Reports

Create and view custom reports:

1. **Report Builder**: Create custom analytics
2. **Scheduled Reports**: Automatically generated reports
3. **Export Options**: Download reports in various formats
4. **Sharing**: Share reports with team members

## User Profile Management

### Accessing Profile Settings

1. Click your name or avatar in the top-right corner
2. Select **"Profile"** from the dropdown menu
3. Navigate between different profile sections

### Profile Information

#### Personal Information
- **Name**: Display name shown to other users
- **Email**: Primary email address for notifications
- **Phone**: Contact number for urgent communications
- **Time Zone**: Used for scheduling and timestamps
- **Language**: Portal interface language preference

#### Notification Preferences
Configure how you receive updates:

- **Email Notifications**: Case assignments, updates, escalations
- **In-App Notifications**: Portal-based notification system
- **Mobile Notifications**: Push notifications for mobile app
- **Frequency**: Immediate, daily digest, or weekly summary

#### Security Settings
- **Password**: Change your password
- **Two-Factor Authentication**: Enable MFA for enhanced security
- **Login History**: Review recent login activity
- **Active Sessions**: Manage active browser sessions

### Customization Options

#### Portal Preferences
- **Home Page Layout**: Customize dashboard widgets
- **Case List View**: Default view mode and columns
- **Theme**: Choose from available color schemes
- **Language**: Interface language selection

#### Accessibility Options
- **High Contrast**: Enhanced visibility options
- **Font Size**: Adjust text size for readability
- **Screen Reader**: Compatibility settings
- **Keyboard Navigation**: Enhanced keyboard shortcuts

## Mobile Access

### Mobile Web Portal

Access the portal on mobile devices:

1. **Responsive Design**: Automatically adapts to screen size
2. **Touch-Friendly**: Optimized for touch interactions
3. **Offline Capability**: Basic functionality without internet
4. **Performance**: Optimized for mobile data connections

#### Mobile Navigation
- **Hamburger Menu**: Tap ☰ to access all features
- **Swipe Gestures**: Navigate between screens
- **Pull to Refresh**: Update content with pull gesture
- **Bottom Navigation**: Quick access to main functions

#### Mobile-Optimized Features
- **Case Creation**: Simplified form for mobile input
- **Voice Search**: Voice-to-text for knowledge search
- **Photo Attachments**: Camera integration for case documentation
- **GPS Location**: Location services for field support

### Mobile App (If Available)

Download the dedicated mobile app for enhanced functionality:

#### App Features
- **Push Notifications**: Real-time alerts
- **Offline Mode**: Work without internet connection
- **Biometric Login**: Fingerprint/face recognition
- **Native Integration**: Camera, contacts, and calendar access

#### App Installation
1. **iOS**: Download from Apple App Store
2. **Android**: Download from Google Play Store
3. **Setup**: Login with ServiceNow credentials
4. **Configuration**: Set notification preferences

## Troubleshooting

### Common Issues and Solutions

#### Login Problems

**Issue**: Cannot access portal
**Solutions**:
1. Check username and password spelling
2. Verify Caps Lock is off
3. Clear browser cache and cookies
4. Try incognito/private browsing mode
5. Contact IT support if still unable to access

**Issue**: Portal loads but shows errors
**Solutions**:
1. Refresh the page (F5 or Ctrl+R)
2. Check internet connection stability
3. Disable browser extensions temporarily
4. Try different browser
5. Report persistent errors to support

#### Performance Issues

**Issue**: Slow page loading
**Solutions**:
1. Check internet connection speed
2. Close unnecessary browser tabs
3. Clear browser cache
4. Disable browser extensions
5. Try using incognito/private mode

**Issue**: Features not working properly
**Solutions**:
1. Ensure JavaScript is enabled
2. Update browser to latest version
3. Check for browser compatibility
4. Disable ad blockers or security software
5. Contact technical support for assistance

#### Data and Display Issues

**Issue**: Missing cases or information
**Solutions**:
1. Check applied filters and search criteria
2. Verify date range selections
3. Refresh page or clear cache
4. Check user permissions with administrator
5. Report data inconsistencies to support

**Issue**: Formatting or display problems
**Solutions**:
1. Check browser zoom level (should be 100%)
2. Try different screen resolution
3. Update browser to latest version
4. Clear browser cache and cookies
5. Test with different browser

### Error Messages

#### Common Error Messages and Meanings

**"Access Denied"**:
- You don't have permission to view this content
- Contact administrator to verify role assignments
- May need additional permissions for specific features

**"Session Expired"**:
- Your login session has timed out
- Click login link to authenticate again
- Check "Remember Me" for longer sessions

**"Service Unavailable"**:
- System maintenance in progress
- Temporary server issues
- Try again in a few minutes or contact support

**"Invalid Request"**:
- Form data may be incomplete or invalid
- Check required fields are filled
- Refresh page and try again

### Getting Help

#### Self-Service Options
1. **Knowledge Base**: Search for solution articles
2. **FAQ Section**: Check frequently asked questions
3. **Video Tutorials**: Watch how-to videos
4. **User Community**: Connect with other users

#### Support Contacts
- **Technical Issues**: IT Service Desk
- **Training**: User Training Team
- **Account Issues**: System Administrator
- **Emergency Support**: [Emergency Contact Number]

#### Reporting Issues
When reporting problems, include:
1. **Description**: What you were trying to do
2. **Error Messages**: Exact error text or screenshots
3. **Browser**: Browser name and version
4. **Steps**: What you did before the problem occurred
5. **Screenshots**: Visual evidence of the issue

## Frequently Asked Questions

### General Portal Questions

**Q: How do I bookmark the portal for easy access?**
A: Add `https://[your-instance].service-now.com/customer_engagement_portal` to your browser bookmarks. You can also create a desktop shortcut.

**Q: Can I access the portal from my mobile phone?**
A: Yes, the portal is fully responsive and works on mobile browsers. A dedicated mobile app may also be available.

**Q: How often is the portal updated?**
A: The portal is continuously updated. Major updates are typically deployed during scheduled maintenance windows with advance notice.

**Q: Who can see my cases and information?**
A: Only authorized personnel with appropriate roles can view your cases. Customer service agents, managers, and system administrators have access based on their job functions.

### Case Management Questions

**Q: How are case numbers generated?**
A: Case numbers are automatically generated using the format CS followed by a unique number (e.g., CS0001234). You cannot modify case numbers.

**Q: Can I assign a case to multiple people?**
A: Cases can be assigned to one person at a time, but you can assign to a group. Multiple people can watch or collaborate on cases.

**Q: What happens when I close a case?**
A: Closed cases are archived but remain accessible for reference. Customers receive notification when their cases are closed with resolution details.

**Q: How do I escalate an urgent case?**
A: Change the priority to "High" or "Critical" and add work notes explaining the escalation reason. Managers are automatically notified of high-priority cases.

### Knowledge Base Questions

**Q: How do I find the right knowledge article?**
A: Use specific keywords, browse categories, or use advanced search filters. Rate articles to help improve search relevance.

**Q: Can I suggest improvements to articles?**
A: Yes, use the comment feature to suggest improvements or contact the article author directly. Knowledge managers review all feedback.

**Q: How current is the knowledge base information?**
A: Articles are regularly reviewed and updated. Check the "Last Updated" date on each article for freshness information.

**Q: Can I create my own knowledge articles?**
A: If you have the appropriate role, yes. Contact your administrator to request knowledge contributor permissions.

### Technical Questions

**Q: What browsers are supported?**
A: Chrome 80+, Firefox 75+, Safari 13+, and Edge 80+ (Chromium-based) are fully supported. Internet Explorer is not supported.

**Q: Do I need special software installed?**
A: No additional software is required. The portal runs entirely in your web browser with JavaScript enabled.

**Q: How do I report a bug or technical issue?**
A: Use the "Contact Support" feature or email the IT Service Desk with detailed information about the problem including screenshots.

**Q: Is my data secure in the portal?**
A: Yes, the portal uses enterprise-grade security including encryption, role-based access controls, and audit logging to protect your information.

### Account and Access Questions

**Q: How do I reset my password?**
A: Use the "Forgot Password" link on the login page or contact your system administrator for assistance.

**Q: Can I change my notification preferences?**
A: Yes, access your Profile settings to customize email notifications, frequency, and communication preferences.

**Q: What if I need access to additional features?**
A: Contact your system administrator or manager to request additional roles or permissions based on your job requirements.

**Q: How long do I stay logged in?**
A: Sessions typically last 8-12 hours of inactivity. Check "Remember Me" during login for extended sessions, or enable automatic login if available.

### Integration Questions

**Q: Can I export case data to Excel?**
A: Yes, use the bulk operations feature to export case lists, or use the reporting features for detailed analytics exports.

**Q: Does the portal integrate with email?**
A: Yes, you'll receive email notifications for case updates, and you may be able to update cases by replying to notification emails.

**Q: Can I link cases to external systems?**
A: Integration capabilities depend on your organization's configuration. Contact your administrator about available integrations.

**Q: Is there an API for custom integrations?**
A: Yes, ServiceNow provides REST APIs for custom integrations. Contact your development team or administrator for API documentation.

---

**Manual Version**: 1.0  
**Last Updated**: [Current Date]  
**Document Owner**: User Experience Team  
**Review Cycle**: Semi-Annual  
**Feedback**: Submit suggestions through the portal feedback feature