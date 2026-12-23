
let clockInterval;

function getWeather() {

    const city = document.getElementById("city").value.trim();
    const apiKey = "80d3e1ebd52839a86266a5edf4364bbb";

    const result = document.getElementById("result");
    const error = document.getElementById("error");

    if (city === "") {
        error.textContent = "tak letak nama city pun!";
        return;
    }

    error.textContent = "Wat lek wat pis sat na...";

    const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

    fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error("Saloh city kot, ce try semula");
            }
            return response.json();
        })

        .then(data => {

            error.textContent = "";

            // Weather information
            const temp = Math.round(data.main.temp);
            const feelsLike = Math.round(data.main.feels_like);
            const minTemp = Math.round(data.main.temp_min);
            const maxTemp = Math.round(data.main.temp_max);
            const humidity = data.main.humidity;
            const windSpeed = data.wind.speed;
            const description = data.weather[0].description;

            // Local timezone offset in seconds
            const timezone = data.timezone;

            // Sunrise and sunset
            const sunrise = formatTime(data.sys.sunrise, timezone);
            const sunset = formatTime(data.sys.sunset, timezone);

            // Rain information
            let rain = "No huje";

            if (data.rain) {
                if (data.rain["1h"] !== undefined) {
                    rain = data.rain["1h"] + " mm (last hour)";
                } else if (data.rain["3h"] !== undefined) {
                    rain = data.rain["3h"] + " mm (last 3 hours)";
                }
            }

            // Choose character based on weather
            const weatherId = data.weather[0].id;

            let character = "☁️";
            let animation = "cloudy";

            if (weatherId >= 200 && weatherId < 300) {
                character = "⛈️";
                animation = "stormy";

            } else if (weatherId >= 300 && weatherId < 600) {
                character = "🌧️";
                animation = "rainy";

            } else if (weatherId >= 600 && weatherId < 700) {
                character = "☃️";
                animation = "snowy";

            } else if (weatherId >= 700 && weatherId < 800) {
                character = "🌫️";
                animation = "cloudy";

            } else if (weatherId === 800) {
                character = "🌞";
                animation = "sunny";

            } else if (weatherId > 800) {
                character = "☁️";
                animation = "cloudy";
            }

            // Display weather information
            result.innerHTML = `

                <h2 class="city-name">
                    Weather in ${data.name}, ${data.sys.country}
                </h2>

                <p class="local-time">
                    Local time: <span id="cityClock">Loading...</span>
                </p>

                <div class="weather-character ${animation}">
                    ${character}
                </div>

                <h1 class="temperature">${temp}°C</h1>

                <p class="condition">${description}</p>

                <div class="details-grid">

                    <div class="detail">
                        <span>Rasa macam </span>
                        <strong>${feelsLike}°C</strong>
                    </div>

                    <div class="detail">
                        <span>Humidity </span>
                        <strong>${humidity}%</strong>
                    </div>

                    <div class="detail">
                        <span>Wind Speed</span>
                        <strong>${windSpeed} m/s</strong>
                    </div>

                    <div class="detail">
                        <span>Huje</span>
                        <strong>${rain}</strong>
                    </div>

                    <div class="detail">
                        <span>Lowest Temperature</span>
                        <strong>${minTemp}°C</strong>
                    </div>

                    <div class="detail">
                        <span>Highest Temperature</span>
                        <strong>${maxTemp}°C</strong>
                    </div>

                </div>

                <h3 class="section-title">additional report</h3>

                <div class="sun-times">

                    <div class="sun-box">
                        <span>Sun bangun</span>
                        <strong>${sunrise}</strong>
                    </div>

                    <div class="sun-box">
                        <span>Sun duduk</span>
                        <strong>${sunset}</strong>
                    </div>

                </div>

            `;

            // Start live local clock
            updateClock(timezone);

            clearInterval(clockInterval);

            clockInterval = setInterval(() => {
                updateClock(timezone);
            }, 1000);

        })

        .catch(error => {
            result.innerHTML = `
                <div class="empty-state">
                    <div class="character">🥺</div>
                    <h2>Oops salah!</h2>
                    <p>${error.message}</p>
                </div>
            `;

            document.getElementById("error").textContent = "";
        });
}


// Convert API timestamp into the city's local time
function formatTime(timestamp, timezone) {

    const date = new Date((timestamp + timezone) * 1000);

    return date.toLocaleTimeString("en-GB", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
    });
}


// Update live clock based on searched city's timezone
function updateClock(timezone) {

    const now = new Date(Date.now() + timezone * 1000);

    const time = now.toLocaleTimeString("en-GB", {
        timeZone: "UTC",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
    });

    const date = now.toLocaleDateString("en-GB", {
        timeZone: "UTC",
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    const clock = document.getElementById("cityClock");

    if (clock) {
        clock.textContent = time + " · " + date;
    }
}


// Allow pressing Enter to search
document.getElementById("city").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
