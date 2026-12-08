import moment from "moment-timezone";
import {
  SolarSystemDTO,
  SolarSystemType,
  SolarSystemPublicMode,
} from "../../api/SolarSystemAPI";
import { GraphDataDTO, GraphDataSample, TotalData } from "../../api/GraphAPI";
import { getSunTimes } from "../../utils/sunTimes";

const TZ = "Europe/Berlin";
const SAMPLE_STEP_MIN = 5;
const DURATION_SEC = SAMPLE_STEP_MIN * 60;

export interface PresetConfig {
  name: string;
  installedPower: number;
  solarPeakWatt: number;
  yesterdayPeakWatt: number;
  baseLoadWatt: number;
  nowGridWatt: number;
  nowInputWatt: number;
}

export const PRESETS: Record<string, PresetConfig> = {
  "1": {
    name: "Testschule Niedrige Erzeugung",
    installedPower: 800,
    solarPeakWatt: 400,
    yesterdayPeakWatt: 500,
    baseLoadWatt: 1200,
    nowInputWatt: 350,
    nowGridWatt: 900,
  },
  "2": {
    name: "Testschule Hohe Einspeisung",
    installedPower: 4000,
    solarPeakWatt: 3500,
    yesterdayPeakWatt: 2800,
    baseLoadWatt: 800,
    nowInputWatt: 3400,
    nowGridWatt: -2700,
  },
  "3": {
    name: "Testschule Extrem-Einspeisung",
    installedPower: 40000,
    solarPeakWatt: 35000,
    yesterdayPeakWatt: 2000,
    baseLoadWatt: 1000,
    nowInputWatt: 35000,
    nowGridWatt: -30000,
  },
  "4": {
    name: "Testschule Extrem-Bezug",
    installedPower: 1000,
    solarPeakWatt: 150,
    yesterdayPeakWatt: 2000,
    baseLoadWatt: 1000,
    nowInputWatt: 150,
    nowGridWatt: 30000,
  },
  "5": {
    name: "Testschule Ausgleich",
    installedPower: 2000,
    solarPeakWatt: 1600,
    yesterdayPeakWatt: 1200,
    baseLoadWatt: 1400,
    nowInputWatt: 1500,
    nowGridWatt: 300,
  },
};

// Deterministic small noise so re-renders do not change the data
function noise(t: number, seed: number): number {
  return 1 + 0.05 * Math.sin(t / 137 + seed * 7) * Math.sin(t / 53 + seed);
}

// Solar bell curve between the real sunrise/sunset (decimal hours in the tz)
function solarAt(hour: number, peakWatt: number, sunriseH: number, sunsetH: number): number {
  const frac = (hour - sunriseH) / (sunsetH - sunriseH);
  if (frac <= 0 || frac >= 1) {
    return 0;
  }
  return peakWatt * Math.pow(Math.sin(Math.PI * frac), 1.5);
}

function baseLoadAt(hour: number, baseWatt: number, centerH: number): number {
  const width = 6;
  const bump = Math.exp(-Math.pow(hour - centerH, 2) / (2 * width * width));
  return baseWatt * (0.35 + 0.65 * bump);
}

interface SunWindow {
  sunriseH: number;
  sunsetH: number;
  centerH: number;
}

function buildSamples(peakWatt: number, baseLoadWatt: number, endAt: moment.Moment, sun: SunWindow, seed: number): GraphDataSample[] {
  const start = endAt.clone().startOf("day");
  const samples: GraphDataSample[] = [];
  for (let t = start; t.isBefore(endAt); t.add(SAMPLE_STEP_MIN, "minutes")) {
    const hour = t.hour() + t.minute() / 60;
    const solar = solarAt(hour, peakWatt, sun.sunriseH, sun.sunsetH) * noise(t.valueOf(), seed);
    const base = baseLoadAt(hour, baseLoadWatt, sun.centerH) * noise(t.valueOf() + 1, seed + 1);
    samples.push({
      time: t.valueOf(),
      InputWatt: Math.round(solar),
      GridWatt: Math.round(base - solar),
      Duration: DURATION_SEC,
    });
  }
  return samples;
}

function computeTotalData(samples: GraphDataSample[]): TotalData {
  let produced = 0;
  let gridConsumed = 0;
  let gridFeedIn = 0;
  for (const s of samples) {
    const h = (s.Duration ?? DURATION_SEC) / 3600;
    const solar = s.InputWatt ?? 0;
    const grid = s.GridWatt ?? 0;
    produced += (solar * h) / 1000;
    if (grid > 0) {
      gridConsumed += (grid * h) / 1000;
    } else {
      gridFeedIn += (-grid * h) / 1000;
    }
  }
  // same semantics as backend InfluxController: max(0, produced - feedIn) + gridConsumed
  const overallConsumed = Math.max(0, produced - gridFeedIn) + gridConsumed;
  return {
    producedKWH: produced,
    producedKWHDay: produced,
    gridConsumedKWHDay: gridConsumed,
    gridFeedInKWHDay: gridFeedIn,
    calcOverallConsumedKWHDay: overallConsumed,
  };
}

function buildMockSystem(cfg: PresetConfig): SolarSystemDTO {
  return {
    name: cfg.name,
    shortener: "test",
    creationDate: moment(),
    type: SolarSystemType.GRID,
    id: "mock-" + Object.keys(PRESETS).find(k => PRESETS[k] === cfg),
    maxInstalledSolarPower: cfg.installedPower,
    timezone: TZ,
    managers: [],
    publicMode: SolarSystemPublicMode.ALL,
    status: { booleans: [] },
    publicFlagOnlyProduction: false,
    viewData: {},
    namings: {
      devices: {},
      batteries: {},
      inputsAC: {},
      inputsDC: {},
      outputsAC: {},
      outputsDC: {},
      grids: {},
    },
    tags: [],
  };
}

export interface MockDayData {
  systemInfo: SolarSystemDTO;
  graphData: GraphDataDTO;
  yesterdayGraphData: GraphDataDTO;
}

export function getMockData(preset: string): MockDayData | null {
  const cfg = PRESETS[preset];
  if (!cfg) {
    return null;
  }

  const now = moment.tz(TZ);
  const toHour = (epoch: number) => {
    const m = moment.tz(epoch, TZ);
    return m.hour() + m.minute() / 60;
  };
  const sunToday = getSunTimes(now.toDate(), TZ);
  const sunYesterday = getSunTimes(now.clone().subtract(1, "day").toDate(), TZ);
  const sunWindow = (s: { sunrise: number; sunset: number }): SunWindow => {
    const sunriseH = toHour(s.sunrise);
    const sunsetH = toHour(s.sunset);
    return { sunriseH, sunsetH, centerH: (sunriseH + sunsetH) / 2 };
  };
  const todaySamples = buildSamples(cfg.solarPeakWatt, cfg.baseLoadWatt, now, sunWindow(sunToday), 1);
  const yesterdayEnd = now.clone().subtract(1, "day").endOf("day");
  const yesterdaySamples = buildSamples(cfg.yesterdayPeakWatt, cfg.baseLoadWatt, yesterdayEnd, sunWindow(sunYesterday), 2);

  return {
    systemInfo: buildMockSystem(cfg),
    graphData: {
      data: todaySamples,
      devices: {},
      totalData: computeTotalData(todaySamples),
      currentValues: {
        inputWatt: cfg.nowInputWatt,
        outputWatt: cfg.nowInputWatt,
        gridWatt: cfg.nowGridWatt,
      },
      isOnline: true,
    },
    yesterdayGraphData: {
      data: yesterdaySamples,
      devices: {},
      totalData: computeTotalData(yesterdaySamples),
      isOnline: true,
    },
  };
}
