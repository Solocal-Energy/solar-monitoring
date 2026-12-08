import moment from "moment-timezone";
import { getTimes } from "suncalc";

// All schools are in Kassel; systems have no location data
export const KASSEL = { latitude: 51.31, longitude: 9.49 };

// Fixed chart range covering Kassel's longest day (summer solstice 05:05-21:42, earliest sunrise 05:04, latest sunset 21:43)
export const LONGEST_DAY = { start: 300, end: 1320 }; // minutes: 05:00 - 22:00

export interface SunTimes {
  sunrise: number;
  sunset: number;
}

// Fallback when the sun never rises/sets (not applicable for Kassel)
function fallback(date: Date, tz: string): SunTimes {
  const d = moment(date).tz(tz);
  return {
    sunrise: d.clone().hour(6).minute(0).second(0).millisecond(0).valueOf(),
    sunset: d.clone().hour(19).minute(25).second(0).millisecond(0).valueOf(),
  };
}

// Real sunrise/sunset for the given date (local calendar day in tz)
export function getSunTimes(date: Date, tz: string): SunTimes {
  const utcOffsetMinutes = moment.tz(date, tz).utcOffset();
  const times = getTimes(date, KASSEL.latitude, KASSEL.longitude, 0, utcOffsetMinutes);
  if (times.sunrise == null || times.sunset == null) {
    return fallback(date, tz);
  }
  return {
    sunrise: times.sunrise.getTime(),
    sunset: times.sunset.getTime(),
  };
}

export function formatSunTime(epochMs: number, tz: string): string {
  return moment.tz(epochMs, tz).format("HH:mm");
}
