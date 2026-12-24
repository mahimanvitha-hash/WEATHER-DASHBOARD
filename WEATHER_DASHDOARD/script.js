
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherResult = document.getElementById("weatherResult");
const message = document.getElementById("message");

// Weather condition descriptions
function getWeatherDescription(code) {
    const weatherCodes = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Overcast ☁️",
        45: "Foggy 🌫️",
        48: "Depositing Rime Fog 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Moderate Drizzle 🌦️",
        55: "Dense Drizzle 🌧️",
        61: "Slight Rain 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Slight Snow ❄️",
        73: "Moderate Snow ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌦️",
        81: "Moderate Rain Showers 🌧️",
        82: "Violent Rain Showers ⛈️",
        95: "Thunderstorm ⛈️",
        96: "Thunderstorm with Hail ⛈️",
        99: "Heavy Thunderstorm ⛈️"
    };

    return weatherCodes[code] || "Unknown Weather";
}

// Fetch weather data
async function getWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        weatherResult.classList.add("hidden");
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    message.textContent = "Fetching weather data...";
    weatherResult.classList.add("hidden");

    try {

        // Step 1: Get city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to connect to location service.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found! Please enter a valid city name.");
        }

        // Extract city information
        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Fetch current weather
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather information.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Extract nested JSON data
        const current = weatherData.current;

        // Step 4: Display weather information
        document.getElementById("cityName").textContent =
            location.name + (location.country ? ", " + location.country : "");

        document.getElementById("temperature").textContent =
            Math.round(current.temperature_2m);

        document.getElementById("humidity").textContent =
            current.relative_humidity_2m + "%";

        document.getElementById("windSpeed").textContent =
            current.wind_speed_10m + " km/h";

        document.getElementById("feelsLike").textContent =
            Math.round(current.apparent_temperature) + "°C";

        document.getElementById("weatherDescription").textContent =
            getWeatherDescription(current.weather_code);

        document.getElementById("updatedTime").textContent =
            "Last Updated: " + current.time.replace("T", " ");

        message.textContent = "";
        weatherResult.classList.remove("hidden");

    } catch (error) {

        message.textContent = error.message;
        weatherResult.classList.add("hidden");

        console.error("Weather Error:", error);

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Search button event
searchBtn.addEventListener("click", getWeather);

// Enter key event
cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
