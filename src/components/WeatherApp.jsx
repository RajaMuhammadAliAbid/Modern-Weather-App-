import { useState, useEffect } from "react";
import {
  Search,
  Droplet,
  Wind,
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudSun,
} from "lucide-react";

const API_KEY = "5234794c71dfc628b13f9f8795301387";

const WeatherApp = () => {
  const [search, setSearch] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState("dark"); // default theme

  const fetchWeather = async (location) => {
    setLoading(true);
    try {
      // Current weather
      const currentRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${API_KEY}&units=imperial`
      );
      const currentData = await currentRes.json();

      if (currentData.cod !== 200) {
        throw new Error(currentData.message || "Location not found");
      }

      // 5-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${location}&appid=${API_KEY}&units=imperial`
      );
      const forecastData = await forecastRes.json();

      // Process forecast → group by day
      const daysMap = {};
      forecastData.list.forEach((entry) => {
        const date = new Date(entry.dt_txt);
        const day = date.toLocaleDateString("en-US", { weekday: "short" });
        if (!daysMap[day]) {
          daysMap[day] = {
            temp: Math.round(entry.main.temp),
            condition: entry.weather[0].main,
            icon: entry.weather[0].main.toLowerCase(),
          };
        }
      });

      const forecast = Object.keys(daysMap)
        .slice(0, 5)
        .map((day) => ({
          day,
          ...daysMap[day],
        }));

      const mappedWeather = {
        location: `${currentData.name}, ${currentData.sys.country}`,
        current: {
          temp: Math.round(currentData.main.temp),
          condition: currentData.weather[0].description,
          humidity: currentData.main.humidity,
          windSpeed: Math.round(currentData.wind.speed),
          icon: currentData.weather[0].main.toLowerCase(),
        },
        forecast,
      };

      setWeather(mappedWeather);
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather("New York");
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      fetchWeather(search);
    }
  };

  const getWeatherIcon = (icon) => {
    switch (icon) {
      case "clear":
        return <Sun className="w-10 h-10 text-yellow-400" />;
      case "clouds":
        return <Cloud className="w-10 h-10 text-gray-400" />;
      case "rain":
        return <CloudRain className="w-10 h-10 text-blue-400" />;
      case "snow":
        return <CloudSnow className="w-10 h-10 text-blue-200" />;
      case "partly-cloudy":
      case "cloudsun":
        return <CloudSun className="w-10 h-10 text-blue-300" />;
      default:
        return <Sun className="w-10 h-10 text-yellow-400" />;
    }
  };

  // Theme classes
  const themeClasses = {
    light: "bg-gray-100",
    dark: "bg-slate-900",
    gradient: "bg-gradient-to-r from-blue-500 to-purple-600",
  };

  return (
    <div
      className={`min-h-screen flex items-center justify-center px-4 py-8 transition-colors duration-500 ${themeClasses[theme]}`}
    >
      <div className="max-w-3xl w-full bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Theme Switcher */}
        <div className="flex justify-center gap-4 p-4 bg-gray-200">
          <button
            onClick={() => setTheme("light")}
            className="px-4 py-2 rounded-lg bg-white shadow hover:bg-gray-100"
          >
            Light
          </button>
          <button
            onClick={() => setTheme("dark")}
            className="px-4 py-2 rounded-lg bg-gray-800 text-white shadow hover:bg-gray-700"
          >
            Dark
          </button>
          <button
            onClick={() => setTheme("gradient")}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow hover:opacity-90"
          >
            Gradient
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 bg-gradient-to-r from-blue-500 to-purple-500">
          <form onSubmit={handleSearch} className="flex">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search location..."
              className="flex-grow px-4 py-2 rounded-l-lg focus:outline-none"
            />
            <button
              type="submit"
              className="bg-white text-blue-600 px-4 py-2 rounded-r-lg hover:bg-gray-100 transition cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Weather Info */}
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading weather data...</p>
          </div>
        ) : weather ? (
          <>
            {/* Current Weather */}
            <div className="p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-800">
                {weather.location}
              </h2>
              <div className="flex items-center justify-between mt-4">
                <div className="flex items-center">
                  {getWeatherIcon(weather.current.icon)}
                  <div className="ml-4">
                    <p className="text-5xl font-bold">
                      {weather.current.temp}°F
                    </p>
                    <p className="text-gray-600">
                      {weather.current.condition}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Droplet className="w-5 h-5 text-blue-400 mr-2" />
                    <span>Humidity: {weather.current.humidity}%</span>
                  </div>
                  <div className="flex items-center">
                    <Wind className="w-5 h-5 text-blue-400 mr-2" />
                    <span>Wind: {weather.current.windSpeed} mph</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Forecast */}
            <div className="p-6">
              <h3 className="text-xl font-semibold mb-4">5-Day Forecast</h3>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                {weather.forecast.map((day, index) => (
                  <div
                    key={index}
                    className="bg-gray-100 rounded-lg p-3 text-center"
                  >
                    <p className="font-medium">{day.day}</p>
                    {getWeatherIcon(day.icon)}
                    <p className="text-lg font-semibold">{day.temp}°F</p>
                    <p className="text-sm text-gray-600">{day.condition}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="p-8 text-center text-gray-600">
            No weather data available. Try searching for a location.
          </div>
        )}
      </div>
    </div>
  );
};

export default WeatherApp;
