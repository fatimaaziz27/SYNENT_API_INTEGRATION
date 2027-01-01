# Weather App – API Integration

A responsive weather dashboard built with HTML, CSS, and vanilla JavaScript. Search for a city to view its current weather conditions and forecasts using real data from the Open-Meteo API.

## Internship Information

- **Company:** Synent Technologies
- **Internship:** Web Development and Designing Internship
- **Task:** Task 6 – API Integration

## Official Task Requirements

1. Structure the application using HTML.
2. Style the application using CSS.
3. Handle functionality using JavaScript.
4. Retrieve real data from a weather API using the Fetch API.
5. Allow users to search for a city.
6. Fetch weather information for the searched city.
7. Display temperature and weather conditions.
8. Show a loading message while data is being fetched.
9. Handle API errors with clear and user-friendly messages.

## Features

- Search for cities using the search button or Enter key.
- Search using city and country names (e.g., London, Canada).
- Display current temperature, weather conditions, and icons.
- Show high and low temperatures.
- Display feels-like temperature, humidity, and wind speed.
- Show the city's local date and time.
- Hourly forecast for the next 12 hours.
- 6-day weather forecast.
- Welcome, loading, and error states.
- Request timeout and protection against repeated requests.
- Responsive layout for desktop, tablet, and mobile.
- Keyboard accessibility and reduced-motion support.

## Technologies Used

- HTML5
- CSS3
- JavaScript (ES6+)
- Fetch API
- Open-Meteo Geocoding API
- Open-Meteo Forecast API

No frameworks or API key required.

## API Integration

The Open-Meteo Forecast API requires geographical coordinates rather than city names. Therefore, the application uses two APIs in sequence:

1. **Geocoding API:** Converts the searched city name into geographical information, including city name, country, latitude, and longitude.
2. **Forecast API:** Uses the retrieved latitude and longitude to fetch current, hourly, and daily weather information.

Weather conditions are returned as numeric WMO weather codes. The application maps these codes to readable weather descriptions and appropriate icons.

## How It Works

1. The user enters a city name.
2. JavaScript trims and validates the search input.
3. A loading message appears while the search button is disabled.
4. The Geocoding API retrieves the city's coordinates.
5. The Forecast API fetches the weather information.
6. The application validates and displays the results using `textContent`.
7. If a request fails, a user-friendly error message is displayed.
8. A `finally` block ensures the loading state always ends.

## Folder Structure

```text
synent-task6-apiintegration-fatima/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── assets/
│   ├── icons/
│   └── screenshots/
│       ├── desktop_preview.jpeg
│       └── mobile_preview.jpeg
├── README.md
└── .gitignore
```

## Screenshots

### Desktop Preview

![Weather App Desktop Preview](assets/screenshots/desktop_preview.jpeg)

### Mobile Preview

![Weather App Mobile Preview](assets/screenshots/mobile_preview.jpeg)

## Run Locally

1. Clone the repository:

   ```bash
   git clone https://github.com/fatimaaziz27/synent-task6-apiintegration-fatima.git
   ```

2. Open the project folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `index.html` and select **Open with Live Server**.

**Note:** An active internet connection is required to retrieve weather information from the APIs.

## API Documentation

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

Weather data provided by [Open-Meteo](https://open-meteo.com/), licensed under CC BY 4.0. The free API is intended for non-commercial use.

## Live Demo

[View Weather App](https://fatimaaziz27.github.io/synent-task6-apiintegration-fatima/)

## GitHub Repository

[View Source Code on GitHub](https://github.com/fatimaaziz27/synent-task6-apiintegration-fatima)

## What I Learned

- Integrating REST APIs using `fetch()` and `async`/`await`.
- Connecting two APIs where the first API response provides data for the second.
- Building API query strings using `URLSearchParams`.
- Handling loading states, request timeouts, and errors.
- Working with real-time weather information.
- Creating responsive layouts using CSS Grid and Flexbox.
- Improving accessibility and user experience.