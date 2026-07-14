const API_KEY = '69ed5336b9f788dde5d52398ceec1ecf';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// DOM Elements
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const backBtn = document.getElementById('back-btn');
const errorMsg = document.getElementById('error-msg');
const weatherContent = document.getElementById('weather-content');
const homeView = document.getElementById('home-view'); 
const cityChips = document.querySelectorAll('.city-chip'); 
const dynamicBg = document.getElementById('dynamic-bg');

// Back Button Logic
backBtn.addEventListener('click', () => {
    weatherContent.classList.add('hidden');
    backBtn.classList.add('hidden');
    homeView.classList.remove('hidden');
    
    // Reset background to calm state
    document.body.className = 'sunny';
    dynamicBg.innerHTML = ''; 
    searchInput.value = '';
});

// Event Listeners for Popular Cities
if (cityChips) {
    cityChips.forEach(chip => {
        chip.addEventListener('click', () => {
            const city = chip.getAttribute('data-city');
            searchInput.value = city; 
            fetchWeatherData(city);   
        });
    });
}

// Event Listeners for Search Bar
searchBtn.addEventListener('click', () => fetchWeatherData(searchInput.value));
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchWeatherData(searchInput.value);
});

async function fetchWeatherData(city) {
    if (!city) return;
    
    try {
        errorMsg.innerText = "";
        
        const [currentRes, forecastRes] = await Promise.all([
            fetch(`${BASE_URL}/weather?q=${city}&units=metric&appid=${API_KEY}`),
            fetch(`${BASE_URL}/forecast?q=${city}&units=metric&appid=${API_KEY}`)
        ]);

        if (currentRes.status === 401) throw new Error('Invalid API Key.');
        if (!currentRes.ok) throw new Error('City not found');

        const currentData = await currentRes.json();
        const forecastData = await forecastRes.json();

        updateCurrentWeather(currentData);
        updateForecast(forecastData);
        updateBackground(currentData); // This now triggers particles!

        // Switch Views
        if (homeView) homeView.classList.add('hidden');
        weatherContent.classList.remove('hidden');
        backBtn.classList.remove('hidden');
        resetAnimations();

    } catch (error) {
        errorMsg.innerText = error.message;
        weatherContent.classList.add('hidden');
        backBtn.classList.add('hidden');
        if (homeView) homeView.classList.remove('hidden');
    }
}

function updateCurrentWeather(data) {
    document.getElementById('city-name').innerText = data.name;
    document.getElementById('weather-desc').innerText = data.weather[0].description;
    document.getElementById('feels-like').innerText = Math.round(data.main.feels_like);
    
    const iconClass = getWeatherIcon(data.weather[0].id, data.weather[0].icon);
    document.getElementById('current-icon').className = `fas ${iconClass} weather-icon`;

    document.getElementById('humidity').innerText = `${data.main.humidity}%`;
    document.getElementById('wind').innerText = `${Math.round(data.wind.speed * 3.6)} km/h`; 
    document.getElementById('pressure').innerText = `${data.main.pressure} hPa`;
    document.getElementById('visibility').innerText = `${(data.visibility / 1000).toFixed(1)} km`;
    
    document.getElementById('sunrise').innerText = formatTime(data.sys.sunrise, data.timezone);
    document.getElementById('sunset').innerText = formatTime(data.sys.sunset, data.timezone);

    animateValue("current-temp", 0, Math.round(data.main.temp), 1000);
}

function updateForecast(data) {
    const container = document.getElementById('forecast-container');
    container.innerHTML = '';

    const dailyData = data.list.filter(item => item.dt_txt.includes('12:00:00'));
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

function getWeatherIcon(id, icon) {
    const isNight = icon.includes('n');
    if (id >= 200 && id < 300) return 'fa-bolt'; 
    if (id >= 300 && id < 600) return 'fa-cloud-rain'; 
    if (id >= 600 && id < 700) return 'fa-snowflake'; 
    if (id >= 700 && id < 800) return 'fa-smog'; 
    if (id === 800) return isNight ? 'fa-moon' : 'fa-sun'; 
    if (id > 800) return 'fa-cloud'; 
    return 'fa-sun'; 
}

function formatTime(unix, timezoneOffset) {
    const date = new Date((unix + timezoneOffset) * 1000);
    let hours = date.getUTCHours();
    let minutes = date.getUTCMinutes();
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}

function animateValue(id, start, end, duration) {
    const obj = document.getElementById(id);
    if (!obj) return;
    let startTimestamp = null;
    const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / duration, 1);
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        obj.innerHTML = Math.floor(easeProgress * (end - start) + start);
        if (progress < 1) window.requestAnimationFrame(step);
    };
    window.requestAnimationFrame(step);
}

function resetAnimations() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.style.animation = 'none';
        card.offsetHeight; 
        card.style.animation = null; 
    });
}

/* ========================================= */
/* ALIVE BACKGROUND ENGINE */
/* ========================================= */

function updateBackground(data) {
    const weatherId = data.weather[0].id;
    const iconCode = data.weather[0].icon;
    const isNight = iconCode.includes('n');

    document.body.className = ''; // Reset classes
    dynamicBg.innerHTML = ''; // Clear previous particles

    // 1. Set Gradient Base
    if (isNight) {
        document.body.classList.add('night');
        createStars();
    } else if (weatherId >= 200 && weatherId < 600) {
        document.body.classList.add('rainy');
    } else if (weatherId >= 600 && weatherId < 700) {
        document.body.classList.add('snowy');
    } else if (weatherId >= 801 && weatherId <= 804) {
        document.body.classList.add('cloudy');
    } else {
        document.body.classList.add('sunny');
    }

    // 2. Generate Physical Weather Elements
    if (weatherId >= 200 && weatherId < 300) { // Thunderstorm
        createRain(80);
        createLightning();
        createClouds(5, 'dark');
    } 
    else if (weatherId >= 300 && weatherId < 600) { // Rain / Drizzle
        const dropCount = weatherId < 500 ? 40 : 100; // light vs heavy rain
        createRain(dropCount);
        createClouds(3, 'dark');
    } 
    else if (weatherId >= 600 && weatherId < 700) { // Snow
        createSnow(70);
        createClouds(2, 'light');
    } 
    else if (weatherId >= 700 && weatherId < 800) { // Atmosphere (Fog/Mist)
        createClouds(8, 'fog');
    } 
    else if (weatherId > 800) { // Clouds
        const cloudCount = weatherId === 801 ? 2 : 6;
        createClouds(cloudCount, isNight ? 'dark' : 'light');
    }
}

// Particle Generators
function createRain(count) {
    for (let i = 0; i < count; i++) {
        const drop = document.createElement('div');
        drop.classList.add('raindrop');
        drop.style.left = `${Math.random() * 100}vw`;
        drop.style.animationDuration = `${0.5 + Math.random() * 0.5}s`;
        drop.style.animationDelay = `${Math.random() * 2}s`;
        drop.style.animationName = 'rainFall';
        drop.style.animationIterationCount = 'infinite';
        drop.style.animationTimingFunction = 'linear';
        dynamicBg.appendChild(drop);
    }
}

function createSnow(count) {
    for (let i = 0; i < count; i++) {
        const flake = document.createElement('div');
        flake.classList.add('snowflake');
        const size = Math.random() * 5 + 2; // 2px to 7px
        flake.style.width = `${size}px`;
        flake.style.height = `${size}px`;
        flake.style.left = `${Math.random() * 100}vw`;
        flake.style.opacity = Math.random() * 0.8 + 0.2;
        flake.style.animationDuration = `${3 + Math.random() * 5}s`;
        flake.style.animationDelay = `${Math.random() * 5}s`;
        flake.style.animationName = 'snowFall';
        flake.style.animationIterationCount = 'infinite';
        flake.style.animationTimingFunction = 'linear';
        dynamicBg.appendChild(flake);
    }
}

function createClouds(count, type) {
    for (let i = 0; i < count; i++) {
        const cloud = document.createElement('div');
        cloud.classList.add('bg-cloud');
        
        // Size and position
        const size = Math.random() * 200 + 100; // 100px to 300px
        cloud.style.width = `${size}px`;
        cloud.style.height = `${size / 2}px`; // oval shape
        cloud.style.top = type === 'fog' ? `${Math.random() * 50 + 50}vh` : `${Math.random() * 40}vh`;
        
        // Color based on type
        if (type === 'dark') cloud.style.background = 'rgba(0, 0, 0, 0.2)';
        else if (type === 'fog') cloud.style.background = 'rgba(255, 255, 255, 0.15)';
        else cloud.style.background = 'rgba(255, 255, 255, 0.3)';

        // Animation
        cloud.style.animationDuration = `${20 + Math.random() * 30}s`;
        cloud.style.animationDelay = `-${Math.random() * 20}s`; // start midway
        cloud.style.animationName = 'floatCloud';
        cloud.style.animationIterationCount = 'infinite';
        cloud.style.animationTimingFunction = 'linear';
        
        dynamicBg.appendChild(cloud);
    }
}

function createLightning() {
    const flash = document.createElement('div');
    flash.classList.add('lightning-flash');
    dynamicBg.appendChild(flash);
}

function createStars() {
    createSnow(30); // Reuse snow logic but make them static for stars
    const stars = document.querySelectorAll('.snowflake');
    stars.forEach(star => {
        star.style.animationName = 'none'; 
        star.style.top = `${Math.random() * 100}vh`;
        // Make them twinkle slowly
        star.style.animation = `flashLightning ${3 + Math.random() * 5}s infinite`;
    });
}
/* ========================================= */
/* HOME PAGE LOGIC (CLOCK & GEOLOCATION)     */
/* ========================================= */

// 1. Live Clock & Dynamic Greeting
function startClock() {
    const timeEl = document.getElementById('live-time');
    const dateEl = document.getElementById('live-date');
    const greetingEl = document.getElementById('greeting');

    setInterval(() => {
        const now = new Date();
        
        // Format Time (e.g., 14:30 or 2:30 PM)
        timeEl.innerText = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        // Format Date (e.g., Tuesday, July 14)
        dateEl.innerText = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
        
        // Set Greeting based on hour
        const hour = now.getHours();
        if (hour < 12) greetingEl.innerText = 'Good Morning';
        else if (hour < 18) greetingEl.innerText = 'Good Afternoon';
        else greetingEl.innerText = 'Good Evening';
    }, 1000); // Updates every second
}
startClock(); // Start it immediately

// 2. Geolocation (Use My Current Location)
const locationBtn = document.getElementById('location-btn');
if (locationBtn) {
    locationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            // Change button text to show loading state
            const originalText = locationBtn.innerHTML;
            locationBtn.innerHTML = '<span style="position: relative; z-index: 1;"><i class="fas fa-spinner fa-spin"></i> Locating...</span>';
            
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    
                    try {
                        errorMsg.innerText = "";
                        
                        // Use OpenWeather's Lat/Lon endpoint instead of City Name
                        const [currentRes, forecastRes] = await Promise.all([
                            fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
                            fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`)
                        ]);

                        if (!currentRes.ok) throw new Error('Location data not found');

                        const currentData = await currentRes.json();
                        const forecastData = await forecastRes.json();

                        updateCurrentWeather(currentData);
                        updateForecast(forecastData);
                        updateBackground(currentData);

                        // Hide home view and show dashboard
                        homeView.classList.add('hidden');
                        weatherContent.classList.remove('hidden');
                        backBtn.classList.remove('hidden');
                        resetAnimations();

                        // Reset button text for next time
                        locationBtn.innerHTML = originalText;

                    } catch (error) {
                        errorMsg.innerText = error.message;
                        locationBtn.innerHTML = originalText;
                    }
                },
                (error) => {
                    errorMsg.innerText = "Location access denied or unavailable.";
                    locationBtn.innerHTML = originalText;
                }
            );
        } else {
            errorMsg.innerText = "Geolocation is not supported by this browser.";
        }
    });
}