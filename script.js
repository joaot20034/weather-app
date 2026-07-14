const API_KEY = '69ed5336b9f788dde5d52398ceec1ecf';
const BASE_URL = 'https://api.openweathermap.org/data/4.0';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const errorMsg = document.getElementById('error-msg');
const weatherContent = document.getElementById('weather-content');

// Event Listeners
searchBtn.addEventListener('click', () => fetchWeatherData(searchInput.value));
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchWeatherData(searchInput.value);
});

async function fetchWeatherData(city) {
    if (!city) return;
    
    try {
        errorMsg.innerText = "";
        
        // Fetch Current Weather & Forecast simultaneously
        const [currentRes, forecastRes] = await Promise.all([
            fetch(`${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`),
            fetch(`${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`)
        ]);

        if (!currentRes.ok) throw new Error('City not found');

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();

        updateCurrentWeather(currentData);
        updateForecast(forecastData);
        updateBackground(currentData);

        // Unhide content and re-trigger animations
        weatherContent.classList.remove('hidden');
        resetAnimations();

    } catch (error) {
        errorMsg.innerText = error.message;
        weatherContent.classList.add('hidden');
    }
}

function updateCurrentWeather(data) {
    // Basic info
    document.getElementById('city-name').innerText = data.name;
    document.getElementById('weather-desc').innerText = data.weather[0].description;
    document.getElementById('feels-like').innerText = Math.round(data.main.feels_like);
    
    // Icon
    const iconClass = getWeatherIcon(data.weather[0].id, data.weather[0].icon);
    document.getElementById('current-icon').className = `fas ${iconClass} weather-icon`;

    // Extra Statistics
    document.getElementById('humidity').innerText = `${data.main.humidity}%`;
    document.getElementById('wind').innerText = `${Math.round(data.wind.speed * 3.6)} km/h`; // m/s to km/h
    document.getElementById('pressure').innerText = `${data.main.pressure} hPa`;
    document.getElementById('visibility').innerText = `${(data.visibility / 1000).toFixed(1)} km`;
    
    // Sun times
    document.getElementById('sunrise').innerText = formatTime(data.sys.sunrise, data.timezone);
    document.getElementById('sunset').innerText = formatTime(data.sys.sunset, data.timezone);

    // Temperature Animation
    animateValue("current-temp", 0, Math.round(data.main.temp), 1000);
}

function updateForecast(data) {
    const container = document.getElementById('forecast-container');
    container.innerHTML = '';

    // The API returns data every 3 hours. We filter to get one result per day (around noon).
    const dailyData = data.list.filter(item => item.dt_txt.includes('12:00:00'));

    // If it's late in the day, the first '12:00:00' might be tomorrow. 
    // We slice the first 5 entries to ensure we just show 5 days.
    dailyData.slice(0, 5).forEach(day => {
        const date = new Date(day.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const iconClass = getWeatherIcon(day.weather[0].id, day.weather[0].icon);
        const temp = Math.round(day.main.temp);

        const cardHTML = `
            <div class="forecast-card glass-card">
                <span class="day">${dayName}</span>
                <i class="fas ${iconClass}"></i>
                <span class="f-temp">${temp}°</span>
            </div>
        `;
        container.innerHTML += cardHTML;
    });
}

// Determines Theme based on Weather Condition Code and Day/Night
function updateBackground(data) {
    const weatherId = data.weather[0].id;
    const iconCode = data.weather[0].icon;
    const isNight = iconCode.includes('n');

    document.body.className = ''; // reset classes

    if (isNight) {
        document.body.classList.add('night');
    } else if (weatherId >= 200 && weatherId < 600) {
        document.body.classList.add('rainy');
    } else if (weatherId >= 600 && weatherId < 700) {
        document.body.classList.add('snowy');
    } else if (weatherId >= 801 && weatherId <= 804) {
        document.body.classList.add('cloudy');
    } else {
        document.body.classList.add('sunny');
    }
}

// Maps OpenWeather ID to FontAwesome icons
function getWeatherIcon(id, icon) {
    const isNight = icon.includes('n');
    if (id >= 200 && id < 300) return 'fa-bolt'; // Thunderstorm
    if (id >= 300 && id < 600) return 'fa-cloud-rain'; // Drizzle / Rain
    if (id >= 600 && id < 700) return 'fa-snowflake'; // Snow
    if (id >= 700 && id < 800) return 'fa-smog'; // Mist/Fog
    if (id === 800) return isNight ? 'fa-moon' : 'fa-sun'; // Clear
    if (id > 800) return 'fa-cloud'; // Cloudy
    return 'fa-sun'; // Fallback
}

// Utility: Format Unix Timestamp to HH:MM based on Timezone offset
function formatTime(unix, timezoneOffset) {
    // Create date with UTC time, then apply the city's timezone offset
    const date = new Date((unix + timezoneOffset) * 1000);
    let hours = date.getUTCHours();
    let minutes = date.getUTCMinutes();
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

// Utility: Animate numbers counting up
function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        // easeOutQuart easing function for smooth deceleration
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        obj.innerHTML = Math.floor(easeProgress * (end - start) + start);
        if (progress < 1) {
            window.requestAnimationFrame(step);
        }
    };
    window.requestAnimationFrame(step);
}

// Utility: Re-trigger CSS animations when searching a new city
function resetAnimations() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.style.animation = 'none';
        card.offsetHeight; // Trigger reflow
        card.style.animation = null; 
    });
}