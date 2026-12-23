# Khaas

People choose a design, add names, messages, a photo, a date and a song, see the page live, pay with Razorpay, and get a link to share.

## Run it on your computer

MongoDB must be running. With Homebrew: `brew services start mongodb-community`.

    python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
    pip install -r requirements.txt
    cp .env.example .env
    python manage.py migrate
    python manage.py createsuperuser
    python manage.py runserver

Open http://localhost:8000. With `DEBUG=1` and no Razorpay keys, a pretend payment window is used.
With `DEBUG=1` and an empty `MONGODB_URI`, the site uses `mongodb://localhost:27017` and the database `khaas`.
With `DEBUG=1` and an empty `SENDGRID_API_KEY`, emails are printed in the terminal.
Run the tests with `python manage.py test`. The admin is at `/admin/`.

## Test with Razorpay

1. In the Razorpay Dashboard, switch to Test Mode and create API keys. Put them in `.env`.
2. Give your local site a public https address (for example `ngrok http 8000`) and set `BASE_URL` to it.
3. Add a webhook for `https://YOUR-ADDRESS/api/razorpay/webhook/` with the events `payment.captured` and `order.paid`. Choose a secret and put it in `RAZORPAY_WEBHOOK_SECRET`.
4. Restart, then buy a page with Razorpay's test payment details. Also try closing the browser right after paying: the webhook should still publish the page.

## Go live

- Set `DEBUG=0`, a long random `SECRET_KEY`, `BASE_URL=https://your-domain`, `MONGODB_URI`, the live keys, a live webhook secret, `SENDGRID_API_KEY`, `DEFAULT_FROM_EMAIL`, `SUPPORT_EMAIL`, `BUSINESS_NAME` and `BUSINESS_ADDRESS`. The site will not start if `MONGODB_URI`, the Razorpay values, `SENDGRID_API_KEY` or a real from address are missing.
- In SendGrid, create an API key with Mail Send access. Verify `DEFAULT_FROM_EMAIL` as a sender.
- Use MongoDB Atlas or another MongoDB you back up. Photos are stored in the database.
- `docker build -t khaas . && docker run --env-file .env -p 8000:8000 khaas`, behind nginx or Caddy with https. The proxy must overwrite `X-Forwarded-Proto` and `X-Real-IP`. Point `MONGODB_URI` at a host the container can reach.
- Run `python manage.py purge_drafts` daily. It deletes unpaid drafts older than 7 days.
- Have the texts in `templates/legal.html` checked. Razorpay looks at these pages when it reviews your site.

## How a payment publishes a page

1. The draft is saved. The browser gets a private token, not the share link.
2. The server creates a Razorpay order using its own price.
3. After paying, the server checks the signature, then asks Razorpay whether that exact amount was captured for that order.
4. The page goes live and the link is returned. The webhook does the same on its own if the buyer closes the tab.

If someone pays twice for one page, both payments show in the admin. Refund the extra one from the Razorpay Dashboard.

## Change things

- Price: `PRICE_PAISE` (9900 is Rs 99). Name: `SITE_NAME`.
- Suggested words, relationships, occasions: `static/copy.js`.
- The designs: `static/designs.js` (shared frame and the first six), `static/designs2.js` (the other fourteen), each with its own `.css`.
- New design: add it to `DESIGNS` and `defaults()` in `copy.js`, to `D` in `designs2.js`, to `DESIGNS` in `pages/clean.py`, to `SAMPLE` and `ORDER` in `app.js`, and add `static/img/NAME.jpg` and `og-NAME.jpg`.
- Take a page down: tick Blocked in the admin.
- `python build_demo.py` rebuilds the server-free demo.
