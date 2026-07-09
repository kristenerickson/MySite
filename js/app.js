// Moved from inline <script> in index.html

document.addEventListener('DOMContentLoaded', function() {
    const currentLocation = location.pathname;
    const navLinks = document.querySelectorAll('nav a');
    
    navLinks.forEach(link => {
        if (link.getAttribute('href') === currentLocation || 
            (currentLocation === '/' && link.getAttribute('href') === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    const weatherCard = document.querySelector('.weather-card');
    const weatherLocation = document.querySelector('.weather-location');
    const weatherEmoji = document.querySelector('.weather-emoji');
    const weatherTemp = document.querySelector('.weather-temp');
    const weatherDescription = document.querySelector('.weather-description');
    const weatherDetails = document.querySelector('.weather-details');

    function updateWeatherUI(data, timezone) {
        const tempC = Math.round(data.current_weather.temperature);
        const tempF = Math.round(tempC * 9 / 5 + 32);
        const windSpeed = `${data.current_weather.windspeed} km/h`;
        const weatherCode = data.current_weather.weathercode;
        const weatherMap = {
            0: 'Clear sky',
            1: 'Mainly clear',
            2: 'Partly cloudy',
            3: 'Overcast',
            45: 'Fog',
            48: 'Depositing rime fog',
            51: 'Light drizzle',
            53: 'Moderate drizzle',
            55: 'Dense drizzle',
            61: 'Slight rain',
            63: 'Moderate rain',
            65: 'Heavy rain',
            66: 'Freezing rain',
            67: 'Heavy freezing rain',
            71: 'Slight snow',
            73: 'Moderate snow',
            75: 'Heavy snow',
            77: 'Snow grains',
            80: 'Rain showers',
            81: 'Moderate showers',
            82: 'Violent showers',
            85: 'Snow showers',
            86: 'Heavy snow showers',
            95: 'Thunderstorm',
            96: 'Thunderstorm with hail',
            99: 'Severe thunderstorm with hail'
        };

        const description = weatherMap[weatherCode] || 'Current weather';
        const localTime = new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: timezone
        });
        const emojiMap = {
            clear: '☀️',
            cloudy: '⛅',
            rain: '🌧️',
            thunder: '⛈️',
            snow: '❄️',
            fog: '🌫️',
            hot: '🔥',
            cold: '🥶'
        };
        const weatherEmojiSymbol = (() => {
            if ([95, 96, 99].includes(weatherCode)) return emojiMap.thunder;
            if ([61, 63, 65, 66, 67, 80, 81, 82].includes(weatherCode)) return emojiMap.rain;
            if ([71, 73, 75, 77, 85, 86].includes(weatherCode)) return emojiMap.snow;
            if ([45, 48].includes(weatherCode)) return emojiMap.fog;
            if ([1, 2, 3].includes(weatherCode)) return emojiMap.cloudy;
            if (weatherCode === 0 && tempF >= 85) return emojiMap.hot;
            if (weatherCode === 0 && tempF <= 45) return emojiMap.cold;
            return emojiMap.clear;
        })();

        weatherLocation.textContent = `Weather near you`;
        weatherEmoji.textContent = weatherEmojiSymbol;
        weatherTemp.textContent = `${tempF}°F`;
        weatherDescription.textContent = description;
        weatherDetails.innerHTML = `
            <div class="weather-item"><strong>Wind:</strong> ${windSpeed}</div>
            <div class="weather-item"><strong>Local time:</strong> ${localTime}</div>
        `;
    }

    function showError(message) {
        weatherLocation.textContent = 'Weather unavailable';
        weatherEmoji.textContent = '⚠️';
        weatherTemp.textContent = '--°F';
        weatherDescription.textContent = message;
        weatherDetails.innerHTML = '<div class="weather-item">Sorry dawg it ain\'t happening</div>';
    }

    function fetchWeather(latitude, longitude) {
        const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`;
        fetch(apiUrl)
            .then(response => response.json())
            .then(data => {
                if (data && data.current_weather) {
                    updateWeatherUI(data, data.timezone);
                } else {
                    showError('Unable to retrieve weather.');
                }
            })
            .catch(() => showError('Unable to retrieve weather.'));
    }

    if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                fetchWeather(latitude, longitude);
            },
            () => showError('Location access denied.'),
            { timeout: 10000 }
        );
    } else {
        showError('Geolocation not supported.');
    }
});
