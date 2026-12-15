# UoH (Gachibowli) campus spatial layout: geographic ground truth for the game map

## 1. What is the campus extent and boundary, and where are the real gates? What are they called, and which roads and neighbourhoods do they connect to?

### Takeaway
The campus is a single irregular polygon about 4.5 km north–south by 4.3 km east–west. The OpenStreetMap (OSM) outline measures about 2,212 acres. The commonly cited figure is 2,300 acres; UoH claims a 2,324-acre allotment, of which 400 acres at Kancha Gachibowli are disputed. Its only frontage on a main road is the north-east edge along the Old Mumbai Highway ("Old Bombay Road" in OSM). The Main Gate (named "HCU North Gate" in Google and the 2026 university QR directory) and the Small Gate sit 0.7 km apart on that edge. The third public gate, the "South Gate", is at the far west end of South Campus and opens toward Gopanpally.

### Cited Findings
#### Data provenance (how the numbers below were made)
- Campus outline: OSM way 277804473 "University of Hyderabad" (amenity=university), a closed polygon of 116 nodes. Nominatim gives its bounding box as lat 17.4325977–17.4733967, lon 78.3078653–78.3481119 — [OSM way 277804473](https://www.openstreetmap.org/way/277804473); [Nominatim](https://nominatim.openstreetmap.org/search?q=University+of+Hyderabad&format=jsonv2)
- All named nodes, ways and relations in lat 17.425–17.480 / lon 78.300–78.356, every building, amenity and leisure feature in lat 17.430–17.476 / lon 78.305–78.350, and every highway way, were downloaded on 2026-12-10. Each feature was then tested for inside or outside the polygon. 110 named features fall inside — [Overpass API](https://overpass-api.de/api/interpreter)
- Coordinates for official places come from the university's "Campus QR Code Directory", dated 14-08-2026. It holds 37 Google Maps short links, and I resolved each one to its latitude and longitude. They agree with the OSM positions to within about 10–80 m — [UoH QR directory 2026](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)

#### Size and area
- Area of the OSM polygon, computed with the shoelace formula on a local metric projection: 8,953,639 m² = 895 ha = **2,212 acres**. Extremes: north tip 17.4734 N, 78.3268 E; south tip 17.4326 N, 78.3282 E; east tip 17.4387 N, 78.3481 E; west tip 17.4587 N, 78.3079 E. That gives about 4.53 km N–S and 4.27 km E–W — [OSM way 277804473](https://www.openstreetmap.org/way/277804473)
- Wikipedia: campus area "930 ha (2,300 acres)"; coordinates 17°27′36″N 78°19′55″E; "two perennial and three seasonal lakes"; "rock formations characteristic of the Deccan"; a protected megalithic site — [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)
- UoH says the united Andhra Pradesh government allotted it 2,324 acres in 1975. In 2022 the Telangana High Court found no official documentation of that transfer. The disputed 400 acres are Survey No. 25, Gachibowli: sold to IMG Bharata under a 2003 MoU and "resumed by the state government in 2006" — [The News Minute](https://www.thenewsminute.com/telangana/explained-what-is-university-of-hyderabads-kancha-gachibowli-row-about)
- The 400 acres "incorporates the Mushroom Rock area in the University of Hyderabad, near its East Campus" — [NewsMeter](https://newsmeter.in/top-stories/reclaim-our-rocks-uoh-students-faculty-protest-auction-of-400-acres-in-kancha-gachibowli-745190)
- The state government says "neither the buffalo lake nor peacock lake forms a part of 400 acres". A joint boundary survey with UoH officials was held on 19 July 2024 — [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/telangana/rock-formations-in-kancha-gachibowli-to-remain-intact-says-telangana-govt-1867243)
- Mushroom Rock "sits inside the campus of the University of Hyderabad, in Kancha Gachibowli", with "roughly hundred and sixty hectares of forested land around it" — [The Caravan](https://caravanmagazine.in/politics/students-protest-hcu-gachibowli-revanth-reddy-congress-mushroom-rock)

#### Shape of the boundary (OSM polygon; every 4th vertex, starting near the Main Gate and going clockwise)
- 17.4629,78.3350 → 17.4606,78.3369 → 17.4522,78.3439 → 17.4507,78.3462. This is the north-east edge along the highway, past the Main Gate and the Small Gate, to near DRILS and the Gachibowli Stadium bus stops.
- → 17.4457,78.3398 → 17.4442,78.3407 → 17.4445,78.3416 → 17.4420,78.3434 → 17.4383,78.3465 (east tip). The edge turns south-west along the stadium complex, then loops around the south-east lobe that contains Mushroom Rock.
- → 17.4385,78.3362 → 17.4407,78.3348 → 17.4445,78.3243 → 17.4348,78.3312 → 17.4326,78.3282 (south tip) → 17.4345,78.3229 → 17.4380,78.3207. This stretch wraps around a residential enclave and a southern lobe that contains NIAB and quarry lakes.
- → 17.4450,78.3182 → 17.4470,78.3158 → 17.4495,78.3130 → 17.4539,78.3105 → 17.4592,78.3080 (west tip). This is the south-west edge, past the South Gate on the Gopanpally side.
- → 17.4600,78.3105 → 17.4627,78.3150 → 17.4649,78.3159 → 17.4720,78.3224 → 17.4721,78.3285 → 17.4707,78.3300 → 17.4693,78.3304 → 17.4658,78.3331. This is the Nallagandla side up to the north tip, then back along the highway — [OSM way 277804473](https://www.openstreetmap.org/way/277804473)
- In the south-centre the polygon wraps around a residential enclave on its north, west and east sides; the enclave is not campus. OSM labels there include "goldcrest school", GHMC parks, "Kaloji chourasta" and "Tree Park", at roughly 17.435–17.445 N, 78.325–78.336 E — [OSM goldcrest school](https://www.openstreetmap.org/way/1057075649); [OSM GHMC PARK](https://www.openstreetmap.org/way/1180137002)

#### Gates
- **Main Gate.** The QR directory entry "HCU North Gate" resolves to the Google place "University of Hyderabad North Gate" at 17.4614276, 78.3351852, on the highway at the start of HCU Main Road beside the Administration Building — [QR link](https://maps.app.goo.gl/mF8FswroQdoWPKx18); [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)
- Visitors from Gachibowli take an auto, share-auto or RTC bus No. 216 or 217 "which goes towards Lingampally and get down at Main gate". The university guest house is "on a straight road (about a km) from Main gate". This source dates from 2010, so the bus numbers may be outdated — [IITK "How to reach UoH" (2010)](https://www.iitk.ac.in/icwm2010/How_to_reach_UoH.pdf)
- A university telephone directory (third-party copy, said to be updated in 2026) lists **"Main Gate Office", "Masidbanda Gate", "Gopanpally Gate" and "Workshop Gate"**. It also lists security posts at Administration, CMSD, Ladies Hostel, SCIS, SIP and Physics — [indiacustomercare directory](https://www.indiacustomercare.com/university-hyderabad-contact-numbers)
- **Small Gate.** The QR directory's "HCU Small Gate" resolves to "HCU Small gate Security Office" at 17.4566221, 78.3394504. OSM has "HCU Small Gate" bus stops on both sides of the highway (17.45692,78.33958 and 17.45675,78.33999) and a gate node at 17.45673,78.33962 — [QR link](https://maps.app.goo.gl/723kzeWF2dMGBfTD6); [OSM bus stop](https://www.openstreetmap.org/node/2166860257); [OSM gate](https://www.openstreetmap.org/node/6664774220)
- **South Gate.** The QR directory's "HCU South Gate" resolves to "South Gate, University of Hyderabad" at 17.4506497, 78.3113405. OSM has a private gate node at 17.45093,78.31187, 3 m inside the boundary — [QR link](https://maps.app.goo.gl/8B5HP8rRR6JbBDyf7); [OSM gate](https://www.openstreetmap.org/node/600370024)
- Other unnamed OSM gate nodes on or near the boundary:
  - 17.46536,78.33336 on the north-east highway edge, about 0.5 km north-west of the Main Gate (inside, 6 m from the boundary) — [OSM](https://www.openstreetmap.org/node/9626377603)
  - two gates of the TGSRTC bus depot at the north tip, 17.46888,78.33047 and 17.46866,78.33069 — [OSM](https://www.openstreetmap.org/node/11508150210)
  - private gates by CMSD at the east edge, 17.45399,78.34167 — [OSM](https://www.openstreetmap.org/node/11311359318)
  - a gate on the boundary by the stadium complex, 17.44476,78.34141 — [OSM](https://www.openstreetmap.org/node/2231948673)
  - NIAB-area gates at the south lobe, 17.43597,78.31906 — [OSM](https://www.openstreetmap.org/node/11052037195)
- Search snippets only (not opened; the university hosts refused connections from here): a library guide says the university "has two gates", and a 2014 campus map labels "Gate I, Gate II, Gate III" — [IGML reach PDF](https://library.uohyd.ac.in/IGMLreach.pdf); [studylib 2014 map](https://studylib.net/doc/18209048/university-of-hyderabad)

#### Bounding roads and neighbourhoods
- The north-east edge is the highway, tagged in OSM as "Old Bombay Road" (highway=primary). For example, way 313361172 runs from Gachibowli (17.4450,78.3527) north-west to 17.4544,78.3422 beside CMSD — [OSM way 313361172](https://www.openstreetmap.org/way/313361172)
- Nominatim gives the campus address as "Masjid Banda Main Road, Masjid Banda, Ward 106 Serilingampally … 500084". Buildings inside resolve to "Ward 105 Gachibowli … 500046" — [Nominatim](https://nominatim.openstreetmap.org/search?q=University+of+Hyderabad&format=jsonv2)
- **North tip:** the "TGSRTC Bus Depot, Hyderabad Central University (HCU)" lies inside the polygon at about 17.4667, 78.3300, with an "HCU Bus Depot" stop at 17.46835,78.33095. Outside the north tip are Gulmohar Park, Doyens Township and Naddigadda Tanda (Serilingampally) — [OSM depot](https://www.openstreetmap.org/way/880917664); [OSM Doyens Township](https://www.openstreetmap.org/node/2923222382)
- **North-east, across the highway:** the State Bank Institute of Rural Development (17.46702,78.33346), Sudarshan Nagar Colony, the Aparna Luxor Park and Aparna Serene Park apartments, and "Mazidbanda" (Masjid Banda) — [OSM SBIRD](https://www.openstreetmap.org/way/396643439); [OSM Sudarshan Nagar](https://www.openstreetmap.org/node/2926093696)
- **East and south-east, outside the polygon:** GMC Balayogi Athletic Stadium (17.44624,78.34413; 137 m outside), GMC Balayogi SATS Indoor Stadium, the Aquatics Complex, the Sports Authority of Telangana centre and IIIT Hyderabad — [OSM stadium](https://www.openstreetmap.org/way/665330878); [OSM IIIT-H](https://www.openstreetmap.org/way/31355320)
- **South-west:** the Gopanpally–Wipro Road (secondary) runs from Gopanpally (17.4466,78.3074) south-east to 17.4280,78.3277, outside the south-west edge. TIFR Hyderabad (17.44463,78.31102) is outside, about 670 m south of the South Gate — [OSM road](https://www.openstreetmap.org/way/438862886); [OSM TIFR](https://www.openstreetmap.org/relation/11965593)
- **West and north-west:** "Rajeevnagar-Gopanpally" sits 148 m outside the boundary next to the South Gate. Nallagandla lies to the north-west: the Aparna Sarovar and Aparna Cyberlife complexes, Ramky One Galaxia, and the Nallagandla Chervu lake 154 m outside the boundary — [OSM Rajeevnagar-Gopanpally](https://www.openstreetmap.org/node/11971532387); [OSM Nallagandla Chervu](https://www.openstreetmap.org/relation/13111438)

### Inferences
- The directory's "Gopanpally Gate" is very probably the QR directory's "South Gate", since that is the only public gate on the Gopanpally (west) side. "North Gate" (Google/QR) and "Main Gate" (directory, IITK) name the same entrance.
- No public gate appears on the Nallagandla (west/north-west) or Lingampally side. Lingampally is reached by following the highway north-west from the Main Gate; the buses run "towards Lingampally".
- The "Masidbanda Gate" is probably on the north-east highway frontage north-west of the Main Gate, facing Masjid Banda. The best OSM candidate is the gate at 17.46536,78.33336. This is unverified.
- The south-east lobe east of the residential enclave measures only about 180–245 acres in OSM (my clipping at lat < 17.446–17.448, lon > 78.332–78.334). So the disputed 400 acres must extend beyond that lobe, or the OSM outline already leaves part of it out. Subtracting 400 from 2,324 acres would leave about 1,924 acres of undisputed campus.

### Gaps
- No official boundary map was obtainable. The OSM polygon may not match the legal boundary, and the outline of the disputed 400 acres is unknown.
- The exact positions of the "Masidbanda Gate" and "Workshop Gate", and the Gate I/II/III numbering on the 2014 map, are unknown.
- None of my sources confirms the NH-65 designation; OSM names the road only "Old Bombay Road".
- The university intranet hosts (shuttle timetables) and mathstat.uohyd.ac.in refused connections. The web search budget ran out before more gate sources could be found.

## 2. What is the internal road network (spine roads, junctions), and in what real order do you pass places along each main road?

### Takeaway
One spine road, HCU Main Road, runs 2.9 km diagonally from the Main Gate in the north-east to the South Gate in the west. Its hub is the "Cup and Saucer Junction", about 1 km in from the gate. Library Road branches south-east from the junction into the academic core and continues east to East Campus. The north campus has its own loop up to the Physics/Engineering hill. South Campus hangs off a 1.4 km north–south "CIS road". Peacock Lake and Mushroom Rock have no mapped internal road link: they are reached by forest tracks, or from outside the campus.

### Cited Findings
#### Named roads (OSM)
- **HCU Main Road** (tertiary). Between the Main Gate and Cup & Saucer it is mapped as two parallel one-way ways (937 m and 682+254 m), i.e. a dual carriageway. It then runs 546 m west to a bend near the DSW office (17.45554,78.32257), 533 m south-west to 17.45317,78.31828, and 537 m west-south-west to the South Campus junction at 17.45157,78.31352 — [w354537957](https://www.openstreetmap.org/way/354537957); [w1124057494](https://www.openstreetmap.org/way/1124057494); [w820868532](https://www.openstreetmap.org/way/820868532); [w1191766133](https://www.openstreetmap.org/way/1191766133); [w366977198](https://www.openstreetmap.org/way/366977198); [w1188636614](https://www.openstreetmap.org/way/1188636614)
- **Cup and Saucer Junction** is a named OSM node at 17.45618, 78.32730 — [OSM node](https://www.openstreetmap.org/node/631489551)
- **Library Road** (525 m) runs from Cup & Saucer south-east to 17.45355,78.33011 by the School of Management and the IGM Library — [w49681003](https://www.openstreetmap.org/way/49681003); [w1124057496](https://www.openstreetmap.org/way/1124057496)
- **Science Complex Road** (284 m) runs from 17.45467,78.32963 to 17.45463,78.33033, ending near the Social Sciences building — [w354537462](https://www.openstreetmap.org/way/354537462)
- **Sports Complex Road** (781 m) runs from 17.45747,78.32896 near the Science Complex west-north-west to 17.45921,78.32201 — [w213135190](https://www.openstreetmap.org/way/213135190)
- **KV School Road** (580 m) runs from the main road at India Post (17.45542,78.32564) north to 17.45890,78.32353 — [w213135390](https://www.openstreetmap.org/way/213135390)
- **CIS road** (1,385 m in total) runs north to south through South Campus, from 17.45899,78.31545 to 17.44740,78.31586 — [w47072475](https://www.openstreetmap.org/way/47072475); [w1191766129](https://www.openstreetmap.org/way/1191766129); [w1191766132](https://www.openstreetmap.org/way/1191766132)
- The **TGSRTC depot inner road** (302 m) is at the north tip — [w378344574](https://www.openstreetmap.org/way/378344574)
- Road length inside the polygon, by OSM type: residential 24.7 km, service 15.3 km, track 11.7 km, path 5.8 km, tertiary 4.7 km, unclassified 3.8 km — [Overpass API](https://overpass-api.de/api/interpreter)
- Directions published in 2010 match this layout. The guest house is "on a straight road (about a km) from Main gate". For the DST auditorium, "take a left turn near the junction, just before you reach the guest house. Then DST auditorium will be on the right side of that road. It is near the Library". "The guest house is on the left side of the road after crossing the junction" — [IITK 2010](https://www.iitk.ac.in/icwm2010/How_to_reach_UoH.pdf)

#### Route lists
These are my computations: shortest paths on the OSM road graph, with every OSM-named place and QR-directory pin within about 130 m of the route projected onto it. Numbers are metres along the road. L and R are the walker's left and right; walking south-west from the Main Gate, L is the south-east side. Sources: the OSM ways above and the [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf).

- **Route A. Main Gate → Cup & Saucer → South Campus → South Gate (HCU Main Road, 2,884 m by road; 2,799 m straight).**
  - 0 Main Gate
  - 58 Megalithic Burial Site (R, 110 m off the road)
  - 176 Administration Building (L)
  - about 300 Health Centre (L, about 170 m off)
  - 425 North Shopping Complex / Shopcom (L, at the roadside)
  - 442 Men's Hostel C (R)
  - 548 Hostel B (R)
  - 643 Men's Hostel D (R)
  - about 730–745 Men's Hostel H (R, about 190 m off) and the Science Complex (L, about 150 m off)
  - 953 Zakir Hussain Lecture Hall Complex (L)
  - **1,032 Cup & Saucer Junction** (Library Road leaves on the left, to the south-east)
  - 1,141 Lake View Guest House (L)
  - 1,225 India Post (L; KV School Road leaves on the right, to the north)
  - 1,273 Gurbaksh Singh Hall (R)
  - 1,337 Men's Hostel G (L)
  - 1,357 Central Workshop (R)
  - 1,393–1,400 Men's Hostel F (L)
  - 1,528 DSW & Chief Warden Office (L)
  - about 400 m of woods
  - 1,921 Amphitheatre (L)
  - 2,169 Faculty quarters (L)
  - 2,282 South Campus Guest House / International Students Hostel (R)
  - 2,386 ACRHEM (R)
  - 2,434 Tagore International House (L)
  - 2,455 SBI ATM (L)
  - about 2,500 junction with the CIS road: South Shopping Complex (R), Ladies Hostels 7 & 8 (L)
  - **2,883 South Gate** (Gopanpally side)
- **Route B. Cup & Saucer → Library Road → Sukoon → East Campus (Sarojini Naidu School), 1,647 m.**
  - 0 Cup & Saucer
  - 31 Zakir Hussain LHC (about 95 m off)
  - about 90 Lake View Guest House (about 90 m off)
  - 213 Lecture Hall Complex
  - 332 Savitribai Phule DST Auditorium
  - 465 Social Science Complex
  - 519 Ambedkar Auditorium (roadside)
  - about 650 SCIS and Student Canteen on one side, Central Instruments Laboratory on the other
  - 698 Sukoon Ground
  - 890 Sukoon Canteen / Gops
  - 1,184 Yoga Center
  - 1,268 UGC-NRC Canteen
  - 1,388–1,463 School of Chemistry, with NRC hostel opposite (1,429)
  - 1,618 Department of Communication
  - 1,641 Sarojini Naidu School
- **Route C. IGM Library → east edge (C R Rao AIMSCS), 1,628 m.**
  - 0 IGM Library
  - 55 School of Management Studies
  - 111 DST Auditorium
  - 198 Social Science Complex
  - 372 Ambedkar Auditorium
  - 455 SCIS / CIL
  - 505 Sukoon Ground
  - 697 Gops / Sukoon Canteen
  - 990 Yoga Center
  - 1,075 UGC-NRC Canteen and NRC hostel
  - 1,235 School of Chemistry
  - 1,488 CMSD
  - 1,628 C R Rao AIMSCS (by the east boundary)
- **Route D. North loop: Cup & Saucer → Physics hill, 1,191 m.**
  - 76 Zakir Hussain LHC
  - 495 Men's Hostel D
  - 510 Hostel B
  - 649 NRS (research) Hostel
  - 909 Malaviya Mission Teacher Training Centre
  - 998 Golden Jubilee Guest House
  - 1,046–1,072 School of Engineering Sciences & Technology (SEST)
  - 1,175 School of Physics
  - 1,191 Prithvi Bhavan (Earth Sciences)
  - Onward from Physics to the TGSRTC bus depot at the north tip: 1,214 m by road (570 m straight).
- **Route E. Sports Complex Road, west from the Science Complex end (781 m).**
  - 163 Men's Hostel H
  - 368 Kendriya Vidyalaya
  - 781 ends in the western woods
  - The Indoor Stadium & Gym stands about 245 m north of this road.
- **Route F. KV School Road, north from the main road at India Post (580 m).**
  - 71 Gurbaksh Singh Hall
  - 249 Kendriya Vidyalaya
- **Route G. South Campus along the CIS road, north to south (1,385 m).**
  - 406 School of Life Sciences
  - 524 Study India Program office
  - 621 Centre for Integrated Studies, with the Centre for Nanotechnology opposite (643)
  - 764 ACRHEM
  - 839 South Shopping Complex (junction with HCU Main Road)
  - 896 SBI ATM
  - 954 Tagore International House
  - 987 Ladies Hostel 7
  - 1,062–1,065 Men's Hostels L and J
  - 1,171 Men's Hostel K
  - 1,206 Men's Hostel I
  - 1,376 Ladies Hostel 9
- **Route H. South Gate → Ladies Hostels 9 & 10 (948 m).**
  - 364 South Shopping Complex
  - 416 ACRHEM
  - 435 SBI ATM
  - 472 Ladies Hostels 7 & 8
  - 487 Tagore International House
  - 526 Ladies Hostel 7
  - 601–604 Men's Hostels L and J
  - 650 volleyball court (the QR pin for Men's Hostels I, J, K and L)
  - 710 Men's Hostel K
  - 745 Men's Hostel I
  - 948 Ladies Hostels 9 & 10
- **Route I. Main Gate → Small Gate:** 798 m by road (698 m straight), along the highway frontage.
- **Route J. Academic core → Peacock Lake:** the lake (17.44843,78.33391) is about 450 m south of the School of Humanities in a straight line. The mapped road path from the Sarojini Naidu School via Sukoon and Humanities is 1,491 m, and its last stretch is track.
- **Route K. Peacock Lake → Mushroom Rock:** 986 m straight, to the south-south-east. No internal OSM road links them. The shortest mapped road route is 4,151 m, leaving by the Small Gate and running along the highway.
- **Route L. Amphitheatre → NIAB:** 4,117 m by road through the South Gate and outside roads. NIAB has no internal road connection.

#### Main junctions
- J1 Main Gate (17.4614,78.3352): the highway meets HCU Main Road.
- J2 Cup & Saucer (17.45618,78.32730): main hub where HCU Main Road (north-east and west) meets Library Road (south-east). Sports Complex Road starts about 160 m to the north-east.
- J3 Library Road × Science Complex Road (17.45463,78.33033), at the Social Sciences / Ambedkar Auditorium cluster.
- J4 Main Road × KV School Road (17.45542,78.32564), at India Post.
- J5 Main Road bend at the DSW office (17.45554,78.32257).
- J6 Main Road × CIS road at the South Shopping Complex (17.45218,78.31495).
- J7 South Gate (17.4507,78.3113).
- J8 Small Gate (17.4566,78.3395).

All are taken from the OSM ways listed above — [OSM node 631489551](https://www.openstreetmap.org/node/631489551); [OSM way 213135390](https://www.openstreetmap.org/way/213135390); [OSM way 47072475](https://www.openstreetmap.org/way/47072475)

### Inferences
- In plain words: entering by the Main Gate and walking toward South Campus, you pass the Administration Building, the Health Centre (set back on the left), the North Shopping Complex, Men's Hostels C, B and D, and the lecture halls. Then come the Cup & Saucer Junction, Lake View Guest House, India Post, the Workshop, Men's Hostels F and G, and the DSW office. After a stretch of woods come the Amphitheatre, the faculty quarters and the South Campus guest house, then Tagore International House and the South Shopping Complex, and finally the South Gate.
- To reach the library and the eastern academic buildings from the Main Gate, you go to the Cup & Saucer Junction and turn left onto Library Road. There is no direct street from the gate to the library.

### Gaps
- OSM names only some internal roads. The roads to East Campus, the road to the Small Gate and the north loop are unnamed in OSM, and I found no local names for them.
- The university's internal shuttle stop order (2026 timetable PDF) could not be read: connection refused. A search summary mentioned stops named "Main Gate", "East Campus" and "Open Air Auditorium" — [shuttle PDF](https://intranet.uohyd.ac.in/wp-content/uploads/2026/03/Revised-Internal-Shuttle-20-03-26.pdf)
- Which side of the road a place is on is approximate where buildings sit more than 100 m from the road.

## 3. How do students divide the campus (north, south and east campus, administration area, shopping complexes, hostel clusters), and which buildings belong to which zone?

### Takeaway
The basic split is **North Campus** versus **South Campus**: each has its own shopping complex and its own hostel clusters. **East Campus** is a third label, used for the area past Sukoon toward the Small Gate (Chemistry, Sarojini Naidu School, CMSD, C R Rao AIMSCS). The administration area is simply the front of North Campus, just inside the Main Gate. Geographically, "South Campus" lies mostly **west**-south-west of North Campus.

### Cited Findings
- The two shopping complexes are on the north and south campuses. The campus has 23 hostels (13 for men, 10 for women). Tagore International House serves international students. The auditoria are DST (700 seats), CV Raman (200 seats, "inside the science complex"), BR Ambedkar, and one inside the humanities block. A 2025 march went from Ambedkar Auditorium toward the "east campus" — [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad)
- The 2026 QR directory groups hostels as follows: "Ladies Hostels 1, 2, 3, 4, 5, 6" (one pin at 17.452372, 78.335882); "Ladies Hostels 7 & 8" (17.451332, 78.31467); "Ladies Hostels 9 & 10" (the LH-9 & 10 mess, 17.44823, 78.31667); "Mens Hostels A, D, H"; "Mens Hostel B, C, NRS Hostel & Annex" (both share one pin at 17.46139, 78.33140); "Mens Hostels F, G" (17.45532, 78.32412); "Mens Hostels I, J, K & L" (pin at the volleyball court, 17.44992, 78.31586); and Tagore International House (17.45140, 78.31556) — [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)
- A search snippet only (not opened, low reliability): "12 Men's Hostels, from Hostel A to Hostel L, of which 8 are in North Campus while 4 are in South Campus", and "9 Ladies Hostels, 6 in North Campus and 3 in South Campus" — [Quora](https://www.quora.com/How-many-hostels-are-there-in-HCU-Do-all-hostels-have-the-same-quality-of-infrastructure-food-and-facilities-like-air-conditioners-and-WiFi)
- OSM labels the two complexes "Shopping Complex North Campus (Shopcom)" (17.45906,78.33218) and "South ShopCom" (17.45228,78.31444) — [OSM north](https://www.openstreetmap.org/way/384659823); [OSM south](https://www.openstreetmap.org/node/3887216193)
- The telephone directory tags "ACHREM (South Campus)" and "Faculty Qtr. (South campus)" — [indiacustomercare directory](https://www.indiacustomercare.com/university-hyderabad-contact-numbers)
- The 400 acres lie "near its East Campus", and East Campus was where protesters gathered — [NewsMeter](https://newsmeter.in/top-stories/reclaim-our-rocks-uoh-students-faculty-protest-auction-of-400-acres-in-kancha-gachibowli-745190)
- The QR directory names "Sukoon Ground" (17.45391,78.33337) and "Sukoon Canteen/GOPS" (17.45375,78.33435). OSM has "Gops" and a "Food court" at the same spot — [QR Sukoon Canteen](https://maps.app.goo.gl/NaCptrQyCUZejNHr5); [OSM Gops](https://www.openstreetmap.org/way/355996186)

#### Zone membership, by measured position
Positions come from the table in Q4; zone labels with an asterisk are mine.
- **North Campus, gate and administration front** (within 450 m of the Main Gate): Main Gate, Megalithic Burial Site, Administration Building, Health Centre, the SBI branch (just outside the fence by the gate), North Shopping Complex.
- **North Campus men's hostels** (300–850 m south-west of the gate, either side of HCU Main Road): Hostels A, B, C, D, H, plus the NRS and NX research hostels.
- **North Campus academic core** (from Cup & Saucer south-east along Library Road): Science Complex (CV Raman Auditorium), Zakir Hussain LHC and the Lecture Hall Complex, DST Auditorium, IGM Library, School of Management Studies, Social Science Complex, Folklore building, Ambedkar Auditorium, SCIS and its Student Canteen, CIL, School of Humanities, and Sukoon Ground with Sukoon Canteen/Gops. Buffalo Lake and Lake View Guest House sit at its south-west edge.
- **North Campus ladies' hostels**: the LH 1–6 cluster, 200 m south-east of Gops.
- **North Campus west strip*** (on HCU Main Road west of Cup & Saucer): India Post, Central Workshop, Gurbaksh Singh Hall, Men's Hostels F and G, DSW & Chief Warden office, Kendriya Vidyalaya, Indoor Stadium & Gym.
- **Science hill*** (north): School of Physics and its annexe, SEST, Earth Sciences (Prithvi Bhavan), Malaviya Mission TTC, Golden Jubilee Guest House, Centre for Digital Learning, Cognitive Lake. The TGSRTC depot is at the north tip.
- **East Campus**: Yoga Center, UGC-NRC Canteen, NRC hostel, School of Chemistry, Sarojini Naidu School, CMSD, C R Rao AIMSCS, DRILS; the Small Gate and water tank lie just north.
- **Spine woods***: the Amphitheatre and the ponds beside it.
- **South Campus**: School of Life Sciences, SIP, CIS, Centre for Nanotechnology, ACRHEM, South Campus Guest House / International Students Hostel, faculty quarters, South Shopping Complex, SBI ATM, Tagore International House, Ladies Hostels 7–10, Men's Hostels I–L, the volleyball court, and the South Gate.
- **Wilds***: Peacock Lake, Mushroom Rock (Kancha Gachibowli), Chilakala Kunta, Garloni Kunta, and the quarry lake and Gnyankund. NIAB is an enclave in the south lobe.

### Inferences
- The north/south split runs along HCU Main Road through the woods between the DSW office (about 1.5 km from the gate) and the Amphitheatre (about 1.9 km). South Campus centre (South Shopping Complex) is about 2.2 km west and 1.0 km south of the Main Gate.
- "East Campus" has no published boundary in my sources. I take it as the buildings east of the LH 1–6 / Yoga Center line, toward the Small Gate and the east fence.
- The "Ladies Hostel Security" post in the directory most likely belongs to the LH 1–6 cluster. This is unverified.

### Gaps
- I found no official zone map. The Quora hostel counts (12 + 9) conflict with Wikipedia (13 + 10).
- No position was found for Men's Hostels A and E, for Ladies Hostels 5 and 6 individually, or for any "Men's Hostel M".

## 4. Where is every place I could locate (coordinates or reliable relative position)?

### Takeaway
I located 98 places with coordinates. 36 are confirmed by two independent sources, mostly the 2026 university QR directory plus OSM. The rest come from a single source; one directory pin, labelled "School of Mathematics", is suspect. The table is ready to drive a map rebuild.

### Cited Findings
How to read the table:
- `dist_from_main_gate_m` is the straight-line distance from the Main Gate.
- `nearest_named_road(m)` and `nearest_junction(m)` give the closest OSM-named road and the closest of my junctions J1–J8, with the distance in metres.
- "QR dir" means a pin in the 2026 [UoH QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf).
- "confirmed" means two independent sources; "single source" means one; "folklore/unverified" means doubtful.

The table was generated by a script from the downloaded data, so coordinates and IDs are copied, not retyped.

```csv
name,zone,lat,lon,dist_from_main_gate_m,nearest_named_road(m),nearest_junction(m),sources,confidence
"Main Gate (Google/QR: ""HCU North Gate""; directory: ""Main Gate Office"")","Gate - NE edge on Old Bombay Rd",17.46143,78.33519,0,"Old Bombay Road (65)","Main Gate (0)","QR dir https://maps.app.goo.gl/mF8FswroQdoWPKx18","confirmed (QR dir + IITK directions + phone dir)"
"HCU Small Gate (security office)","Gate - NE edge on Old Bombay Rd",17.45662,78.33945,698,"Old Bombay Road (37)","Small Gate (0)","QR dir https://maps.app.goo.gl/723kzeWF2dMGBfTD6 ; OSM https://www.openstreetmap.org/node/2166860257","confirmed"
"HCU South Gate (likely = ""Gopanpally Gate"")","Gate - W end of South Campus",17.45065,78.31134,2799,"(road at South Gate) (1)","South Gate (0)","QR dir https://maps.app.goo.gl/8B5HP8rRR6JbBDyf7","single source (name); Gopanpally identity = inference"
"Megalithic Burial Site","North Campus - gate/admin",17.46225,78.33420,138,"HCU main road (104)","Main Gate (138)","OSM https://www.openstreetmap.org/node/6377172957","confirmed (OSM + Wikipedia mentions protected megalithic site)"
"Administration Building","North Campus - gate/admin",17.46008,78.33430,176,"HCU main road (106)","Main Gate (176)","QR dir https://maps.app.goo.gl/D9biyWNzBsgJCg7J9 ; OSM https://www.openstreetmap.org/way/356004092","confirmed"
"Health Centre","North Campus - gate/admin",17.45856,78.33323,379,"HCU Main Road (161)","Main Gate (379)","QR dir https://maps.app.goo.gl/RccoRrqrx1auJy8U6 ; OSM https://www.openstreetmap.org/relation/5314381","confirmed"
"State Bank of India branch (just outside polygon near Main Gate)","Edge - by Main Gate",17.46299,78.33543,173,"Old Bombay Road (37)","Main Gate (173)","OSM https://www.openstreetmap.org/node/4674754089","single source"
"North Shopping Complex (Shopcom)","North Campus - gate/admin",17.45921,78.33206,413,"HCU Main Road (29)","Sports Complex Rd east end (381)","QR dir https://maps.app.goo.gl/Uy4XfEidaWMJkXvN7 ; OSM https://www.openstreetmap.org/way/384659823","confirmed"
"Men's Hostel C","North Campus - men's hostels",17.46015,78.33115,452,"HCU Main Road (104)","Sports Complex Rd east end (376)","OSM https://www.openstreetmap.org/way/1444077866","single source (OSM; QR cluster link agrees)"
"Men's Hostel B","North Campus - men's hostels",17.45956,78.33036,553,"HCU Main Road (129)","Sports Complex Rd east end (274)","OSM https://www.openstreetmap.org/way/1444077868","single source"
"Men's Hostel D","North Campus - men's hostels",17.45911,78.32949,657,"HCU Main Road (112)","Sports Complex Rd east end (190)","OSM https://www.openstreetmap.org/node/3880434786","single source"
"Men's Hostel H","North Campus - men's hostels",17.45866,78.32785,837,"Sports Complex Road (68)","Sports Complex Rd east end (176)","OSM https://www.openstreetmap.org/node/3880293986","single source"
"NRS Hostel (research scholars)","North Campus - men's hostels",17.46093,78.33029,522,"HCU Main Road (229)","Sports Complex Rd east end (408)","OSM https://www.openstreetmap.org/relation/19741171","confirmed (OSM + QR dir lists NRS)"
"NX Hostel (research)","North Campus - men's hostels",17.46144,78.33148,394,"HCU main road (196)","Main Gate (394)","OSM https://www.openstreetmap.org/relation/19714268","single source"
"QR pin ""Men's Hostels A,B,C,D,H,NRS & Annex""","North Campus - men's hostels",17.46139,78.33140,403,"HCU main road (196)","Main Gate (403)","QR dir https://maps.app.goo.gl/NsohMvwPJj16fgUX7","single source (one shared pin)"
"Indoor Stadium & Gym (OSM ""Sports Complex"")","North Campus - west",17.46052,78.32688,887,"Sports Complex Road (245)","Sports Complex Rd east end (403)","QR dir https://maps.app.goo.gl/JpjkJpRwsrCCUob37 ; OSM https://www.openstreetmap.org/way/355996313","confirmed"
"Kendriya Vidyalaya (campus school)","North Campus - west",17.45787,78.32568,1084,"KV School Road (32)","Cup & Saucer Jn (253)","OSM https://www.openstreetmap.org/way/360243933","single source"
"Zakir Hussain Lecture Hall Complex (LHC3)","North Campus - academic core",17.45611,78.32825,942,"HCU Main Road (59)","Cup & Saucer Jn (101)","QR dir https://maps.app.goo.gl/RsbbTquGSdEHgHXi8","single source"
"Lecture Hall Complex (OSM)","North Campus - academic core",17.45537,78.32867,963,"Library Road (57)","Cup & Saucer Jn (170)","OSM https://www.openstreetmap.org/way/355996030","single source"
"Science Complex (Wikipedia: CV Raman Auditorium is inside it)","North Campus - academic core",17.45621,78.32984,809,"Science Complex Road (60)","Sports Complex Rd east end (167)","OSM https://www.openstreetmap.org/node/3709574434","single source + Wikipedia for auditorium"
"Cup and Saucer Junction","Junction",17.45618,78.32730,1019,"Library Road (0)","Cup & Saucer Jn (0)","OSM https://www.openstreetmap.org/node/631489551","single source (OSM name); IITK directions describe the junction"
"Lake View Guest House","North Campus - west",17.45480,78.32705,1133,"Library Road (87)","Cup & Saucer Jn (154)","QR dir https://maps.app.goo.gl/37QEvhc9YWt3Cd4h8 ; OSM https://www.openstreetmap.org/node/3887216188","confirmed"
"Buffalo Lake","North Campus - academic core (south edge)",17.45221,78.32699,1340,"Library Road (333)","Main Rd x KV School Rd (382)","OSM https://www.openstreetmap.org/way/989815631","confirmed (OSM + news)"
"India Post (campus post office)","North Campus - west",17.45523,78.32570,1218,"KV School Road (21)","Main Rd x KV School Rd (21)","QR dir https://maps.app.goo.gl/d2JVc8bgRfNStyzw8","single source (official QR dir)"
"Central Workshop","North Campus - west",17.45593,78.32449,1288,"HCU main road (54)","Main Rd x KV School Rd (134)","OSM https://www.openstreetmap.org/way/360243936","confirmed (OSM + phone dir)"
"Gurbaksh Singh Hall","North Campus - west",17.45612,78.32530,1202,"KV School Road (50)","Main Rd x KV School Rd (85)","OSM https://www.openstreetmap.org/way/360243965","single source; function unknown"
"Men's Hostel F","North Campus - west",17.45532,78.32412,1355,"HCU main road (24)","Main Rd x KV School Rd (161)","QR dir https://maps.app.goo.gl/KzZrZzwFH2MsoMhD8 ; OSM https://www.openstreetmap.org/relation/5314104","confirmed"
"Men's Hostel G","North Campus - west",17.45486,78.32463,1336,"HCU main road (69)","Main Rd x KV School Rd (124)","OSM https://www.openstreetmap.org/way/360243940","single source (QR pin F,G agrees)"
"DSW & Chief Warden Office","North Campus - west",17.45538,78.32286,1470,"HCU main road (19)","Main Rd bend near DSW (35)","OSM https://www.openstreetmap.org/node/3897851156","single source"
"Savitribai Phule DST Auditorium","North Campus - academic core",17.45403,78.32955,1014,"Library Road (71)","Library Rd/Science Complex Rd jn (106)","QR dir https://maps.app.goo.gl/yBDVAoF9fRUtZxEeA ; OSM https://www.openstreetmap.org/way/355996008","confirmed"
"IGM Library","North Campus - academic core",17.45274,78.32979,1119,"Library Road (96)","Library Rd/Science Complex Rd jn (216)","QR dir https://maps.app.goo.gl/XZEzGnFqyxQLZLNS7 ; OSM https://www.openstreetmap.org/relation/5314109","confirmed"
"School of Management Studies","North Campus - academic core",17.45302,78.33049,1055,"Library Road (70)","Library Rd/Science Complex Rd jn (178)","OSM https://www.openstreetmap.org/relation/5363520","single source"
"Social Science Complex","North Campus - academic core",17.45379,78.33093,958,"Library Road (85)","Library Rd/Science Complex Rd jn (112)","QR dir https://maps.app.goo.gl/Tyji9kp6mVF1tZzV7 ; OSM https://www.openstreetmap.org/relation/6170913","confirmed"
"Folklore Building","North Campus - academic core",17.45236,78.33111,1093,"Library Road (169)","Library Rd/Science Complex Rd jn (264)","OSM https://www.openstreetmap.org/way/318348329","single source"
"Dr B.R. Ambedkar Auditorium","North Campus - academic core",17.45447,78.33132,872,"Library Road (107)","Library Rd/Science Complex Rd jn (106)","OSM https://www.openstreetmap.org/node/3882846934","confirmed (OSM + Wikipedia names it)"
"School of Computer & Information Sciences (SCIS)","North Campus - academic core",17.45508,78.33222,769,"Science Complex Road (204)","Library Rd/Science Complex Rd jn (207)","QR dir https://maps.app.goo.gl/HVJjnsvnR7q9qHet5 ; OSM https://www.openstreetmap.org/node/14459732601","confirmed"
"Student Canteen (OSM; near SCIS)","North Campus - academic core",17.45528,78.33217,751,"Science Complex Road (194)","Library Rd/Science Complex Rd jn (208)","OSM https://www.openstreetmap.org/relation/5363521","single source"
"Central Instruments Laboratory (CIL)","North Campus - academic core",17.45366,78.33287,893,"Library Road (286)","Gops/Sukoon (157)","OSM https://www.openstreetmap.org/way/356004083","confirmed (OSM + phone dir)"
"School of Humanities","North Campus - academic core",17.45244,78.33227,1041,"Library Road (260)","Gops/Sukoon (263)","QR dir https://maps.app.goo.gl/iSYds7mGVEgByR7L9","single source (official QR dir)"
"Sukoon Ground (OSM ""Open Air Theater"" at same spot)","North Campus - Sukoon",17.45391,78.33337,854,"Library Road (331)","Gops/Sukoon (106)","QR dir https://maps.app.goo.gl/zAgLTicHrszPcWcp9 ; OSM https://www.openstreetmap.org/way/384660112","single source per name; spot confirmed"
"Sukoon Canteen / Gops (food court)","North Campus - Sukoon",17.45375,78.33435,853,"Library Road (437)","Gops/Sukoon (0)","QR dir https://maps.app.goo.gl/NaCptrQyCUZejNHr5 ; OSM https://www.openstreetmap.org/way/355996186","confirmed"
"Ladies Hostels 1-6 (one cluster pin)","North Campus - ladies hostels (east side)",17.45237,78.33588,1004,"Library Road (626)","Gops/Sukoon (222)","QR dir https://maps.app.goo.gl/yfknwjzDzLRrTeD99","single source (official QR dir)"
"Yoga Center","East Campus approach",17.45402,78.33708,843,"Old Bombay Road (417)","Gops/Sukoon (291)","QR dir https://maps.app.goo.gl/hLRafAi73MhfwNaq8","single source"
"UGC-NRC Canteen","East Campus",17.45286,78.33747,978,"Old Bombay Road (491)","Gops/Sukoon (345)","QR dir https://maps.app.goo.gl/T1isYeA8GF7E6o6J9 ; OSM https://www.openstreetmap.org/way/475932864","confirmed"
"NRC Hostel","East Campus",17.45259,78.33739,1005,"Old Bombay Road (521)","Gops/Sukoon (347)","OSM https://www.openstreetmap.org/relation/6997199","single source"
"School of Chemistry","East Campus",17.45296,78.33908,1023,"Old Bombay Road (351)","Small Gate (406)","QR dir https://maps.app.goo.gl/RK7q6WC3poJ1C1Pg7 ; OSM https://www.openstreetmap.org/way/1428334513","confirmed"
"Sarojini Naidu School of Arts & Communication","East Campus",17.45041,78.33923,1292,"Old Bombay Road (519)","Gops/Sukoon (636)","QR dir https://maps.app.goo.gl/WPZFoXwJXyzFr1WV6 ; OSM https://www.openstreetmap.org/way/356021519","confirmed"
"Department of Communication (SN School)","East Campus",17.45116,78.33898,1205,"Old Bombay Road (488)","Gops/Sukoon (569)","OSM https://www.openstreetmap.org/way/356021381","single source"
"Centre for Modelling, Simulation & Design (CMSD)","East Campus",17.45351,78.34182,1123,"Old Bombay Road (91)","Small Gate (425)","OSM https://www.openstreetmap.org/way/356021520","confirmed (OSM + phone dir ""CMSD Security"")"
"C R Rao AIMSCS","East Campus (east edge)",17.45211,78.34123,1214,"Old Bombay Road (235)","Small Gate (533)","OSM https://www.openstreetmap.org/relation/5320517","single source"
"Dr. Reddy's Institute of Life Sciences (DRILS)","East Campus (east edge)",17.45051,78.34227,1422,"Old Bombay Road (260)","Small Gate (738)","OSM https://www.openstreetmap.org/way/356449157","single source"
"Water Tank (reservoir by Small Gate)","East Campus approach",17.45640,78.33892,682,"Old Bombay Road (96)","Small Gate (60)","OSM https://www.openstreetmap.org/way/441972337","single source"
"Peacock Lake","Wilds - Peacock/Mushroom",17.44843,78.33391,1443,"Library Road (695)","Gops/Sukoon (590)","OSM https://www.openstreetmap.org/way/318348330","confirmed (OSM + news)"
"Mushroom Rock(s)","Wilds - SE lobe (Kancha Gachibowli 400-acre area)",17.44112,78.33925,2286,"(no internal road; 381 m to an outside road)","Gops/Sukoon (1489)","QR dir https://maps.app.goo.gl/tSL46k6tXiTncrxp8 ; OSM https://www.openstreetmap.org/node/6377169106","confirmed"
"QR pin labelled ""School of Mathematics""","SE lobe (suspect pin)",17.44297,78.33728,2053,"(no internal road)","Gops/Sukoon (1232)","QR dir https://maps.app.goo.gl/wF1A44Ht9wQdQe2x8","folklore/unverified - pin lands in scrub 275 m NW of Mushroom Rock"
"School of Physics","Science hill (north)",17.46473,78.32712,931,"TGSRTC depot inner road (346)","Sports Complex Rd east end (826)","QR dir https://maps.app.goo.gl/f6KuKa55eN4bGAyaA ; OSM https://www.openstreetmap.org/relation/19716198","confirmed"
"School of Physics (Annexe)","Science hill (north)",17.46518,78.32639,1022,"TGSRTC depot inner road (389)","Sports Complex Rd east end (894)","OSM https://www.openstreetmap.org/way/1442267219","single source"
"Prithvi Bhavan - Dept of Earth Sciences","Science hill (north)",17.46531,78.32753,920,"TGSRTC depot inner road (274)","Sports Complex Rd east end (880)","OSM https://www.openstreetmap.org/relation/19710504","single source"
"School of Engineering Sciences & Technology (SEST)","Science hill (north)",17.46323,78.32663,930,"TGSRTC depot inner road (496)","Sports Complex Rd east end (683)","QR dir https://maps.app.goo.gl/3N8d9S4Yan5mbYZB8 ; OSM https://www.openstreetmap.org/relation/19716199","confirmed"
"Malaviya Mission Teacher Training Centre","Science hill (north)",17.46253,78.32796,776,"TGSRTC depot inner road (479)","Sports Complex Rd east end (569)","OSM https://www.openstreetmap.org/relation/19716200","single source"
"Golden Jubilee Guest House","Science hill (north)",17.46396,78.32840,773,"TGSRTC depot inner road (321)","Sports Complex Rd east end (719)","OSM https://www.openstreetmap.org/way/1442521745","single source"
"Centre for Digital Learning, Training & Resources","Science hill (north, by highway)",17.46467,78.33222,477,"Old Bombay Road (156)","Main Gate (477)","OSM https://www.openstreetmap.org/relation/19696225","single source"
"Cognitive Lake","Science hill (north)",17.46444,78.33044,604,"TGSRTC depot inner road (203)","Main Gate (604)","OSM https://www.openstreetmap.org/way/1442070839","single source"
"TGSRTC HCU Bus Depot","N tip (on highway)",17.46667,78.33002,798,"TGSRTC depot inner road (30)","Main Gate (798)","OSM https://www.openstreetmap.org/way/880917664","single source"
"Gachibowli Sub Station","N tip",17.46983,78.32592,1353,"Old Bombay Road (378)","Main Gate (1353)","OSM https://www.openstreetmap.org/way/243355830","single source"
"Garloni Kunta (lake)","NW forest",17.46312,78.31933,1694,"Sports Complex Road (517)","Main Rd bend near DSW (906)","OSM https://www.openstreetmap.org/way/989835969","single source"
"Amphitheatre UoH","Spine - between North and South Campus",17.45335,78.32010,1834,"HCU main road (82)","Main Rd bend near DSW (356)","QR dir https://maps.app.goo.gl/Q9FNEnMBMbWgtm2BA","single source (official QR dir)"
"Chilakala Kunta (lake)","SW-central forest",17.44540,78.32093,2331,"Tree Park Road (507)","Main Rd x CIS Rd (South Shopcom) (982)","OSM https://www.openstreetmap.org/way/989835967","single source"
"School of Life Sciences","South Campus",17.45590,78.31514,2215,"CIS road (90)","Main Rd x CIS Rd (South Shopcom) (412)","QR dir https://maps.app.goo.gl/57yRCtjEhocNt5Me7 ; OSM https://www.openstreetmap.org/relation/11965602","confirmed"
"Study India Program (SIP) office","South Campus",17.45495,78.31390,2371,"CIS road (61)","Main Rd x CIS Rd (South Shopcom) (325)","OSM https://www.openstreetmap.org/relation/5314103","confirmed (OSM + phone dir ""SIP Security"")"
"Centre for Integrated Studies (CIS)","South Campus",17.45420,78.31424,2363,"CIS road (38)","Main Rd x CIS Rd (South Shopcom) (236)","QR dir https://maps.app.goo.gl/YGtVhxucyswRAQjT7 ; OSM https://www.openstreetmap.org/way/356005315","confirmed"
"Centre for Nanotechnology","South Campus",17.45407,78.31518,2275,"CIS road (63)","Main Rd x CIS Rd (South Shopcom) (210)","OSM https://www.openstreetmap.org/way/355996029","single source"
"ACRHEM","South Campus",17.45300,78.31537,2302,"CIS road (87)","Main Rd x CIS Rd (South Shopcom) (100)","OSM https://www.openstreetmap.org/way/355996027","confirmed (OSM + phone dir ""ACHREM (South Campus)"")"
"South Campus Guest House / International Students Hostel","South Campus",17.45319,78.31635,2198,"HCU main road (84)","Main Rd x CIS Rd (South Shopcom) (185)","QR dir https://maps.app.goo.gl/h1phmWf8EFRwzVdo6","single source (official QR dir)"
"Faculty quarters (south campus)","South Campus (east side)",17.45232,78.31785,2098,"HCU main road (67)","Main Rd x CIS Rd (South Shopcom) (308)","OSM https://www.openstreetmap.org/way/355996123","confirmed (OSM + phone dir ""Faculty Qtr. (South campus)"")"
"South Shopping Complex","South Campus",17.45229,78.31440,2428,"CIS road (60)","Main Rd x CIS Rd (South Shopcom) (60)","QR dir https://maps.app.goo.gl/vSBARfA9R7C5LgwRA ; OSM https://www.openstreetmap.org/node/3887216193","confirmed"
"SBI ATM (south campus)","South Campus",17.45174,78.31516,2381,"CIS road (15)","Main Rd x CIS Rd (South Shopcom) (53)","OSM https://www.openstreetmap.org/node/3247468582","single source"
"Tagore International House","South Campus",17.45140,78.31556,2361,"CIS road (44)","Main Rd x CIS Rd (South Shopcom) (107)","QR dir https://maps.app.goo.gl/9kiKcabHEf4HSxuj9 ; OSM https://www.openstreetmap.org/node/3247468581","confirmed"
"Ladies Hostels 7 & 8 (pin)","South Campus",17.45133,78.31467,2448,"CIS road (41)","Main Rd x CIS Rd (South Shopcom) (98)","QR dir https://maps.app.goo.gl/iZWDhgkmYYr3o4Tu6","single source"
"Ladies Hostel 7","South Campus",17.45086,78.31466,2474,"CIS road (54)","Main Rd x CIS Rd (South Shopcom) (149)","OSM https://www.openstreetmap.org/node/4631127992","confirmed (OSM + QR 7&8 pin 50 m away)"
"Men's Hostel L","South Campus",17.45017,78.31465,2511,"CIS road (77)","Main Rd x CIS Rd (South Shopcom) (224)","OSM https://www.openstreetmap.org/node/4601534091","single source"
"Men's Hostel J","South Campus",17.45039,78.31620,2358,"CIS road (96)","Main Rd x CIS Rd (South Shopcom) (238)","OSM https://www.openstreetmap.org/node/3247456264","single source"
"Volleyball court (QR pin for Men's Hostels I,J,K,L)","South Campus",17.44992,78.31586,2415,"CIS road (47)","Main Rd x CIS Rd (South Shopcom) (268)","QR dir https://maps.app.goo.gl/GqX8x2nc1sAvsvSdA","single source"
"Men's Hostel K","South Campus",17.44944,78.31638,2397,"CIS road (94)","Main Rd x CIS Rd (South Shopcom) (338)","OSM https://www.openstreetmap.org/node/3247468579","single source"
"Men's Hostel I","South Campus",17.44891,78.31505,2547,"CIS road (59)","Main Rd x CIS Rd (South Shopcom) (361)","OSM https://www.openstreetmap.org/node/4601570690","single source (a 2nd OSM ""I hostel"" node at 17.45147,78.31489 conflicts)"
"Ladies Hostels 9 & 10 (mess pin)","South Campus (south end)",17.44823,78.31667,2449,"CIS road (101)","Main Rd x CIS Rd (South Shopcom) (473)","QR dir https://maps.app.goo.gl/F8qzYfMzC5THJZoB6","single source"
"Ladies Hostel 9","South Campus (south end)",17.44762,78.31667,2490,"CIS road (87)","Main Rd x CIS Rd (South Shopcom) (536)","OSM https://www.openstreetmap.org/way/722933285","confirmed (OSM + QR pin)"
"Quarry lake (""Quarry Trek"")","S lobe forest",17.43950,78.32210,2795,"Tree Park Road (322)","Main Rd x CIS Rd (South Shopcom) (1594)","OSM https://www.openstreetmap.org/way/1324064004","single source"
"Gnyankund (lake)","S lobe forest",17.43752,78.32320,2934,"Tree Park Road (459)","Main Rd x CIS Rd (South Shopcom) (1842)","OSM https://www.openstreetmap.org/way/1324064006","single source"
"NIAB (separate national institute inside polygon)","S lobe (own access from outside)",17.43653,78.32202,3087,"Gopanpally - Wipro Road (305)","Main Rd x CIS Rd (South Shopcom) (1886)","OSM https://www.openstreetmap.org/node/12685180124","single source"
"GMC Balayogi Athletic Stadium","OFF-CAMPUS neighbour (SE)",17.44624,78.34413,1929,"OBH Circle (230)","Small Gate (1251)","OSM https://www.openstreetmap.org/way/665330878","single source (outside polygon, 137 m)"
"GMC Balayogi SATS Indoor Stadium","OFF-CAMPUS neighbour (SE)",17.44814,78.34515,1810,"Old Bombay Road (313)","Small Gate (1115)","OSM https://www.openstreetmap.org/way/211070668","single source (outside)"
"Aquatics Complex (Gachibowli)","OFF-CAMPUS neighbour (SE)",17.44812,78.34644,1895,"Old Bombay Road (231)","Small Gate (1197)","OSM https://www.openstreetmap.org/way/116087831","single source (outside)"
"Sports Authority of Telangana (sports centre)","OFF-CAMPUS neighbour (SE)",17.44677,78.34392,1867,"OBH Circle (279)","Small Gate (1187)","OSM https://www.openstreetmap.org/way/874004435","single source (outside)"
"IIIT Hyderabad","OFF-CAMPUS neighbour (SE)",17.44532,78.34826,2258,"FH Street (119)","Small Gate (1561)","OSM https://www.openstreetmap.org/way/31355320","single source (outside)"
"State Bank Institute of Rural Development (SBIRD)","OFF-CAMPUS neighbour (N, across highway)",17.46702,78.33346,645,"Old Bombay Road (126)","Main Gate (645)","OSM https://www.openstreetmap.org/way/396643439","single source (outside)"
"TIFR Hyderabad","OFF-CAMPUS neighbour (SW, Gopanpally)",17.44463,78.31102,3168,"Gopanpally - Wipro Road (219)","South Gate (666)","OSM https://www.openstreetmap.org/relation/11965593","single source (outside)"
"Nallagandla Chervu (lake)","OFF-CAMPUS neighbour (NW, Nallagandla)",17.46892,78.31591,2208,"Cyberzon Entry road (579)","Main Rd bend near DSW (1639)","OSM https://www.openstreetmap.org/relation/13111438","single source (outside)"
```

- Other unnamed water bodies inside the polygon:
  - two ponds beside the Amphitheatre, at 17.45450,78.32172 and 17.45245,78.32191 — [OSM](https://www.openstreetmap.org/way/1511551514); [OSM](https://www.openstreetmap.org/way/1511551515)
  - a lake at 17.45404,78.31902 — [OSM](https://www.openstreetmap.org/way/933331997)
  - two small lakes next to Cognitive Lake, at 17.46531,78.32936 and 17.46556,78.33067 — [OSM](https://www.openstreetmap.org/way/1443870141)
  - wetlands at 17.45697,78.31991, 17.45895,78.31425 and 17.44323,78.32322 — [OSM](https://www.openstreetmap.org/way/989835970)
- Relative-position checks against the IITK 2010 directions all agree: Lake View Guest House is on the left just after the junction, and DST Auditorium is on the right of Library Road near the library — [IITK 2010](https://www.iitk.ac.in/icwm2010/How_to_reach_UoH.pdf)

### Inferences
- Positions read from Google through the QR links have about ±50 m precision. Hostel-cluster pins mark a cluster, not each building.
- The QR directory's "School of Mathematics" pin (17.442968, 78.337281) falls in scrub in the south-east lobe, far from every other school. Treat it as a probable link error, not a real building location.

### Gaps
- I found no coordinates for: Men's Hostels A and E; LH 2–6 and LH 8/10 individually; the CV Raman Auditorium entrance; Silver Jubilee Guest House; the VC's residence and camp office; Admission office; Department of Music; CNCS; Sanskrit Studies; Horticulture Department; tennis court; dhobi; bank branch details inside campus; the School of Mathematics & Statistics building (only the suspect pin); and the School of Economics. The QR entries for Economics and Management have no link.

## 5. Which places in our 95 locations are missing, in the wrong section or relative position, not on campus, or not found at all?

### Takeaway
Our map's layout is only loosely tied to reality. I matched 54 of our locations to real positions and fitted the game coordinates to them with a uniform scale. The fit explains them poorly: correlation of game x with real east is 0.61 and of game y with real south is 0.46, and the RMS error is about 1,160 px (about 1.7 km at the fitted scale). The worst errors:
- Mushroom ("Masoom's") Rock is placed in the north core instead of the south-east forest lobe.
- The academic core is split across `main` and `east`, although its buildings are only 150–200 m apart.
- The Indoor Stadium, Workshop and campus school are placed in a "west" section beyond South Campus; they are really in North Campus.
- The Main Gate sits mid-map instead of at the north-east edge.
- South Campus is drawn as a wide east–west band instead of a narrow north–south strip.
- Eight of our "east" entries are off-campus neighbours.

### Cited Findings
#### Fit statistics
I matched the 54 entries with confirmed or single-source coordinates (Q4) and fitted `game = s × real_metres + offset` by least squares. Result: s = 0.666 px per metre (1 px ≈ 1.5 m), RMS residual 1,163 px, correlation 0.61 for x and 0.46 for y. Our coordinates come from `src/data/locations.json`, `worldPosition`. Real positions are from the sources cited per row in Q4 — [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf); [Overpass API](https://overpass-api.de/api/interpreter)

#### A. Real place, but wrong section or broken order or adjacency
"Residual" is the misfit in game px under the uniform fit. "Proposed" is the position under the 1.4 px/m mapping in Q6.
| id | ours (section @ world x,y) | real position and relation | sources | fix (proposed x,y) |
|---|---|---|---|---|
| 27 The Masoom's Rock | main @ (1260,820), next to Buffalo Lake | Real name "Mushroom Rock(s)", 17.44112,78.33925. South-east forest lobe, 2.29 km SSE of the Main Gate, about 1 km SSE of Peacock Lake, about 1.8 km SE of Buffalo Lake. Inside the disputed 400-acre area. Residual 1,879. | [QR](https://maps.app.goo.gl/tSL46k6tXiTncrxp8), [OSM](https://www.openstreetmap.org/node/6377169106), [NewsMeter](https://newsmeter.in/top-stories/reclaim-our-rocks-uoh-students-faculty-protest-auction-of-400-acres-in-kancha-gachibowli-745190) | Move to the wilds section south of Peacock Lake: (4646,4469), or about (4646,3835) with 2× compression |
| 30 Indoor Stadium & Gym | west @ (−850,1570), beyond South Campus | North Campus, 17.46052,78.32688: 400 m NW of Cup & Saucer, near Men's Hostel H; 2.3 km NE of South Campus. Residual 2,474, the largest. | [QR](https://maps.app.goo.gl/JpjkJpRwsrCCUob37), [OSM](https://www.openstreetmap.org/way/355996313) | main (2806,1467) |
| 73 Central Workshop | west @ (−580,1950) | On HCU Main Road 270 m W of Cup & Saucer, opposite Hostels F and G. Residual 2,070. | [OSM](https://www.openstreetmap.org/way/360243936), [directory](https://www.indiacustomercare.com/university-hyderabad-contact-numbers) | main (2451,2178) |
| 77 UoH Campus School | west @ (−160,1670) | Kendriya Vidyalaya, on KV School Road 250 m NW of Cup & Saucer. Residual 1,707. | [OSM](https://www.openstreetmap.org/way/360243933) | main (2628,1877) |
| 86 UoH Entrance Monument (the Main Gate) | east @ (1760,390), mid-map, with Admin 880 px to its east | The Main Gate is at the north-east edge, 17.46143,78.33519; all of campus lies W, SW or S of it. | [QR](https://maps.app.goo.gl/mF8FswroQdoWPKx18) | main, NE edge (4042,1326) |
| 36 Admin Building, 38 Health Center | east @ (2640,100) and (2670,300), east of the gate | 176 m and 379 m SW of the Main Gate, on the south side of the main road, before the Shopping Complex. Residuals 1,007 each. | [QR Admin](https://maps.app.goo.gl/D9biyWNzBsgJCg7J9), [QR Health](https://maps.app.goo.gl/RccoRrqrx1auJy8U6) | main (3910,1535) and (3751,1770) |
| 31 SBI Campus Branch | main @ (480,200), NW corner, 1,280 px from the gate | Bank branch beside the Main Gate (17.46299,78.33543, just outside the fence); also an SBI ATM in South Campus. Residual 1,726. | [OSM branch](https://www.openstreetmap.org/node/4674754089), [OSM ATM](https://www.openstreetmap.org/node/3247468582) | main (4078,1085); ATM prop at South Shopping Complex |
| 32 Hostel C, 33 North Shop Complex, 34 MH-H, 35 MH-D | main @ x 380–580, y 200–410, 1.2–1.4k px W of the gate | Strung along the first 410–840 m of the main road SW of the gate: Shopcom 413 m, C 452 m, D 657 m, H 837 m. The H → D → C → Shopcom west-to-east order is right, but these should sit next to the Admin, the Health Centre and the gate. Residuals 1,340–1,580. | [OSM C](https://www.openstreetmap.org/way/1444077866), [QR Shopcom](https://maps.app.goo.gl/Uy4XfEidaWMJkXvN7), [OSM D](https://www.openstreetmap.org/node/3880434786), [OSM H](https://www.openstreetmap.org/node/3880293986) | main: C (3441,1524), Shopcom (3577,1670), D (3194,1685), H (2949,1750) |
| 74 India Post | east @ (1960,550), beside the gate monument | On the main road at the KV School Road junction, 1.22 km from the gate and 200 m W of Cup & Saucer. | [QR](https://maps.app.goo.gl/d2JVc8bgRfNStyzw8) | main (2631,2286) |
| 45 SCIS, 51 IGM Library vs 47 DST, 48 Social Sciences, 49 CIL, 52 Humanities | The academic core is split: SCIS and IGM Library in east @ (2440,640) and (2230,880); the others in main @ x 640–1080 | Real gaps are 140–200 m: IGM Library–DST 145 m; IGM Library–Social Sciences 175 m; SCIS–CIL 165 m. In the game they are 1,360–1,590 px apart. | QR links: [SCIS](https://maps.app.goo.gl/HVJjnsvnR7q9qHet5), [IGML](https://maps.app.goo.gl/XZEzGnFqyxQLZLNS7), [DST](https://maps.app.goo.gl/yBDVAoF9fRUtZxEeA), [Social Sci](https://maps.app.goo.gl/Tyji9kp6mVF1tZzV7), [Humanities](https://maps.app.goo.gl/iSYds7mGVEgByR7L9); [OSM CIL](https://www.openstreetmap.org/way/356004083) | One district: SCIS (3600,2309), IGML (3239,2671), DST (3203,2472), Social Sci (3409,2509), CIL (3697,2529), Humanities (3608,2718) |
| 59 Sukoon Canteen | east @ (2720,780) | Gops/Sukoon is 160 m E of CIL and 230 m NE of Humanities, both of which we place in `main`. | [QR](https://maps.app.goo.gl/NaCptrQyCUZejNHr5) | east (3917,2515); add Sukoon Ground (3771,2490) |
| 26 Buffalo Lake | main @ (1080,760) | about 300 m W of IGM Library, about 285 m S of Lake View Guest House, about 440 m S of Cup & Saucer. | [OSM](https://www.openstreetmap.org/way/989815631) | (2823,2753) |
| 64–67 Ladies Hostels 1–4 | east @ x 2440–2560, y 840–960, i.e. W of Sukoon | The LH 1–6 cluster is about 220 m SE of Gops and about 175 m W of UGC-NRC Canteen. LH 5 and 6 are missing from our data. | [QR](https://maps.app.goo.gl/yfknwjzDzLRrTeD99) | Cluster around (4145,2729), ±100 px |
| 41 HCU Small Gate | east @ (3140,440), due E of the gate | 700 m SE of the Main Gate on the same highway; 400–550 m N of Chemistry and C R Rao. Minor. | [QR](https://maps.app.goo.gl/723kzeWF2dMGBfTD6) | (4675,2071) |
| 28 Peacock Lake | east @ (2740,1360), S of Sukoon (direction right) | about 450–480 m SSE of Humanities, about 600 m WSW of the Sarojini Naidu School. | [OSM](https://www.openstreetmap.org/way/318348330) | (3852,3339) |
| 44 CV Raman Auditorium | main @ (720,500), N of DST (direction right) | Inside the Science Complex, about 270 m E of Cup & Saucer and about 240 m N of DST. | [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad), [OSM](https://www.openstreetmap.org/node/3709574434) | (3247,2134) |
| 46 SRK Lecture Halls | main @ (680,620) | Not found under this name. The lecture halls by Cup & Saucer are "Zakir Hussain Lecture Hall Complex (LHC3)" and an OSM "Lecture Hall Complex" 170 m SE. | [QR](https://maps.app.goo.gl/RsbbTquGSdEHgHXi8), [OSM](https://www.openstreetmap.org/way/355996030) | (3010,2150) or (3073,2265) |
| 3, 5, 7–16, 79–81, 84 South Campus group | south @ x 160–1800, y 2270–2690: a wide E–W band, with Hostels J and K, LH-9 and LH-10 and the volleyball court NE of the shopping complex | South Campus is a N–S strip about 1.3 km long and 0.3–0.4 km wide along the CIS road. Order from north to south: Life Sciences → SIP → CIS / Nanotech → ACRHEM → South Shopcom (junction) → Tagore and LH 7–8 → MH-L and MH-J → volleyball and MH-K → MH-I → LH 9–10. Residuals 900–1,425. | See Q4 rows: [QR SLS](https://maps.app.goo.gl/57yRCtjEhocNt5Me7), [QR CIS](https://maps.app.goo.gl/YGtVhxucyswRAQjT7), [OSM LH-9](https://www.openstreetmap.org/way/722933285) | SLS (1061,2182), SIP (877,2329), CIS (927,2445), Nano (1067,2466), Shopcom (951,2741), Tagore (1123,2879), LH-7 (990,2962), LH-8 (991,2890), MH-L (988,3069), MH-J (1219,3035), volleyball (1168,3108), MHK (1245,3182), MH-I (1048,3264), LH-10 (1288,3370), LH-9 (1288,3464) |
| 8 International Students Hostel | south @ (550,2270), NW of SLS | The "South Campus Guest House / International Students Hostel" is on the main road at the east entry to South Campus, 2.28 km along the spine. | [QR](https://maps.app.goo.gl/h1phmWf8EFRwzVdo6) | (1241,2602) |
| 83 South Gate (alias "Gachibowli South Gate") | south @ (950,3200), bottom centre | West end of South Campus (17.45065,78.31134), about 370 m WSW of South Shopcom, opening toward Gopanpally. Gachibowli is on the opposite (east) side, so the alias is wrong. Residual 1,672. | [QR](https://maps.app.goo.gl/8B5HP8rRR6JbBDyf7) | (496,2995), on the W edge |
| 21 Amphitheatre | south @ (1400,1630) | Its order is roughly right: it is on the spine between North and South Campus, 1.92 km from the gate. About 830 m WSW of Cup & Saucer and 620 m ENE of South Shopcom. | [QR](https://maps.app.goo.gl/Q9FNEnMBMbWgtm2BA) | (1798,2577) |
| 82 Faculty A Quarters | south @ (1300,2100) | Roughly right: the faculty quarters are on the main road at the east edge of South Campus. | [OSM](https://www.openstreetmap.org/way/355996123) | (1464,2736) |
| 54/55/56 SN School wings, 60 UGC-NRC, 61 Chemistry, 62 C R Rao | east, internally ordered Sukoon → NRC → Chemistry → C R Rao, with SN School S of Chemistry | The internal order matches reality: NRC 330 m ESE of Sukoon; Chemistry 170 m E of NRC; C R Rao 230 m ESE of Chemistry by the fence; SN School 280 m S of Chemistry. | [QR SN](https://maps.app.goo.gl/WPZFoXwJXyzFr1WV6), [QR Chem](https://maps.app.goo.gl/RK7q6WC3poJ1C1Pg7), [OSM C R Rao](https://www.openstreetmap.org/relation/5320517) | Keep the relative layout; shift to SN (4643,3032), NRC (4381,2653), Chem (4620,2637), C R Rao (4940,2769) |
| 71 East Boundary Security Gate | east @ (3080,340) | No gate by that name. The real east-side entries are the Small Gate and private gates by CMSD (17.4540,78.3417); the directory lists "CMSD Security". | [OSM](https://www.openstreetmap.org/node/11311359318), [directory](https://www.indiacustomercare.com/university-hyderabad-contact-numbers) | Relabel as the CMSD/East Campus service gate at about (5000,2550), or drop it |
| 91 Overhead Water Tank | east @ (3640,1100) | Probably the OSM "Water Tank" reservoir by the Small Gate (inference). | [OSM](https://www.openstreetmap.org/way/441972337) | (4596,2105) |

#### B. Not found in any source I consulted
"Not found" means absent from the 2026 QR directory, from every OSM-named feature inside the bounding box, and from the other pages cited here. It does not prove a place does not exist; the names and amenities researchers should confirm — [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf); [Overpass API](https://overpass-api.de/api/interpreter)
- Not found at all: 1 Check Dam; 2 ASPIRE BioNEST (probably in South Campus near Life Sciences; unverified); 4 Greenhouse Nursery; 17 Globbo Rock; 18 Chinna Gudi Temple; 19 Tamarind Tree; 22 Secret Lake; 24 Cherry Rock; 25 Aquarium Rock; 29 Auroya Dam; 39 Tea & Snack Shop; 40 CABB; 42 Karthik Sim/Xerox; 43 Dept of Music; 50 CNCS; 57 VC Camp Office; 58 VC Residence; 63 Tennis Court; 69 Dhobi; 70 East Faculty Residences; 75 Gate 3 (IDC); 76 IDC Building; 78 Sajon Ray Kirana; 85 Convocation Pavilion (the duplicate audit already treats it as a ceremonial invention).
- 6 Student Study Lounge was created by the duplicate audit, not taken from a real place.
- 20 Amphi Lake: the most plausible real counterpart is the pair of unnamed OSM ponds 150–250 m east of the Amphitheatre — [OSM](https://www.openstreetmap.org/way/1511551514); [OSM](https://www.openstreetmap.org/way/1511551515)
- 23 Horticulture Nursery: a "Horticulture Department" exists in the telephone directory, but no location was found — [directory](https://www.indiacustomercare.com/university-hyderabad-contact-numbers)
- 37 Admission Office and 53 Sanskrit Studies: no separate building found. Most likely they sit inside the Administration Building and the School of Humanities respectively (inference).
- 68 Men's Hostel M: the QR directory lists only men's hostels A–L plus NRS and Annex. No "M" was found — [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf)
- 72 Silver Jubilee Guest House: it exists in the telephone directory, but its location is unknown. OSM has a "Golden Jubilee Guest House" on the Physics hill instead — [directory](https://www.indiacustomercare.com/university-hyderabad-contact-numbers); [OSM](https://www.openstreetmap.org/way/1442521745)

#### C. Off-campus neighbours drawn inside our "east" section
- 92 GMC Balayogi Athletics Stadium: outside the polygon, 137 m SE of the boundary — [OSM](https://www.openstreetmap.org/way/665330878)
- 93 Gachibowli Aquatics & Indoor Arena: both the Aquatics Complex and the SATS Indoor Stadium are outside, to the SE — [OSM aquatics](https://www.openstreetmap.org/way/116087831); [OSM indoor](https://www.openstreetmap.org/way/211070668)
- 87 SATG Shooting Ranges: the Sports Authority of Telangana centre is outside, to the SE — [OSM](https://www.openstreetmap.org/way/874004435)
- 94 Sports Turf & Football Field: the nearest named football ground is IIIT-H's, outside — [OSM](https://www.openstreetmap.org/way/240775647)
- 95 Sports Parking: belongs to the stadium complex, outside (inference).
- 88 RV Panchajanya (Kondapur), 89 Sai Baba Temple and 90 Indian Immunologicals were not found in the OSM data I pulled. The nearest temple in OSM is a "Shiva Temple" across the highway at 17.46615,78.34333 — [OSM](https://www.openstreetmap.org/node/6771713691). Kondapur-named apartments and a company are, by their names, off-campus (inference).

#### D. Structural issues in our section layout
These were computed from the section offsets given in the brief.
- `amphi_valley` (x 1600–3200, y 1350–2550) overlaps `south` (x 1600–2000) and `east` (y 1350–1600).
- `checkdam_buffer` (x 400–1800, y 1000–2000) overlaps `main`, `south`, `east` and `amphi_valley`.
- So world positions in these sections share master-space coordinates with other sections.

#### E. Major real places missing from our 95
All have coordinates in Q4.
- The Main Gate as a gate (we only have a monument).
- Megalithic Burial Site.
- School of Physics; SEST; Earth Sciences (Prithvi Bhavan); Malaviya Mission TTC; Golden Jubilee Guest House; Centre for Digital Learning; Cognitive Lake; TGSRTC bus depot.
- Men's Hostels A, B, E, F and G; NRS and NX research hostels; Ladies Hostels 5 and 6.
- Cup & Saucer Junction; Zakir Hussain LHC; Science Complex; Lake View Guest House; Ambedkar Auditorium; School of Management Studies; Folklore building.
- Sukoon Ground; Yoga Center; NRC hostel; CMSD; DRILS.
- DSW & Chief Warden Office; Gurbaksh Singh Hall; ACRHEM.
- Garloni Kunta; Chilakala Kunta; the quarry lake and Gnyankund; NIAB (an off-limits enclave).
- Sources: [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf); [Overpass API](https://overpass-api.de/api/interpreter)

### Inferences
- The current `main` and `east` sections do reflect two real facts: the gate area is north-east, and the East Campus cluster really is ordered Sukoon → UGC-NRC → Chemistry → C R Rao. But the gate is placed between the two sections, so the administration front is east of the gate and the hostels and Shopcom are far west of it. That reverses the real "everything is south-west of the gate" layout.
- Our `west` section has no real counterpart west of South Campus: west of the South Gate is Gopanpally, outside the fence. Its contents belong in North Campus.
- Our `checkdam_buffer` and `amphi_valley` contents are mostly unverifiable names. The real natural areas are Peacock Lake, Mushroom Rock, Chilakala Kunta, Garloni Kunta, the quarry lakes and the Amphitheatre ponds, and they could re-anchor those sections.

### Gaps
- Whether the "not found" places exist as Google Maps user pins could not be checked: the web search budget was exhausted and Google Maps search is not scriptable here.
- Positions of Indian Immunologicals, RV Panchajanya and the Sai Baba Temple were not verified.

## 6. How should real geography map onto the game's sections, and what compression scale keeps walking fun? (Also: confirm the acreage.)

### Takeaway
Use about **1.4 px per real metre** (1 px ≈ 0.71 m) for the built-up campus. At the game's 220 px/s and its 120× day clock, in-game walking times then match real walking times: Main Gate → South Gate takes 18 s, which is about 37 game-minutes, close to the real 35–37 minute walk. The built-up campus (about 3.3 × 2.3 km) then fills about 4,600 × 3,300 px, roughly today's master space. Compress the empty forest stretches 2× or more. Re-cut the six sections along real chokepoints:
- `main` = North Campus, gate to Cup & Saucer.
- `east` = Academic core plus East Campus.
- `west` → Science Hill, moved north.
- `amphi_valley` = the Amphitheatre woods on the spine.
- `south` = South Campus strip.
- `checkdam_buffer` → Peacock Lake–Mushroom Rock wilds.

Acreage: OSM measures 2,212 acres. Wikipedia says 2,300 acres (930 ha). UoH claims 2,324 acres, of which 400 are disputed.

### Cited Findings
- The real distances behind the scale are in Q2 (2,884 m by road from Main Gate to South Gate; 1,032 m from the gate to Cup & Saucer; 1,647 m from Cup & Saucer to the Sarojini Naidu School) — [OSM HCU Main Road](https://www.openstreetmap.org/way/354537957); [OSM Library Road](https://www.openstreetmap.org/way/49681003)
- Acreage: 2,300 acres (930 ha) — [Wikipedia](https://en.wikipedia.org/wiki/University_of_Hyderabad); 2,324 acres claimed, 400 acres at Survey No. 25 disputed — [The News Minute](https://www.thenewsminute.com/telangana/explained-what-is-university-of-hyderabads-kancha-gachibowli-row-about); OSM polygon measures 2,212 acres — [OSM way 277804473](https://www.openstreetmap.org/way/277804473)
- The built-up extent from Q4 coordinates: west–east from the South Gate (78.31134) to DRILS (78.34227) is about 3.3 km; north–south from the bus depot and Physics (17.4667–17.4647) to Ladies Hostel 9 (17.44762) is about 2.1 km. Mushroom Rock adds about 0.8 km further south-east — [QR directory](https://scis.uohyd.ac.in/~sip/2026/docs/UoH_Locations_QR_Directory_14-08-2026.pdf); [OSM LH-9](https://www.openstreetmap.org/way/722933285)

### Inferences
#### Scale arithmetic
Inputs from the brief: the player walks 220 px/s, and 1 game day ≈ 12 real minutes, i.e. 2 game-minutes per real second. A person walks about 1.3 m/s, which is about 156 m per 2 minutes. So:

| Scale | Main Gate → Admin | → Cup & Saucer | → IGM Library | Cup & Saucer → SN School | Main Gate → South Gate | Built-up campus size |
|---|---|---|---|---|---|---|
| **1.4 px/m (recommended)** | 1.1 s | 6.6 s | 9.9 s | 10.5 s | 18.4 s (≈ 37 game-min; real walk ≈ 37 min) | ≈ 4,600 × 3,300 px |
| 1.0 px/m (faster) | 0.8 s | 4.7 s | 7.1 s | 7.5 s | 13.1 s (≈ 26 game-min) | ≈ 3,300 × 2,300 px |
| current best fit, 0.67 px/m | — | 3.1 s | — | 5.0 s | 8.7 s (≈ 17 game-min) | — |

- At 1.4 px/m a 100 px building stands for about 70 m, a realistic size for the large academic blocks. The whole polygon (4.3 × 4.5 km) would be about 6,000 × 6,300 px, so the forest lobes need 2–3× compression or should be left out as the edge of the fence.
- Conversion formula, north-up, origin at 17.4700 N, 78.3080 E: **x_px = (lon − 78.3080) × 148,670; y_px = (17.4700 − lat) × 154,800.** One degree of longitude at 17.45° N is about 106,195 m; one degree of latitude is about 110,574 m.

#### Proposed section split
Six non-overlapping rectangles at 1.4 px/m, north-up. Cut lines sit at real chokepoints.

| Keep id (suggested name) | Real zone and lat/lon box | Master rectangle, (x0,y0)–(x1,y1) px | Contents, in real order | Real connections (transitions) |
|---|---|---|---|---|
| `west` → rename "Science Hill" | North of the hostels: 17.4626–17.4700 N, 78.3181–78.3369 E | (1500,0)–(4300,1150) | W→E: Garloni Kunta (1684,1065); SEST (2769,1048); Physics (2842,815); Earth Sciences (2905,726); Malaviya TTC (2969,1156); Golden Jubilee GH (3034,935); TGSRTC depot (3275,515); Cognitive Lake (3336,860); Centre for Digital Learning (3601,825) | South to `main` by the north loop road (Hostels B, D, NRS); highway along its NE edge |
| `main` = North Campus | 17.4548–17.4626 N, 78.3218–78.3403 E | (2050,1150)–(4800,2350) | W→E along the main road: DSW (2209,2263); Hostel F (2396,2272); Workshop (2451,2178); Hostel G (2472,2344); India Post (2631,2286); KV (2628,1877); Indoor Stadium (2806,1467); Cup & Saucer (2869,2139); MH-H (2949,1750); Zakir Hussain LHC (3010,2150); MH-D (3194,1685); Science Complex / CV Raman (3247,2134); Hostel C (3441,1524); Shopcom (3577,1670); SCIS (3600,2309); Health Centre (3751,1770); Megalithic site (3895,1199); Admin (3910,1535); **Main Gate (4042,1326)**; SBI (4078,1085); water tank (4596,2105); **Small Gate (4675,2071)** | Main Gate and Small Gate to the outside; N to Science Hill; S to `east` by Library Road and SCIS → Sukoon; W to `amphi_valley` by HCU Main Road |
| `east` = Academic core + East Campus | 17.4493–17.4548 N, 78.3262–78.3437 E | (2700,2350)–(5300,3200) | Lake View GH (2832,2353); Buffalo Lake (2823,2753); DST (3203,2472); IGML (3239,2671); Social Sci (3409,2509); Ambedkar (3467,2404); Humanities (3608,2718); CIL (3697,2529); Sukoon Ground (3771,2490); Gops (3917,2515); LH 1–6 (4145,2729); Yoga (4323,2473); UGC-NRC (4381,2653); Chemistry (4620,2637); SN School (4643,3032); C R Rao (4940,2769); CMSD (5028,2552); DRILS (5095,3017) | N to `main`; S to the wilds by the track from Humanities to Peacock Lake; stadiums and IIIT shown as backdrop beyond the SE fence |
| `amphi_valley` = Amphitheatre woods | 17.4448–17.4548 N, 78.3184–78.3262 E | (1550,2350)–(2700,3900) | The spine through the woods; Amphitheatre (1798,2577); ponds (2040,2400) and (2068,2717), the candidate "Amphi Lake"; Chilakala Kunta (1922,3808) at the south end | E/NE to `main` (HCU Main Road west of DSW); W to `south` (main road near the South Campus guest house) |
| `south` = South Campus | 17.4467–17.4577 N, 78.3100–78.3184 E | (300,1900)–(1550,3600) | N→S along the CIS road: SLS (1061,2182); SIP (877,2329); CIS (927,2445); Nano (1067,2466); ISH (1241,2602); ACRHEM (1096,2632); faculty quarters (1464,2736); South Shopcom (951,2741); Tagore (1123,2879); LH 7–8 (990,2890–2962); MH-J (1219,3035); MH-L (988,3069); volleyball (1168,3108); MH-K (1245,3182); MH-I (1048,3264); LH 9–10 (1288,3370–3464); **South Gate (496,2995)** on the W edge | E to `amphi_valley`; South Gate W to Gopanpally (outside) |
| `checkdam_buffer` → rename "Peacock–Mushroom wilds" | 17.4400–17.4493 N, 78.3302–78.3416 E (the Kancha Gachibowli forest) | (3300,3200)–(5000,3900), with 2× vertical compression | Peacock Lake (3852,3339); rocky scrub; Mushroom Rock about (4646,3835) after compression | N to `east` only. Optionally a fence edge facing the stadium complex |

Notes on the split:
- The overall master extent becomes about x 300–5300, y 0–3900. Section sizes run from 1,150 to 2,800 px per side, similar to today's 1,400–2,400 px.
- The north-east edges of Science Hill, `main` and `east` follow the diagonal highway. Draw the area beyond it as off-limits city edge, and put the bus stops at the Main Gate and the Small Gate.
- Better still, if the engine allows, use one continuous north-up master map at 1.4 px/m with named district polygons. Keep a gate transition only for the compressed wilds. This removes the diagonal-versus-rectangle compromise: the spine runs NE → WSW diagonally, so any rectangle split cuts across it.
- Pacing: the 400 m woods stretch between the DSW office and the Amphitheatre, and the 1 km from Peacock Lake to Mushroom Rock, are the natural places for wilderness, events or quests. Main-road fast travel should stop at the Main Gate, Cup & Saucer, Sukoon, the South Shopping Complex and the South Gate.

### Gaps
- No official campus map was available to check how real chokepoints such as walls or fenced compounds limit movement between zones.
- The disputed 400-acre outline is unknown. If the wilds section is meant to show "Kancha Gachibowli", its exact edges cannot be grounded; only Mushroom Rock's position and the fact that the two lakes are excluded are sourced.
