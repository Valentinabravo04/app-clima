import { getCoordinates, getWeatherByCoords } from "./api.js";
import { getWeatherDescription } from "./utils.js";

const form = document.getElementById("searchForm");
const input = document.getElementById("cityInput");

const resultDiv = document.getElementById("result");
const errorDiv = document.getElementById("error");
const loadingDiv = document.getElementById("loading");
const historyDiv = document.getElementById("history");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");

// 🧠 CACHE
const CACHE_DURATION = 10 * 60 * 1000;

// 📌 CACHE FUNCTIONS
function saveToCache(city, data) {
  localStorage.setItem(city, JSON.stringify({
    data,
    timestamp: Date.now()
  }));
}

function getFromCache(city) {
  const cached = localStorage.getItem(city);
  if (!cached) return null;

  try {
    const parsed = JSON.parse(cached);

    if (Date.now() - parsed.timestamp > CACHE_DURATION) {
      localStorage.removeItem(city);
      return null;
    }

    return parsed.data;
  } catch {
    localStorage.removeItem(city);
    return null;
  }
}

// 📌 HISTORIAL
function saveSearchHistory(city) {
  let history = JSON.parse(localStorage.getItem("history")) || [];

  if (!history.includes(city)) {
    history.unshift(city);
    history = history.slice(0, 5);
  }

  localStorage.setItem("history", JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem("history")) || [];

  historyDiv.innerHTML = history
    .map(city => `<button class="history-btn">${city}</button>`)
    .join("");

  document.querySelectorAll(".history-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      getWeather(btn.textContent);
    });
  });
}

// 🌤️ MAIN
async function getWeather(city) {
  try {
    resetUI();

    const normalizedCity = city?.trim().toLowerCase();
    if (!normalizedCity) throw new Error("Ingresa una ciudad válida");

    showLoading(true);

    const cachedData = getFromCache(normalizedCity);
    if (cachedData) {
      renderResult(cachedData);
      saveSearchHistory(normalizedCity);
      input.value = "";
      return;
    }

    const coordinates = await getCoordinates(normalizedCity);
    const weatherData = await getWeatherByCoords(
      coordinates.latitude,
      coordinates.longitude
    );

    const weatherInfo = getWeatherDescription(weatherData.weathercode);

    const result = {
      city: `${coordinates.name}, ${coordinates.country}`,
      temperature: weatherData.temperature,
      description: weatherInfo.text,
      icon: weatherInfo.icon
    };

    saveToCache(normalizedCity, result);
    saveSearchHistory(normalizedCity);

    renderResult(result);
    input.value = "";

  } catch (error) {
    handleWeatherError(error);
  } finally {
    showLoading(false);
  }
}

// ❌ ERRORES
function handleWeatherError(error) {
  console.error(error);

  if (error.message.includes("fetch")) {
    showError("Error de conexión. Verifica tu internet.");
  } else {
    showError(error.message);
  }
}

// 🎨 UI
function renderResult(data) {
  cityName.textContent = data.city;
  temperature.textContent = `🌡️ ${data.temperature}°C`;
  description.textContent = `${data.icon} ${data.description}`;
  resultDiv.classList.remove("hidden");
}

function showError(message) {
  resetUI();
  errorDiv.textContent = message;
  errorDiv.classList.remove("hidden");
}

function showLoading(state) {
  loadingDiv.classList.toggle("hidden", !state);
}

function resetUI() {
  resultDiv.classList.add("hidden");
  errorDiv.classList.add("hidden");
}

// 📌 EVENTO
form.addEventListener("submit", (e) => {
  e.preventDefault();
  getWeather(input.value);
});

// 🚀 INIT
renderHistory();

// 🧪 TESTS
async function testValidCity() {
  const data = await getCoordinates("Santiago");
  console.assert(data.latitude, "Debe tener latitud");
  console.log("✅ Test ciudad válida OK");
}

async function testInvalidCity() {
  try {
    await getCoordinates("asdfghjkl");
  } catch (error) {
    console.assert(error.message === "Ciudad no encontrada");
    console.log("✅ Test ciudad inválida OK");
  }
}