const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const loadingDiv = document.getElementById('loading');
const resultDiv = document.getElementById('weatherResult');
const errorDiv = document.getElementById('errorMsg');

const cityNameEl = document.getElementById('cityName');
const tempEl = document.getElementById('temp');
const windEl = document.getElementById('wind');
const iconEl = document.getElementById('icon');

// 1. Helper: Select Icon (3D Style)
const getWeatherIcon = (code) => {
    if (code <= 1) return 'https://cdn-icons-png.flaticon.com/512/3222/3222800.png'; // Sun
    if (code <= 3) return 'https://cdn-icons-png.flaticon.com/512/1163/1163624.png'; // Cloud
    if (code <= 67) return 'https://cdn-icons-png.flaticon.com/512/3351/3351979.png'; // Rain
    if (code <= 99) return 'https://cdn-icons-png.flaticon.com/512/3351/3351962.png'; // Storm/Snow
    return 'https://cdn-icons-png.flaticon.com/512/984/984585.png'; // Default
};

// 2. Helper: Change Background Theme
const updateBackground = (code) => {
    // Remove all previous theme classes
    document.body.classList.remove('sunny', 'cloudy', 'rainy');

    if (code <= 1) {
        document.body.classList.add('sunny');
    } else if (code <= 3) {
        document.body.classList.add('cloudy');
    } else {
        document.body.classList.add('rainy');
    }
};

const toggleState = (state) => {
    loadingDiv.classList.add('hidden');
    resultDiv.classList.add('hidden');
    errorDiv.classList.add('hidden');

    if (state === 'loading') loadingDiv.classList.remove('hidden');
    if (state === 'result') resultDiv.classList.remove('hidden');
    if (state === 'error') errorDiv.classList.remove('hidden');
};

async function fetchWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        errorDiv.textContent = "Please enter a city name.";
        toggleState('error');
        return;
    }

    toggleState('loading');

    try {
        // Geocoding
        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        
        if (!geoResponse.ok) throw new Error("Geocoding service unavailable.");
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error(`Could not find weather data for "${city}".`);
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // Weather Data
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
        const weatherResponse = await fetch(weatherUrl);
        
        if (!weatherResponse.ok) throw new Error("Weather service unavailable.");
        const weatherData = await weatherResponse.json();
        const current = weatherData.current_weather;

        // Update UI
        cityNameEl.textContent = `${name}, ${country || ''}`;
        tempEl.textContent = Math.round(current.temperature); // Rounding for cleaner look
        windEl.textContent = current.windspeed;
        
        iconEl.src = getWeatherIcon(current.weathercode);
        iconEl.alt = `Weather code: ${current.weathercode}`;

        // Trigger Dynamic Background
        updateBackground(current.weathercode);

        toggleState('result');

    } catch (error) {
        console.error(error);
        errorDiv.textContent = error.message === "Failed to fetch" 
            ? "Network error. Please check your connection." 
            : error.message;
        toggleState('error');
    }
}

// Event Listeners
searchBtn.addEventListener('click', fetchWeather);
cityInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') fetchWeather();
});