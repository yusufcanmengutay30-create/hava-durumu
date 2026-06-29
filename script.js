const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const weatherCard = document.getElementById("weatherCard");
const errorDiv = document.getElementById("error");

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") search();
});

searchBtn.addEventListener("click", search);

async function search() {
    const city = cityInput.value.trim();
    if (!city) {
        errorDiv.textContent = "Lütfen bir şehir adı girin.";
        return;
    }

    errorDiv.textContent = "";
    weatherCard.classList.remove("show");

    try {
        const geoRes = await fetch(`${GEO_URL}?name=${encodeURIComponent(city)}&count=1&language=tr&format=json`);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            errorDiv.textContent = "Şehir bulunamadı. Lütfen tekrar deneyin.";
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        const weatherRes = await fetch(
            `${WEATHER_URL}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,surface_pressure,wind_speed_10m&timezone=auto`
        );
        const weatherData = await weatherRes.json();

        displayWeather(name, country, weatherData);
    } catch (err) {
        errorDiv.textContent = "Bağlantı hatası. Tekrar deneyin.";
    }
}

const WMO_CODES = {
    0: ["Açık", "Clear"],
    1: ["Az Bulutlu", "Clear"],
    2: ["Parçalı Bulutlu", "Clouds"],
    3: ["Kapalı", "Clouds"],
    45: ["Sisli", "Fog"],
    48: ["Kırağılı Sis", "Fog"],
    51: ["Hafif Çiseleme", "Drizzle"],
    53: ["Orta Çiseleme", "Drizzle"],
    55: ["Yoğun Çiseleme", "Drizzle"],
    61: ["Hafif Yağmur", "Rain"],
    63: ["Orta Yağmur", "Rain"],
    65: ["Şiddetli Yağmur", "Rain"],
    71: ["Hafif Kar", "Snow"],
    73: ["Orta Kar", "Snow"],
    75: ["Yoğun Kar", "Snow"],
    80: ["Hafif Sağanak", "Rain"],
    81: ["Orta Sağanak", "Rain"],
    82: ["Şiddetli Sağanak", "Rain"],
    95: ["Fırtına", "Thunderstorm"],
    96: ["Haillı Fırtına", "Thunderstorm"],
    99: ["Şiddetli Haillı Fırtına", "Thunderstorm"],
};

const WEATHER_ICONS = {
    Clear: "☀️",
    Clouds: "☁️",
    Rain: "🌧️",
    Drizzle: "🌦️",
    Thunderstorm: "⛈️",
    Snow: "❄️",
    Fog: "🌫️",
    Mist: "🌫️",
};

function displayWeather(name, country, data) {
    const current = data.current;
    const code = current.weather_code;
    const [desc, group] = WMO_CODES[code] || ["Bilinmiyor", "Clouds"];

    document.getElementById("cityName").textContent = `${name}, ${country}`;
    document.getElementById("temp").textContent = `${Math.round(current.temperature_2m)}°`;
    document.getElementById("description").textContent = desc;
    document.getElementById("icon").innerHTML = `<span style="font-size:64px">${WEATHER_ICONS[group] || "🌤️"}</span>`;
    document.getElementById("humidity").textContent = `%${current.relative_humidity_2m}`;
    document.getElementById("wind").textContent = `${Math.round(current.wind_speed_10m)} km/s`;
    document.getElementById("feelsLike").textContent = `${Math.round(current.apparent_temperature)}°`;
    document.getElementById("pressure").textContent = `${Math.round(current.surface_pressure)} hPa`;

    weatherCard.classList.add("show");
    updateBackground(group);
}

function updateBackground(weather) {
    const gradients = {
        Clear: "linear-gradient(135deg, #f093fb, #f5576c)",
        Clouds: "linear-gradient(135deg, #4facfe, #00f2fe)",
        Rain: "linear-gradient(135deg, #30cfd0, #330867)",
        Drizzle: "linear-gradient(135deg, #30cfd0, #330867)",
        Thunderstorm: "linear-gradient(135deg, #0c0c1d, #434371)",
        Snow: "linear-gradient(135deg, #e6dada, #274046)",
        Fog: "linear-gradient(135deg, #757f9a, #d7dde8)",
    };
    document.body.style.background = gradients[weather] || gradients.Clear;
}
