// OpenWeatherMap API Key
const API_KEY = "f50d66aee468e6a62b08ef121bb4e87e";

// HTML Elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");

const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");

const forecastContainer = document.getElementById("forecastContainer");

const errorMessage = document.getElementById("errorMessage");
const loadingMessage = document.getElementById("loadingMessage");

// Search Button Event
searchBtn.addEventListener("click", searchWeather);

// Enter Key Event
cityInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        searchWeather();
    }
});


// Main Weather Search Function
async function searchWeather() {

    const city = cityInput.value.trim();

    // Input Validation
    if (city === "") {
        showError("Please enter a city name!");
        return;
    }

    if (!/^[a-zA-Z\s.-]+$/.test(city)) {
        showError("Please enter a valid city name!");
        return;
    }

    // Clear Previous Messages
    errorMessage.textContent = "";
    loadingMessage.style.display = "block";
    loadingMessage.textContent = "Fetching weather data...";

    searchBtn.disabled = true;

    try {

        // Fetch Current Weather
        const currentURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const currentResponse = await fetch(currentURL);

        if (!currentResponse.ok) {
            if (currentResponse.status === 404) {
                throw new Error("City not found! Please try another city.");
            }

            if (currentResponse.status === 401) {
                throw new Error("Invalid API key! Please check your API key.");
            }

            throw new Error("Unable to fetch weather data.");
        }

        const currentData = await currentResponse.json();

        // Fetch 5-Day Forecast
        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const forecastResponse = await fetch(forecastURL);

        if (!forecastResponse.ok) {
            throw new Error("Unable to fetch forecast data.");
        }

        const forecastData = await forecastResponse.json();

        // Update Current Weather
        displayCurrentWeather(currentData);

        // Update Forecast
        displayForecast(forecastData);

    }

    catch (error) {

        showError(error.message);

    }

    finally {

        loadingMessage.style.display = "none";
        searchBtn.disabled = false;

    }
}


// Display Current Weather
function displayCurrentWeather(data) {

    cityName.textContent =
        `${data.name}, ${data.sys.country}`;

    temperature.textContent =
        `${Math.round(data.main.temp)}°C`;

    weatherCondition.textContent =
        data.weather[0].description;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    weatherIcon.alt =
        data.weather[0].description;

    feelsLike.textContent =
        `${Math.round(data.main.feels_like)}°C`;

    humidity.textContent =
        `${data.main.humidity}%`;

    windSpeed.textContent =
        `${data.wind.speed} m/s`;

}


// Display 5-Day Forecast
function displayForecast(data) {

    forecastContainer.innerHTML = "";

    const dailyForecast = {};

    // Group Forecast Data By Date
    data.list.forEach(item => {

        const date = item.dt_txt.split(" ")[0];

        if (!dailyForecast[date]) {
            dailyForecast[date] = [];
        }

        dailyForecast[date].push(item);

    });

    // Convert Daily Data Into Array
    const forecastDays = Object.values(dailyForecast);

    // Skip Today's Data
    const nextFiveDays = forecastDays.slice(1, 6);

    // Create Forecast Cards
    nextFiveDays.forEach(day => {

        // Find Forecast Near Noon
        const noonForecast =
            day.find(item => item.dt_txt.includes("12:00:00")) || day[0];

        const date = new Date(noonForecast.dt * 1000);

        const dayName = date.toLocaleDateString("en-US", {
            weekday: "short"
        });

        const temp = Math.round(noonForecast.main.temp);

        const condition =
            noonForecast.weather[0].description;

        const icon =
            noonForecast.weather[0].icon;

        // Create Card
        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <p>${dayName}</p>

            <img
                src="https://openweathermap.org/img/wn/${icon}@2x.png"
                alt="${condition}"
            >

            <h3>${temp}°C</h3>

            <p>${condition}</p>
        `;

        forecastContainer.appendChild(card);

    });

}


// Error Message Function
function showError(message) {

    errorMessage.textContent = message;

}


// Load Default City
cityInput.value = "Chennai";

searchWeather();
