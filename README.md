# War Thunder Vehicles API
[![Better Stack Badge](https://uptime.betterstack.com/status-badges/v2/monitor/2kp7l.svg)](https://uptime.betterstack.com/?utm_source=status_badge)
<a href='https://ko-fi.com/E1E6RA850' target='_blank'><img height='36' style='border:0px;height:36px;' src='https://storage.ko-fi.com/cdn/kofi4.png?v=3' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>

>ℹ️ Due to issues with last hosting provider, the API has been moved to a new address: `https://wtvehiclesapi.duckdns.org/`

>⚠️ **Rate limiting.** To prevent abuse, requests are throttled per IP address. Requests over the limit are slowed down, not blocked:
>
>| Traffic | Full speed | Above the limit |
>|---|---|---|
>| JSON data (`/api/...`) | 60 requests/minute | each extra request is delayed by 100 ms more than the last, up to 2 s |
>| Assets (`/assets/...`) | 300 requests/minute | each extra request is delayed by 20 ms more than the last, up to 1 s |
>| Bursts | about 5 requests/second, with short bursts allowed | extra requests are queued |
>
>Clients sending more than **600 requests/minute** get `HTTP 429 Too Many Requests` until the minute is over. Any attempt to bypass these limits (VPNs, rotating IPs, spoofed headers) will result in an IP ban.
>
>Users are **strongly** encouraged to cache responses, especially assets. For larger traffic I suggest hosting the API yourself.


The War Thunder Vehicles API provides comprehensive data retrieval for all in-game vehicles, including hidden and event-specific vehicles. Access detailed information on vehicle performance, economic costs, armaments, and weapon presets. As the API is under active development, please note that some data may be subject to updates and corrections.

Explore the full documentation [here](https://wtvehiclesapi.duckdns.org/docs).

### Additional Tools
Additional webpages with small tools can be found at the following links:

- Vehicle version comparison: [here](https://wtvehiclesapi.duckdns.org/differences.html). It allows to compare different versions of the same vehicle. Useful to see the history of buffs and nerfs of a vehicle.
![alt text](.github/diff.png)

- Statistics viewer: [here](https://wtvehiclesapi.duckdns.org/dashboard.html). Allows to browse some statistics regarding the game economy and vehicle distribution.
  ![alt text](.github/dash.png)

## Features
- Localization for:
  - Weapons
  - Vehicles
  - Ammos
  - Ammo types
  - Explosives
- All BR ranges
- Hidden, premiums, packs and marketplace vehicles
- Extended economy data
- Engine parameters
- Thermal and night vision data
- Radars, RWR, IRST, MAW, and LWS sensor data
- Gun depression, elevation, traverse speeds, and stabilization
- Naval fire control directors, displacement, and armor (citadel/turrets)
- Laser/optical rangefinders & engine smoke (ESS)
- Operator countries and national research bonuses
- Vehicles versions across multiple updates
- Modifications
- Tech tree prerequisites
- Custom weapon presets
- Techtree and statcard images

## Data Sources
All data comes from public datamines of the game files. Automated data extraction is being used to extrapolate only the important parameters. If you wish to host your own API to avoid rate limiting or stop relying on this one, you can do it by running the same [tool](https://github.com/Sgambe33/WT-Vehicle-Data-Extract) I do.

## Disclaimer
This API is an independent project and is not affiliated with Gaijin Entertainment in any capacity.
