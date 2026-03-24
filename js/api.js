import { API } from "./config.js";

async function fetchData(url, errorMessage) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(errorMessage);
  }

  return await response.json();
}

export async function getCoordinates(city) {
  if (!city) throw new Error("Debes ingresar una ciudad");

  const url = `${API.GEO_BASE_URL}?name=${encodeURIComponent(city)}&count=1`;
  const data = await fetchData(url, "Error en geolocalización");

  if (!data.results || data.results.length === 0) {
    throw new Error("Ciudad no encontrada");
  }

  const { latitude, longitude, name, country } = data.results[0];

  return { latitude, longitude, name, country };
}

export async function getWeatherByCoords(lat, lon) {
  const url = `${API.WEATHER_BASE_URL}?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const data = await fetchData(url, "Error al obtener clima");

  if (!data.current_weather) {
    throw new Error("Datos de clima no disponibles");
  }

  return data.current_weather;
}