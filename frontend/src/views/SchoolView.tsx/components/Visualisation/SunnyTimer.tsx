import SunnyIcon from "@mui/icons-material/Sunny";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import style from "./index.module.css";
import sunriseIcon from "../../../../assets/sunrise.png";
import sunsetIcon from "../../../../assets/sunset.png";
import CloudQueueIcon from '@mui/icons-material/CloudQueue';

const SunnyTimer = ({ sunFrac, sunriseFrac, sunsetFrac, sunriseLabel, sunsetLabel, isSunShining }: {
  sunFrac: number | null;
  sunriseFrac: number;
  sunsetFrac: number;
  sunriseLabel: string;
  sunsetLabel: string;
  isSunShining?: any;
}) => {

  // All x positions are fractions of the full day window (same scale as the graph below)
  const sunriseX = sunriseFrac * 100;
  const sunsetX = sunsetFrac * 100;
  const noonX = (sunriseX + sunsetX) / 2;

  const dayFrac = sunFrac === null ? 0.5 : sunriseFrac + sunFrac * (sunsetFrac - sunriseFrac);
  // y of the quadratic bezier (control point y=-100): 100 at the horizon, 0 at the apex
  const topPct = sunFrac === null ? 45 : 100 * Math.pow(1 - 2 * sunFrac, 2);

  return (
    <div className={style.timeline}>
      <svg className={style.arc} viewBox="0 0 100 100" preserveAspectRatio="none">
        <path
          d={`M ${sunriseX} 100 Q ${noonX} -100 ${sunsetX} 100`}
          fill="none"
          stroke="#ffb422"
          strokeWidth="1"
          strokeDasharray="5 5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {sunFrac !== null && !isSunShining && (
        <CloudQueueIcon
          className={style.sun}
          sx={{
            left: `${dayFrac * 100}%`,
            top: `${topPct}%`,
            transform: "translate(-50%, -50%)",
            fontSize: 32,
            color: "#2b2b2b",
          }}
        />
      )}

      {sunFrac !== null && isSunShining && (
        <SunnyIcon
          className={style.sun}
          sx={{
            left: `${dayFrac * 100}%`,
            top: `${topPct}%`,
            transform: "translate(-50%, -50%)",
            fontSize: 32,
            color: "#ffb422",
          }}
        />
      )}

      {sunFrac === null && (
        <DarkModeIcon
          className={style.sun}
          sx={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            fontSize: 24,
            color: "#4254fb",
          }}
        />
      )}

      <div className={style.label} style={{ left: `${sunriseX}%` }}>
        <img src={sunriseIcon} alt="sunrise" />
        <span>{sunriseLabel}</span>
      </div>
      <div className={style.label} style={{ left: `${sunsetX}%` }}>
        <img src={sunsetIcon} alt="sunset" />
        <span>{sunsetLabel}</span>
      </div>
    </div>
  );
};

export default SunnyTimer;
