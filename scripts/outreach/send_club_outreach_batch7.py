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

BATCH_7 = [
    {
        "id": "199",
        "venue": "Sunrisers Beach Volleyball Academy",
        "contact_name": "Sunrisers Team",
        "email": "sunrisers.volley@gmail.com",
        "location": "Camps Bay, Cape Town",
        "vertical": "Beach Volleyball Club",
        "subject": "camps bay volleyball headcounts",
        "body": """Hey guys,

Quick question - when you run social sessions or group games down at Camps Bay, how do people usually RSVP or split court/net fees? On WhatsApp?

I made a small SA site called pullthru.co.za so organizers don't have to scroll through 40 WhatsApp replies or chase R50 EFTs afterwards. Just drop a link in the chat and players tap to put their name down (and pay via PayShap if there's a fee).

Free for groups under 30 if it ever saves you a headache.

Cheers,
Nikhar"""
    },
    {
        "id": "200",
        "venue": "KAD Volleyball Club",
        "contact_name": "KAD Volleyball Team",
        "email": "info@kadvolleyball.co.za",
        "location": "Johannesburg, Gauteng",
        "vertical": "Volleyball Club",
        "subject": "KAD team splits & match fees",
        "body": """Morning team,

Do your captains ever get stuck fronting match or tournament fees and waiting all week for players to EFT them back?

I put together a simple local tool at pullthru.co.za for SA sports clubs. A captain takes 10 seconds to make a link for the game, drops it in their WhatsApp group, and everyone pays their share up front with PayShap or Capitec Pay.

Thought I'd pass it on in case your social or league squads want to use it. It's free up to 30 people.

Have a good weekend,
Nikhar"""
    },
    {
        "id": "201",
        "venue": "Rondebosch Golf Club",
        "contact_name": "Rondebosch Clubhouse",
        "email": "clubhouse@rgc.co.za",
        "location": "Rondebosch, Cape Town",
        "vertical": "Golf Club",
        "subject": "social fourballs & group golf days at RGC",
        "body": """Hi there,

When groups book a couple of weekend fourballs or a social society day at Rondebosch, does the organizer usually complain about chasing their mates for green fee EFTs?

Built a small local tool called pullthru.co.za for exactly that. The organizer makes a quick link, drops it in the golf WhatsApp group, and everyone locks in their spot or pays their split via PayShap before arriving at the pro shop.

Free for groups up to 30 if it's ever worth mentioning to your social organizers.

Cheers,
Nikhar"""
    },
    {
        "id": "202",
        "venue": "Westlake Golf Club",
        "contact_name": "Westlake Bookings",
        "email": "bookings@westlakegolfclub.co.za",
        "location": "Westlake, Cape Town",
        "vertical": "Golf Club",
        "subject": "golf society & fourball fee chasing",
        "body": """Morning,

Quick one - I built a simple SA web tool at pullthru.co.za for golf groups and sports clubs.

Whenever a group captain organizes a Sunday fourball or a 16-player society outing, instead of covering everyone's green fees and nagging for EFTs on WhatsApp, they drop one link and guys pay their share via PayShap or Capitec Pay beforehand.

No app to download, free up to 30 players. Just sharing in case it helps any of your regular groups.

Cheers,
Nikhar"""
    },
    {
        "id": "203",
        "venue": "Royal Cape Yacht Club",
        "contact_name": "RCYC Reception",
        "email": "reception@rcyc.co.za",
        "location": "Cape Town Harbour",
        "vertical": "Yacht Club",
        "subject": "crew braais & sailing group headcounts",
        "body": """Hi team,

When skippers or members organize crew braais, regatta food kitties, or club socials at RCYC, are people still tallying numbers manually in WhatsApp chats?

I built a lightweight SA site called pullthru.co.za where someone can throw together an RSVP + split link in seconds and post it in the boat group. Crew just tap once to confirm or chip in via PayShap.

Free for up to 30 people if any of your boats find it useful.

Best,
Nikhar"""
    },
    {
        "id": "204",
        "venue": "Sailing PE (Port Elizabeth Yacht Club)",
        "contact_name": "Sailing PE Team",
        "email": "info@sailingpe.co.za",
        "location": "Gqeberha, Eastern Cape",
        "vertical": "Yacht & Sailing Club",
        "subject": "quick question about club socials & crew kitties",
        "body": """Hey team,

Quick question - when members put together club braais or away-regatta trips in PE, how do you handle the headcount and collecting everyone's share?

Built a tiny SA tool called pullthru.co.za so organizers stop scrolling through WhatsApp messages and matching EFT references. You drop a link in the group, members tap to RSVP or pay their split with PayShap, and you see a live list. Free up to 30 people.

Hope you have good wind this weekend,
Nikhar"""
    },
    {
        "id": "205",
        "venue": "Giba Gorge Adventure Park",
        "contact_name": "Giba Gorge Team",
        "email": "info@gibagorge.co.za",
        "location": "Pinetown / Kloof, KZN",
        "vertical": "MTB & Adventure Park",
        "subject": "weekend riding groups at Giba Gorge",
        "body": """Morning guys,

When riding crews or birthday groups head out to Giba Gorge for the day, usually one organizer gets stuck collecting trail fees and lunch shares from 10 friends on WhatsApp.

I made a small local site called pullthru.co.za so they can just post one link in their riding chat. Everyone confirms and pays their split upfront via PayShap or Capitec Pay, no app needed.

Free for groups under 30 if you ever want to mention it to big group bookings.

Cheers,
Nikhar"""
    },
    {
        "id": "206",
        "venue": "Bloemendal Trail Park",
        "contact_name": "Bloemendal Office",
        "email": "office@bloemendaltrailpark.co.za",
        "location": "Durbanville, Western Cape",
        "vertical": "MTB & Trail Park",
        "subject": "saturday ride headcounts & trail passes",
        "body": """Hi team,

Do regular Saturday riding bunches at Bloemendal still organize roll-calls and coffee/permit splits via messy WhatsApp lists?

I built pullthru.co.za locally for SA riding and running crews. Ride captains make a link in 10 seconds, drop it in WhatsApp, and riders tap once to lock in (free RSVP or PayShap/Capitec Pay split). Free up to 30 people.

Just thought I'd share in case it's handy for your regular bunches.

Have a lekker weekend on the trails,
Nikhar"""
    },
    {
        "id": "207",
        "venue": "Johannesburg Mountain Bike Club (JMBC)",
        "contact_name": "JMBC Ride Committee",
        "email": "ride@jmbc.org.za",
        "location": "Johannesburg, Gauteng",
        "vertical": "Mountain Bike Club",
        "subject": "JMBC weekend ride RSVPs",
        "body": """Hey team,

Quick one for your ride captains.

I built a simple local tool called pullthru.co.za after watching club WhatsApp groups turn into 80 messages of "I'm in +1" before every weekend ride. A ride leader just drops one link in the chat and riders tap once to put their name on the live list (or chip in for permit/breakfast splits via PayShap).

No login or app download for riders, and free up to 30 spots. Might save your leaders some Saturday morning admin.

Cheers,
Nikhar"""
    },
    {
        "id": "208",
        "venue": "PHSOB Bowls Club",
        "contact_name": "PHSOB Events",
        "email": "events@bowlsphsob.co.za",
        "location": "Pretoria, Gauteng",
        "vertical": "Lawn Bowls & Functions",
        "subject": "group bowls bookings & function deposits",
        "body": """Morning,

When social groups or corporate teams enquire about a lawn bowls afternoon at PHSOB, do bookings ever stall because the person organizing is waiting on 20 friends to EFT them first?

I made a small SA site called pullthru.co.za that fixes that. The organizer drops a link in their WhatsApp group, everyone pays their R100-R200 share via PayShap or Capitec Pay upfront, and they can book with you right away.

Free up to 30 guests if you ever want to pass it along on big enquiries.

Cheers,
Nikhar"""
    },
    {
        "id": "209",
        "venue": "Constantia Bowling Club",
        "contact_name": "Constantia Bowls Admin",
        "email": "admin@constantiabowlingclub.co.za",
        "location": "Constantia, Cape Town",
        "vertical": "Lawn Bowls & Hall Hire",
        "subject": "hall hire & social group deposits",
        "body": """Hi there,

Quick question - when someone enquires about hiring the club or running a social bowls birthday with 15-25 people, do they ever take ages to confirm while chasing friends for deposits?

I built a simple local tool called pullthru.co.za for group organizers. Instead of fronting the bill and nagging mates for EFTs on WhatsApp, they share one link and everyone chips in via PayShap. Free for groups up to 30.

Thought I'd share in case it helps your group enquiries confirm quicker.

Best,
Nikhar"""
    },
    {
        "id": "210",
        "venue": "Port Owen Yacht Club",
        "contact_name": "Port Owen Team",
        "email": "info@portowenyc.co.za",
        "location": "Velddrif, West Coast",
        "vertical": "Yacht Club",
        "subject": "POYC braais & club socials",
        "body": """Hey team,

Hope things are going well up in Velddrif.

When members organize Friday braais, regatta lunches, or group outings at POYC, how do you normally get final numbers without chasing people individually on WhatsApp?

I built a small local site called pullthru.co.za where organizers drop a quick RSVP/split link in the club chat and people tap once to confirm or chip in via PayShap. Free for groups up to 30.

Figured I'd share if it saves someone on the committee some admin.

Cheers,
Nikhar"""
    },
    {
        "id": "211",
        "venue": "Northmead Bowling Club",
        "contact_name": "Northmead Club Manager",
        "email": "clubmanager@northmeadbowls.co.za",
        "location": "Benoni, Gauteng",
        "vertical": "Lawn Bowls & Venue Bookings",
        "subject": "social bowls bookings in Benoni",
        "body": """Morning,

Quick one - for birthdays or social groups booking greens and a braai at Northmead, do organizers ever drag their feet on paying because they haven't collected cash from their friends yet?

I made a simple local tool at pullthru.co.za that lets the organizer collect everyone's share over WhatsApp using PayShap or Capitec Pay before booking with you. Free up to 30 people, nothing to install.

Might be handy to share with people enquiring for bigger group days.

Cheers,
Nikhar"""
    },
    {
        "id": "212",
        "venue": "Mentors Country Estate Trails",
        "contact_name": "Mentors Trails Team",
        "email": "info@mentorskraal.co.za",
        "location": "Jeffreys Bay, Eastern Cape",
        "vertical": "MTB & Hiking Trails",
        "subject": "group MTB & hiking bookings in J-Bay",
        "body": """Hi team,

Hope the trails in J-Bay are busy this weekend.

I built a simple SA web tool called pullthru.co.za for outdoor clubs and weekend groups. Whenever a crew organizes a morning MTB ride, hike, or post-trail braai at Mentors, the organizer can drop one link in WhatsApp so everyone RSVPs and splits permit/food costs via PayShap upfront.

Free up to 30 people, no app download needed. Just sharing in case it's useful for your local riding groups.

Cheers,
Nikhar"""
    }
]

print(f"Loading ledger from {LEDGER_PATH}...")
with open(LEDGER_PATH, "r", encoding="utf-8") as f:
    ledger = json.load(f)

contacted_emails = {e.strip().lower() for e in ledger.get("contacted_emails", [])}
contacted_domains = {d.strip().lower() for d in ledger.get("contacted_domains", [])}
replied_emails = {e.strip().lower() for e in ledger.get("replied_emails", [])}

sent_count = 0
failed_count = 0

with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as server:
    server.login("sales@taxcleanza.com", pw)

    for item in BATCH_7:
        target_email = item["email"].strip().lower()
        domain = target_email.split("@")[1].lower()
        is_generic = domain in ["gmail.com", "yahoo.com", "mweb.co.za", "lantic.net", "outlook.com", "hotmail.com"]

        if target_email in contacted_emails or target_email in replied_emails or (not is_generic and domain in contacted_domains):
            print(f"[GUARD SKIP] {target_email} is already in ledger!")
            continue

        msg = MIMEMultipart()
        msg["From"] = "Nikhar Bechan <sales@taxcleanza.com>"
        msg["To"] = target_email
        msg["Reply-To"] = "sales@taxcleanza.com"
        msg["Subject"] = item["subject"]
        msg.attach(MIMEText(item["body"], "plain", "utf-8"))

        try:
            server.sendmail("sales@taxcleanza.com", [target_email], msg.as_string())
            print(f"[SENT {sent_count+1}/{len(BATCH_7)}] {target_email} ({item['venue']})")

            contacted_emails.add(target_email)
            if not is_generic:
                contacted_domains.add(domain)
            sent_count += 1

            with open(CSV_PATH, "a", newline="", encoding="utf-8") as cf:
                writer = csv.writer(cf)
                writer.writerow([
                    item["id"],
                    item["venue"],
                    item["contact_name"],
                    item["email"],
                    "",
                    item["location"],
                    item["vertical"],
                    item["subject"],
                    f"Sent ({time.strftime('%Y-%m-%d %H:%M')})"
                ])

            time.sleep(3)
        except Exception as e:
            print(f"[FAILED] {target_email}: {e}")
            failed_count += 1

ledger["contacted_emails"] = sorted(list(contacted_emails))
ledger["contacted_domains"] = sorted(list(contacted_domains))
ledger["last_synced"] = time.strftime("%Y-%m-%d %H:%M:%S")

with open(LEDGER_PATH, "w", encoding="utf-8") as f:
    json.dump(ledger, f, indent=2)

print(f"\n==========================================")
print(f"BATCH 7 COMPLETE: {sent_count} sent, {failed_count} failed.")
print(f"Ledger and prospects.csv updated.")
