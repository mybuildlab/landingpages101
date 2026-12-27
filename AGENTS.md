# AGENTS.md

## 1. Project Objective

Build a reusable Landing Page Builder application that allows users to create, customize, manage and publish professional landing pages for multiple products without writing code for each landing page.

The application should be modular, scalable, maintainable and easy to extend.

## 2. Technology Stack

- Framework: Next.js with App Router
- Frontend: React
- Language: JavaScript and JSX only
- Backend: Next.js API Route Handlers
- Database: PostgreSQL
- Database Driver: `pg`
- Styling: Pure CSS
- Package Manager: npm
- Authentication: Secure server-side session-based authentication

## 3. Mandatory Development Rules

- Do not use TypeScript.
- Do not create `.ts` or `.tsx` files.
- Use `.jsx` for React pages and components.
- Use `.js` for backend, API, configuration and utility files.
- Do not use Tailwind CSS.
- Do not use Bootstrap or other CSS frameworks.
- Avoid inline CSS.
- Maintain centralized CSS files.
- Do not use Prisma, Drizzle or any ORM.
- Use PostgreSQL with parameterized SQL queries.
- Do not introduce unnecessary third-party dependencies.
- Maintain a clear separation between frontend, API, business logic and database operations.
- Do not hardcode credentials, URLs, configuration values or database connection details.

## 4. Project Folder Structure

```text
project-root/
│
├── AGENTS.md
├── README.md
├── package.json
├── next.config.mjs
├── .env.local
├── .env.example
├── .gitignore
│
├── app/
│   ├── layout.jsx
│   ├── page.jsx
│   ├── globals.css
│   │
│   ├── (auth)/
│   │   └── login/
│   │       └── page.jsx
│   │
│   ├── (admin)/
│   │   ├── layout.jsx
│   │   ├── dashboard/
│   │   │   └── page.jsx
│   │   ├── products/
│   │   │   ├── page.jsx
│   │   │   └── [id]/
│   │   │       └── page.jsx
│   │   ├── landing-pages/
│   │   │   ├── page.jsx
│   │   │   └── [id]/
│   │   │       └── page.jsx
│   │   ├── templates/
│   │   │   └── page.jsx
│   │   ├── media/
│   │   │   └── page.jsx
│   │   └── settings/
│   │       └── page.jsx
│   │
│   ├── (public)/
│   │   └── p/
│   │       └── [slug]/
│   │           └── page.jsx
│   │
│   └── api/
│       ├── auth/
│       ├── products/
│       │   ├── route.js
│       │   └── [id]/
│       │       └── route.js
│       ├── landing-pages/
│       ├── sections/
│       ├── templates/
│       ├── media/
│       ├── publish/
│       ├── leads/
│       └── analytics/
│
├── components/
│   ├── common/
│   ├── layout/
│   ├── forms/
│   ├── editor/
│   ├── sections/
│   └── preview/
│
├── services/
│   ├── auth.service.js
│   ├── product.service.js
│   ├── landingPage.service.js
│   ├── template.service.js
│   ├── publishing.service.js
│   └── lead.service.js
│
├── repositories/
│   ├── product.repository.js
│   ├── landingPage.repository.js
│   └── template.repository.js
│
├── lib/
│   ├── db.js
│   ├── auth.js
│   ├── validation.js
│   ├── apiResponse.js
│   └── constants.js
│
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── schema.sql
│
├── styles/
│   ├── variables.css
│   ├── layout.css
│   ├── components.css
│   ├── forms.css
│   ├── tables.css
│   ├── editor.css
│   └── responsive.css
│
├── public/
│   ├── images/
│   ├── icons/
│   └── templates/
│
├── tests/
└── logs/
```

Use the Next.js App Router convention. All routable frontend pages must be maintained under `app/` and all REST API endpoints under `app/api/`. Do not create a competing Pages Router directory.

## 5. Application Architecture

Maintain the following architecture:

```text
React Pages and Components
            ↓
       REST APIs
            ↓
     Business Services
            ↓
       Repositories
            ↓
    PostgreSQL Database
```

- Frontend components must not directly access the database.
- API Route Handlers must handle authentication, authorization, request validation and responses.
- Business logic must reside in the services layer.
- SQL queries must reside in the repositories layer.
- Database connections must be managed centrally.
- Shared logic must not be duplicated.

## 6. Database Standards

- Use PostgreSQL connection pooling.
- Maintain a single database configuration file: `lib/db.js`.
- Use UUIDs as primary keys.
- Use human-readable business reference numbers where applicable.
- Use snake_case for database tables and columns.
- Use JSONB for configurable landing page content and section properties.
- Maintain database migrations for every schema change.
- Use transactions for operations involving multiple related records.
- Create appropriate indexes, foreign keys and unique constraints.
- Never perform destructive schema changes without explicit approval.

All applicable business tables should contain:

- `id`
- `record_status`
- `created_at`
- `created_by`
- `updated_at`
- `updated_by`

Use soft deletion wherever applicable.

## 7. Core Application Modules

### 7.1 Authentication

- Admin login
- Secure session management
- Protected administrative routes
- Logout
- Password hashing
- Server-side authorization

### 7.2 Product Management

- Create product
- Edit product
- View product
- Archive product
- Product name and description
- Product logo
- Product website
- Brand colors
- Brand settings

A product can have multiple landing pages.

### 7.3 Landing Page Management

- Create landing page
- Edit landing page
- Duplicate landing page
- Preview landing page
- Publish landing page
- Unpublish landing page
- Archive landing page
- Unique URL slug
- Product association
- SEO configuration
- Page-level theme configuration

Maintain the following publication statuses:

- Draft
- Published
- Unpublished

Archival must be managed separately through record status.

### 7.4 Landing Page Editor

Build a section-based landing page editor.

The editor should support:

- Add section
- Remove section
- Duplicate section
- Reorder sections
- Enable or disable sections
- Edit section content
- Configure section appearance
- Desktop preview
- Tablet preview
- Mobile preview
- Save as draft
- Publish changes

Start with a structured section-based editor. Do not build a complex free-form website editor in the initial phase.

### 7.5 Supported Landing Page Sections

- Navigation header
- Hero section
- Product introduction
- Features
- Benefits
- Problem statement
- Solution overview
- How it works
- Product screenshots
- Product video
- Statistics
- Customer logos
- Testimonials
- Pricing plans
- Feature comparison
- Frequently asked questions
- Call to action
- Lead capture form
- Contact form
- Footer
- Custom text section
- Image and text section

Each section must be implemented as a reusable React component.

### 7.6 Template Management

- Predefined landing page templates
- Create custom templates
- Duplicate templates
- Preview templates
- Apply templates to new landing pages
- Save an existing landing page as a template

Templates must be data-driven and must not require a separate hardcoded page for every template.

### 7.7 Theme and Branding

Support configurable:

- Primary color
- Secondary color
- Accent color
- Background color
- Text color
- Heading font
- Body font
- Font sizes
- Button styles
- Border radius
- Section spacing
- Content width
- Light and dark themes

Use CSS custom properties for dynamic theme configuration.

### 7.8 Media Management

- Upload images
- Upload product logos
- Manage product screenshots
- Manage media metadata
- Image alternative text
- Reuse existing media
- Validate file types and sizes

Keep media storage implementation separate from the business logic so external object storage can be introduced later.

### 7.9 SEO Management

Each landing page should support:

- SEO title
- Meta description
- Canonical URL
- Open Graph title
- Open Graph description
- Open Graph image
- Search engine indexing configuration
- Structured data where applicable
- Sitemap generation
- Robots configuration

### 7.10 Lead Management

- Capture leads from landing page forms
- Associate leads with products and landing pages
- Capture name, email, company and message
- Record UTM parameters
- Record submission timestamp
- View and search leads
- Export leads to CSV
- Support configurable consent fields
- Prevent spam and duplicate submissions where applicable

### 7.11 Analytics

Support basic analytics:

- Page views
- Landing page traffic
- CTA clicks
- Form submissions
- Conversion rate
- Traffic source
- UTM campaign tracking

Collect only necessary information and avoid unnecessary personal data collection.

## 8. Landing Page Data Model

Maintain the following primary entities:

- `users`
- `products`
- `product_brand_settings`
- `landing_pages`
- `landing_page_sections`
- `landing_page_versions`
- `landing_page_templates`
- `template_sections`
- `media_assets`
- `leads`
- `analytics_events`
- `audit_logs`
- `application_settings`

Relationship hierarchy:

```text
Product
  └── Landing Pages
        ├── Page Settings
        ├── Theme
        ├── SEO Settings
        ├── Sections
        ├── Versions
        ├── Leads
        └── Analytics
```

Each landing page section should have:

- Section ID
- Landing page ID
- Section type
- Section name
- Display order
- Content configuration (JSONB)
- Style configuration (JSONB)
- Visibility status
- Record status

Use a centralized section registry to map section types to their corresponding React components and validation schemas.

## 9. Publishing Architecture

- Public landing pages must render dynamically from stored configuration.
- Do not generate a separate JSX file for every landing page.
- Maintain draft content separately from published content.
- Publishing must create an immutable content snapshot.
- Editing a published page must not automatically change the live website.
- Public routes must only render published versions.
- Provide the ability to restore an earlier published version.
- Unpublished pages must not be publicly accessible.
- Support custom domains in a future phase.

Example URLs:

```text
/p/omnidew
/p/omnidew-ar-automation
/p/nevim
/p/nevim-product-management
```

## 10. API Development Standards

Use REST-based API endpoints.

- GET: Retrieve records
- POST: Create records
- PATCH: Update records
- DELETE: Soft-delete records

Standard success response:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Standard error response:

```json
{
  "success": false,
  "message": "Operation failed",
  "code": "VALIDATION_ERROR"
}
```

All APIs must:

- Validate request parameters.
- Validate request body.
- Enforce authentication and authorization where required.
- Return appropriate HTTP status codes.
- Implement centralized error handling.
- Support pagination, search and filtering where applicable.
- Never expose database credentials or internal error stack traces.

## 11. UI and CSS Standards

- Maintain a clean, modern and professional SaaS interface.
- Use centralized CSS variables.
- Maintain consistent typography, colors and spacing.
- Use reusable buttons, inputs, modals, tables and cards.
- Avoid unnecessary animations.
- Ensure responsive layouts.
- Support keyboard navigation.
- Follow accessibility best practices.
- Provide loading, empty, success and error states.
- Maintain consistent confirmation dialogs.
- Ensure landing page styles do not interfere with administrative interface styles.

## 12. Security Standards

- Store secrets in environment variables.
- Never commit `.env.local`.
- Use parameterized SQL queries.
- Protect administrative routes and APIs.
- Validate and sanitize user-generated content.
- Prevent SQL injection, XSS and CSRF.
- Do not execute arbitrary JavaScript entered through the editor.
- Restrict uploaded file types and sizes.
- Implement rate limiting on login and public form submission APIs.
- Do not expose draft landing pages through public APIs.
- Do not store sensitive information in application logs.

## 13. Logging and Audit

Maintain audit records for important operations:

- Product creation and modification
- Landing page creation
- Landing page modification
- Template changes
- Page publishing
- Page unpublishing
- Version restoration
- Record archival
- Authentication events

Application logs should include timestamp, operation, reference ID, status and error details where applicable.

## 14. AI Agent Development Instructions

Before implementing any feature:

1. Review AGENTS.md.
2. Understand the existing application architecture.
3. Review relevant existing files.
4. Reuse existing components, services and utilities.
5. Identify database and API changes required.
6. Implement only the requested functionality.
7. Test the implemented functionality.
8. Verify that existing functionality is not broken.
9. Report completed changes and remaining issues.

The coding agent must not:

- Change the technology stack.
- Introduce TypeScript or Tailwind CSS.
- Introduce an ORM.
- Rewrite unrelated modules.
- Remove existing functionality without approval.
- Modify unrelated database tables.
- Introduce duplicate components or services.
- Install unnecessary dependencies.
- Assume requirements for major business decisions.
- Mark functionality as completed without verification.

When requirements are unclear, use existing project conventions and document any reasonable assumptions.

## 15. Testing Standards

Test the following wherever applicable:

- Database operations
- API validation
- Authentication
- Authorization
- Create, read, update and archive operations
- Landing page editor
- Section configuration
- Draft and published content separation
- Publishing and unpublishing
- Responsive rendering
- Lead form submissions
- Error handling
- Regression scenarios

Run available linting, tests and production build checks after significant changes.

## 16. Development Roadmap

### Phase 1 — Foundation

- Project initialization
- Database connection
- Database migrations
- Authentication
- Admin layout
- Dashboard
- Common UI components

### Phase 2 — Core Management

- Product management
- Brand settings
- Landing page management
- Section registry
- Template management

### Phase 3 — Landing Page Builder

- Section-based editor
- Section configuration
- Section reordering
- Theme configuration
- Responsive preview
- Reusable landing page sections

### Phase 4 — Publishing

- Dynamic public rendering
- Draft and published versions
- Publish and unpublish
- Version history
- SEO configuration

### Phase 5 — Marketing

- Lead capture forms
- Lead management
- Analytics
- UTM tracking
- CSV export

### Phase 6 — Future Enhancements

- AI-generated landing page content
- AI-generated landing page layouts
- Custom domains
- A/B testing
- Multi-language landing pages
- CRM integration
- Multi-user access
- Email marketing integration
- Website export

Do not implement future-phase functionality unless explicitly requested.

## 17. Definition of Done

A feature is considered completed only when:

- Frontend functionality is implemented.
- Required APIs are implemented.
- Database changes are implemented.
- Server-side validation is implemented.
- Error handling is implemented.
- Security requirements are satisfied.
- Functionality has been tested.
- Existing functionality remains operational.
- No new linting or build errors are introduced.
- Relevant documentation is updated.
- After every application change, add a dated entry to `summary.md` describing what changed and any relevant verification. Keep the newest entry at the top and never include secrets.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
