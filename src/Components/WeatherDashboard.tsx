import { useState, useEffect } from "react";
import axios from "axios";
import { useUser } from "@clerk/clerk-react";
import { Button } from "./ui/button";
import emailjs from "emailjs-com";

export default function WeatherDashboard() {
  const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
  const { user } = useUser();

  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<any>(null);
  const [favorites, setFavorites] = useState<any[]>([]);

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [sending, setSending] = useState(false);

  // Load favorites
  useEffect(() => {
    if (user) {
      const fav = user.unsafeMetadata?.favorites;
      if (Array.isArray(fav)) setFavorites(fav);
      else setFavorites([]);
    }
  }, [user]);

  // Fetch weather
  const getWeather = async (searchCity?: string) => {
    const targetCity = searchCity || city;
    if (!targetCity) return;

    try {
      const res = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${targetCity}&appid=${API_KEY}&units=metric`
      );
      setWeather(res.data);
    } catch (err) {
      console.error(err);
      alert("City not found");
    }
  };

  // Favorites
  const addToFavorites = async () => {
    if (!weather || !user) return;
    if (favorites.some((fav) => fav.name === weather.name)) return;

    const newFavs = [...favorites, weather];
    setFavorites(newFavs);

    try {
      await user.update({
        unsafeMetadata: { ...user.unsafeMetadata, favorites: newFavs },
      });
    } catch (err) {
      console.error("Failed to save favorites:", err);
    }
  };

  const removeFavorite = async (name: string) => {
    if (!user) return;
    const newFavs = favorites.filter((fav) => fav.name !== name);
    setFavorites(newFavs);

    try {
      await user.update({
        unsafeMetadata: { ...user.unsafeMetadata, favorites: newFavs },
      });
    } catch (err) {
      console.error("Failed to remove favorite:", err);
    }
  };

  // Weather advice
  const getWeatherAdvice = (temp: number, desc: string) => {
    let advice = "";
    if (temp <= 0) advice += "❄️ Freezing! Wear heavy coat, gloves, scarf. ";
    else if (temp <= 5) advice += "🥶 Very cold. Jacket and keep warm. ";
    else if (temp <= 15) advice += "🧥 Cool. Sweater or light jacket recommended. ";
    else if (temp <= 25) advice += "😊 Pleasant. Dress comfortably. ";
    else if (temp <= 30) advice += "🌞 Warm. Stay hydrated, wear light clothing. ";
    else advice += "🔥 Hot! Drink water, avoid direct sun. ";

    const cond = desc.toLowerCase();
    if (cond.includes("rain") || cond.includes("drizzle")) advice += "☔ Bring umbrella. ";
    if (cond.includes("snow")) advice += "❄️ Wear warm boots and gloves. ";
    if (cond.includes("wind")) advice += "💨 Windy, wear a jacket. ";
    if (cond.includes("storm") || cond.includes("thunder")) advice += "⚡ Stay indoors. ";
    if (cond.includes("clear") && temp > 20) advice += "🌤️ Sunglasses & sunscreen. ";

    return advice;
  };

  // Enter key search
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") getWeather();
  };

  // Contact form submit
  const sendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMessage) {
      alert("Please fill all fields");
      return;
    }

    setSending(true);

    try {
      await emailjs.send(
        "YOUR_SERVICE_ID", // replace with EmailJS service ID
        "YOUR_TEMPLATE_ID", // replace with EmailJS template ID
        {
          from_name: contactName,
          from_email: contactEmail,
          message: contactMessage,
        },
        "YOUR_USER_ID" // replace with EmailJS user ID
      );
      alert("Message sent successfully!");
      setContactName("");
      setContactEmail("");
      setContactMessage("");
    } catch (err) {
      console.error(err);
      alert("Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6 mt-6 max-w-4xl mx-auto">
      {/* Header */}
      <h1 className="text-3xl font-bold text-center text-blue-600 mb-6">
        Weather Dashboard
      </h1>

      {/* Search input */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1 p-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-blue-400 transition shadow"
        />
        <div className="flex gap-2 mt-2 sm:mt-0">
          <Button
            onClick={() => getWeather()}
            className="bg-blue-500 text-white hover:bg-blue-600 px-4 py-2 rounded-xl shadow"
          >
            Search
          </Button>
          <Button
            onClick={addToFavorites}
            className="bg-green-500 text-white hover:bg-green-600 px-4 py-2 rounded-xl shadow"
          >
            Add Favorite
          </Button>
        </div>
      </div>

      {/* Current weather */}
      {weather && (
        <div className="p-4 bg-white/90 backdrop-blur-md rounded-3xl shadow-xl flex items-center gap-4">
          <img
            src={`https://openweathermap.org/img/wn/${weather.weather?.[0]?.icon}@2x.png`}
            alt="icon"
            className="w-20 h-20"
          />
          <div>
            <h2 className="text-xl font-bold">{weather.name}</h2>
            <p className="text-gray-600">
              {weather.main?.temp}°C | {weather.weather?.[0]?.description}
            </p>
            <p className="mt-1 font-medium">
              {weather.main?.temp !== undefined && weather.weather?.[0]?.description
                ? getWeatherAdvice(weather.main.temp, weather.weather[0].description)
                : ""}
            </p>
          </div>
        </div>
      )}

      {/* Favorites */}
      {favorites.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-700">Your Favorites</h3>
          {favorites.map((fav) => (
            <div
              key={fav.name}
              className="p-4 bg-white/90 backdrop-blur-md rounded-3xl shadow-xl flex items-center gap-4 justify-between hover:scale-105 transition"
            >
              <div
                className="flex items-center gap-4 cursor-pointer"
                onClick={() => getWeather(fav.name)}
              >
                <img
                  src={`https://openweathermap.org/img/wn/${fav.weather?.[0]?.icon}@2x.png`}
                  alt="icon"
                  className="w-16 h-16"
                />
                <div>
                  <h2 className="font-bold">{fav.name}</h2>
                  <p className="text-gray-600">
                    {fav.main?.temp}°C | {fav.weather?.[0]?.description}
                  </p>
                  <p className="mt-1 text-sm">
                    {fav.main?.temp !== undefined && fav.weather?.[0]?.description
                      ? getWeatherAdvice(fav.main.temp, fav.weather[0].description)
                      : ""}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => removeFavorite(fav.name)}
                className="bg-red-500 text-white hover:bg-red-600 px-3 py-1 rounded-lg shadow-sm"
              >
                Remove
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <footer className="mt-12 p-6 bg-gray-100 rounded-xl shadow-inner">
        <h3 className="text-xl font-bold mb-4 text-center">Contact Us</h3>
        <form
          onSubmit={sendEmail}
          className="flex flex-col max-w-xl mx-auto gap-3"
        >
          <input
            type="text"
            placeholder="Your Name"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <input
            type="email"
            placeholder="Your Email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <textarea
            placeholder="Your Message"
            value={contactMessage}
            onChange={(e) => setContactMessage(e.target.value)}
            className="p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
          <Button
            type="submit"
            className="bg-purple-500 text-white hover:bg-purple-600 px-4 py-2 rounded-xl shadow"
            disabled={sending}
          >
            {sending ? "Sending..." : "Send Message"}
          </Button>
        </form>
        <p className="mt-4 text-center text-gray-600">
          📍 Rahul Sharma, Delhi | 📞 9118080322 | ✉️ prahulsharma200@gmail.com
        </p>
      </footer>
    </div>
  );
}










