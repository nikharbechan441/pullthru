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

FOLLOWUPS_3 = [
    {
        "id": "3",
        "email": "frank@actionsports.co.za",
        "venue": "Action Sports Edenvale",
        "subject": "Re: Edenvale action soccer & netball fee splits",
        "body": """Hey Frank,

Just bumping my note from end of Oct once in case it got buried.

Quick update: we made pullthru.co.za free for squads up to 30 now. Captains just drop one link in their WhatsApp chat so players pay their share via PayShap before pitching up in Edenvale.

No stress if you're already sorted, hope the weekend leagues go well.

Cheers,
Nikhar"""
    },
    {
        "id": "6",
        "email": "play@one10sport.co.za",
        "venue": "One10Sport 5-a-Side",
        "subject": "Re: 5-a-side captain fee splits in Milnerton",
        "body": """Hi team,

Floating this back up once in case it slipped past two weeks back.

If your 5-a-side captains still chase mates for R80 EFTs on match day, pullthru.co.za is now free up to 30 players so they can collect upfront via PayShap/Capitec Pay straight in WhatsApp.

All good if you don't need it right now, have a lekker weekend.

Cheers,
Nikhar"""
    },
    {
        "id": "7",
        "email": "getsocial@campsbaysocialclub.co.za",
        "venue": "Camps Bay Sports Club",
        "subject": "Re: Camps Bay padel & social splits",
        "body": """Hey guys,

Just following up once on my email from Oct 30.

We made pullthru.co.za completely free for groups under 30, so social captains or padel regulars can collect splits via PayShap without anyone downloading an app.

Happy to ping over a sample link if it's ever handy, otherwise enjoy the weekend in Camps Bay.

Cheers,
Nikhar"""
    },
    {
        "id": "9",
        "email": "manager@westvillecc.co.za",
        "venue": "Padel Lab / Westville Country Club",
        "subject": "Re: Westville padel & club group splits",
        "body": """Hi Lisa,

Circling back briefly in case my late-October email got lost in the inbox.

We removed the setup steps on pullthru.co.za and made it free up to 30 people, so members can split 4-ball padel fees or social braai kitties over WhatsApp with PayShap.

No worries if things are running smoothly on your side already. Have a good weekend.

Cheers,
Nikhar"""
    },
    {
        "id": "13",
        "email": "info@germancountryclub.co.za",
        "venue": "German Country Club Johannesburg",
        "subject": "Re: padel, tennis & club social splits",
        "body": """Morning team,

Just bumping my note from end of October in case it got missed.

For members organizing weekend tennis mixers, padel slots, or club braais, pullthru.co.za is now free for up to 30 people so organizers don't have to tally WhatsApp replies or chase EFTs manually.

All the best for the weekend at the club.

Cheers,
Nikhar"""
    },
    {
        "id": "14",
        "email": "info@padelnation.co.za",
        "venue": "PadelNation @ Durban Country Club",
        "subject": "Re: Durban padel 4-ball splits",
        "body": """Hey team,

Quick follow-up on my email from two weeks back.

If regulars at Durban CC still sort out 4-ball court splits manually via EFTs, pullthru.co.za is now free up to 30 players with quick PayShap/Capitec Pay links straight inside WhatsApp.

No stress at all if you don't need it, have a good weekend on court.

Cheers,
Nikhar"""
    },
    {
        "id": "20",
        "email": "info@actionpadel.co.za",
        "venue": "Action Padel South Africa",
        "subject": "Re: indoor padel 4-ball & tournament splits",
        "body": """Hi team,

Just floating this back up once in case it got buried end of Oct.

We stripped down pullthru.co.za so it's free for up to 30 players - great for indoor 4-ball splits or social tournament crews collecting via PayShap before getting to the arena.

No worries if you're covered already, wishing you a busy weekend.

Cheers,
Nikhar"""
    },
    {
        "id": "27",
        "email": "info@durbanpartybus.co.za",
        "venue": "Durban Party Bus",
        "subject": "Re: group party bus seat collections",
        "body": """Hey team,

Just circling back briefly on my email from Oct 30.

For birthday or bull/hen organizers who keep delaying their bus booking while chasing 20 friends for EFTs, pullthru.co.za is now free up to 30 people so they can collect everyone's seat share via PayShap inside WhatsApp first.

Hope you have a busy weekend of trips in Durban.

Cheers,
Nikhar"""
    },
    {
        "id": "32",
        "email": "taste@blackoystercatcher.co.za",
        "venue": "Black Oystercatcher Wine Club",
        "subject": "Re: Overberg group tasting & lunch splits",
        "body": """Morning team,

Just bumping my late-October note once in case it slipped past.

Whenever a birthday group or weekend crew wants to book lunch/tastings and one organizer is struggling to collect from 15 friends, pullthru.co.za is now free up to 30 guests via PayShap/Capitec Pay on WhatsApp.

No worries at all if not needed right now, enjoy the weekend out in the Overberg.

Cheers,
Nikhar"""
    },
    {
        "id": "33",
        "email": "bookings@battlezone.co.za",
        "venue": "BattleZone Paintball & Laser Tag (Bryanston)",
        "subject": "Re: bachelor & birthday paintball deposit splits",
        "body": """Hey team,

Quick follow-up on my email from two weeks ago.

When best men or birthday hosts drag their feet paying paintball deposits because guys haven't EFT'd them yet, pullthru.co.za is now free up to 30 players so they can collect via PayShap in their WhatsApp group first.

Hope Bryanston is packed this weekend.

Cheers,
Nikhar"""
    },
    {
        "id": "38",
        "email": "meighan@theconstantiawinetour.co.za",
        "venue": "The Constantia Wine Tour",
        "subject": "Re: Constantia group wine tour splits",
        "body": """Hi Meighan,

Just floating my email from late October back up once in case it got lost.

If you ever get a group enquiry stalling because one friend doesn't want to front R10k+ for everyone, pullthru.co.za is now free up to 30 people so they can split the booking over WhatsApp using PayShap/Capitec Pay.

No stress if you already have a way of handling that. Have a great weekend in Constantia.

Cheers,
Nikhar"""
    },
    {
        "id": "52",
        "email": "info@knysnacharters.com",
        "venue": "Knysna Charters",
        "subject": "Re: lagoon cruise group collections",
        "body": """Morning team,

Just circling back once on my note from Oct 31.

For friend groups booking a private lagoon cruise where one organizer ends up chasing 12 people for money, pullthru.co.za is now free for up to 30 guests with simple PayShap splits inside WhatsApp.

Hope the lagoon bookings are flying this weekend.

Cheers,
Nikhar"""
    }
]

print(f"Starting casual Follow-up Batch 3 dispatch to {len(FOLLOWUPS_3)} SA venues...")

sent_count = 0
failed_count = 0
updated_ids = set()

with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
    server.login("sales@taxcleanza.com", pw)

    for item in FOLLOWUPS_3:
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
            print(f"[FOLLOW-UP {sent_count+1}/{len(FOLLOWUPS_3)}] Sent to {target_email} ({item['venue']})")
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
print(f"FOLLOW-UP BATCH 3 COMPLETE: {sent_count} sent, {failed_count} failed.")
print(f"Updated {len(updated_ids)} statuses in prospects.csv.")
