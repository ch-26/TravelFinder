# TravelFinder

TravelFinder helps travelers check a route and decide what to pack. Choose two airports and a departure date to look up direct flights alongside the destination’s five-day weather forecast.

Built for a December 2025 web development course, the project connects a local airport directory with two live data services. The landing page also links to a separate collection of browser games.

## Try a route

Open **Travel**, type **YUL** and **JFK**, select the matching airports, and choose a future date. You can also search by city, airport name, or country.

- Airport suggestions run locally against [OpenFlights data](https://openflights.org/data), so typing consumes no API requests.
- Flight cards show the airline, flight number, scheduled times, and status when available from [Aviationstack](https://aviationstack.com/). Coverage depends on the route and subscription.
- [AccuWeather](https://developer.accuweather.com/) provides the next five days in metric units. The forecast starts today, even for trips further ahead.

## Run locally

Use Node.js 22.13 or newer. The server uses built-in Node modules. The front end uses HTML, CSS, JavaScript modules, and jQuery.

1. From the repository root, run `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` on macOS/Linux.
2. Add fresh keys to the local `.env` file under `AVIATIONSTACK_KEY` and `ACCUWEATHER_KEY`. Keep the template blank.
3. Run `node --env-file=.env server.mjs` and open [TravelFinder](http://127.0.0.1:3000/).

## Hosting

The browser calls the Node server under `/api/`. Only the server sends credentials to providers. GitHub Pages can host a portfolio linking to this repository, but live searches require a Node host. Set both keys in the host’s environment, run `node server.mjs`, and set `HOST=0.0.0.0` if required. The server honors `PORT` and defaults to 3000. Configure rate limits on `/api/` before public deployment to protect the API quotas.

[View the original Figma design](https://www.figma.com/design/k91zWFJo35EprDL6YrUIdO/CARLOS-2490635-Web-1-section-1-fall-2025?node-id=0-1)
