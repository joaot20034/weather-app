# 🌤️ Dynamic Weather Dashboard

A premium, highly interactive Weather Dashboard built with pure HTML, CSS, and Vanilla JavaScript. It fetches real-time data from the OpenWeather API and features a custom-built weather physics engine that brings the background to life with rain, snow, moving clouds, and lightning based on current conditions.

## ✨ Features

* **Real-Time Data & Forecast:** Displays current temperature, "feels like", humidity, wind speed, pressure, visibility, sunrise/sunset, and a 5-day horizontal forecast.
* **Live Weather Engine:** The background dynamically generates CSS/JS particles (raindrops, snowflakes, floating clouds, and flashing lightning) that match the actual weather.
* **Animated Wave Background:** A continuous 400% diagonal gradient animation combined with overlapping, moving CSS waves for a deep, premium feel.
* **Glassmorphism UI:** Modern, frosted-glass cards that let the animated weather effects shine through.
* **RGB Glowing Buttons:** Custom-built RGB hover effects for the popular city quick-select buttons.
* **Smart Dashboard:** Features a live digital clock, dynamic greetings (Morning/Afternoon/Evening), and a responsive layout.
* **Geolocation:** One-click "Use My Current Location" button to fetch weather via the browser's native GPS API.

## 🚀 Tech Stack

* **HTML5:** Semantic structure.
* **CSS3:** Advanced animations (keyframes), Flexbox/Grid layouts, backdrop-filters, and particle physics (no external CSS libraries).
* **Vanilla JavaScript (ES6+):** Async/await API fetching, DOM manipulation, live clock intervals, and geolocation.
* **API:** OpenWeatherMap API (Current Weather & 5-Day Forecast).
* **Icons:** FontAwesome 6.

## 🛠️ Installation & Setup

You don't need Node.js or any build tools to run this app. It runs entirely in the browser.

1. **Clone the repository:**
   git clone https://github.com/yourusername/weather-dashboard.git

2. **Get an API Key:**
   * Go to OpenWeatherMap and create a free account.
   * Navigate to your API keys and copy your unique key.

3. **Configure the App:**
   * Open script.js in your code editor.
   * Locate line 1 and replace the placeholder string with your actual API key:
     const API_KEY = 'YOUR_API_KEY_HERE';

4. **Run the App:**
   * Simply double-click the index.html file to open it in your default web browser.
   * Optional: Use the VS Code "Live Server" extension for hot-reloading while editing.

## 📱 Usage

* **Search:** Type any city name into the search bar and press Enter (or click the magnifying glass).
* **Quick Select:** Click on any of the popular city glowing chips on the home screen.
* **Current Location:** Click the "Use My Current Location" button and allow browser GPS permissions to automatically fetch your local weather.
* **Navigation:** Use the back arrow icon in the top left of the dashboard to return to the home screen.

## 🎨 Design Notes

This project was built to demonstrate advanced CSS capabilities without relying on heavy frameworks like React, Tailwind, or Three.js. The particle effects and sweeping wave backgrounds are calculated and rendered efficiently using standard DOM elements and CSS keyframe math.