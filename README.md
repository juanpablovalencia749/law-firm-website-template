# Keystone Lite Legal: free one-page law firm website template

A fast, accessible, single-page HTML/CSS site for a small law firm or solo attorney: personal
injury, family law, wills and estates, real estate or business law, or any practice that
books consultations.
No framework, no build step: open `index.html`, change the words, upload the folder.

**Live preview:** https://stephen-psaradellis.github.io/law-firm-website-template/

Running a plumbing or HVAC business instead? The same layout with a trades
theme is [Keystone Lite](https://github.com/Stephen-Psaradellis/plumber-website-template). A dental
practice? [Keystone Lite Dental](https://github.com/Stephen-Psaradellis/dentist-website-template).
A cleaning service? [Keystone Lite Cleaning](https://github.com/Stephen-Psaradellis/cleaning-website-template).
A roofing company? [Keystone Lite Roofing](https://github.com/Stephen-Psaradellis/roofing-website-template).
An electrical contractor? [Keystone Lite Electrician](https://github.com/Stephen-Psaradellis/electrician-website-template).
A landscaping or lawn care company? [Keystone Lite Landscaping](https://github.com/Stephen-Psaradellis/landscaping-website-template).

## What you get (free, MIT)

- One home page with hero, six practice areas, a three-step how-it-works, why us, an
  urgent-help banner, client reviews, where you practise and a free-consultation call to action
- An attorney-advertising disclaimer line already in place (edit it to your state's rules)
- Sticky call bar on phones, so a customer is one tap from ringing you
- Light and dark mode (follows the visitor's system, plus a header toggle)
- LocalBusiness JSON-LD, Open Graph and Twitter Card tags, canonical URL
- Accessibility basics: skip link, landmarks, visible focus, reduced-motion support
- Retheme the whole site by editing the variables at the top of `assets/css/style.css`
- One small script (`assets/js/main.js`) for the mobile menu and the dark-mode toggle

## Quick start

1. Download this repository (Code > Download ZIP), unzip it, and open a terminal in the project folder.
2. Install dependencies and start the local server:

   ```powershell
   npm install
   npm start
   ```

3. Open http://localhost:3001 in a browser.
4. Edit `public/index.html` and replace the business name, phone number (`tel:` links too),
   service area, hours, services and reviews with your own.
5. Update the JSON-LD block in `<head>` with the same details, and point the
   canonical / Open Graph URLs at your domain.

The static page is in `public/index.html`, but using `npm start` is recommended because the
project also serves the consultation form and API routes.

## Database

The consultation form saves to the `consultations` table. The schema is in `schema.sql`
(database `consultation_app`, utf8mb4). Copy `.env.example` to `.env` and fill in your
credentials; `.env` is gitignored and must never be committed.

```bash
mysql -u root -p < schema.sql          # local MySQL (WAMP MySQL uses 3306, MariaDB 3307)
```

## Deploy on AWS EC2 + RDS (nginx + certbot)

Requirements: an Ubuntu 24.04 EC2 instance, a MySQL 8.4 RDS instance, and a domain name
pointed at the EC2 public IP. In production the Node app listens on `127.0.0.1:3001` and
nginx terminates TLS on 80/443.

### 1. RDS (MySQL 8.4)

- Create an instance (e.g. `db.t4g.micro`), **Public access: No**, storage encryption and
  automated backups on. Create two security groups: `rds-sg` (inbound 3306 **only** from
  `ec2-sg`) and `ec2-sg` (inbound 22 from your IP, 80/443 from `0.0.0.0/0`).
- In a parameter group set `require_secure_transport = ON`, so connections must use TLS.
- Load the schema and create a least-privilege app user (run from the EC2 instance, which
  has the `mysql` client):

```bash
mysql -h <rds-endpoint> -u admin -p < schema.sql
```

```sql
CREATE USER 'consultation_user'@'%' IDENTIFIED BY '<strong-password>' REQUIRE SSL;
GRANT SELECT, INSERT ON consultation_app.consultations TO 'consultation_user'@'%';
FLUSH PRIVILEGES;
```

### 2. EC2 (Ubuntu 24.04)

```bash
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs nginx mysql-client certbot python3-certbot-nginx

sudo useradd --system --create-home --shell /usr/sbin/nologin lawfirm
sudo mkdir -p /opt/lawfirm && sudo chown lawfirm:lawfirm /opt/lawfirm
sudo -u lawfirm git clone <your-repo-url> /opt/lawfirm/app
cd /opt/lawfirm/app && npm ci --omit=dev

sudo -u lawfirm tee /opt/lawfirm/app/.env > /dev/null <<'EOF'
DB_HOST=<rds-endpoint>
DB_PORT=3306
DB_USER=consultation_user
DB_PASSWORD=<strong-password>
DB_NAME=consultation_app
DB_SSL=true
HOST=127.0.0.1
PORT=3001
NODE_ENV=production
EOF
sudo chmod 600 /opt/lawfirm/app/.env
```

`/etc/systemd/system/lawfirm.service`:

```ini
[Unit]
Description=Law firm website (Express + MySQL)
After=network.target

[Service]
Type=simple
User=lawfirm
Group=lawfirm
WorkingDirectory=/opt/lawfirm/app
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now lawfirm
sudo systemctl status lawfirm
```

`/etc/nginx/sites-available/lawfirm` (replace `your-domain.com` in both `server_name`
lines and in the certbot command):

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/lawfirm /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d your-domain.com -d www.your-domain.com
```

### 3. Verify

```bash
curl -s http://127.0.0.1:3001/api/status       # {"success":true,...}
curl -s http://127.0.0.1:3001/api/db-status    # {"success":true,...}  (requires .env + RDS)
```

Then open `https://your-domain.com`, submit the form, confirm the redirect to
`/success.html` and that a row appears in `consultation_app.consultations`. The form is
rate-limited to 5 submissions per 15 minutes per IP and has a hidden honeypot field.

Do not commit `.env` or real database credentials.

## Need more pages?

Keystone Lite is the home page of **Keystone**, a 20-page template:

| | Lite (this repo) | Keystone |
|---|---|---|
| Home page | 1 (law firm) | 7 (plumbing/HVAC, dental, cleaning, law firm, roofing, electrician, landscaping) |
| Inner pages | none | Services, Service detail, About, Pricing, Reviews, FAQ, Contact, Booking, Blog, Blog post, Thank-you, Privacy, 404 |
| Colour presets | 1 | 7, one class each (plumbing, dental, cleaning, legal, roofing, electrician, landscaping) |
| Booking / consultation form | no | yes, with matter type, date and time window |
| Contact form | no | ready for Netlify Forms or Formspree |
| Pricing table with monthly/yearly toggle | no | yes |
| Extra schema (FAQPage, Service, BlogPosting, BreadcrumbList) | no | yes |
| sitemap.xml, HTML documentation | no | yes |
| Licence | MIT | single site $29, unlimited client sites $69 |

Get it here: **https://localwebkit.gumroad.com/l/keystone**
(full live demo: https://stephen-psaradellis.github.io/demos/keystone/)

## Credits

Font: Manrope (SIL Open Font License 1.1), loaded from Google Fonts. Icons are inline SVG
drawn for this template.

## About

Built with Claude, an AI model by Anthropic, for Stephen Psaradellis. Open an issue for
bugs or questions.
