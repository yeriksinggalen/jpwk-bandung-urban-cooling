# Bandung Urban Cooling Research Atlas

Research data companion for *Identifying Urban Cooling Priorities Around Tourist Attractions in Bandung* (2022–2025). It presents validated scenario observations, original scientific figures and an interactive reference-geography atlas. This companion is not an official journal or government site.

## Results and interpretation

- 10 verified reference sites, 30 full-radius buffers (200/300/500 m), four observation years and four validated specifications.
- 480 scenario observations; 188 eligible, 292 excluded. The main six-month 4 K specification has 120 rows (67 eligible).
- The 300 m equal-weight annual screening is conditional on within-year eligible sites. A minimum cohort of five is required. Missing rankings are not zeros. The screening is not a measure of human thermal comfort or causal cooling effects.
- Complete four-year persistence classification is unavailable for all specification/radius/weight groups. Partial rankable-year signals must not be interpreted as four-year persistence.

## Data provenance and attribution

- SISParnas, Ministry of Tourism, Indonesia: public reference-attraction records; individual source record links appear in the site index. https://sisparnas.kemenpar.go.id/
- geoBoundaries gbOpen Indonesia ADM2 2020 (BPS, WFP, OCHA ROAP), CC BY 3.0 IGO: boundary geometry. https://www.geoboundaries.org/
- OpenStreetMap contributors, ODbL 1.0: default map tiles served directly by OpenStreetMap; no tile imagery redistributed. https://www.openstreetmap.org/copyright
- USGS Landsat Collection 2 Level-2 surface temperature; Google Dynamic World V1; ESA WorldCover v200 2021; JRC Global Surface Water v1.4; CHIRPS v2 rainfall reference climatology. The companion includes derived observation values only, not source imagery. Product/source links are available on the website.
- Leaflet software is included with its original BSD license at assets/vendor/leaflet/LICENSE.
- Author-generated scientific figures (native QGIS layouts, charts, Draw.io diagram exports and VOSviewer visualisations) accompany the analysis; third-party publisher PDFs are not distributed.

## Using the atlas

The static site reads local derived datasets and works without network connections in reference-geography mode. The default attributed OSM Standard basemap requires internet. The selected-location Google Satellite button opens the official Google Maps website in satellite mode, without billing or an API key; no satellite tiles are embedded, cached or redistributed. CSVs in data/ contain the verified public-safe observation values and reference-site index. All values and coordinate precision are preserved; null scientific measurements remain unavailable.

Google Maps URLs (official, no key required): https://developers.google.com/maps/documentation/urls/get-started . Satellite imagery is externally delivered visual context only; not a source of the research measurements.
The optional, on-demand fixed site 09 satellite iframe was generated from Google Maps consumer Share → Embed a map and its satellite preview verified on 28 Dec 2026. The browser loads it directly from Google with its attribution; it does not overlay research data or reproduce tiles. Dynamic selected-site buttons cover all ten verified coordinates.

Study-area map revision: OSM Standard through native QGIS QuickMapServices, displayed at 42% opacity; © OpenStreetMap contributors, ODbL. Natural-colour optical inset is USGS Landsat 9 Collection 2 Level-2 surface reflectance, 2 August 2025 (STAC item LC09_L2SP_122065_20250802_02_T1, Microsoft Planetary Computer distribution); 30 m, 4 km window around Margacinta Park, 100% QA-clear. This is visual context only, not Google imagery or a change to the research calculations.

The full-radius and annual conditional priority maps retain original geometry, values, ranks, extents and scales. The native QGIS layouts use the same OSM Standard street backdrop below research features (42% and 24% opacity, respectively), with source attribution. The regional inset and four annual panels are retained; OSM is visual context, not a measurement.


## Public evidence compendium

[Preview and freely download the public appendix PDF](appendix/public-evidence-compendium.pdf). It maps appendix categories to public source-derived outputs; the original confidential reviewer files and protected third-party evidence are excluded.
