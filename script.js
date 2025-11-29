const API_KEY = "7392797b09669bfd05125f477bf65713";
const GEO_URL = "https://api.openweathermap.org/geo/1.0/direct";
const CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
const FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

const searchInput = document.getElementById("searchCity");
const searchBtn = document.getElementById("searchBtn");
const currentWeatherBox = document.getElementById("currentWeather");
const forecastBox = document.getElementById("forecast");
const loadingBox = document.getElementById("loading");
const themeToggle = document.getElementById("themeToggle");
const tempToggle = document.getElementById("tempToggle");
const refreshBtn = document.getElementById("refreshBtn");
const favList = document.getElementById("favoriteList");
const suggestions = document.getElementById("suggestions");

let isCelsius = true;

const indonesiaCities = [
"Jakarta","Jakarta Barat","Jakarta Timur","Jakarta Selatan","Jakarta Utara",
"Surabaya","Bandung","Medan","Semarang","Makassar","Palembang","Tangerang",
"Depok","Bekasi","Bogor","Denpasar","Yogyakarta","Malang","Solo","Padang",
"Pekanbaru","Pontianak","Banjarmasin","Samarinda","Balikpapan","Manado",
"Batam","Ambon","Kupang","Jayapura","Mataram","Cirebon","Tasikmalaya",
"Cimahi","Serang","Cilegon","Garut","Sukabumi","Kediri","Madiun","Magelang",
"Salatiga","Tegal","Brebes","Palu","Kendari","Gorontalo","Tarakan","Ternate",
"Tidore","Sorong","Merauke","Bangka","Belitung","Lubuklinggau","Jambi",
"Bengkulu","Pematangsiantar","Binjai","Sibolga","Bukittinggi","Solok",
"Payakumbuh","Padang Panjang","Sawahlunto","Lubuk Basung"
];


searchInput.addEventListener("input", () => {
    const keyword = searchInput.value.toLowerCase();
    suggestions.innerHTML = "";

    if (keyword.length < 2) {
        suggestions.style.display = "none";
        return;
    }

    const filtered = indonesiaCities.filter(city =>
        city.toLowerCase().includes(keyword)
    );

    if (filtered.length === 0) {
        suggestions.style.display = "none";
        return;
    }

    filtered.slice(0, 7).forEach(city => {
        const item = document.createElement("div");
        item.classList.add("suggestion-item");
        item.innerText = city;
        item.onclick = () => {
            searchInput.value = city;
            suggestions.style.display = "none";
            loadWeather(city);
        };
        suggestions.appendChild(item);
    });

    suggestions.style.display = "block";
});


async function getCoordinates(city) {
    const url = `${GEO_URL}?q=${city}&limit=5&appid=${API_KEY}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!data || data.length === 0) return null;

   
    const filtered = data.filter(d => d.country === "ID");

    if (filtered.length === 0) return null;

   
    const exact = filtered.find(d => d.name.toLowerCase() === city.toLowerCase());
    if (exact) return exact;

   
    const priority = [
        "Jakarta","Surabaya","Bandung","Medan","Semarang",
        "Makassar","Depok","Bekasi","Tangerang","Bogor"
    ];

    for (let p of priority) {
        const match = filtered.find(d => d.name.toLowerCase().includes(p.toLowerCase()));
        if (match) return match;
    }

    return filtered[0];
}


async function getCurrentWeather(lat, lon) {
    const url = `${CURRENT_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const res = await fetch(url);
    return res.json();
}


async function getForecast(lat, lon) {
    const url = `${FORECAST_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const res = await fetch(url);
    return res.json();
}


function renderCurrentWeather(data) {
    if (!data || !data.main) {
        currentWeatherBox.innerHTML = "<p class='error'>Tidak ada data cuaca.</p>";
        return;
    }

    const temp = isCelsius ? data.main.temp : (data.main.temp * 9/5) + 32;
    const unit = isCelsius ? "°C" : "°F";

    currentWeatherBox.innerHTML = `
        <h2>${data.name}</h2>
        <p class="weather-main">${data.weather[0].main}</p>
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
        <h1>${temp.toFixed(1)}${unit}</h1>
        <p>Kelembaban: ${data.main.humidity}%</p>
        <p>Angin: ${data.wind.speed} m/s</p>
    `;
}

// =====================================
function renderForecast(data) {
    forecastBox.innerHTML = "";
    const list = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    list.forEach(f => {
        const temp = isCelsius ? f.main.temp : (f.main.temp * 9/5) + 32;
        const unit = isCelsius ? "°C" : "°F";

        forecastBox.innerHTML += `
            <div class="forecast-card glass">
                <h3>${f.dt_txt.split(" ")[0]}</h3>
                <img src="https://openweathermap.org/img/wn/${f.weather[0].icon}.png" />
                <p>${f.weather[0].description}</p>
                <p>${temp.toFixed(1)}${unit}</p>
            </div>
        `;
    });
}


async function loadWeather(city) {
    try {
        showLoading();

        const geo = await getCoordinates(city);
        if (!geo) {
            alert("Kota tidak ditemukan 🚫");
            hideLoading();
            return;
        }

        const current = await getCurrentWeather(geo.lat, geo.lon);
        const forecast = await getForecast(geo.lat, geo.lon);

        renderCurrentWeather(current);
        renderForecast(forecast);

    } catch (err) {
        console.log(err);
        alert("Gagal memuat cuaca ❌");
    } finally {
        hideLoading();
    }
}


searchBtn.addEventListener("click", () => {
    if (searchInput.value.trim()) {
        loadWeather(searchInput.value.trim());
    }
});

searchInput.addEventListener("keypress", e => {
    if (e.key === "Enter") searchBtn.click();
});

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

tempToggle.addEventListener("click", () => {
    isCelsius = !isCelsius;
    const city = document.querySelector(".current-weather h2");
    if (city) loadWeather(city.innerText);
});

refreshBtn.addEventListener("click", () => {
    const city = document.querySelector(".current-weather h2");
    if (city) loadWeather(city.innerText);
});


function showLoading() { loadingBox.classList.remove("hidden"); }
function hideLoading() { loadingBox.classList.add("hidden"); }
