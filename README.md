# TillNext

A digital stamp card for shops. Built from the PRD, TRD and business model of 26 December 2026.

## Run the demo

    npm run demo          # start (first start takes about a minute)
    npm run demo:reset    # start with a fresh demo salon, before each visit
    npm test              # shop isolation and stamping rules

Logins are in `DEMO-LOGINS.txt`. The database lives in `.data` on this laptop. Demo customers are invented.

If PowerShell blocks `npm`, use `npm.cmd run demo`.

## Show it to a salon (about 5 minutes)

1. Put the laptop and the customer's phone on the same Wi-Fi or hotspot. Allow Node through Windows Firewall if asked.
2. On the laptop, sign in as the owner at http://localhost:3000/login and open **Counter code**.
3. Let the owner scan it with their own phone and join. They now hold a card.
4. Open **Scan a card**, hold their phone to the laptop camera and tap **Confirm stamp**. The stamp lands on their phone.
5. Open **Overview**, then **Away list**: this is what they pay for.
6. Ask for the advance. Record it at `/admin`: open the shop, set **Payment** to Paying and fill in the monthly fee. Build on if 3 of 10 pay.

Before the visit, use Settings to put the salon's name, colours and reward on the card.

Phone notifications and the camera on staff phones need an https address, so they do not work over plain Wi-Fi.

## Where things are

| Path | What |
| --- | --- |
| `db/migrations` | Tables, row-level security, the few functions allowed to cross shops |
| `lib/stamps.js` | Stamp, redeem, undo and approval rules |
| `lib/customers.js` | Joining, recovery, away list, dashboard figures |
| `lib/reminders.js`, `lib/wallet.js` | Web notifications, WhatsApp shortcut, Google Wallet |
| `lib/register.js` | Shops registering themselves at `/register` |
| `components/home` | Home page and the registration page. The earlier home page (photo wall) is kept in `backup/home-wall` |
| `components/landing` | The longer page at `/how`, with prices and questions |
| `app` | Pages and API |

## Choices made where the documents were open

- **New phone:** staff find the customer and WhatsApp a new link to the number on file. Whoever holds that number gets the card, so no SMS cost. The old card stops working.
- **Two tokens per card:** the counter QR and the private link differ, so a photo of the QR cannot open the card.
- **Names live on the card, not on the shared customer record,** so one shop never sees the name given to another.
- **Staff logins:** Basic allows 3 besides the owner.
- **Self-registration:** the PRD had this in version 3. It was brought forward on 27 December 2026. A new shop starts on the 30-day trial and shows up at `/admin` with the owner's WhatsApp number.
- **Shop offline:** the scanner says so, and tapping again later counts once.

## Before the pilot

- [ ] Google Wallet: open an issuer account, request publishing access, then test. The code is written but has never run against Google.
- [ ] Test phone notifications on a real Android phone over https.
- [ ] A fluent Urdu reader checks `lib/text.js`, the poster and the privacy notice.
- [ ] Legal check of the privacy notice.
- [ ] Server setup, nightly encrypted backup outside AWS, and a tested restore.
