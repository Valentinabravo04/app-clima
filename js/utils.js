export function getWeatherDescription(code) {
  const map = {
    0: { text: "Despejado", icon: "☀️" },
    1: { text: "Mayormente despejado", icon: "🌤️" },
    2: { text: "Parcialmente nublado", icon: "⛅" },
    3: { text: "Nublado", icon: "☁️" },
    45: { text: "Niebla", icon: "🌫️" },
    61: { text: "Lluvia ligera", icon: "🌦️" },
    63: { text: "Lluvia moderada", icon: "🌧️" },
    65: { text: "Lluvia fuerte", icon: "🌧️" },
    95: { text: "Tormenta", icon: "⛈️" }
  };

  return map[code] || { text: "Desconocido", icon: "❓" };
}