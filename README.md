# Weather App – API Integration

A responsive weather dashboard built with HTML, CSS and vanilla JavaScript. Search for a city to see its current weather and forecast from the Open-Meteo API.

## Internship Information

- **Internship:** Synent Technologies Web Development and Designing Internship
- **Task:** Task 6 – API Integration

## Task Requirements

1. Structure the application with HTML.
2. Style it with CSS.
3. Handle functionality with JavaScript.
4. Retrieve real data from a weather API with the Fetch API.
5. Let users search for a city.
6. Fetch weather information for that city.
7. Display the temperature and weather conditions.
8. Show a loading message while data is being fetched.
9. Handle API errors with clear messages.

## Features

- City search by button or Enter key, including `City, Country` (for example `London, Canada`)
- Current temperature, condition, icon, high and low
- Feels-like temperature, humidity and wind speed
- The city's local date and time
- Hourly forecast (next 12 hours) and 6-day forecast
- Welcome, loading and error states
- Request timeout and protection against repeated requests
- Responsive layout, keyboard support and reduced-motion support

## Technologies

HTML5, CSS3, JavaScript (ES6+), Fetch API, Open-Meteo Geocoding API, Open-Meteo Forecast API. No frameworks and no API key.

## API Integration

The forecast API needs coordinates, not city names, so two requests are made in order:

1. **Geocoding API** turns the city name into a city, country, latitude and longitude.
2. **Forecast API** uses those coordinates to return current, hourly and daily weather.

Weather conditions arrive as numeric WMO codes. `js/script.js` maps each code to a description and an icon.

## How It Works

1. The input is trimmed and checked.
2. A loading message appears and the search button is disabled.
3. The two API requests run with `async`/`await`.
4. The replies are validated and shown using `textContent`.
5. If anything fails, a friendly error appears. Loading always ends in a `finally` block.

## Folder Structure

```
synent-task6-apiintegration-fatima/
├── index.html
├── css/style.css
├── js/script.js
├── assets/
│   ├── icons/
│   └── screenshots/
├── README.md
└── .gitignore
```

## Screenshots

### Desktop

_Screenshot to be added: `assets/screenshots/desktop.jpeg`_

<!-- After saving the file, replace the line above with: ![Desktop view](assets/screenshots/desktop.jpeg) -->

### Mobile

_Screenshot to be added: `assets/screenshots/mobile.jpeg`_

<!-- After saving the file, replace the line above with: ![Mobile view](assets/screenshots/mobile.jpeg) -->

## Run Locally

1. Clone or download this repository.
2. Open the folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `index.html` and choose **Open with Live Server**.

An internet connection is needed for weather data.

## API Information

- [Geocoding API documentation](https://open-meteo.com/en/docs/geocoding-api)
- [Forecast API documentation](https://open-meteo.com/en/docs)

Weather data by [Open-Meteo.com](https://open-meteo.com/), licensed under CC BY 4.0. The free API is intended for non-commercial use.

## Live Demo

Intended address (works once GitHub Pages is enabled):
https://fatimaaziz27.github.io/synent-task6-apiintegration-fatima/

## GitHub Repository

https://github.com/fatimaaziz27/synent-task6-apiintegration-fatima

## What I Learned

- Calling a REST API with `fetch()` and `async`/`await`
- Chaining two APIs, where the first result feeds the second
- Building query strings with `URLSearchParams`
- Handling loading states, timeouts and errors
- Building responsive layouts with CSS Grid and Flexbox
