# University of Hyderabad (UoH, "HCU"): Student Life, Residential and Amenity Places, Natural Heritage and Campus Culture. Ground Truth and Game-Content Check

Research date: 2026-12-10. Scope: hostels, food, amenities, sports, gates, guest houses, nature, heritage, culture and sensitive topics. Map positions and academic or administrative buildings are covered by other researchers.

**Legend**
- Confidence tags: **[C]** = confirmed by 2 or more independent sources; **[S]** = single source; **[F]** = folklore, informal or unverified.
- "(excerpt)" after a link means I saw that page only through a search-engine summary, not by opening it. Treat these as weaker evidence. Two university subdomains (cwo.uohyd.ac.in and intranet.uohyd.ac.in) refused connections from this environment, and the shared web-search budget ran out near the end. Some names (Auroya, Chinna Gudi, Secret Lake, Amphi Lake, Tamarind Tree) could therefore not be searched one by one.
- Game verdicts: **CORRECT**; **ACCEPTABLE** (informal, folklore or generic name, fine to keep); **WRONG** (correct name given); **OFF-CAMPUS**; **INVENTED** (no evidence found in any source reviewed); **PLAUSIBLE** (one recent source only).
- The most useful recent primary source is the *"University of Hyderabad: Campus QR Code Directory, 14-08-2026"* ([QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)). It is an 8-page PDF on the School of Computer and Information Sciences (SCIS) server and lists SCHOOLS, FACILITIES, HOSTELS and OTHERS, with a Google Maps link for each place (the map researcher may want these links). I extracted its text myself, and the names below are quoted from it exactly.
- Game files checked (read-only): `src/data/locations.json` (categories residential, amenities, sports, student-life, hospitality, gates, nature-rocks, heritage), `src/data/npcs.json`, `src/data/quests.json`, `src/ui/NightActivitiesUI.js`, `src/multiplayer/ClubSystem.js`, `src/multiplayer/CampusEventSystem.js`, `src/studentlife/ScheduleSystem.js`, `src/studentlife/SocialFeedSystem.js`.

---

## Q1. What are the real hostels (official names and letters or numbers)? Is "MHK Hostel" real, and what does it stand for?

### Takeaway
Men's hostels are lettered: A to L, where E is the "NRS" (New Research Scholars) hostel with an E-Annex, plus newer "M" hostel blocks reported in November 2026. Ladies' hostels are numbered LH-1 to LH-10, and international students live in Tagore International House. "MHK" is real only as short for **Men's Hostel K (MH-K)**. The game's long forms, "Maulana Hasrat Mohani Hostel" and "Moulana Abul Kalam Azad Hostel", have no support in any source.

### Cited Findings
- UoH has 23 hostels, 13 for men and 10 for women, and about 90% of students live on campus. Tagore International House serves international students. Source: [Wikipedia: University of Hyderabad](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[C]** (the 23-hostel count also appears on the Chief Warden's Office site below)
- The Chief Warden's Office (CWO) 2018-19 occupancy table lists Men's Hostels A to L, including "E (NRS)" and "E (Annexe)", and Ladies' Hostels I to IX, housing more than 4,500 students. Source: [CWO Hostel Accommodation (excerpt)](https://cwo.uohyd.ac.in/?p=64). **[S]**
- The QR Directory 2026 HOSTELS section lists, verbatim: "Ladies Hostels 1, 2, 3, 4, 5, 6"; "Ladies Hostels 7 & 8"; "Ladies Hostels 9 & 10"; "Mens Hostels A, D, H"; "Mens Hostel B, C, NRS Hostel & Annex"; "Mens Hostels F, G"; "Mens Hostels I, J, K & L"; "Tagore International House". Source: [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[S]** (a semi-official university document, and the most recent one)
- On research scholars, the CWO says: "Only Ladies' Hostel (LH-III), VI and VII and Men's Hostel-E, E-Annex, MH-K accommodate Research Scholars." Source: [CWO hostel admission guidelines 2025-26 (excerpt)](https://cwo.uohyd.ac.in/?p=1628). **[S]** I could not open the page, so whether this quote comes from ?p=1628 or ?p=64 is uncertain.
- On NRS and the M hostels, a 21 Nov 2026 report says students "staying at New Research Scholars (NRS) and M-Hostel, both boys' hostels" fell ill. It adds that "food prepared at the NRS hostel was being transported to the M-Hostels" because the M-Hostels have no kitchen of their own, and that students asked for "better maintenance of all hostel messes" and a nutritionist. Source: [The Hans India, 21 Nov 2026](https://www.thehansindia.com/news/cities/hyderabad/45-students-hospitalised-for-food-poisoning-at-uoh-1144246). **[S]**
- The Office of International Affairs calls the international residence the "Tagore International Guest House which is exclusive for International students and scholars". Source: [OIA, UoH (excerpt)](https://oia.uohyd.ac.in/?p=786). It is listed under HOSTELS in the [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[C]**
- A "Friends Tea House" on South Campus opened on 11 April 2023 for international students. Source: [UoH Harmony, The Tea House (excerpt)](https://harmony.uohyd.ac.in/tea-house/). **[S]**
- No source mentions a "Hasrat Mohani" hostel at any Hyderabad university. The neighbouring Maulana Azad National Urdu University (MANUU), named after Maulana Azad, runs its own hostels. Source: [MANUU hostel facilities (excerpt)](https://manuu.edu.in/University/Students/Hostels). **[F]** (negative finding)
- How messes are run: the CWO's Mess Supplies Committee is re-formed every month, with members rotated from the hostels. It includes mess secretaries, hostel committee members, mess committee members, wardens, mess supervisors, cooks, and the president of the UoH Students' Union (UoHSU) or a nominee. The CWO also gives a Vice-Chancellor's award for outstanding mess secretaries. Source: [CWO Mess Supplies Committee rules (excerpt)](https://cwo.uohyd.ac.in/mess-supplies-committee-msc-rules-norms/). **[S]**
- "RV Panchajanya" (also listed as "RV Bhaiji Panchajanya") is a private apartment project by R.V. Nirmaan at CMC Enclave, Kondapur. One listing gives about 3 acres, 312 units and 3 towers. Sources: [Square Yards](https://www.squareyards.com/hyderabad-residential-property/rv-panchajanya/114784/project); [ghar.tv (excerpt)](https://www.ghar.tv/rv-bhaiji-panchajanya-kondapur-hyderabad-okiw9487101816). **[C]** (it is a private, off-campus project)

### Inferences
- MHK = **Men's Hostel K (MH-K)**. Two things support this: the CWO uses the label "MH-K", and the QR Directory lists "Mens Hostels I, J, K & L". The spoken nickname ("K hostel"?) is not verified.
- LH-10 appears in 2026 but not in the 2018-19 table (I to IX), so it is a newer hostel, which fits the game's "Modern" description. The "M-Hostels" appear in neither the 2018-19 table nor the Aug 2026 directory, but the Nov 2026 report names them, so they are probably new blocks.
- **Design note:** the CWO excerpt says MH-K houses research scholars. A first-year master's or integrated student (a "fresher") would therefore normally live in a different men's hostel. Either make the player a new PhD scholar, or let the player choose a men's hostel or a ladies' hostel. Making every player check into a men's hostel is also a gender assumption worth removing.

#### Game content check: residential (locations.json)
| # | Game name (aliases) | Verdict | Evidence | Suggested fix |
|---|---|---|---|---|
| 8 | International Students Hostel Central (ISH Central; International Hostel; Foreign Students Dorm) | INVENTED (duplicate of Tagore International House) | The only documented international residence is Tagore International House ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad); [QR 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)) | Merge into #10, or turn it into the real "Friends Tea House" (South Campus, opened 2023, [Harmony (excerpt)](https://harmony.uohyd.ac.in/tea-house/)). Drop the phrase "Foreign Students Dorm". |
| 10 | Tagore International House (TIH; Tagore House; International Scholars House) | CORRECT | [QR 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf); [OIA (excerpt)](https://oia.uohyd.ac.in/?p=786) | Keep. Remove "Historic" and the neem-courtyard claim (no evidence). Add the alias "Tagore International Guest House". "TIH" is ACCEPTABLE but not seen in any source. |
| 11 | Men's Hostel J (MH-J) | CORRECT name | QR 2026 "Mens Hostels I, J, K & L" | Description says it houses research scholars, but per the CWO excerpt they live in E, E-Annex and K. Say "postgraduate students". |
| 12 | Men's Hostel I (MH-I) | CORRECT | QR 2026 | None needed. |
| 13 | MHK Hostel (MHK; MHK Dorm; "Moulana Abul Kalam Azad Hostel"; description "Maulana Hasrat Mohani Hostel") | Name CORRECT as the abbreviation MH-K; long forms WRONG or INVENTED | CWO "MH-K" ([excerpt](https://cwo.uohyd.ac.in/?p=1628)); QR 2026 | Rename to "Men's Hostel K (MH-K)", with aliases "MH-K" and "K Hostel". Delete both Maulana names. Description: "Men's hostel in the I to L cluster; houses research scholars". |
| 14 | Ladies Hostel 8 | CORRECT | QR 2026 "Ladies Hostels 7 & 8" | None needed. |
| 15 | Ladies Hostel 10 (LH-10) | CORRECT (newer hostel) | QR 2026, compared with the 2018-19 CWO table | "Solar-heated water" is unverified but harmless. |
| 32 | Hostel C (MH-C) | CORRECT | QR 2026 "Mens Hostel B, C, NRS Hostel & Annex" | Position is for the map researcher. |
| 34 | Men's Hostel H (MH-H) | CORRECT | QR 2026 "Mens Hostels A, D, H" | None needed. |
| 35 | Men's Hostel D (MH-D) | CORRECT name | QR 2026 | Drop "senior research scholars" (see the CWO excerpt). |
| 64, 65 | Ladies Hostel 1, Ladies Hostel 2 | CORRECT | QR 2026 "Ladies Hostels 1, 2, 3, 4, 5, 6" | Peacocks near the balconies is plausible: campus has "hundreds of peacocks" ([Telangana Today 2020](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad)). |
| 66 | Ladies Hostel 3 and Mess | CORRECT (the mess is generic) | QR 2026; CWO excerpt (LH-III houses research scholars) | Optionally say it houses research scholars. A mess name is unverified. |
| 67 | Ladies Hostel 4 | Name CORRECT; description WRONG | No source describes a "peacock nature sanctuary" on campus | Remove "southern peacock nature sanctuary". Mention Peacock Lake only if the map confirms it is nearby. |
| 68 | Men's Hostel M (MH-M) | PLAUSIBLE (one recent source) | [Hans India, Nov 2026](https://www.thehansindia.com/news/cities/hyderabad/45-students-hospitalised-for-food-poisoning-at-uoh-1144246) | Keep. Use a real detail: "newer men's hostel blocks; meals come from the NRS mess". Drop the claims about which departments live there. |
| 70 | East Campus Faculty Residences ("Professors Enclave") | ACCEPTABLE generic (unverified) | No source | Keep as "Staff Quarters" and drop "Professors Enclave". |
| 79 | Ladies Hostel 9 | CORRECT | QR 2026 | None needed. |
| 80 | Ladies Hostel 7 | CORRECT | QR 2026; CWO excerpt (LH-VII houses research scholars) | Optionally say "research scholars". |
| 81 | Men's Hostel L | CORRECT | QR 2026 | None needed. |
| 82 | Faculty A Quarters ("Type A Residences") | ACCEPTABLE generic (unverified) | No source | Use a generic name such as "Staff Quarters (South)". |
| 88 | RV Panchajanya Kondapur | OFF-CAMPUS, and a private residential complex | [Square Yards](https://www.squareyards.com/hyderabad-residential-property/rv-panchajanya/114784/project) | Remove it, or draw an unnamed skyline beyond the boundary wall. Do not name a private housing society. |
| (missing) | MH-A, MH-B, MH-E "NRS" and E-Annex, MH-F, MH-G, LH-5, LH-6 | Real hostels that are absent from the game | [QR 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf) | Add "NRS (New Research Scholars) Hostel and Mess", since it feeds the M-Hostels. Others are optional. |

### Gaps
- cwo.uohyd.ac.in could not be opened, so the current (2026-27) allocation of PG, integrated (IMA) and PhD students and the current capacities are unverified. The rule about which hostels house research scholars comes from a search excerpt.
- I found no source for spoken hostel nicknames other than "NRS", nor for the "TIH" acronym. No source says which hostels share which mess, apart from NRS feeding the M-Hostels.
- I found no names for faculty or staff quarters.

---

## Q2. What are the real food places and amenities, and what do students call them? (Includes guest houses and gates)

### Takeaway
Documented food places:
- the **Sukoon Canteen, also known as GOPS**, a long-running campus outlet;
- the **UGC-NRC Canteen**;
- the **North and South Shopping Complexes**, which students call **"shopcom"** (with a "dhaba" at the North one);
- hostel messes;
- a **Lake View Guest House canteen**;
- the **Friends Tea House** for international students.

Wikipedia counts seven canteens.

Documented amenities:
- the **Health Centre** (24x7 emergency care and ambulance; outpatient clinic, or OPD, 9:00 to 17:30 on working days);
- the **India Post Office**;
- **State Bank of India (SBI) campus branches** ("H C U Admin" and "HUC");
- the **Yoga Center**;
- three guest houses plus one for HRDC participants, including **Lake View** and **South Campus**;
- three named gates: **HCU North Gate**, **HCU South Gate** and **HCU Small Gate**.

### Cited Findings
**Food**
- QR Directory 2026 FACILITIES, verbatim: 1 "South Campus Guest House"; 2 "UGC-NRC Canteen"; 3 "Yoga Center"; 4 "Sukoon Ground"; 5 "Sukoon Canteen/GOPS"; 6 "Zakir Hussain Lecture Hall Complex"; 7 "IGM Library, UoH"; 8 "Savitribai Phule DST Auditorium"; 9 "Health Center"; 10 "North Shopping Complex"; 11 "Administration Building"; 12 "Indoor Stadium And Gym"; 13 "India Post Office"; 14 "South Shopping Complex"; 15 "Lake View Guest House"; 16 "Amphitheater UoH". Source: [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[S]**
- Wikipedia lists "two shopping complexes (North and South campus) and seven canteens". Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[C]** for the two shopping complexes (QR 2026 agrees); **[S]** for the count of seven canteens.
- On GOPS: in June 2017 officials raided campus shops, including "GOPS" and "Shiva Shakti Traders (Sunil Shop)", seized stale or expired food and sealed the shops "until further notice". Both had "functioned from within the campus for a long time". Food contracts are awarded by tender to the lowest bidder, and one operator had held a contract for more than 20 years. Source: [The News Minute (TNM), 21 Jun 2017](https://www.thenewsminute.com/article/uni-hyderabad-crack-down-stale-campus-food-are-only-shop-owners-blame-63979). Together with the QR entry "Sukoon Canteen/GOPS", this means **[C]**: GOPS is a long-standing campus food outlet that is now listed as the Sukoon Canteen.
- After that crackdown, UoH banned outside processed and cooked food on campus, and students criticised the ban. Source: [TNM (excerpt)](https://www.thenewsminute.com/article/uni-hyd-bans-outside-food-safeguard-campus-eateries-students-call-it-ridiculous-69949). **[S]** (2017; may no longer apply)
- In 2014 students demanded a North Indian canteen. Source: [Deccan Chronicle, 2014 (title)](https://www.deccanchronicle.com/141030/nation-current-affairs/article/demand-north-indian-canteen-hcu). **[S]**
- The Students' Welfare office issued a circular on grievances about canteens and shops on 2 Jan 2026. Source: [UoH intranet circular (title only)](https://intranet.uohyd.ac.in/wp-content/uploads/2026/01/Circular-Grievance-concerning-the-canteens-or-shops-at-UoH.pdf). **[S]**
- The Lake View Guest House canteen restarted on 3 Nov 2025 under a newly engaged caterer. Source: [UoH intranet circular (excerpt)](https://intranet.uohyd.ac.in/wp-content/uploads/2025/11/Lake-View-Guest-House_Canteen_03Nov2025.pdf.pdf). **[S]**
- On the student word "shopcom": the North Shopping Complex was "Formerly called 'shopcom'" and was later "christened velivada by the Ambedkar Students Association". The article also mentions "students sipping tea or getting a meal at the dhaba" there. Source: [The Wire, 19 Jan 2017](https://m.thewire.in/article/rights/hcu-dalit-rohith-vemula/amp). **[S]** This is a sensitive site; see Q6.

**Amenities**
- Health Centre:
  - Primary and emergency care 24x7 for students, staff and dependants, and an ambulance round the clock (040-23132400 / 9000003208). Source: [UoH Health Centre (excerpt)](https://uohyd.ac.in/health-centre/).
  - Two working ambulances, one of which runs in three shifts, 24x7x365. Source: [UoH Health Centre p=357 (excerpt)](https://uohyd.ac.in/?p=357).
  - The OPD runs 9:00 am to 5:30 pm on working days, and X-ray is available only in working hours.
  - Health insurance is mandatory for students and covers in-patient treatment up to Rs 75,000.

  **[C]** (two university pages)
- The Student Services page lists: Health Centre, Psychological Counselling, Sports, Computer Centre and Campus Network, Guest House, Other Amenities, Anti-Ragging Cell and Helpline, Equal Opportunity Cell, SEDG Cell, Campus School and Central Timetable. Source: [UoH Student Services](https://uohyd.ac.in/?p=4236). **[S]**
- SBI branches (excerpts):
  - "H C U Admin" branch, IFSC SBIN0015612, at Central University Campus, Gachibowli. Sources: [Cleartax](https://cleartax.in/ifsc-code/state-bank-of-india/hyderabad/h-c-u-admin/SBIN0015612); [BankBazaar](https://www.bankbazaar.com/ifsc-code/state-bank-of-india/andhra-pradesh/hyderabad/h-c-u-admin-branch.html).
  - "HUC Hyderabad" (Hyderabad University Campus) branch, IFSC SBIN0005916. Source: [Stablemoney](https://stablemoney.in/ifsc-code/state-bank-of-india-details/huc-hyderabad/hyderabad/SBIN0005916).
  - Opening hours differ between these aggregator sites.

  **[C]** that SBI branches exist on campus (the sites copy RBI IFSC data); the ATM is not verified.
- India Post Office: [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[S]**
- Guest houses: "three Guest Houses and one exclusively for participants of the Human Resource Development Centre". Lake View "was the first to be set up and has about 30 single and double rooms". Source: [UoH Guest House page (excerpt)](https://uohyd.ac.in/?p=388). Lake View and South Campus Guest House both appear in QR 2026. In 2020 the university planned to turn 30 Lake View rooms into Covid isolation rooms. Source: [NewsMeter (excerpt)](https://newsmeter.in/uoh-proposes-to-convert-varsitys-guest-house-to-isolation-ward). **[C]** for Lake View.
- Gates: QR 2026 OTHERS lists "HCU Small Gate", "HCU North Gate" and "HCU South Gate" ([QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)). A "main gate" is mentioned informally: "Menhir Rock, near the main gate" ([Telangana Today 2020](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad)). **[S]**
- "Zakir Hussain Lecture Hall Complex" is a lecture-hall building, not a food court ([QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)). **[S]**

### Inferences
- "Sukoon Canteen" is a correct name, and "GOPS" (spoken "Gops") is the outlet or student name, so use both: "Sukoon Canteen (Gops)". The fest, the Sukoon Ground and the canteen probably share the name for a reason, but no source says so.
- "Shopcom" is the attested student word for the shopping complex. "North Shopcom" and "South Shopcom" are natural extensions but unverified.
- "Zakir Food Court" (used in ScheduleSystem, SocialFeedSystem and UIManager) has no evidence and looks like a corruption of "Zakir Hussain Lecture Hall Complex".
- The game's flavour menu (Irani chai, Osmania biscuits, samosas, egg Maggi) is generic Hyderabad and hostel fare. It is ACCEPTABLE, but I did not verify it as any real outlet's menu.

#### Game content check: amenities, hospitality, gates (and food in JS files)
| # / file | Game name (aliases) | Verdict | Evidence | Suggested fix |
|---|---|---|---|---|
| 9 | South Shopping Complex (South Canteen; South Complex) | CORRECT | QR 2026; [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad) | Add the alias "South Shopcom" (informal). "South Canteen" is unverified. Late-night egg rolls are FOLKLORE (unverified). |
| 31 | State Bank of India (SBI) Campus Branch and ATM | CORRECT (branch); ATM unverified | [Cleartax](https://cleartax.in/ifsc-code/state-bank-of-india/hyderabad/h-c-u-admin/SBIN0015612); [Stablemoney](https://stablemoney.in/ifsc-code/state-bank-of-india-details/huc-hyderabad/hyderabad/SBIN0005916) | Name it "SBI (HCU branch)". The "first-week stipend rush" is unverified; keep it vague. |
| 33 | North Shopping Complex (North Complex; North Canteen; Xerox and Stationery Complex) | CORRECT name; the site is sensitive | QR 2026; [The Wire 2017](https://m.thewire.in/article/rights/hcu-dalit-rohith-vemula/amp) | Add the alias "Shopcom". This is where the Velivada and the Rohith Vemula memorial are; handle as described in Q6. |
| 38 | Health Center (Health Centre; Campus Clinic) | CORRECT; description partly wrong | [Health Centre (excerpt)](https://uohyd.ac.in/health-centre/) | Use the official spelling "Health Centre". Say "24x7 emergency care and ambulance; OPD 9:00 to 17:30 on working days". "Free consultations" is unverified. |
| 39 | Tea and Snack Shop | ACCEPTABLE generic | No source | Fine as generic. |
| 42 | Karthik Sim Cards and Xerox | Unverified; possibly a real small business with an owner's name | No source (not searched; budget exhausted) | Use a generic name such as "Xerox and SIM Shop". |
| 59 | Sukoon Canteen (Sukoon; Sukoon Tea and Maggi; East Student Canteen) | CORRECT | QR 2026 "Sukoon Canteen/GOPS"; [TNM 2017](https://www.thenewsminute.com/article/uni-hyderabad-crack-down-stale-campus-food-are-only-shop-owners-blame-63979) | Add the alias "Gops" or "GOPS". Do not joke about stale food, since a real business was raided. |
| 60 | UGC-NRC Canteen | CORRECT | QR 2026 | The menu claims (filter coffee, dosa) are unverified but fine as flavour. |
| 69 | Campus Dhobi and Laundry Center | ACCEPTABLE generic (unverified) | No source | Fine as generic. |
| 74 | India Post Office (PIN 500046) | CORRECT name | QR 2026 "India Post Office" | The PIN code was not verified here (see Gaps). |
| 78 | Sajon Ray Kirana | Unverified; possibly a real shop named after a person | No source | Use a generic name such as "Campus Kirana Store". |
| 91 | Overhead Water Tank | ACCEPTABLE generic | No source | Drop "visible from miles along the Gachibowli highway" (hyperbole). |
| 95 | Gachibowli Sports Complex Parking | OFF-CAMPUS | Belongs to the state-run stadium complex (see Q3) | Remove it, or show it outside the boundary. |
| 72 | Silver Jubilee Guest House | INVENTED or WRONG | The university lists three guest houses plus an HRDC one; the named ones are Lake View, South Campus and Tagore International ([Guest House page (excerpt)](https://uohyd.ac.in/?p=388); QR 2026) | Rename to "Lake View Guest House" (the first, about 30 rooms, with a canteen since Nov 2025) or "South Campus Guest House". The rock garden and fountains are unverified. |
| 41 | HCU Small Gate / Security Office | CORRECT | QR 2026 "HCU Small Gate" | Keep. |
| 71 | East Boundary Security Gate (East Checkpoint) | INVENTED (generic) | Only North, South and Small gates are named in QR 2026 | Either map it to a real gate or label it clearly as an internal road checkpoint. |
| 75 | Gate 3, Interdisciplinary Research Center (IDC Gate) | INVENTED (no "Gate 3" found) | QR 2026 has no numbered gates | Rename to "HCU North Gate" if the position fits (map researcher to confirm), or use a fictional internal checkpoint. |
| 83 | South Gate | CORRECT | QR 2026 "HCU South Gate" | "Historic stone pillars" is unverified; tone it down. |
| ScheduleSystem.js 12:30, SocialFeedSystem.js p6, UIManager | "Zakir Food Court" / "Zakir Complex food stalls" | INVENTED | QR 2026 lists "Zakir Hussain Lecture Hall Complex" | Replace with "hostel mess" or "Sukoon Canteen (Gops)". |
| NightActivitiesUI.js | "South Complex Night Food Hub" (Irani chai, Osmania biscuits, samosa, egg Maggi) | ACCEPTABLE generic; whether food is served late at night is unverified | No source for night hours | Rename to "Shopcom chai stall". Keep the menu. |

### Gaps
- I found no verified list of the seven canteens, the school canteens, or the individual shops at the shopping complexes (bakery, juice, photocopy, stationery).
- GOPS opening hours, and whether any outlet serves late at night, are unverified.
- The India Post PIN (500046), the ATM, the dhobi or laundry, and the "Karthik" and "Sajon Ray" shops were not verified (search budget exhausted).
- I did not confirm whether the informal "main gate" is the same as "HCU North Gate"; that is for the map researcher.

---

## Q3. Which sports facilities are on campus, and are GMC Balayogi Athletic Stadium and the Gachibowli Indoor Stadium part of the university?

### Takeaway
UoH's own facilities:
- a main sports complex with a cricket pavilion, a 400 m track, kho-kho, volleyball and a karate dojo;
- an **Indoor Stadium and Gym** with four synthetic badminton courts;
- a **South Campus sports complex** (basketball and two volleyball courts, opened 2016);
- a **Yoga Center**;
- popular floodlit "Night Cup" tournaments.

There is no evidence of a UoH swimming pool. **GMC Balayogi Athletic Stadium and the Gachibowli Indoor Stadium (with its aquatics and shooting venues) are not university facilities.** They are state venues run by the Sports Authority of Telangana, built in 2002-03 for the Afro-Asian Games. University sources say they stand partly on land taken from the original UoH allotment.

### Cited Findings
- The main sports complex has "a full-fledged standard size cricket pavilion, 400 meters standard running track, Kho-kho playing facility, Volleyball court, open Karate dojo, an indoor stadium housing four Yonex synthetic badminton courts". The facilities are free for the university community and open on Saturdays and Sundays except public holidays. Source: [UoH Sports and Physical Fitness (excerpt; the URL now returns 404)](https://uohyd.ac.in/sports/). **[S]**
- A South Campus sports complex with a synthetic basketball court and two volleyball courts opened in March 2016. Source: [UoH Herald (excerpt)](https://herald.uohyd.ac.in/sports-complex-inaugurated/). **[S]**
- "Indoor Stadium And Gym" is listed in the [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf), and a university page has the photo caption "Students playing badminton in the indoor stadium" ([uohyd.ac.in](https://uohyd.ac.in/?p=377)). **[C]**
- Yoga Center: [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[S]**
- Night tournaments include "Nari's Knight Cup" (cricket under floodlights at the Open-Air auditorium), the "Senthil Balraj Cricket Night Cup", a Football Night Cup, and basketball and volleyball night cups. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[S]**
- Searches found no UoH swimming pool; the pool results were for other institutions. **[F]** (negative finding)
- GMC Balayogi Athletic Stadium, per [Wikipedia: G. M. C. Balayogi Athletic Stadium](https://en.wikipedia.org/wiki/G._M._C._Balayogi_Athletic_Stadium):
  - It is operated by the Sports Authority of Telangana.
  - It is "part of a sports complex built in 2002 ... to host the 2003 Afro-Asian Games".
  - Capacity is 18,000.
  - It is "located beside International Institute of Information Technology (IIIT), Hyderabad".
  - The G. M. C. Balayogi Indoor Stadium is a separate venue with its own article.

  **[S]**
- On land history, a Siasat report quotes a university official saying "some 600 acres of UoH land was taken to build the Gachibowli stadium and other things in the vicinity" around 2003-04 ([Siasat (excerpt)](https://www.siasat.com/university-of-hyderabad-land-row-why-the-400-acres-may-not-get-saved-3201809/amp/)). Another Siasat piece gives 1,500 acres ([Siasat (excerpt)](https://www.siasat.com/university-of-hyderabad-land-row-will-the-gandhi-family-interfere-to-save-it-3201775/amp/)). **The two figures conflict.**

### Inferences
- The game's #87 "SATG" shooting range, #92 Balayogi stadium, #93 aquatics and indoor arena, and #95 sports parking are all **OFF-CAMPUS** state venues. "SATG" probably reflects Telangana's switch of official abbreviations from "TS" to "TG" in 2024, but I did not verify this.
- The university has its own 400 m track, so every "sprint around the Gachibowli Stadium track" mission can move to the campus track.

#### Game content check: sports
| # / file | Game item | Verdict | Fix |
|---|---|---|---|
| 16 | Volleyball Court (South Sports Court; "floodlit", "inter-hostel championships") | CORRECT in essence | Rename to "South Campus Sports Complex (basketball and volleyball)". Night tournaments are real ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)). |
| 30 | Indoor Stadium and Gym (badminton, table tennis, gym) | CORRECT | Four synthetic badminton courts are documented. "Produced national-level athletes" is unverified, so drop or soften it. |
| 63 | Tennis Court ("championship standard") | Unverified (no source) | Keep it generic if you keep it, and remove "championship standard". |
| 87 | SATG Shooting Ranges and Athletic Grounds | OFF-CAMPUS | Remove it, or show it as a neighbouring landmark outside the wall. |
| 92 | GMC Balayogi Athletics Stadium ("hosting university athletics meets") | OFF-CAMPUS | Present it as a visible neighbour, not a campus discovery. Replace it with the "University Sports Complex (cricket pavilion, 400 m track)". |
| 93 | Gachibowli Aquatics and Indoor Arena ("Olympic Swimming Stadium") | OFF-CAMPUS; UoH has no pool | Remove it from the campus discovery list. |
| 94 | Sports Turf and Football Field | ACCEPTABLE (football is played, with a Night Cup); the turf and floodlights are unverified | Keep it generic as "Football ground". |
| npcs.json coach_vikram | "Physical Education Director", "run laps across the stadium track" | ACCEPTABLE | Make him a generic coach so he does not stand in for the real Director of Physical Education. Point him to the campus 400 m track. |
| npcs.json guard_smallgate, prof_cr_rao | Point players to "Gachibowli Stadium (Pin 93)" and "GMC Balayogi Sports Complex" as if they were on campus | OFF-CAMPUS framing | Reword: "just outside campus, across the road". |
| quests.json sports_champion | Indoor Stadium, Volleyball Court, Tennis Court | Mostly fine | Swap Tennis for the "University Sports Complex track and cricket pavilion". |
| ClubSystem.js Athletics club | HQ at "GMC Balayogi Sports Complex (#92)"; mission "Stadium Lap" at #93 | OFF-CAMPUS | Move the HQ to the Indoor Stadium and Gym (#30) or a new University Sports Complex pin, with the lap on the campus 400 m track. |
| CampusEventSystem.js riddle 4 and quiz Q4 | "Gachibowli Stadium, West Campus"; "GMC Balayogi Complex & Stadium" as a campus facility | OFF-CAMPUS (and the hint names the wrong section) | Point to the University Sports Complex track. |
| ScheduleSystem.js 19:00 | "Student Centre / Stadium", targetLocId 93 | OFF-CAMPUS | Point to the Amphitheatre (#21), the Sukoon Ground, or the DST Auditorium (the academic researcher's area). |
| SocialFeedSystem.js p4 | "sprints around Gachibowli Stadium synth track" | OFF-CAMPUS | Change to "the university's 400 m track". |

### Gaps
- The official sports page now returns 404, so tennis courts, the football turf, gym equipment and floodlights are unverified. Sports Day 2025-26 (cricket, athletics, cross-country) was seen only in a search excerpt ([Herald (excerpt)](https://herald.uohyd.ac.in/?p=42652)).
- I found no source that states who holds title to the stadium land.

---

## Q4. What are the natural landmarks (rocks, lakes, check dams, biodiversity), and which of our nature and heritage names are real?

### Takeaway
**Real places:**
- **Mushroom Rock**, listed as "Mushroom Rocks" in the official 2026 directory and described as a city heritage rock site;
- **Buffalo Lake**, **Peacock Lake** and the **Buffalo Lake Cliff**;
- rock names used by campus climbers (folk names): **Cone Rock complex, Saucer Rock, Horizon Rock (one of the highest), Duckling Rock, Temple Rock, V.C. Rocks**;
- a **protected megalithic site with a "Menhir Rock" near the main gate**.

**Wildlife:** hundreds of peacocks, spotted deer, wild boar, hares, porcupines, mongoose, monitor lizards, snakes and flapshell turtles. Estimates are roughly 200 to 220 bird species and more than 700 plant species, though counts vary by source.

**Not real or unsupported:**
- **"Masoom's Rock" is not a real name**; it is an error for Mushroom Rock.
- Globbo Rock, Cherry Rock, Aquarium Rock, Auroya Dam, Secret Lake, Amphi Lake, the Check Dam, Chinna Gudi Temple and the heritage Tamarind Tree have no supporting evidence.
- The on-campus temples also conflict with UoH's stated policy against permanent religious structures.

### Cited Findings
**Rocks and heritage**
- "Mushroom Rocks" is listed under OTHERS in the [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[S]** (official listing)
- The "Sunday Climbers" article in the UoH Herald (17 Jun 2015) names these places: Mushroom Rock, "V. C. Rocks" (just before the V.C. Bungalow), Duckling Rock, Temple Rock, Saucer Rock, Cone Rock complex, Horizon Rock ("one of the highest rocks on campus"), Buffalo Lake Cliff and "Chimney climb rocks". It says tall rocks stand beside Peacock Lake and Buffalo Lake. The group was founded by a PhD scholar at the Centre for Neural and Cognitive Sciences (CNCS), meets every Sunday, and co-organised "Rockathon" events with the Society to Save Rocks and the Greater Hyderabad Adventure Club. Source: [UoH Herald, 2015](https://herald.uohyd.ac.in/?p=7156).
- A 2016 Herald follow-up repeats the list and calls the campus "2000 plus acres". Source: [UoH Herald, 2016](https://herald.uohyd.ac.in/?p=8775).
- Telangana Today (30 Dec 2020) lists the trekking spots Mushroom Rock (described as "a heritage rock site in the city"), the Cone Rock complex, VC Rocks, Temple Rock, Saucer Rock and the Buffalo Lake Cliff. It mentions "Menhir Rock, near the main gate, dated to 2000 BC", where five burial sites were excavated in 2004-05. Source: [Telangana Today](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad). Combined with the Herald, the climbers' rock names are **[C]**; they are informal names.
- Wikipedia describes "Deccan rock formations", "a protected megalithic site" and "two perennial and three seasonal lakes" on campus. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[C]** for the megalithic site (Telangana Today agrees).
- From PTI via Careers360 (31 Mar 2025): students say the 400-acre parcel "includes the Mushroom Rock area near UoH's East Campus". The state's industrial corporation, TGIIC, "prepared a plan to preserve the famous Mushroom rock and other rock formations as green spaces in its layout". Source: [Careers360/PTI](https://news.careers360.com/400-acres-of-land-belong-state-not-university-of-hyderabad-says-telangana-govt/amp). **[S]**
- On religious structures (13 Apr 2022): "a rock formation on campus, across Men's Hostel F" was painted and turned into a Ram shrine. The Registrar said: "Our university has a policy not to allow any permanent religious structure on the campus," and a committee was set up to look into it. Source: [TNM](https://www.thenewsminute.com/article/university-hyderabad-probe-ram-temple-set-campus-162866). **[S]** Other outlets reported the same event, e.g. [The Wire (title)](https://thewire.in/politics/on-ram-navami-abvp-allegedly-created-ram-temple-on-university-of-hyderabad-campus).
- A search for "Masoom's Rock" or "Masoom Rock" Hyderabad returned only unrelated music and comedy events. A search for "Globbo", "Aquarium Rock" or "Cherry Rock" returned nothing for UoH. **[F]** (negative findings)
- A search for a Sai Baba temple on or next to the UoH campus found none. **[F]** (negative finding)

**Lakes and water**
- The Herald calls Peacock Lake and Buffalo Lake "frequently visited water bodies" ([UoH Herald, 2015](https://herald.uohyd.ac.in/?p=7156)). Peacock Lake is described as a sensitive zone near the Vice-Chancellor's guest house, with sewage flowing in for about 20 years ([TNM (excerpt)](https://www.thenewsminute.com/article/peacock-lake-uoh-turning-toxic-and-potential-hazard-campus-wildlife-say-activists-59623)). A 2023 joint committee traced the pollution to "untreated sewage from a nallah and four drains passing from TNGOs colony area" ([India Environment Portal](https://www.indiaenvironmentportal.org.in/in-court/joint-committee-report-on-allegations-of-disposal-of-untreated-sewage-into-the-waterbodies-located-in-central-university-campus-greater-hyderabad-municipal-corporation-telangana-01042023)). **[C]** for the lake names.
- In 2017, campus garbage was being dumped "in the dumpyard near the Buffalo Lake". Source: [Deccan Chronicle 2017 (excerpt)](https://www.deccanchronicle.com/nation/current-affairs/010217/lake-in-university-of-hyderabad-turns-dumpyard.html). **[S]**
- Four campus lakes were desilted and repaired under Mission Kakatiya Phase II, with Rs 85 lakh sanctioned by the state; work began on 27 Apr 2016. Source: [UoH Herald, water conservation (excerpt)](https://herald.uohyd.ac.in/water-conservation/). **[S]**
- TGIIC says "Buffalo Lake and Peacock Lake are not in the limits of 400 acres" ([Careers360/PTI](https://news.careers360.com/400-acres-of-land-belong-state-not-university-of-hyderabad-says-telangana-govt/amp)). **[S]** This is a state agency's claim.
- No source mentions a check dam on campus. **[F]** (negative finding)

**Biodiversity** (the counts conflict)
- Wikipedia gives 734 plants, 10 mammals, 15 reptiles and 220 bird species, and names spotted deer, hares, peacocks, porcupines and wild boar. A study found 315 medicinal plant species. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad).
- LocalSamosa (2025), citing "university records", gives more than 700 flowering plants, 10 mammals, 15 reptiles and more than 200 birds. Source: [LocalSamosa (excerpt)](https://www.localsamosa.com/news/biodiversity-in-university-of-hyderabad-8921195). Combined with Wikipedia, this is **[C]**.
- Telangana Today 2020 ([link](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad)) reports:
  - more than 200 bird species and "hundreds of peacocks";
  - deer (the Telangana state animal) and the Indian roller, "Palapitta" (the state bird);
  - flapshell turtles, wild boar, hares, the Indian grey mongoose, porcupines and monitor lizards;
  - Indian rock pythons, cobras and Russell's vipers;
  - pangolins, which are no longer found on campus;
  - birds such as the pied cuckoo, Blyth's reed warbler and barn swallow;
  - trees such as the gum arabic tree, green chiretta, neem and cluster fig;
  - the student group Wild Lens, founded in 2012;
  - a founder's view that poaching is "a major threat";
  - a campus size of "1,600 acres".
- A Wild Lens newsletter gives a lower figure of about 120 bird varieties. Source: [UoH Herald (excerpt)](https://herald.uohyd.ac.in/?p=8756). This conflicts with the counts above.
- Opponents of the 2025 land plan cited more than 455 species of flora and fauna ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)). Another source gives more than 700 flowering plants and about 220 birds for the adjoining forest ([The Better India (excerpt)](https://thebetterindia.com/417932/kancha-gachibowli-a-closer-look-at-hyderabads-urban-forest)).
- Campus area figures conflict: 2,300 acres ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)), "2000 plus acres" ([Herald 2016](https://herald.uohyd.ac.in/?p=8775)) and 1,600 acres ([Telangana Today 2020](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad)).

### Inferences
- "Masoom's Rock" is almost certainly a mistranscription of **Mushroom Rock**. It feeds a quest objective, a club mission, a treasure-hunt riddle, a quiz answer and a sprint checkpoint, so fixing it is high priority.
- The best authentic replacements for the invented rocks are the climbers' names: Saucer Rock, Cone Rock complex, Horizon Rock, Duckling Rock and Buffalo Lake Cliff. Label them in the game as "names used by campus climbers". "Temple Rock" is a climbers' name for a rock; use it without a shrine.
- The game's invented "UoH Entrance Monument" should be replaced by the real heritage feature, the **megalithic burial site and Menhir Rock near the main gate**, which is about 2000 BC. Do not use the excavating professor's name.
- Peacocks really are the signature campus animal, so the game's emphasis on them is accurate. Also add spotted deer, wild boar, the Indian roller (Palapitta), monitor lizards, and snakes as a night-time safety note.

#### Game content check: nature-rocks and heritage
| # / file | Game name | Verdict | Fix |
|---|---|---|---|
| 1 | Check Dam UoH ("South Lake Dam"); the whole checkdam_buffer section | INVENTED or unverified (no source mentions a check dam) | Rename the area to a real feature, such as "Buffalo Lake Cliff and rocks" or "seasonal lake bund (unnamed)", or label the check dam as fictional. Herons and kingfishers are plausible but unverified. |
| 4 | Greenhouse and Botanical Research Nursery | Unverified (academic; leave to the academic researcher) | Keep it generic. |
| 17 | Globbo Rock ("2.5-billion-year-old spherical boulder") | INVENTED | Replace with "Saucer Rock" or "Cone Rock complex" (climbers' names). Fix the typo "heritage heritage". The rock-age claim is unverified (see Gaps). |
| 19 | Tamarind Tree ("century-old heritage" crossroads tree) | INVENTED as a named heritage tree (not searched) | Make it a generic "big tamarind tree" with no age or heritage claim. Neem and cluster fig are documented campus trees. |
| 20 | Amphi Lake ("South Lake 2") | INVENTED name (not searched; not in any list) | Use "seasonal lake near the Amphitheatre (unnamed)". Wikipedia says there are three seasonal lakes. |
| 22 | Secret Lake (Hidden Lake; Sanctuary Lake) | INVENTED (not searched; not in any list) | Label it as a fictional "hidden pond", or drop it. |
| 23 | Horticulture Department Nursery | ACCEPTABLE generic (unverified) | Keep. |
| 24 | Cherry Rock | INVENTED | Replace with "Horizon Rock" (one of the highest; a good sunset viewpoint). |
| 25 | Aquarium Rock ("cave rock with clear rainwater pools") | INVENTED | Replace with "Duckling Rock" or "Buffalo Lake Cliff". Rain pools in granite can stay as generic flavour. |
| 26 | Buffalo Lake ("Main Campus Lake; North Lake"; "deer and buffalo drink"; "pintails and teals") | Name CORRECT; details unverified | Keep the name. Add the Buffalo Lake Cliff. Drop the buffalo and the specific ducks unless sourced. Optionally add a real environmental message (the 2017 dumpyard story). |
| 27 | The Masoom's Rock (Balancing Rock; Mushroom Cap Rock) | WRONG; the correct name is **Mushroom Rock** ("Mushroom Rocks" in QR 2026) | Rename it everywhere. Keep "heritage rock" ([Telangana Today](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad)). Do not mention land ownership (see Q6). |
| 28 | Peacock Lake ("Mor Sarovar"; "protected southern wildlife sanctuary") | Name CORRECT; alias and description WRONG | Delete "Mor Sarovar" (an invented translation) and "sanctuary". Real details: near the V.C.'s guest house; a pollution clean-up story. |
| 29 | Auroya Dam ("North Check Dam") | INVENTED (no evidence; the word could not be searched) | Remove it, or rename it to a generic "stone bund". |
| 18 | Chinna Gudi Heritage Temple (exam-luck brass bell) | INVENTED and sensitive | Remove it. UoH has a stated "policy not to allow any permanent religious structure on the campus" ([TNM 2022](https://www.thenewsminute.com/article/university-hyderabad-probe-ram-temple-set-campus-162866)). Replace it with a secular sunrise viewpoint on a real rock (e.g., Horizon Rock). Drop the bell ritual. |
| 85 | Central Convocation and Floral Pavilion | Unverified (outside my scope; for the academic/admin researcher) | No change suggested here. |
| 86 | UoH Entrance Monument ("commemorating the founding") | Unverified, probably INVENTED | Replace it with the real **megalithic site and Menhir Rock near the main gate** (about 2000 BC) ([Telangana Today](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad); [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)). |
| 89 | Sai Baba Temple ("golden gopuram") with the priest NPC Pandit Shastri | INVENTED on campus, and sensitive | Remove the temple and the priest NPC (see Q6). If a real temple stands just outside the boundary, show it only as off-campus scenery without rituals. |
| npcs.json ranger_arjun | "Check Dam Wetland Conservator" | Invented role; UoH has no forest rangers in any source | Make him a student naturalist from a fictional nature club inspired by Wild Lens, which does lake clean-ups and nature walks. |
| quests.json lakes_explorer | Check Dam, Amphi Lake, Secret Lake, Buffalo Lake, Peacock Lake, Auroya Dam | 2 real names, 4 invented | Rebuild it as "Lakes of UoH": Buffalo Lake, Buffalo Lake Cliff, Peacock Lake, plus 1 or 2 unnamed seasonal ponds labelled fictional. |
| quests.json rock_explorer | Masoom's, Globbo, Cherry, Aquarium; "billion-year-old" | 1 wrong name, 3 invented | Use Mushroom Rock, Saucer Rock, Cone Rock complex and Horizon Rock (plus Duckling Rock and V.C. Rocks). Credit them in-game as "climbers' names". |
| ClubSystem.js photo club | "Monolith Heritage: Masoom's Rock and Globbo Rock" | WRONG and INVENTED | Use "Mushroom Rock and Saucer Rock". |
| CampusEventSystem.js | Riddle 2 "twin Precambrian granite monoliths", hint "Masoom's Rock, Main Campus"; quiz Q3 "Masoom's Rock near the Central Administration quad"; sprint checkpoint "Masoom's Rock Turn" | WRONG name; position doubtful (students place Mushroom Rock "near UoH's East Campus" ([Careers360/PTI](https://news.careers360.com/400-acres-of-land-belong-state-not-university-of-hyderabad-says-telangana-govt/amp))) | Rename to Mushroom Rock. Have the map researcher confirm the position before quiz Q3 asserts it. |
| CampusEventSystem.js quiz Q1 | "Peacock Lake is adjacent to IGM Library" | Unverified | For the map researcher to confirm. Otherwise ask "Which lake is named after the campus's signature bird?" |
| SocialFeedSystem.js p1 | "Sunset over Peacock Lake ... peacocks roaming" | ACCEPTABLE | None needed. |

### Gaps
- Auroya, Chinna Gudi, Secret Lake, Amphi Lake and the Tamarind Tree were not searched one by one (search budget exhausted), and I did not check Wikimapia or Google Maps labels. None of them appear in the Herald, Telangana Today, Wikipedia or QR 2026 lists of rocks and lakes.
- The age of the rocks (Hyderabad's granites are often said to be about 2.5 billion years old) is not verified; the Atlas Obscura page was blocked.
- I found no names for the three seasonal lakes or the "fourth" restored lake, and no evidence of a check dam.
- The exact position of Mushroom Rock relative to the disputed 400-acre boundary is contested.
- Bird and plant counts conflict, and no recent official survey was found.

---

## Q5. What is campus culture like: fests, clubs, student bodies, traditions, slang, transport and a typical day?

### Takeaway
**Fests and student bodies:**
- **Sukoon** is the Students' Union's annual 3-day cultural fest, held in March. It has been the subject of disputes with the administration, for example over timing in 2024.
- UoH Students' Union (UoHSU) elections are held every year, usually in September.
- Other events: a Folk Fest, the science fest Vigyanotsav, school fests such as Essence, an international students' cultural evening, and Sports Day.

**Clubs and groups:** the Centre for Integrated Studies (CIS) clubs (astronomy, tech, science, debate), **Wild Lens** (nature), **Sunday Climbers** (rock climbing), and the campus radio station **Bol Hyderabad 90.4 FM**.

**Slang:** **HCU**, **shopcom**, **Gops**, **NRS**, **MH-x** and **LH-x**.

**Transport:** internal shuttles and e-autos (from 2019).

**Typical day:** hostel mess, classes, canteen chai, a library open late, evening sports, and rules on events after 9 pm.

### Cited Findings
- Sukoon is the "annual three-day cultural festival, held in March and organized by the Students' Union". Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[S]**
- The Sukoon 2024 dispute: the administration wanted the fest held during the academic session rather than in the vacation, and the election code of conduct was "in force till June 4". The administration said students came to the Vice-Chancellor's residence at 1 am on 18 May 2024. Source: [Telangana Today, 18 May 2024](https://telanganatoday.com/row-erupts-over-sukoon-in-university-of-hyderabad). Suspensions followed. Sources: [Telangana Today (excerpt)](https://telanganatoday.com/uoh-clarifies-suspension-of-students-for-protest-over-cultural-festival); [Siasat (excerpt)](https://www.siasat.com/hyderabad-uoh-vc-claims-students-barged-into-home-at-1-am-over-fest-3028430). **[C]**
- A political controversy at the fest was reported in a headline whose date I did not capture: "ABVP stokes controversy by playing 'Mandir wahin banayenge' song at Hyd Uni fest". Source: [TNM (title)](https://www.thenewsminute.com/article/abvp-stokes-controversy-playing-mandir-wahin-banayenge-song-hyd-uni-fest-99371). **[S]**
- "Sukoon Ground" is listed in the [QR Directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf). **[S]**
- Students' Union elections are held every year under the Lyngdoh Committee guidelines, usually in September. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[S]**
- Other fests and events:
  - Vigyanotsav, an annual science fest run by the Junior Science Club ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad));
  - Folk Fest 2025 at UoH ([Telangana Today (title)](https://telanganatoday.com/hyderabad-folk-fest-2025-to-be-held-at-university-of-hyderabad); [Deccan Chronicle (title)](https://deccanchronicle.com/southern-states/telangana/uoh-to-host-two-day-folk-fest-1854568));
  - Essence Fest 2024 of the S.N. School of Arts and Communication ([Herald (title)](https://herald.uohyd.ac.in/the-essence-fest-2024-sn-school-of-arts-and-communications-flaunts-its-essence/));
  - International Students Orientation Program and Cultural Evening ([Herald (title)](https://herald.uohyd.ac.in/international-students-orientation-program-and-cultural-evening/)).

  **[S]** each
- Clubs and groups:
  - the CIS clubs: Zenith Astronomy Club, TechnoClub, Junior Science Club and Experiment Forum, and Shape Your Thought and Debate Club ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad));
  - Wild Lens, a biodiversity group founded in 2012 ([Telangana Today 2020](https://telanganatoday.com/flora-and-fauna-in-harmony-at-university-of-hyderabad));
  - Sunday Climbers, who meet every Sunday ([Herald 2015](https://herald.uohyd.ac.in/?p=7156));
  - Bol Hyderabad 90.4 FM, the campus radio station since 2011 ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad));
  - the "Spoorthi" series against ragging and drugs, 2026 ([Herald (title)](https://herald.uohyd.ac.in/2026/05/page/2/)).

  **[S]** each
- Slang and everyday names:
  - "Hyderabad Central University" ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad));
  - "HCU", used officially in gate names ([QR 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)) and in a bank branch name ([Cleartax](https://cleartax.in/ifsc-code/state-bank-of-india/hyderabad/h-c-u-admin/SBIN0015612)) **[C]**;
  - "shopcom" ([The Wire 2017](https://m.thewire.in/article/rights/hcu-dalit-rohith-vemula/amp)) **[S]**;
  - "GOPS" ([QR 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf); [TNM 2017](https://www.thenewsminute.com/article/uni-hyderabad-crack-down-stale-campus-food-are-only-shop-owners-blame-63979)) **[C]**;
  - "NRS" ([Hans India 2026](https://www.thehansindia.com/news/cities/hyderabad/45-students-hospitalised-for-food-poisoning-at-uoh-1144246)) **[S]**;
  - "MH-K" and "LH-III" ([CWO (excerpt)](https://cwo.uohyd.ac.in/?p=1628)) **[S]**;
  - "Night Cup" tournaments ([Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)) **[S]**;
  - "mess secretary" ([CWO (excerpt)](https://cwo.uohyd.ac.in/mess-supplies-committee-msc-rules-norms/)) **[S]**.
- Transport:
  - The Transport Section publishes internal shuttle timetables: "Internal Shuttle Service East" (Jul 2025, [intranet (title)](https://intranet.uohyd.ac.in/wp-content/uploads/2025/07/Internal-Shuttle-Service-East.pdf)) and "Revised Internal Shuttle 20-03-26" ([intranet (title)](https://intranet.uohyd.ac.in/wp-content/uploads/2026/03/Revised-Internal-Shuttle-20-03-26.pdf)). **[S]**
  - Electric autos started in Dec 2019, run by a private agency. Students objected and asked for free, frequent transport. Source: [Sakshi Post (excerpt)](https://www.sakshipost.com/hyderabad/2019/12/16/e-autos-in-university-of-hyderabad-campus-going-green-indeed). **[S]**
  - Driverless electric buses run at IIT Hyderabad, not at UoH (search result).
- Library hours (conflicting):
  - The library guide gives Monday to Saturday 8:00 to "12:00" (probably midnight), extended to 2:00 AM during exams, and Sundays and holidays 9:00 to 5:30. Source: [IGM Library guide (excerpt)](https://library.uohyd.ac.in/guide.pdf).
  - Another library page says the main library is open round the clock Monday to Saturday, and 9 to 5 on Sundays. Source: [IGM Library about page (excerpt)](https://igmlnet.uohyd.ac.in/Aboutlib2.htm).

  **[S]**, and the two disagree.
- Night rules:
  - Three students were fined Rs 5,000 each for a night event held after 9 pm "in violation of varsity regulations" (2020). Source: [TNM (excerpt)](https://www.thenewsminute.com/article/uni-hyd-imposes-rs-5000-fine-3-students-shaheen-bagh-night-event-118711).
  - Students protested against midnight surprise checks of hostels. Source: [TNM (excerpt)](https://www.thenewsminute.com/article/hyderabad-university-students-protest-against-midnight-surprise-checks-officials-87815).
  - Hostel raids and penalties were reported in 2026 (dates uncertain). Source: [Telangana Today (title)](https://telanganatoday.com/university-of-hyderabad-officials-raid-hostels-penalize-student-for-rule-violations).

  **[S]** each

### Inferences
**A typical student day, built from the findings above (an inference, not one source):**
- **Morning:** breakfast at the hostel mess, which students help run through mess secretaries and committees. Then classes at the schools, set by a "Central Timetable". To get around the 1,600 to 2,300 acre campus, students walk, cycle, or take the internal shuttle or an e-auto.
- **Midday:** lunch at the mess, or at Sukoon Canteen (Gops), the UGC-NRC Canteen or the shopcom dhaba.
- **Afternoon:** labs, and the IGM Library, which stays open late and longer at exam time.
- **Evening:** free sports at the sports complex and floodlit Night Cup matches, chai at Gops or the shopcom, and nature walks or lake clean-ups (Wild Lens style). On Sundays, rock climbing with Sunday Climbers.
- **Night:** back to the hostel. Events after about 9 pm need permission, and the Health Centre's emergency service runs 24x7.

**The year's rhythm:** UoHSU elections (September), Sukoon (March), Folk Fest, Sports Day, the international cultural evening, and exam weeks with extended library hours.

**Fit with the design plan:** this matches the P1 "student-life loop" without survival meters. Timed events every 3 minutes could rotate through a Gops chai rush, a Night Cup match, a Wild Lens walk, a Sunday climb, a Sukoon rehearsal and a library "exam week".

#### Game content check: JS systems (clubs, events, schedule, feed, night UI)
| File / item | Verdict | Fix |
|---|---|---|
| ClubSystem.js "UOH Photography and Nature Society" (HQ "Sukoon Canteen and Lakeside Glade") | ACCEPTABLE as fiction | Base the missions on real places (Mushroom Rock, Buffalo Lake Cliff, Peacock Lake). Keep the club fictional; do not use the real name "Wild Lens". |
| ClubSystem.js "SCIS Turing Coding and Robotics Society", mission "Observe autonomous campus e-shuttles on Main Avenue" | Fictional club is fine; the autonomous shuttles are WRONG (they are at IIT Hyderabad) | Change to "Ride the campus internal shuttle or an e-auto". |
| ClubSystem.js "IGM Literary, Debate and Quiz Society" | ACCEPTABLE | Optional nod to the real "Shape Your Thought and Debate Club". |
| ClubSystem.js "UOH Athletics and Sports Club" | HQ is OFF-CAMPUS | See Q3. |
| CampusEventSystem.js treasure hunt | Riddle 1: the library "by the peaceful lake shore" is unverified (map researcher). Riddle 2 is WRONG (Masoom's). Riddle 3 Sukoon is OK. Riddle 4 is OFF-CAMPUS. | Fix as in Q3 and Q4. Riddle 3 could add "...where everyone says 'let's go to Gops'". |
| CampusEventSystem.js sprint checkpoints "Admin Quad Start", "Buffalo Lake Bend", "Masoom's Rock Turn", "Main Gate Arch" | One wrong name ("Masoom's" should be "Mushroom") | Rename the checkpoint. A "Main Gate" is informally real, but use "HCU North/South/Small Gate" where possible. |
| ScheduleSystem.js 08:30 class, 10:30 lab, 12:30 lunch at "Zakir Food Court / Sukoon Canteen", 14:00 library, 16:30 clubs, 19:00 event at the stadium (#93), 22:30 sleep at "MHK Hostel Complex" | Mixed | 12:30: change to "Hostel mess / Sukoon Canteen (Gops)". 19:00: use Amphitheatre (#21) or Sukoon Ground, since #93 is off-campus. 22:30: say "Men's Hostel K (MH-K)". The class slot times are unverified. |
| SocialFeedSystem.js handle "@uoh_official" (p6) | Risks impersonating a real official account | Rename to a clearly fictional "@campus_buzz". Replace "Zakir Food Court" with "Gops". |
| SocialFeedSystem.js p5 "Prof. Manjula @sls_dean" | Real-person risk (see Q7), and implies a real office (Dean) | Rename the person and the handle. |
| NightActivitiesUI.js "South Complex Student Open-Mic and Beats" at night; quests.json night_owl_canteen "after 10:00 PM" | Conflicts with the real rule that events after 9 pm need permission ([TNM (excerpt)](https://www.thenewsminute.com/article/uni-hyd-imposes-rs-5000-fine-3-students-shaheen-bagh-night-event-118711)) | Move the jam to the Amphitheatre or Sukoon Ground as an "evening open mic" (about 7 to 9 pm), or tie it to Sukoon fest nights. Keep the late-night chai. |

**Data bugs found while reading (internal; for the developer):**
- `ClubSystem.js` mission photo_m2 ("Peacock Lake and Buffalo Lake") advances on location IDs 49 or 69. It should use 28 and 26 (69 is the Dhobi and Laundry).
- `ClubSystem.js` mission bio_m1 says "Greenhouse (#2)" and checks ID 2. The greenhouse is #4; per the NPC text, #2 is ASPIRE BioNEST.
- `ScheduleSystem.js` gives the 22:30 MHK slot targetLocId 69 (laundry). It should be 13.
- `ScheduleSystem.js` 10:30 says "Science Complex (#36)", but the NPC dialogue calls Pin 36 the Administration Building (the academic researcher should confirm).
- `locations.json` #17 trivia contains the typo "heritage heritage".
- `npcs.json` guard_gate3 says India Post (Pin 74) is in the West section, but `locations.json` puts it in the east section.

### Gaps
- No source for **mess meal timings**: neither the CWO hostel rules (connection refused) nor any other page gave breakfast, lunch or dinner windows.
- Class slot times and current library hours are unverified; the two library pages conflict.
- No evidence was found for late-night canteen hours or for the slang "Amphi".
- No source names music, dance or drama clubs.
- I found nothing on Sukoon 2025 or 2026: whether it took place and when.

---

## Q6. Which sensitive topics need care or should be avoided? (Brief, neutral facts and respectful handling)

### Takeaway
There are five sensitive areas:
1. the **2016 death of Rohith Vemula** and the **Velivada** memorial space at the North Shopping Complex;
2. the **Kancha Gachibowli land dispute (2025 to now)**, which involves Mushroom Rock and the forest next to campus;
3. **caste, student-party politics and religion on campus**: a 2022 shrine controversy, and the university's policy against permanent religious structures;
4. **hostel discipline**: night checks and raids;
5. **mess food safety**: a November 2026 food-poisoning incident.

The game should keep the real places, but not gamify, caricature or take sides on these events.

### Cited Findings
**1. Rohith Vemula and Velivada**
- Rohith Vemula was a PhD scholar at UoH and a member of the Ambedkar Students' Association (ASA). He died by suicide on 17 Jan 2016. Source: [Wikipedia: Suicide of Rohith Vemula](https://en.wikipedia.org/wiki/Suicide_of_Rohith_Vemula). **[S]** (a widely covered event)
- Timeline before his death (same source):
  - In July 2015 his fellowship was stopped.
  - On 5 Aug 2015 an inquiry began against him and four other ASA members, and he was expelled from his hostel.
  - The five were suspended in September 2015, and the decision was upheld on 17 Dec 2015.
  - On 3 Jan 2016 they moved out of the hostel into a tent on campus and began a relay hunger protest.
- His death set off protests across India. On 22 Mar 2016 police arrested 25 students and 2 faculty members who were protesting the Vice-Chancellor's return. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad). **[S]**
- In May 2024 Telangana Police filed a closure report. It concluded that he was not Dalit and found no evidence that university officials directly drove him to suicide. A further probe was then ordered. Source: [Wikipedia: Suicide of Rohith Vemula](https://en.wikipedia.org/wiki/Suicide_of_Rohith_Vemula). **[S]** These points remain contested.
- About Velivada, The Wire (2017) reports:
  - The ASA renamed the North Shopping Complex ("shopcom") "velivada", meaning "Dalit ghetto".
  - "His statue stands there".
  - A "Smarak Stupa" (memorial) stands next to "a shrine of Dalit leaders".

  Source: [The Wire, 19 Jan 2017](https://m.thewire.in/article/rights/hcu-dalit-rohith-vemula/amp). **[S]**
- In April 2016 the university planned to remove the memorial structures. Source: [The Hans India (excerpt)](https://www.thehansindia.com/posts/index/Telangana/2016-04-01/UoH-plans-to-remove-Rohiths-memorial/telangana). **[S]**
- On 6 Jan 2019 the administration removed the "Velivada", a temporary structure with portraits of anti-caste figures, citing its rules against unauthorised banners and structures at the North Shopping Complex. Students had rebuilt it the day before, ahead of his death anniversary. Sources: [The Wire, 7 Jan 2019](https://m.thewire.in/article/caste/protests-at-university-of-hyderabad-after-rohith-vemulas-velivada-demolished); [TNM (excerpt)](https://www.thenewsminute.com/telangana/university-hyd-administration-removes-velivada-dalit-students-outraged-94569). **[C]**

**2. Kancha Gachibowli (400 acres next to campus)**
- **The dispute:** a 400-acre tract within a larger parcel allotted in 1975 was proposed for auction as an IT park at a base price of Rs 10,000 crore. A 2022 High Court ruling found no legal record of transfer to the university, and the Supreme Court upheld it. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad).
- **The state's account:**
  - The land was allotted to a private company in 2004, and the allotment was cancelled in 2006.
  - The Supreme Court dismissed the company's petition in May 2024, after which the land went to TGIIC.
  - The state says the land belongs to the state, not the university.
  - TGIIC says the lakes are outside the parcel and that Mushroom Rock would be kept as green space.
  - UoH denies that a boundary survey was done in July 2024.

  Source: [Careers360/PTI, 31 Mar 2025](https://news.careers360.com/400-acres-of-land-belong-state-not-university-of-hyderabad-says-telangana-govt/amp). **[S]**
- **Clearing and protests:**
  - Clearing began around 30 Mar 2025 (the Ugadi festival). Source: [Mongabay commentary (excerpt)](https://india.mongabay.com/2025/05/when-forests-fall-and-peacocks-cry-commentary/).
  - Around 50 students were detained, and on 2 Apr 2025 police used batons (lathi charge), injuring about 20 protesters. Source: [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad).
- **Court action:**
  - On 3 Apr 2025 the Supreme Court took up the case on its own motion and halted all activity on the land. Source: [News on AIR, 4 Apr 2025 (title)](https://www.newsonair.gov.in/telangana-sc-halts-all-activities-on-controversial-400-acre-kancha-gachibowli-land).
  - In May 2025 the Court warned officials of jail unless the forest was restored. Source: [The Federal (title)](https://thefederal.com/category/states/south/telangana/supreme-court-kancha-gachibowli-dispute-warns-telangana-govt-182195).
  - On 23 Jul 2025 it warned against "30 bulldozers overnight" and adjourned the case to 13 Aug. Source: [Telangana Today, 23 Jul 2025](https://telanganatoday.com/kancha-gachibowli-supreme-court-warns-against-bulldozing-forests-in-the-name-of-development-adjourns-hearing-to-aug-13).
  - It then ordered a restoration plan, reported as covering about 100 acres and due within six weeks. Sources: [Scroll (title)](https://scroll.in/latest/1081411/sc-orders-telangana-to-submit-plan-to-restore-100-acres-of-hyderabads-kancha-gachibowli-land); [The South First (title)](https://thesouthfirst.com/telangana/supreme-court-directs-telangana-government-to-submit-kancha-gachibowli-restoration-plan-in-six-weeks).
  - The state told the Court it was considering a new proposal for the IT site that balances environmental interests. Source: [LiveLaw (title)](https://www.livelaw.in/amp/top-stories/kancha-gachibowli-considering-new-proposal-for-it-site-balancing-environment-interests-telangana-govt-tells-supreme-court-300748).

  **[C]** that the Supreme Court is involved.
- **2026:** Telangana Today items report further Telangana High Court and Supreme Court steps (a counter-affidavit, an interim report by the High Court registrar, a stay on work). However, their publication dates could not be confirmed. Sources: [stay item](https://telanganatoday.com/telangana-high-court-stays-all-work-on-kanche-gachibowli-land); [interim report item](https://telanganatoday.com/kancha-gachibowli-issue-supreme-court-asks-for-interim-report-from-telangana-high-court-registrar-no-further-felling-of-trees). **[S]** The dates are unverified.

**3. Caste, campus politics and religion**
- In April 2022 a rock across Men's Hostel F was turned into a Ram shrine. The Registrar cited the policy against "any permanent religious structure on the campus". Source: [TNM, 13 Apr 2022](https://www.thenewsminute.com/article/university-hyderabad-probe-ram-temple-set-campus-162866). **[S]**
- Student organisations contest the UoHSU elections, and fests have drawn political rows (see the Sukoon items in Q5).

**4. Hostel discipline**
- Midnight checks, raids, fines and suspensions have been reported; see Q5. Sources: [TNM (excerpt)](https://www.thenewsminute.com/article/hyderabad-university-students-protest-against-midnight-surprise-checks-officials-87815); [Telangana Today 2024](https://telanganatoday.com/row-erupts-over-sukoon-in-university-of-hyderabad).

**5. Food safety**
- In November 2026 students at the NRS and M hostels fell ill in a suspected food-poisoning incident. Source: [Hans India, 21 Nov 2026](https://www.thehansindia.com/news/cities/hyderabad/45-students-hospitalised-for-food-poisoning-at-uoh-1144246).
- In 2017 campus shops, including GOPS, were raided for stale food. Source: [TNM 2017](https://www.thenewsminute.com/article/uni-hyderabad-crack-down-stale-campus-food-are-only-shop-owners-blame-63979).

### Inferences (recommended handling)
- **Rohith Vemula and Velivada:**
  - Do not add quests, points, discovery pins, emotes, party events or photo missions at the memorial.
  - Do not draw his likeness and do not paraphrase his words.
  - Do not put caste in NPC dialogue.
  - In the game, the North Shopping Complex can stay a shopping complex ("Shopcom"). If the team wants to acknowledge history, add one optional, non-interactive and respectfully worded notice, such as "A memorial space here is important to many students", with no reward attached. Ideally a UoH student or alumni advisor reviews the wording.
  - Do not stage protests, police or administration as game mechanics.
- **Kancha Gachibowli:**
  - Present Mushroom Rock, the lakes and the wildlife as cherished nature.
  - Do not say who owns the land, and do not name politicians, parties or agencies.
  - Do not add bulldozer, "save the forest" or villain storylines.
  - Avoid emotional wildlife imagery (for example "crying" deer or peacocks), which circulated widely during the dispute. I did not verify that specific claim (see Gaps).
  - Use positive messages instead: leave no trace, don't feed animals, watch for snakes, don't pick plants. Remember that the dispute is still before the courts as of late 2026.
- **Religion:** remove the invented on-campus temples (Sai Baba Temple, Chinna Gudi), the priest NPC and the exam-luck bell ritual. They contradict the stated campus policy and echo the 2022 controversy. Use secular viewpoints instead.
- **Campus politics:**
  - Keep any student election fictional and apolitical, with made-up panels, no real organisation names (ABVP, ASA, SFI, NSUI and others) and no symbols or slogans.
  - Avoid caste themes entirely in the fake-student chat and the feed generators.
- **Discipline and food:**
  - Keep hostel rules light (for example "lights out" and quiet hours). Do not depict raids.
  - Do not joke about food poisoning or stale food at real named outlets (GOPS, Shiva Shakti).
- **Grief and self-harm:** this campus has a widely known student suicide. Never use suicide or self-harm as a game mechanic, joke or flavour text. Consider pointing players to support resources in an About page, for example UoH's Psychological Counselling service listed on [Student Services](https://uohyd.ac.in/?p=4236).

### Gaps
- Whether the Rohith Vemula statue or bust still stands at the North Shopping Complex today, and any 2026 tenth-anniversary events (seen only in an unattributed search summary), are not verified.
- The status of any proposed "Rohith Vemula Act" was not researched. One related headline exists: [TNM](https://www.thenewsminute.com/telangana/rohith-act-is-to-casteism-what-vaccine-was-to-covid-radhika-vemula).
- The Kancha Gachibowli status as of December 2026 is unknown, because the 2026 article dates could not be confirmed.
- I did not verify reports of AI-generated wildlife images during the 2025 dispute.

---

## Q7. Do any of our names refer to real living people? What fictional alternatives should we use?

### Takeaway
One NPC almost exactly matches a real UoH faculty member: **"Prof. Manjula Sridharan" (School of Life Sciences)** is very close to a real professor of Animal Biology at UoH. Several NPC titles map onto real single-holder offices, which would make the NPC read as the real person: Chief Librarian, Chief Warden's Office, Physical Education Director, Chief Scientist, and the SLS Dean implied by the "@sls_dean" handle. Some shop and place names belong to real businesses or private housing (GOPS, RV Panchajanya, and possibly the Karthik and Sajon Ray shops). The handle "@uoh_official" imitates an institutional account. Rename all of these.

### Cited Findings
- A researcher profile on the national VIDWAN database lists "Manjula Sritharan" as a Professor in the Department of Animal Biology at UoH (part of the School of Life Sciences) since October 2000. Source: [VIDWAN (excerpt)](https://vidwan.inflibnet.ac.in/profile/58642). **[S]** I did no further research on the person.
- The game has "Prof. Manjula Sridharan, Faculty, School of Life Sciences" (`npcs.json` prof_manjula), and the feed post "Prof. Manjula ... @sls_dean" (`SocialFeedSystem.js` p5).
- RV Panchajanya is a real private residential project in Kondapur. Source: [Square Yards](https://www.squareyards.com/hyderabad-residential-property/rv-panchajanya/114784/project). **[S]**
- GOPS and Shiva Shakti Traders (Sunil Shop) are real campus businesses that were named in a 2017 raid. Source: [TNM 2017](https://www.thenewsminute.com/article/uni-hyderabad-crack-down-stale-campus-food-are-only-shop-owners-blame-63979). **[S]**
- The real office is the "University Librarian" (the library site lists a contact for that post). Source: [IGM Library (excerpt)](https://igmlnet.uohyd.ac.in/). The CWO is a real office ([CWO (excerpt)](https://cwo.uohyd.ac.in/?p=64)). **[S]**

### Inferences
| Game name (file) | Risk | Suggested fictional alternative |
|---|---|---|
| Prof. Manjula Sridharan, School of Life Sciences (npcs.json); "Prof. Manjula @sls_dean" (SocialFeedSystem.js) | **High.** Near-identical to a real UoH Life Sciences professor, and the handle implies the real Dean | E.g., "Dr. Kavya Menon (ecology lecturer)" or "Prof. Ira Sen". Change the handle to "@bio_lab_notes". Check any new name against the UoH faculty directory before shipping. |
| Prof. Narayana, "Chief Scientist, CR Rao AIMSCS" (npcs.json) | Medium. A specific title at a real institute (not checked) | "Dr. Narayan, visiting researcher" or "Dr. Vasanth", with no institute office title. |
| Librarian Radhika, "Chief Librarian, IGM Library" | Medium. Implies the real University Librarian | "Radhika, library assistant at the help desk". |
| Warden Sreenivas, "Chief Warden's Office and Nature Pavilion" | Medium. Implies the real Chief Warden | "Sreenivas, hostel caretaker". Drop "Chief Warden". |
| Coach Vikram, "Physical Education Director" | Low to medium (real post) | "Coach Vikram (sports complex coach)". |
| Prof. Sharma, SCIS | Low (common surname; not checked) | Keep, but avoid "Head" or "Dean" titles. Optionally "Dr. Sharma (guest faculty)". |
| Raju Bhai, "Sukoon Canteen Master" | Low. Could be read as the real GOPS operator | "Canteen anna Raju (fictional)". No negative storylines. |
| Pandit Shastri, Sai Baba Temple caretaker | The temple is invented and religion is sensitive (Q6) | Remove him, or re-role him as "Shastri garu, retired gardener and bird-watcher". |
| Ranger Arjun, "Check Dam Wetland Conservator" | Invented role | "Arjun, student naturalist (fictional nature club)". |
| Karthik Sim Cards and Xerox; Sajon Ray Kirana (locations.json) | Possibly real businesses named after owners (unverified) | "Xerox and SIM Point", "Campus Kirana Store". |
| RV Panchajanya Kondapur (locations.json) | A real private housing society, off campus | Remove it, or draw it as unnamed apartments beyond the wall. |
| "@uoh_official" (SocialFeedSystem.js) | Imitates an official account | "@campus_buzz (fan-made)". Add a game-wide disclaimer: "Fan-made game; not affiliated with the University of Hyderabad". |
| Feed and leaderboard names (Rahul Varma, Priya Sharma, Vikram Singh, Dr. Ananya Sen, Aman K.) and NPCs Guard Jagdish, Balram, Shankar, Senior Scholar Ananya, Warden Murali | Low (generic names, no real offices) | Keep. Make sure none is given a real office title. |

- Do not use names of real people found in sources anywhere in the game: Wild Lens founders, the Sunday Climbers founder, the excavating professor, Vice-Chancellors, Registrars, or student union office-holders.

### Gaps
- I did not check NPC names against a full UoH faculty or staff directory (search budget exhausted, and the telephone directory PDF returned 404). Only the Manjula near-match was checked.
- I did not check whether "Karthik Sim Cards and Xerox" and "Sajon Ray Kirana" are real listed businesses.
