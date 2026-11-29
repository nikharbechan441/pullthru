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

BATCH_6 = [
    {
        "id": "185",
        "venue": "Dabulamanzi Canoe Club",
        "contact_name": "Dabulamanzi Team",
        "email": "info@dabulamanzi.co.za",
        "location": "Emmarentia Dam, Johannesburg",
        "vertical": "Canoe & Surfski Club",
        "subject": "quick question re: weekend river trips & club braais at Dabs",
        "body": """Hi team,

Hope you have a busy weekend lined up on Emmarentia Dam.

Quick question - when members put together away-river trips, Thursday time-trial braais, or surfski tour bus splits, how are you managing the WhatsApp headcount and EFTs right now?

I built a small local site called PullThru (https://pullthru.co.za) for SA clubs. Organizers drop one link in the WhatsApp group and members tap to confirm or chip in via PayShap/Capitec Pay, with no app download needed.

It's free for groups up to 30 if it ever helps your captains or social committee.

Cheers,
Nikhar"""
    },
    {
        "id": "186",
        "venue": "Midmar Canoe Club",
        "contact_name": "Midmar Admin",
        "email": "admin@midmarcanoeclub.co.za",
        "location": "Midmar Dam, KZN",
        "vertical": "Canoe Club",
        "subject": "weekend paddle headcounts & club socials at Midmar",
        "body": """Hi there,

Hope things are going well down at Midmar Dam.

I built a simple SA web tool called PullThru (https://pullthru.co.za) after getting tired of chasing mates for EFT screenshots in WhatsApp groups. Whenever a paddler organizes a river trip shuttle, training weekend, or club bring-and-braai, they can drop a quick PullThru link in WhatsApp instead of tracking names manually.

People tap to lock in their spot (free RSVP or PayShap/Capitec Pay split) and everyone sees a clean live list.

Figured I'd share in case it saves your social organizers some admin. Free for groups up to 30.

All the best,
Nikhar"""
    },
    {
        "id": "187",
        "venue": "Oceana Power Boat Club",
        "contact_name": "Oceana Team",
        "email": "info@opbc.co.za",
        "location": "Green Point, Cape Town",
        "vertical": "Boat & Surfski Club",
        "subject": "quick question re: group paddles & socials at Oceana",
        "body": """Hi team,

Hope the Atlantic season is treating you well at Oceana.

Quick one - when members organize group downwind runs, boat outings, or clubhouse braais where people need to RSVP or split costs, are you still managing it through messy WhatsApp copy-paste lists and EFTs?

I built a lightweight tool called PullThru (https://pullthru.co.za) specifically for SA groups. You create a link in 10 seconds, post it in the chat, and folks tap to confirm or pay their share via PayShap/Capitec Pay.

Free to use for squads up to 30 people if your members ever want to try it.

Cheers,
Nikhar"""
    },
    {
        "id": "188",
        "venue": "Surfski School & Fish Hoek Beach Sports",
        "contact_name": "Surfski School Team",
        "email": "info@surfskischool.co.za",
        "location": "Fish Hoek, Cape Town",
        "vertical": "Surfski & Beach Sports",
        "subject": "group surfski bookings & False Bay outings",
        "body": """Hi team,

Hope the False Bay runs are looking good for the weekend.

When friends book a group surfski session or organize a social downwind paddle through you, I built a small SA tool called PullThru (https://pullthru.co.za) that makes collecting everyone's share a lot less painful for the person organizing.

Instead of one friend fronting the whole booking and chasing people for EFTs on WhatsApp, they drop a PullThru link and everyone settles via PayShap or Capitec Pay upfront.

Free for groups up to 30 if it's ever handy to pass on to group bookings.

Have a good weekend,
Nikhar"""
    },
    {
        "id": "189",
        "venue": "Digz Beach Volleyball",
        "contact_name": "Karina",
        "email": "karina@digzbeach.co.za",
        "location": "Edenvale, Johannesburg",
        "vertical": "Beach Volleyball League",
        "subject": "quick question re: Digz team captains collecting player fees",
        "body": """Hi Karina,

Hope the leagues at Digz are pumping this week.

Quick question - do your team captains ever struggle to get match fees or tournament entry splits out of their players before arriving on the sand?

I built a simple local tool called PullThru (https://pullthru.co.za) for SA social sports groups. A captain drops a quick link in their WhatsApp chat and teammates tap to lock in their spot via PayShap or Capitec Pay before match night, so nobody has to front cash or chase EFTs afterward.

It's free for groups up to 30 players. Happy to send a quick example if you'd ever want to share it with your captains.

Cheers,
Nikhar"""
    },
    {
        "id": "190",
        "venue": "Claremont Action Sports Arena",
        "contact_name": "Claremont Arena Team",
        "email": "info@claremontarena.co.za",
        "location": "Claremont, Cape Town",
        "vertical": "Action Sports Arena",
        "subject": "quick question re: action cricket & soccer team splits",
        "body": """Hi team,

Hope you have a packed week of leagues in Claremont.

Wanted to ask - how often do your team captains pitch up short or still owe court money because half their squad promised to EFT later?

I built a small local web tool called PullThru (https://pullthru.co.za) to fix that exact headache. Captains make a 10-second link for their game and drop it in WhatsApp. Players tap to lock in their spot with PayShap or Capitec Pay before kickoff, so the captain isn't left holding the bag.

Free for teams up to 30 players if you ever want to test it out.

Cheers,
Nikhar"""
    },
    {
        "id": "191",
        "venue": "Extreme Adventure Camp",
        "contact_name": "Extreme Adventure Team",
        "email": "bookings@extremeadventurecamp.co.za",
        "location": "Hazyview, Mpumalanga",
        "vertical": "River Rafting & Quad Biking",
        "subject": "group quad & rafting bookings around Hazyview",
        "body": """Hi team,

Hope Hazyview is busy heading into the weekend.

Quick one - when a birthday or bachelor group books river rafting or quads with you, do you find the organizer sometimes delays paying the deposit because they're still waiting on 10 friends to EFT them?

I built a simple SA tool called PullThru (https://pullthru.co.za) for group organizers. Instead of chasing everyone individually on WhatsApp, they share one link and friends chip in via PayShap or Capitec Pay right there.

It's free for groups up to 30 if it's ever helpful to mention to bigger group enquiries.

All the best,
Nikhar"""
    },
    {
        "id": "192",
        "venue": "R.E.A.L Adventures",
        "contact_name": "REAL Adventures Team",
        "email": "booking@realadventures.co.za",
        "location": "Parys / Vaal River, Free State",
        "vertical": "Rafting & Outdoor Adventures",
        "subject": "Vaal rafting & quad group deposits",
        "body": """Hi team,

Hope the Vaal River bookings are keeping you busy.

Just wanted to share something I built locally called PullThru (https://pullthru.co.za). When friend groups book rafting, quads, or paintball in Parys, usually one poor organizer has to collect R500 a head from 15 people on WhatsApp before paying your deposit.

PullThru gives them a 10-second link for the group chat so everyone confirms and pays their split via PayShap or Capitec Pay upfront, with no app to install.

Free for up to 30 people if you ever want to pass it along to group organizers.

Cheers,
Nikhar"""
    },
    {
        "id": "193",
        "venue": "Four Rivers Rafting & Adventures",
        "contact_name": "Four Rivers Team",
        "email": "info@fourriversadventures.co.za",
        "location": "Central Drakensberg, KZN",
        "vertical": "Rafting, Quad Biking & Ziplining",
        "subject": "Drakensberg group bookings & deposit splits",
        "body": """Hi team,

Hope things are going well out in the Central Berg.

Quick question - when weekend friend groups or bachelor parties enquire for rafting, quads, or ziplining, do bookings ever stall while the organizer chases everyone else for EFTs?

I built a lightweight SA tool called PullThru (https://pullthru.co.za) that gives group organizers an instant WhatsApp roll-call and PayShap/Capitec Pay split link. That way everyone pays their share upfront and the organizer can lock in your booking straight away.

Free for groups up to 30 if it ever helps close group enquiries faster.

Have a great weekend,
Nikhar"""
    },
    {
        "id": "194",
        "venue": "Abseil Africa",
        "contact_name": "Abseil Africa Team",
        "email": "info@abseilafrica.co.za",
        "location": "Cape Town, Western Cape",
        "vertical": "Abseiling & Group Adventures",
        "subject": "group abseil bookings on Table Mountain",
        "body": """Hi team,

Hope the Cape Town weather is playing along for Table Mountain trips.

When social groups or birthday crowds book an abseil session with you, usually one friend ends up fronting the booking and chasing everyone for EFTs in WhatsApp afterwards.

I put together a simple local tool called PullThru (https://pullthru.co.za) that lets that organizer share one link in the group chat so everyone confirms and pays their share via PayShap or Capitec Pay upfront.

Free for groups up to 30 if you ever want to mention it to group organizers.

Cheers,
Nikhar"""
    },
    {
        "id": "195",
        "venue": "Gayle Padel Club",
        "contact_name": "Gayle Padel Team",
        "email": "info@gaylepadelclub.co.za",
        "location": "Pretoria & Durban North",
        "vertical": "Padel Club",
        "subject": "quick question re: padel 4-ball splits & social nights",
        "body": """Hi team,

Hope the courts at Gayle are packed this week.

Quick question - for social nights, mixers, or regulars organizing 4-ball court splits, are your players still sorting out R150 EFTs manually over WhatsApp?

I built a simple SA web tool called PullThru (https://pullthru.co.za) so players can drop a quick link in their WhatsApp padel group, lock in the 4 spots, and split the court fee via PayShap or Capitec Pay in two taps.

Free for groups up to 30 if you ever want to share it with your social regulars.

Cheers,
Nikhar"""
    },
    {
        "id": "196",
        "venue": "Bryanston Country Club",
        "contact_name": "Bryanston CC Functions",
        "email": "functions@bryanstoncc.co.za",
        "location": "Bryanston, Johannesburg",
        "vertical": "Country Club & Golf Days",
        "subject": "social fourballs & group golf day collections at BCC",
        "body": """Hi team,

Hope things are busy at Bryanston Country Club heading into the weekend.

I built a small local tool called PullThru (https://pullthru.co.za) for SA golf and sports groups. When members or private groups organize a weekend fourball, away tour, or 20-player social golf day, usually one organizer gets stuck chasing everyone for green fee EFTs on WhatsApp.

PullThru gives them one clean link to drop in the chat so players tap to RSVP and settle their share via PayShap or Capitec Pay. Free for groups up to 30.

Figured I'd share in case it's ever handy for your social captains or group organizers.

Best regards,
Nikhar"""
    },
    {
        "id": "197",
        "venue": "Hout Bay Yacht Club",
        "contact_name": "Hout Bay Yacht Club Team",
        "email": "manager@hbyc.co.za",
        "location": "Hout Bay, Cape Town",
        "vertical": "Yacht Club",
        "subject": "quick question re: crew braais & club socials at HBYC",
        "body": """Hi team,

Hope you have good wind and a busy weekend in Hout Bay.

Quick one - when boats or club members organize crew braais, regatta food kitties, or social nights at HBYC, how are they handling headcounts and chip-ins right now?

I built a simple SA tool called PullThru (https://pullthru.co.za) where an organizer makes a 10-second link for the WhatsApp group and members tap to RSVP or chip in via PayShap/Capitec Pay (no app download needed).

It's free for groups up to 30 if it ever saves your committee or skippers some admin.

Cheers,
Nikhar"""
    },
    {
        "id": "198",
        "venue": "Holla Trails Ballito",
        "contact_name": "Holla Trails Team",
        "email": "trailmaster@hollatrails.co.za",
        "location": "Ballito, KwaZulu-Natal",
        "vertical": "MTB Trail Park",
        "subject": "weekend MTB bunch ride headcounts at Holla Trails",
        "body": """Hi team,

Hope the Ballito trails are riding well this week.

I built a simple local tool called PullThru (https://pullthru.co.za) for SA riding and trail groups. Whenever a crew organizes a Saturday morning group ride, post-ride breakfast kitty, or weekend trail pass split, they drop a quick PullThru link in WhatsApp instead of tracking names manually.

Riders tap once to confirm or chip in via PayShap/Capitec Pay, and the ride captain sees a clean live list.

Free for squads up to 30 riders if you ever want to pass it on to your regular riding groups.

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

    for item in BATCH_6:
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
            print(f"[SENT {sent_count+1}/{len(BATCH_6)}] {target_email} ({item['venue']})")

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
print(f"BATCH 6 COMPLETE: {sent_count} sent, {failed_count} failed.")
print(f"Ledger and prospects.csv updated.")
