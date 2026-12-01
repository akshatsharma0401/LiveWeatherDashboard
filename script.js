
/* ==========================================
   SKYCAST - LIVE WEATHER DASHBOARD
   Weather API: Open-Meteo
========================================== */


// ==========================================
// 1. APPLICATION CLASS
// ==========================================

class WeatherDashboard {

    constructor() {

        // DOM elements
        this.searchForm = document.getElementById("searchForm");
        this.cityInput = document.getElementById("cityInput");
        this.searchBtn = document.getElementById("searchBtn");
        this.locationBtn = document.getElementById("locationBtn");
        this.favoriteBtn = document.getElementById("favoriteBtn");

        this.loading = document.getElementById("loading");
        this.weatherContent = document.getElementById("weatherContent");
        this.errorMessage = document.getElementById("errorMessage");

        // Application data
        this.currentCity = null;

        this.favorites = JSON.parse(
            localStorage.getItem("skycastFavorites") || "[]"
        );

        this.recentCities = JSON.parse(
            localStorage.getItem("skycastRecent") || "[]"
        );

        // Display current date
        this.displayDate();

        // Attach event listeners
        this.addEventListeners();

        // Display saved cities
        this.renderSavedCities();

    }


    // ======================================
    // 2. EVENT LISTENERS
    // ======================================

    addEventListeners() {

        // Search form submission
        this.searchForm.addEventListener("submit", (event) => {

            event.preventDefault();

            const city = this.cityInput.value.trim();

            if (city.length < 2) {
                this.showError("Please enter a valid city name.");
                return;
            }

            this.searchCity(city);

        });


        // Current location button
        this.locationBtn.addEventListener("click", () => {

            this.getCurrentLocation();

        });


        // Favourite button
        this.favoriteBtn.addEventListener("click", () => {

            this.toggleFavorite();

        });

    }


    // ======================================
    // 3. DISPLAY CURRENT DATE
    // ======================================

    displayDate() {

        const date = new Date();

        document.getElementById("currentDate").textContent =
            date.toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric"
            });

    }


    // ======================================
    // 4. SEARCH CITY USING GEOCODING API
    // ======================================

    async searchCity(city) {

        this.showLoading(true);

        try {

            const url =
                `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to search for this city.");
            }

            const data = await response.json();

            if (!data.results || data.results.length === 0) {
                throw new Error("City not found. Please check the spelling.");
            }

            // Select the first matching location
            const place = data.results[0];

            const location = {
                name: place.name,
                country: place.country || "",
                latitude: place.latitude,
                longitude: place.longitude
            };

            this.currentCity = location;

            // Fetch weather information
            await this.fetchWeather(location);

            // Save recent search
            this.addRecentCity(location);

            // Update favourite button
            this.updateFavoriteButton();

            this.renderSavedCities();

        }

        catch (error) {

            this.showError(error.message);

        }

        finally {

            this.showLoading(false);

        }

    }


    // ======================================
    // 5. FETCH LIVE WEATHER DATA
    // ======================================

    async fetchWeather(location) {

        const url =
            `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,surface_pressure,visibility&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&timezone=auto&forecast_days=7`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather service is currently unavailable.");
        }

        const data = await response.json();

        if (!data.current || !data.daily) {
            throw new Error("Weather information is incomplete.");
        }

        // Display all weather information
        this.displayCurrentWeather(data, location);

        this.displayWeatherDetails(data);

        this.displayHourlyForecast(data);

        this.displayWeeklyForecast(data);

    }


    // ======================================
    // 6. WEATHER CONDITION MAPPING
    // ======================================

    getWeatherInfo(code, isDay = true) {

        const weatherConditions = {

            0: {
                description: "Clear Sky",
                day: "☀️",
                night: "🌙"
            },

            1: {
                description: "Mainly Clear",
                day: "🌤️",
                night: "🌙"
            },

            2: {
                description: "Partly Cloudy",
                day: "⛅",
                night: "☁️"
            },

            3: {
                description: "Overcast",
                day: "☁️",
                night: "☁️"
            },

            45: {
                description: "Fog",
                day: "🌫️",
                night: "🌫️"
            },

            48: {
                description: "Rime Fog",
                day: "🌫️",
                night: "🌫️"
            },

            51: {
                description: "Light Drizzle",
                day: "🌦️",
                night: "🌧️"
            },

            53: {
                description: "Moderate Drizzle",
                day: "🌦️",
                night: "🌧️"
            },

            55: {
                description: "Dense Drizzle",
                day: "🌧️",
                night: "🌧️"
            },

            61: {
                description: "Slight Rain",
                day: "🌧️",
                night: "🌧️"
            },

            63: {
                description: "Moderate Rain",
                day: "🌧️",
                night: "🌧️"
            },

            65: {
                description: "Heavy Rain",
                day: "🌧️",
                night: "🌧️"
            },

            71: {
                description: "Slight Snow",
                day: "🌨️",
                night: "🌨️"
            },

            73: {
                description: "Moderate Snow",
                day: "🌨️",
                night: "🌨️"
            },

            75: {
                description: "Heavy Snow",
                day: "❄️",
                night: "❄️"
            },

            77: {
                description: "Snow Grains",
                day: "❄️",
                night: "❄️"
            },

            80: {
                description: "Rain Showers",
                day: "🌦️",
                night: "🌧️"
            },

            81: {
                description: "Moderate Showers",
                day: "🌧️",
                night: "🌧️"
            },

            82: {
                description: "Violent Showers",
                day: "⛈️",
                night: "⛈️"
            },

            85: {
                description: "Snow Showers",
                day: "🌨️",
                night: "🌨️"
            },

            86: {
                description: "Heavy Snow Showers",
                day: "❄️",
                night: "❄️"
            },

            95: {
                description: "Thunderstorm",
                day: "⛈️",
                night: "⛈️"
            },

            96: {
                description: "Thunderstorm with Hail",
                day: "⛈️",
                night: "⛈️"
            },

            99: {
                description: "Heavy Thunderstorm",
                day: "⛈️",
                night: "⛈️"
            }

        };

        const condition = weatherConditions[code] || {
            description: "Unknown Condition",
            day: "🌡️",
            night: "🌡️"
        };

        return {
            description: condition.description,
            icon: isDay ? condition.day : condition.night
        };

    }


    // ======================================
    // 7. DISPLAY CURRENT WEATHER
    // ======================================

    displayCurrentWeather(data, location) {

        const current = data.current;

        const daily = data.daily;

        const weather = this.getWeatherInfo(
            current.weather_code,
            current.is_day === 1
        );

        document.getElementById("cityName").textContent =
            location.name;

        document.getElementById("countryName").textContent =
            location.country;

        document.getElementById("temperature").textContent =
            `${Math.round(current.temperature_2m)}°C`;

        document.getElementById("weatherIcon").textContent =
            weather.icon;

        document.getElementById("weatherDescription").textContent =
            weather.description;

        document.getElementById("feelsLike").textContent =
            `${Math.round(current.apparent_temperature)}°C`;

        document.getElementById("highLow").textContent =
            `${Math.round(daily.temperature_2m_max[0])}° / ${Math.round(daily.temperature_2m_min[0])}°C`;

        document.getElementById("sunrise").textContent =
            daily.sunrise[0].slice(11, 16);

        document.getElementById("sunset").textContent =
            daily.sunset[0].slice(11, 16);

    }


    // ======================================
    // 8. DISPLAY WEATHER DETAILS
    // ======================================

    displayWeatherDetails(data) {

        const current = data.current;

        document.getElementById("humidity").textContent =
            `${current.relative_humidity_2m}%`;

        document.getElementById("windSpeed").textContent =
            `${current.wind_speed_10m} km/h`;

        document.getElementById("pressure").textContent =
            `${Math.round(current.surface_pressure)} hPa`;

        document.getElementById("visibility").textContent =
            `${(current.visibility / 1000).toFixed(1)} km`;

        document.getElementById("precipitation").textContent =
            `${current.precipitation} mm`;

        document.getElementById("feelsDetail").textContent =
            `${Math.round(current.apparent_temperature)}°C`;

    }


    // ======================================
    // 9. DISPLAY HOURLY FORECAST
    // ======================================

    displayHourlyForecast(data) {

        const hourly = data.hourly;

        const container =
            document.getElementById("hourlyForecast");

        container.innerHTML = "";

        // Find current hour in API data
        let startIndex = hourly.time.indexOf(
            data.current.time
        );

        if (startIndex === -1) {
            startIndex = 0;
        }

        // Show next 6 hours
        for (let i = startIndex; i < startIndex + 6; i++) {

            if (i >= hourly.time.length) break;

            const time = hourly.time[i].slice(11, 16);

            const temperature =
                Math.round(hourly.temperature_2m[i]);

            const weather = this.getWeatherInfo(
                hourly.weather_code[i],
                true
            );

            const rain =
                hourly.precipitation_probability[i];

            const card = document.createElement("article");

            card.className = "hour-card";

            const timeElement = document.createElement("p");
            timeElement.textContent = time;

            const iconElement = document.createElement("span");
            iconElement.textContent = weather.icon;

            const tempElement = document.createElement("h3");
            tempElement.textContent = `${temperature}°C`;

            const rainElement = document.createElement("p");
            rainElement.textContent = `💧 ${rain}%`;

            card.append(
                timeElement,
                iconElement,
                tempElement,
                rainElement
            );

            container.appendChild(card);

        }

    }


    // ======================================
    // 10. DISPLAY 7-DAY FORECAST
    // ======================================

    displayWeeklyForecast(data) {

        const daily = data.daily;

        const container =
            document.getElementById("weeklyForecast");

        container.innerHTML = "";

        for (let i = 0; i < 7; i++) {

            const date = new Date(
                daily.time[i] + "T00:00:00"
            );

            const dayName = i === 0
                ? "Today"
                : date.toLocaleDateString("en-IN", {
                    weekday: "long"
                });

            const weather = this.getWeatherInfo(
                daily.weather_code[i],
                true
            );

            const maxTemp =
                Math.round(daily.temperature_2m_max[i]);

            const minTemp =
                Math.round(daily.temperature_2m_min[i]);

            const rain =
                daily.precipitation_probability_max[i];

            const row = document.createElement("div");

            row.className = "day-row";

            const day = document.createElement("span");
            day.className = "day-name";
            day.textContent = dayName;

            const icon = document.createElement("span");
            icon.className = "day-icon";
            icon.textContent = weather.icon;

            const temperature = document.createElement("span");
            temperature.className = "day-temp";
            temperature.textContent = `${maxTemp}° / ${minTemp}°C`;

            const rainChance = document.createElement("span");
            rainChance.className = "day-rain";
            rainChance.textContent = `💧 ${rain}%`;

            row.append(day, icon, temperature, rainChance);

            container.appendChild(row);

        }

    }


    // ======================================
    // 11. ADD RECENT SEARCH
    // ======================================

    addRecentCity(location) {

        // Remove duplicate city
        this.recentCities = this.recentCities.filter(
            city =>
                city.name.toLowerCase() !==
                location.name.toLowerCase() ||
                city.country !== location.country
        );

        // Add latest search at beginning
        this.recentCities.unshift(location);

        // Keep only 5 recent searches
        this.recentCities = this.recentCities.slice(0, 5);

        localStorage.setItem(
            "skycastRecent",
            JSON.stringify(this.recentCities)
        );

        this.renderSavedCities();

    }


    // ======================================
    // 12. ADD OR REMOVE FAVOURITE CITY
    // ======================================

    toggleFavorite() {

        if (!this.currentCity) return;

        const exists = this.favorites.some(
            city =>
                city.name === this.currentCity.name &&
                city.country === this.currentCity.country
        );

        if (exists) {

            this.favorites = this.favorites.filter(
                city =>
                    city.name !== this.currentCity.name ||
                    city.country !== this.currentCity.country
            );

        }

        else {

            this.favorites.push(this.currentCity);

        }

        // Save favourite cities
        localStorage.setItem(
            "skycastFavorites",
            JSON.stringify(this.favorites)
        );

        this.updateFavoriteButton();

        this.renderSavedCities();

    }


    // ======================================
    // 13. UPDATE FAVOURITE BUTTON
    // ======================================

    updateFavoriteButton() {

        if (!this.currentCity) return;

        const exists = this.favorites.some(
            city =>
                city.name === this.currentCity.name &&
                city.country === this.currentCity.country
        );

        this.favoriteBtn.textContent = exists
            ? "★ Remove from Favourites"
            : "☆ Add to Favourites";

    }


    // ======================================
    // 14. DISPLAY SAVED CITIES
    // ======================================

    renderSavedCities() {

        this.renderCityList(
            "favoriteCities",
            this.favorites,
            true
        );

        this.renderCityList(
            "recentCities",
            this.recentCities,
            false
        );

    }


    // ======================================
    // 15. CREATE CITY LIST
    // ======================================

    renderCityList(elementId, cities, allowDelete) {

        const container = document.getElementById(elementId);

        container.innerHTML = "";

        if (cities.length === 0) {

            container.textContent = allowDelete
                ? "No favourite cities yet."
                : "No recent searches.";

            return;

        }

        cities.forEach((city, index) => {

            const chip = document.createElement("div");

            chip.className = "city-chip";

            const cityButton = document.createElement("button");

            cityButton.textContent =
                `${city.name}, ${city.country}`;

            cityButton.style.color = "#1e293b";

            cityButton.addEventListener("click", () => {

                this.searchCity(city.name);

            });

            chip.appendChild(cityButton);

            if (allowDelete) {

                const deleteButton =
                    document.createElement("button");

                deleteButton.textContent = "×";

                deleteButton.setAttribute(
                    "aria-label",
                    `Remove ${city.name}`
                );

                deleteButton.addEventListener("click", () => {

                    this.favorites.splice(index, 1);

                    localStorage.setItem(
                        "skycastFavorites",
                        JSON.stringify(this.favorites)
                    );

                    this.renderSavedCities();

                    this.updateFavoriteButton();

                });

                chip.appendChild(deleteButton);

            }

            container.appendChild(chip);

        });

    }


    // ======================================
    // 16. GET USER'S CURRENT LOCATION
    // ======================================

    getCurrentLocation() {

        if (!navigator.geolocation) {

            this.showError(
                "Geolocation is not supported by your browser."
            );

            return;

        }

        this.showLoading(true);

        navigator.geolocation.getCurrentPosition(

            async (position) => {

                try {

                    const location = {

                        name: "My Location",

                        country: "",

                        latitude: position.coords.latitude,

                        longitude: position.coords.longitude

                    };

                    this.currentCity = location;

                    await this.fetchWeather(location);

                    this.updateFavoriteButton();

                    this.addRecentCity(location);

                }

                catch (error) {

                    this.showError(error.message);

                }

                finally {

                    this.showLoading(false);

                }

            },

            (error) => {

                this.showLoading(false);

                if (error.code === 1) {

                    this.showError(
                        "Location permission denied. Please allow location access."
                    );

                }

                else {

                    this.showError(
                        "Unable to retrieve your location."
                    );

                }

            },

            {
                enableHighAccuracy: false,
                timeout: 10000
            }

        );

    }


    // ======================================
    // 17. LOADING DISPLAY
    // ======================================

    showLoading(status) {

        this.loading.classList.toggle("hidden", !status);

        this.searchBtn.disabled = status;

        this.searchBtn.textContent =
            status ? "Loading..." : "Search";

    }


    // ======================================
    // 18. ERROR HANDLING
    // ======================================

    showError(message) {

        this.errorMessage.textContent = message;

    }

}


// ==========================================
// 19. START THE APPLICATION
// ==========================================

const app = new WeatherDashboard();

// Load default city when webpage opens
app.searchCity("New Delhi");
