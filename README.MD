# SkyCast – Live Weather Dashboard

## Project Overview
SkyCast is a responsive Live Weather Dashboard developed using HTML, CSS, and JavaScript. It allows users to search for cities and view current weather conditions, hourly forecasts, and a 7-day weather forecast.

## Features
- Search weather by city name.
- View current temperature and weather conditions.
- Display humidity, wind speed, visibility, and atmospheric pressure.
- View hourly weather forecasts.
- View a 7-day weather forecast.
- Detect weather using the device's current location.
- Save favourite cities.
- View recently searched cities.
- Store favourite and recent cities using Local Storage.
- Responsive design for desktop and mobile devices.
- Loading indicators and error handling.

## Technologies Used
- **HTML5:** Structures the dashboard using semantic elements.
- **CSS3:** Provides styling, layouts, responsiveness, transitions, and visual effects.
- **JavaScript:** Handles application logic, API requests, events, and DOM manipulation.
- **Open-Meteo API:** Provides weather forecasts and geographical location data.
- **Local Storage:** Saves favourite cities and recent searches in the browser.

## API Integration
The project uses the Open-Meteo API to retrieve weather information.

- Geocoding API: Finds geographical coordinates using a city name.
- Forecast API: Retrieves current weather conditions, hourly forecasts, and daily forecasts.

The Fetch API, Promises, async/await, and error handling are used to retrieve and process weather data.

## Project Structure

```text
Live-Weather-Dashboard/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Run the Project
1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open `index.html` using Live Server or a browser.
4. Search for a city to view its weather information.

## Future Enhancements
- Weather alerts and notifications.
- Weather maps and radar integration.
- Temperature unit conversion between Celsius and Fahrenheit.
- More detailed weather statistics.
- Improved accessibility and user experience.

## Conclusion
SkyCast provides an easy-to-use interface for exploring weather conditions and forecasts across different locations. The project demonstrates the practical use of frontend web technologies, API integration, asynchronous JavaScript, DOM manipulation, and browser storage.
