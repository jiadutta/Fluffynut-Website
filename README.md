# FluffyNut Website and WordPress CMS

FluffyNut is an animal-welfare website for sharing rescue stories, finding homes
for animals, connecting with volunteers, and supporting animal care through
donations and a marketplace.

**Live website: [FluffyNut](https://fluffynut.infinityfreeapp.com/index.html)**

**Dashboard: [FluffyNut WordPress Admin](https://fluffynut.infinityfreeapp.com/cms/wp-admin/)** (WordPress sign-in required.)

## Features

- Home and About sections introducing the organisation and its work.
- WordPress-powered blogs with featured images and individual article pages.
- Adoption and fostering listings with animal-specific enquiry forms.
- Volunteer registration and contact forms.
- Marketplace listings with optional prices and an external ordering link.
- Donations through a hosted Razorpay page.
- A WordPress dashboard for managing content, availability, and website enquiries.

## Languages and technology

| Layer | Technology | Role |
|---|---|---|
| Public website | HTML, CSS | Page structure, styling, and responsive layouts |
| Browser interactions | Vanilla JavaScript, Fetch API | Loading CMS content, rendering cards, submitting forms, and navigation |
| CMS and CRM | WordPress, PHP | Content editing, public REST APIs, and enquiry management |
| Data storage | MySQL / WordPress database | Content, metadata, users, and private form submissions |
| Media | WordPress Media Library | Featured images and other uploaded content |
| Live hosting | InfinityFree | Public website and WordPress installation |
| Alternative website server | Node.js, Express, CORS middleware | Static serving, runtime configuration, and a WordPress REST proxy |
| Container infrastructure | Docker, Docker Compose | Repository-defined website, WordPress, and MySQL stack |
| External services | Razorpay, Instagram | Hosted donations and marketplace ordering |

## Website architecture

The live website serves the public HTML, CSS, and JavaScript from InfinityFree.
WordPress runs under `/cms` on the same origin. The browser's public
configuration points to that CMS, and JavaScript requests its REST endpoints.

```mermaid
flowchart TD
    Visitor["Visitor browser"]
    Editor["Authorised WordPress dashboard user"]

    subgraph Hosting["InfinityFree hosting"]
        Frontend["Static frontend: HTML, CSS, JavaScript"]
        CMS["WordPress + FluffyNut CMS and CRM plugin /cms"]
        Database["WordPress MySQL database"]
        Media["WordPress media uploads"]
    end

    Visitor -->|"Load pages and assets"| Frontend
    Visitor -->|"Fetch content and submit forms via REST"| CMS
    Editor -->|"Edit content and review enquiries"| CMS
    CMS <--> Database
    CMS -->|"Manage uploaded media"| Media
    Visitor -->|"Load featured images"| Media
    Visitor -->|"Donate Now"| Razorpay["Hosted Razorpay donation page"]
    Visitor -->|"Marketplace Order Now"| Instagram["FluffyNut Instagram"]
```

### 1. Content is managed in WordPress

The custom PHP plugin registers the content types used by the website:

| Dashboard section | Content type | Purpose |
|---|---|---|
| Blogs | `blog` | Public articles with titles, body text, excerpts, and featured images |
| Pets for Adoption/Fostering | `fluffy_animal` | Animal profiles and availability |
| Marketplace Items | `fluffy_market_item` | Item descriptions, featured images, optional prices, and availability |
| Website Enquiries | `fluffy_enquiry` | Private Contact, Volunteer, and Adoption/Fostering submissions |

These records use WordPress's existing posts and metadata storage; the plugin
does not create separate CRM database tables.

For animal and marketplace lists, the plugin filters public REST queries to
records marked **Available**. Mark animals **Adopted** or **Fostered**, and items
**Sold out**, to remove them from those public lists.

### 2. JavaScript turns CMS responses into website content

The frontend reads the public CMS URL from `window.FLUFFYNUT_WORDPRESS_URL`.
On the live site this is `/cms`; pages load `/config.js` and also include a
`/cms` fallback.

JavaScript requests JSON through the WordPress REST API, then builds blog,
animal, and marketplace cards in the page. List requests use `_embed` to include
featured-image information. Blog cards link to individual article pages.

Public content routes, relative to `/cms/wp-json`:

| Method | Route | Used for |
|---|---|---|
| GET | `/wp/v2/blog` | Blog listings |
| GET | `/wp/v2/blog/<id>` | Individual articles |
| GET | `/wp/v2/fluffy_animal` | Available adoption and fostering profiles |
| GET | `/wp/v2/fluffy_market_item` | Available marketplace items |

### 3. Forms become private CRM enquiries

Contact, volunteer, and adoption/fostering forms send JSON to custom plugin
endpoints:

| Method | Route relative to `/cms/wp-json` | Submission |
|---|---|---|
| POST | `/fluffynut/v1/contact` | Name, email, and message |
| POST | `/fluffynut/v1/volunteer` | Name, email, phone, and skills |
| POST | `/fluffynut/v1/adoption` | Name, email, phone, and selected animal |

The PHP handler validates required fields, sanitises submitted values, and
saves a private `fluffy_enquiry` record with its associated metadata. The
frontend displays the API response to the visitor.

Authorised WordPress dashboard users can review submissions under
**Website Enquiries**. This content type is not exposed through the public
WordPress REST API. Form persistence belongs to WordPress, not to a separate
Node.js-to-MySQL form service.

### 4. Donations and ordering use external services

**Donate Now** opens the hosted Razorpay donation page. Marketplace **Order Now**
links open FluffyNut's Instagram page. The repository does not implement its own
payment processor, shopping cart, or checkout.

## Node.js server and repository infrastructure

The repository also includes an alternative Express website server. It serves
the frontend files, provides `/config.js`, proxies `/wp-json` requests to the
configured WordPress installation, and exposes `/api/health` for CMS
reachability checks.

`PUBLIC_WORDPRESS_URL` controls the browser-facing CMS address, while
`CMS_INTERNAL_URL` controls server-to-server WordPress access. These roles can
be different when WordPress is behind a proxy or container network.

The Docker Compose definition combines this website server with WordPress and
MySQL, using persistent volumes for database and WordPress content. A
must-use-plugin loader enables the custom CMS plugin in that stack.

This infrastructure is distinct from the live InfinityFree arrangement shown
above: the live frontend points directly to `/cms` and does not require the
Express server between the browser and WordPress.

## Project structure

```text
frontend/
  index.html                Home and About sections
  blog.html                 Blog listing
  blogpost.html             Individual blog article
  getinvolved.html          Adoption, fostering, volunteering, and donation links
  marketplace.html          Marketplace listings
  contact.html              Contact form
  script.js                 Shared navigation and CMS content loading
  *.css                     Website styles
  images/                   Static website imagery
backend/
  server.js                 Alternative Express server, configuration, and REST proxy
  package.json              Node.js dependencies
  wordpress-plugin/
    fluffynut-crm/
      fluffynut-crm.php      Content types, metadata, REST routes, and enquiry storage
deploy/
  mu-plugins/
    fluffynut-crm-loader.php Plugin loader for the Compose stack
scripts/                    Supporting development utilities
Dockerfile                  Website server container definition
compose.yaml                Website, WordPress, MySQL, and persistent volumes
.env.example                Configuration template, without production credentials
```

WordPress core, database exports, production credentials, and dependency trees
are intentionally excluded from this source repository.
