# Ashirwad Enterprises — website

A product-catalogue website (Next.js, React JSX and Tailwind CSS) that shows products live from the Ashirwad Internal System, plus a small Python API that receives RFQs (requests for quotation).

```
web/      Website: React JSX + Tailwind, server-rendered, products from the IMS API
api/      Python FastAPI service: receives RFQs + drawing uploads, stores them, e-mails you
deploy/   Caddy (HTTPS) config and nightly backup script
docker-compose.yml   Production stack for the Ubuntu VPS
```

## Pages

| URL | What it is |
|---|---|
| `/` | Home: hero slider, capabilities, categories, frequently requested parts, shop floor, process, quality, call to action |
| `/products/` | Full catalogue: search, filters (category, material, finish, process), sort, grid/list view, pagination |
| `/products/c/<category>/` | One page per category |
| `/products/<product>/` | One page per product: specs, quantity, add to RFQ list, WhatsApp enquiry, related parts, schema.org data |
| `/capabilities/` `/quality/` `/about/` `/contact/` | Company pages |
| `/rfq/` | RFQ list (works like a cart, but with no prices) plus drawing upload and enquiry form |
| `/sitemap.xml` `/robots.txt` | Generated automatically for SEO |

## 1. Fill in company details (before going live)

Address, phone, email and GSTIN come from the IMS **Company profile** (Settings), so fill them in there. `web/src/lib/site.js` holds what the IMS doesn't have (WhatsApp number, working hours, map link) and acts as the fallback when the IMS is unreachable. Blank fields are hidden from the site.

## 2. Products come live from the Ashirwad Internal System (IMS)

The website reads its catalogue from the IMS public API (`IMS_API_URL`, e.g. `https://ashirwad-ims-api.vercel.app/api`):

| IMS endpoint | Used for |
|---|---|
| `GET /public/catalog` | All products ticked **Show on website**. Returns only the public name, public description, category, coating, unit and product photos |
| `GET /public/company` | Address, phone, email and GSTIN for the header, footer and contact page (no bank, PAN or UPI details) |

**To publish a product:** in the IMS, open the product, go to **Public website**, tick *Show on website* and enter a **public name** without customer names or customer part numbers. It appears on the website within about a minute, with no rebuild. Internal names, part numbers, design drawings, prices, stock, suppliers and shelf locations are never sent to the website.

The website caches API responses for 60 seconds. If `IMS_API_URL` is not set, or the API is down, it falls back to the local catalogue in `web/data/products.csv` (currently sample `DEMO-` products, shown with a "Sample catalogue" banner). The site never goes blank.

### Local CSV catalogue (fallback / offline)

1. Open `web/data/products-template.csv` in Excel and fill in one row per product.
2. Save as **CSV UTF-8** to `web/data/products.csv`.
3. Run `npm run catalog` inside `web/`. It reports problems with their line numbers.

| Column | Required | Notes |
|---|---|---|
| `sku`, `name`, `category` | ✔ | Category = a slug or name from `data/categories.csv` |
| `material`, `thickness`, `finish`, `process` | | Become filters; separate process steps with `\|` |
| `dimensions`, `weight`, `description`, `image`, `tags` | | Shown on the product page / used in search |
| `shape` | | Drawing used when there is no photo: `bracket-l`, `bracket-u`, `bracket-z`, `plate`, `flange`, `washer`, `clip`, `channel`, `tray`, `frame` |
| `featured` | | `yes` = shown under "Frequently requested" |

## 3. Run it on your computer

```bash
cd web
npm install
IMS_API_URL=https://ashirwad-ims-api.vercel.app/api npm run dev   # http://localhost:3000
npm run build && npm start                                         # production mode
```

Leave out `IMS_API_URL` to work from the local CSV only.

## 4. Deploy on the Ubuntu VPS

```bash
# on the server (Docker + Docker Compose installed)
git clone https://github.com/jaqyi-com/ashirwad_enterprises.git /opt/ashirwad && cd /opt/ashirwad
cp api/.env.example api/.env && nano api/.env     # ADMIN_TOKEN, SMTP + NOTIFY_EMAIL
docker compose up -d --build                      # website on 127.0.0.1:8080, RFQ API on 127.0.0.1:8081

sudo apt install caddy                            # free automatic HTTPS; routes /api/* to the RFQ API
sudo cp deploy/Caddyfile /etc/caddy/Caddyfile && sudo systemctl reload caddy
(crontab -l; echo "0 2 * * * /opt/ashirwad/deploy/backup.sh") | crontab -
```

`IMS_API_URL` defaults to `https://ashirwad-ims-api.vercel.app/api`; override it in the shell or a `.env` file next to `docker-compose.yml`. Point the domain's DNS **A record** at the VPS IP. The domain `ashirwadenterprises.site` does not resolve at the moment.

**Cost:** fits on the existing VPS (the website container uses about 100–150 MB of RAM). HTTPS through Caddy / Let's Encrypt is free.

## 5. Receiving RFQs

- Each RFQ is saved, with its uploaded drawings, in the `ashirwad-rfq-data` Docker volume (SQLite plus files) and e-mailed to `NOTIFY_EMAIL` if SMTP is set.
- List enquiries: `curl -H "Authorization: Bearer $ADMIN_TOKEN" https://ashirwadenterprises.site/api/admin/rfqs`
- Download a drawing: `/api/admin/files/<reference>/<filename>` (same header).
- Spam protection: hidden honeypot field, per-IP rate limit (10 per hour), file type and size checks (5 files, 10 MB each).
- If the API is not configured (`NEXT_PUBLIC_RFQ_ENDPOINT` empty), the form falls back to WhatsApp or email.

The API is a natural first module of the planned ERP: the `enquiries` table can move to PostgreSQL and feed sales quotations later.

## Content to verify before launch

The site describes only confirmed facts: established 2007 in Indore, founder, 3 kW + 1 kW laser, 10 T + 30 T press, CO₂ welding, zinc plating, grinding. Please check these wordings:

- **Quality page:** says PFD, control plans, layout inspection reports and acceptance criteria "can be prepared on request". Keep this only if you can supply them.
- **Capabilities page:** "Plating thickness and salt-spray requirements agreed per order".
- **Sheet Metal Fabrication category:** mentions bending/folding. Adjust if bending is only done on the power presses.
- No certifications, customer names or capacity figures appear anywhere. Add them only once they are verified.
