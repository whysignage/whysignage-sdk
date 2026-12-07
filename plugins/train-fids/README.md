# Train Station FIDS & Solari Split-Flap (`com.whysignage.train-fids`)

Official railway departures and arrivals monitor plugin for **WhySignage** (`whysignage-core >= v2.39`), tailored for hotels, reception lobbies, coworking hubs, and transit venues.

## Commercially Free Open-Data Sources
- **Switzerland & Cross-Border EuroCity/TGV (`swiss_opendata`)**: `opentransportdata.swiss` / `transport.opendata.ch` (free commercial use with attribution + TTL cache; covers `Zürich HB`, `Genève`, `Basel SBB`, `Lugano`, `Milano Centrale`, `Como S. Giovanni`, `Domodossola`).
- **Finland (`digitraffic_fi`)**: Fintraffic Digitraffic (`rata.digitraffic.fi`, **CC BY 4.0**).
- **Belgium (`irail_be`)**: iRail / NMBS-SNCB (`api.irail.be`, **CC BY 4.0**).
- **Norway (`entur_no`)**: Entur Journey Planner v3 (**NLOD**).
- **BYO Encrypted Connectors & Custom Feeds**: SNCF Navitia, Deutsche Bahn Timetables, NS Portal, and SSRF-protected Custom JSON / GTFS-RT-JSON feeds, plus manual hotel-shuttle entries and an offline deterministic simulator.
- **Offline-First & PQC v2**: Snapshots are SHA-256 verified and embedded inside signed device manifests (`Kind: train_fids`) with `localStorage` widget fallback.
