"use client";
import { useEffect, useState } from "react";
import type { WeatherCurrent, WeatherDay } from "@/types";

const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const WMO: Record<number,{c:string,e:string}> = {
  0:{c:"Clear Sky",e:"☀️"},1:{c:"Mainly Clear",e:"🌤️"},2:{c:"Partly Cloudy",e:"⛅"},
  3:{c:"Overcast",e:"☁️"},45:{c:"Fog",e:"🌫️"},48:{c:"Icy Fog",e:"🌫️"},
  51:{c:"Light Drizzle",e:"🌦️"},53:{c:"Drizzle",e:"🌦️"},55:{c:"Heavy Drizzle",e:"🌧️"},
  61:{c:"Light Rain",e:"🌧️"},63:{c:"Rain",e:"🌧️"},65:{c:"Heavy Rain",e:"🌧️"},
  71:{c:"Light Snow",e:"❄️"},73:{c:"Snow",e:"❄️"},75:{c:"Heavy Snow",e:"❄️"},
  77:{c:"Snow Grains",e:"❄️"},80:{c:"Rain Showers",e:"🌦️"},81:{c:"Showers",e:"🌦️"},
  82:{c:"Violent Showers",e:"⛈️"},95:{c:"Thunderstorm",e:"⛈️"},96:{c:"Thunderstorm+Hail",e:"⛈️"},99:{c:"Severe Storm",e:"⛈️"},
};
function decode(code:number,isDay=true){ return WMO[code]??{c:"Cloudy",e:isDay?"⛅":"🌙"}; }

export interface WeatherData {
  current:  WeatherCurrent;
  forecast: WeatherDay[];
  location: string;
  lat:      number;
  lon:      number;
}

async function reverseGeocode(lat: number, lon: number): Promise<string> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`,
      { headers: { "Accept-Language": "en" } }
    );
    const json = await res.json();
    const a = json.address ?? {};
    const parts = [
      a.city || a.town || a.village || a.county || a.district,
      a.state,
    ].filter(Boolean);
    return parts.join(", ") || "Your Location";
  } catch {
    return "Your Location";
  }
}

async function fetchWeatherData(lat: number, lon: number, location: string): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,visibility,uv_index,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max,uv_index_max,sunrise,sunset` +
    `&timezone=Asia%2FKolkata&forecast_days=7`;
  const res  = await fetch(url);
  const json = await res.json();
  const c    = json.current;
  const d    = json.daily;
  const info = decode(c.weather_code, c.is_day===1);

  const dirs = ["N","NE","E","SE","S","SW","W","NW"];
  const dir  = dirs[Math.round(c.wind_direction_10m / 45) % 8];

  const current: WeatherCurrent = {
    temp:        Math.round(c.temperature_2m),
    feelsLike:   Math.round(c.apparent_temperature),
    humidity:    c.relative_humidity_2m,
    windSpeed:   Math.round(c.wind_speed_10m),
    windDir:     dir,
    visibility:  Math.round((c.visibility??10000)/1000),
    uvIndex:     c.uv_index ?? 0,
    pressure:    Math.round(c.surface_pressure ?? 1013),
    condition:   info.c,
    emoji:       info.e,
    weatherCode: c.weather_code,
    isDay:       c.is_day===1,
  };

  const forecast: WeatherDay[] = (d.time as string[]).map((t:string,i:number)=>{
    const dt   = new Date(t);
    const inf  = decode(d.weather_code[i]);
    const rise = d.sunrise?.[i]?.slice(-5) ?? "06:00";
    const set_ = d.sunset?.[i]?.slice(-5)  ?? "18:30";
    return {
      date:       i===0?"Today":i===1?"Tomorrow":DAYS[dt.getDay()],
      day:        dt.toLocaleDateString("en-IN",{day:"numeric",month:"short"}),
      maxTemp:    Math.round(d.temperature_2m_max[i]),
      minTemp:    Math.round(d.temperature_2m_min[i]),
      rainProb:   d.precipitation_probability_max[i]??0,
      windSpeed:  Math.round(d.wind_speed_10m_max[i]),
      uvIndex:    Math.round(d.uv_index_max?.[i]??0),
      condition:  inf.c,
      emoji:      inf.e,
      sunrise:    rise,
      sunset:     set_,
    };
  });

  return { current, forecast, location, lat, lon };
}

// If explicit lat/lon passed (from user profile), use those. Otherwise detect via browser.
export function useWeather(lat?: number, lon?: number, location?: string) {
  const [data,    setData]    = useState<WeatherData|null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string|null>(null);

  useEffect(()=>{
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        // If coords explicitly provided (user saved location in profile), use them
        if (lat !== undefined && lon !== undefined) {
          const loc = location || await reverseGeocode(lat, lon);
          const result = await fetchWeatherData(lat, lon, loc);
          if (!cancelled) setData(result);
        } else {
          // Auto-detect user location via browser
          navigator.geolocation.getCurrentPosition(
            async (pos) => {
              const { latitude, longitude } = pos.coords;
              const loc = await reverseGeocode(latitude, longitude);
              const result = await fetchWeatherData(latitude, longitude, loc);
              if (!cancelled) setData(result);
            },
            async () => {
              // Geolocation denied — fetch IP-based location fallback
              try {
                const ipRes = await fetch("https://ipapi.co/json/");
                const ipData = await ipRes.json();
                const ipLat = ipData.latitude ?? 20.5937;
                const ipLon = ipData.longitude ?? 78.9629;
                const loc = `${ipData.city || "India"}, ${ipData.region || ""}`.trim().replace(/,\s*$/, "");
                const result = await fetchWeatherData(ipLat, ipLon, loc);
                if (!cancelled) setData(result);
              } catch {
                if (!cancelled) setError("Unable to detect location. Please update your profile.");
              }
            },
            { timeout: 8000 }
          );
        }
      } catch {
        if (!cancelled) setError("Unable to load weather. Check your connection.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    const id = setInterval(load, 60*60*1000);
    return () => { cancelled = true; clearInterval(id); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lat, lon, location]);

  return { data, loading, error };
}

