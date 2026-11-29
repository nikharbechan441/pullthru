import os
import csv
import json
import time
import socket
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

# Force IPv4 to avoid Windows SMTP/SSL hangs
_orig_getaddrinfo = socket.getaddrinfo
def _ipv4_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
    return _orig_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)
socket.getaddrinfo = _ipv4_getaddrinfo

PW_PATH = os.path.join(os.environ.get('LOCALAPPDATA', os.path.expanduser('~')), 'TaxCleanZA_Data', '.gmail_app_password')
CSV_PATH = r"marketing\outreach\prospects.csv"
LEDGER_PATH = r"marketing\outreach\sent_outreach_ledger.json"

with open(PW_PATH, "r", encoding="utf-8") as f:
    pw = f.read().strip()

with open(LEDGER_PATH, "r", encoding="utf-8") as f:
    ledger = json.load(f)

replied_emails = {e.strip().lower() for e in ledger.get("replied_emails", [])}
replied_domains = {e.split("@")[1] for e in replied_emails if "@" in e and e.split("@")[1] not in ("gmail.com", "yahoo.com", "mweb.co.za")}

FOLLOWUPS_2 = [
    {
        "id": "21",
        "email": "theo@theosspitbraai.co.za",
        "venue": "Theo's Spit Braai Catering",
        "subject": "Re: weekend spitbraai group deposits",
        "body": """Hi Theo,

Just floating my note from late October back up once in case it got buried in busy season bookings.

For birthday or year-end spitbraai hosts who keep stalling on deposits while chasing 25 guests on WhatsApp, PullThru (https://pullthru.co.za) is now free for groups up to 30. They drop one link in their chat and guests settle via PayShap or Capitec Pay upfront.

No stress at all if you already have a smooth flow for that, just wanted to share the update. Have a good weekend ahead.

Cheers,
Nikhar"""
    },
    {
        "id": "23",
        "email": "info@spitbraaiking.co.za",
        "venue": "Spit-Braai King Cape Town",
        "subject": "Re: spitbraai host collections in CT",
        "body": """Hi team,

Just circling back briefly on my email from two weeks ago in case it got lost in the inbox.

We stripped out all the setup friction on PullThru (https://pullthru.co.za) and made it free for groups up to 30 people. When a birthday or social host books a spitbraai with you, they can share a link in WhatsApp to collect per-head shares via PayShap or Capitec Pay instead of waiting weeks for EFTs.

Happy to send a quick example if helpful, otherwise wishing you a busy weekend of braais.

Cheers,
Nikhar"""
    },
    {
        "id": "24",
        "email": "info@simplyspitbraai.co.za",
        "venue": "Simply Spit-Braai",
        "subject": "Re: private braai group deposits",
        "body": """Hi team,

Just bumping my note from late October once in case it got missed.

If any of your private party hosts struggle to get everyone's R150-R250 per head together before locking in a spitbraai date, PullThru (https://pullthru.co.za) is now free for up to 30 guests with simple PayShap and Capitec Pay splits on WhatsApp.

No worries if not needed right now, and hope you have a great weekend ahead.

Cheers,
Nikhar"""
    },
    {
        "id": "36",
        "email": "groups@winetram.co.za",
        "venue": "Franschhoek Wine Tram",
        "subject": "Re: Wine Tram group ticket collections",
        "body": """Hi team,

Just following up once on my email from the end of October in case it got buried.

For birthday or bachelorette groups wanting to book a Wine Tram outing, PullThru (https://pullthru.co.za) is now free for groups up to 30 people. One organizer drops a quick link in WhatsApp so friends confirm and settle their ticket share via PayShap or Capitec Pay before booking with you.

Happy to send over a 10-second example if ever useful for group enquiries. Otherwise have a good weekend in the valley.

Cheers,
Nikhar"""
    },
    {
        "id": "37",
        "email": "info@wineflies.co.za",
        "venue": "Wine Flies Wine Tours",
        "subject": "Re: group wine tour splits",
        "body": """Hi team,

Just circling back briefly on my note from two weeks ago.

When a social group books a private Winelands day with you, PullThru (https://pullthru.co.za) now lets their organizer collect everyone's share for free (up to 30 guests) via PayShap and Capitec Pay straight from WhatsApp, with no app downloads.

No stress at all if you already have this covered, just figured I'd pass along the free tier update. Have a good weekend ahead.

Cheers,
Nikhar"""
    },
    {
        "id": "40",
        "email": "info@waterfrontboattours.co.za",
        "venue": "Waterfront Boat Tours (Princess Skye)",
        "subject": "Re: private cruise group collections",
        "body": """Hi team,

Just floating this back up once in case my late-October email slipped past.

Whenever a host is trying to pull together 15 or 20 friends for a private Waterfront cruise, PullThru (https://pullthru.co.za) is now free for up to 30 guests so they can collect per-head boat shares via PayShap or Capitec Pay before paying your charter deposit.

Happy to send a quick sample link if handy, otherwise wishing you calm seas for the weekend.

Cheers,
Nikhar"""
    },
    {
        "id": "47",
        "email": "info@karting.co.za",
        "venue": "Kenilworth & Century Karting",
        "subject": "Re: group Grand Prix deposit collections",
        "body": """Hi team,

Just following up once on my email from late October in case it got missed.

We opened up PullThru (https://pullthru.co.za) to be completely free for groups up to 30 drivers. If a birthday or bachelor organizer is dragging their feet on paying a Grand Prix booking deposit because friends haven't EFT'd yet, they can just share one WhatsApp link for PayShap/Capitec Pay splits.

No worries if you're sorted on your side, and have a busy weekend on the track.

Cheers,
Nikhar"""
    },
    {
        "id": "48",
        "email": "bookings@indykart.net",
        "venue": "IndyKart Indoor Go-Karting",
        "subject": "Re: group karting split payments at IndyKart",
        "body": """Hi team,

Just bumping this briefly in case it got buried in late October.

For social or bachelor group organizers who take ages to confirm because they're chasing mates for R300 EFTs, PullThru (https://pullthru.co.za) is now free for up to 30 people. They drop a quick link in WhatsApp and everyone chips in via PayShap or Capitec Pay upfront.

Let me know if you'd ever like to see an example link. Otherwise have a good weekend ahead.

Cheers,
Nikhar"""
    },
    {
        "id": "51",
        "email": "info@miragecatamaran.com",
        "venue": "Mirage Catamaran",
        "subject": "Re: sunset charter group collections",
        "body": """Hi team,

Just circling back once on my note from the end of October.

For private charter hosts organizing 20-30 guests on the Mirage, PullThru (https://pullthru.co.za) now gives them a free WhatsApp roll-call and PayShap/Capitec Pay split link so one person doesn't have to front the whole charter fee and chase friends later.

No stress at all if not relevant right now, just wanted to share the update. Have a great weekend on the water.

Cheers,
Nikhar"""
    },
    {
        "id": "53",
        "email": "info@quadzilla.co.za",
        "venue": "Quadzilla Atlantis Dunes",
        "subject": "Re: dunes quad-biking group splits",
        "body": """Hi team,

Just following up once on my late-October note in case it got buried.

When birthday or bachelor groups book Atlantis Dunes quad sessions, PullThru (https://pullthru.co.za) is now free for up to 30 riders so the organizer can collect everyone's share via PayShap or Capitec Pay in WhatsApp before locking in with you.

Happy to send a quick example if helpful, otherwise hope you have a busy weekend on the dunes.

Cheers,
Nikhar"""
    },
    {
        "id": "55",
        "email": "capetown@hinthunt.co.za",
        "venue": "HintHunt Africa",
        "subject": "Re: Amazing Race & escape room group splits",
        "body": """Hi team,

Just bumping my email from late October once in case it slipped through.

For bigger birthday or social Amazing Race groups where one person ends up fronting the booking and chasing 10 friends for EFTs on WhatsApp, PullThru (https://pullthru.co.za) is now free for up to 30 people with instant PayShap and Capitec Pay splits.

No worries if you already have a clean way of handling group splits. Have a great weekend ahead.

Cheers,
Nikhar"""
    },
    {
        "id": "57",
        "email": "bookings@saforestadventures.co.za",
        "venue": "SA Forest Adventures",
        "subject": "Re: group zipline & quad deposit splits",
        "body": """Hi team,

Just following up once on my note from early November in case it got missed.

For weekend friend groups or bachelor parties enquiring about ziplines, quads, or rafting, PullThru (https://pullthru.co.za) is now free for groups up to 30 people so the organizer can collect per-person deposits via PayShap or Capitec Pay right in WhatsApp.

Happy to send a quick sample link if ever handy for group enquiries, otherwise have a good weekend ahead.

Cheers,
Nikhar"""
    }
]

print(f"Starting casual Follow-up Batch 2 dispatch to {len(FOLLOWUPS_2)} medium-sized SA venues...")

sent_count = 0
failed_count = 0
updated_ids = set()

with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
    server.login("sales@taxcleanza.com", pw)

    for item in FOLLOWUPS_2:
        target_email = item["email"].strip().lower()
        dom = target_email.split("@")[1]
        if target_email in replied_emails or dom in replied_domains:
            print(f"[GUARD SKIP] {target_email} already replied!")
            continue

        msg = MIMEMultipart()
        msg["From"] = "Nikhar Bechan <sales@taxcleanza.com>"
        msg["To"] = target_email
        msg["Reply-To"] = "sales@taxcleanza.com"
        msg["Subject"] = item["subject"]
        msg.attach(MIMEText(item["body"], "plain", "utf-8"))

        try:
            server.sendmail("sales@taxcleanza.com", [target_email], msg.as_string())
            print(f"[FOLLOW-UP {sent_count+1}/{len(FOLLOWUPS_2)}] Sent to {target_email} ({item['venue']})")
            sent_count += 1
            updated_ids.add(item["id"])
            time.sleep(3)
        except Exception as e:
            print(f"[FAILED] {target_email}: {e}")
            failed_count += 1

if updated_ids:
    rows = []
    with open(CSV_PATH, "r", encoding="utf-8") as cf:
        reader = csv.reader(cf)
        header = next(reader)
        rows.append(header)
        for r in reader:
            if len(r) >= 9 and r[0] in updated_ids:
                r[8] = f"Follow-up 1 Sent ({time.strftime('%Y-%m-%d %H:%M')})"
            rows.append(r)
    with open(CSV_PATH, "w", newline="", encoding="utf-8") as cf:
        writer = csv.writer(cf)
        writer.writerows(rows)

print(f"\n==========================================")
print(f"FOLLOW-UP BATCH 2 COMPLETE: {sent_count} sent, {failed_count} failed.")
print(f"Updated {len(updated_ids)} statuses in prospects.csv.")
