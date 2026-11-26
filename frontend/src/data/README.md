# Egypt administrative map data

The admin experience editor uses offline GeoJSON boundaries so map points can be checked without a maps API key.

- `shared/egypt-governorates.json`: Egypt ADM1 governorate boundaries from [geoBoundaries](https://www.geoboundaries.org/api/current/gbOpen/EGY/ADM1/). The geoBoundaries record credits OpenStreetMap/Wambacher and lists the Open Database License 1.0.
- `shared/egypt-localities.json` and `egyptLocalities.json`: Egypt ADM2 localities (governorate centers/sections) from [geoBoundaries](https://www.geoboundaries.org/api/current/gbOpen/EGY/ADM2/), sourced from OCHA ROMENA/HDX and CAPMAS. The geoBoundaries record lists CC BY 3.0 IGO; the upstream dataset represents administrative units in 2020.

The city dropdown contains 343 recognized locality names across all 27 governorates. Police department/station features are excluded from the dropdown. Some localities are administrative centers or urban sections rather than city municipalities, so the UI calls them “City / district.” A selected locality constrains the map to that locality; without a city selection, the governorate boundary is used.

geoBoundaries data may be updated. If refreshing it, regenerate the simplified grouped `shared/egypt-localities.json` and `egyptLocalities.json` together, preserving each locality's governorate association and this attribution.
