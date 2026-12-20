
import style from "./index.module.css";

const CX = 56;
const CY = 58;
const R = 43;

const SolarGauge = ({
  inputWatt,
  gridWatt,
  colorValue1 = "#4254fb",
  colorValue2 = "#ffb422",
  gaugeAngle = 300,
}: {
  inputWatt: number | undefined,
  gridWatt: number | undefined,
  colorValue1?: string,
  colorValue2?: string,
  gaugeAngle?: number,
}) => {
  const hasGrid = gridWatt !== undefined;

  const load = hasGrid ? (inputWatt ?? 0) + gridWatt! : null;
  let solar: number | null = null;
  let pct: number | null = null;

  if (hasGrid && load !== null && load > 0) {
    if (gridWatt! >= 0) {
      solar = inputWatt ?? 0;
      pct = (solar / load) * 100;
    } else {
      solar = load;
      pct = 100;
    }
    pct = Math.min(100, Math.max(0, pct));
  }

  const frac = pct === null ? 0 : pct / 100;

  // Winkel in Radiant
  const angleRad = (gaugeAngle * Math.PI) / 180;

  // Startwinkel: 90° + halber Gauge-Winkel
  const startAngle = (90 + gaugeAngle / 2) * Math.PI / 180;

  // Endwinkel
  const endAngle = startAngle - angleRad;

  // Aktueller Winkel der Nadel
  const needleAngle = startAngle - angleRad * frac;

  const needleX = CX + (R - 12) * Math.cos(needleAngle);
  const needleY = CY - (R - 12) * Math.sin(needleAngle);

  // SVG-Bogen berechnen
  const startX = CX + R * Math.cos(startAngle);
  const startY = CY - R * Math.sin(startAngle);
  const endX = CX + R * Math.cos(endAngle);
  const endY = CY - R * Math.sin(endAngle);

  const largeArcFlag = gaugeAngle > 180 ? 1 : 0;

  const arcPath = `
    M ${startX} ${startY}
    A ${R} ${R} 0 ${largeArcFlag} 1 ${endX} ${endY}
  `;

  const ARC_LENGTH = (gaugeAngle * Math.PI * R) / 180;

  const formatKw = (value: number) =>
    (value / 1000).toFixed(1).replace(".", ",");

  return (
    <div className={style.gauge}>
      <div className={style.gaugeBox}>
        <svg width={112} height={112} viewBox="0 0 112 112">
          {pct !== null && (
            <>
              <path
                d={arcPath}
                fill="none"
                stroke={colorValue1}
                strokeWidth={8}
                strokeLinecap="round"
              />

              {frac > 0 && (
                <path
                  d={arcPath}
                  fill="none"
                  stroke={colorValue2}
                  strokeWidth={8}
                  strokeLinecap="round"
                  strokeDasharray={`${ARC_LENGTH * frac} ${ARC_LENGTH}`}
                />
              )}
            </>
          )}

          <line
            x1={CX}
            y1={CY}
            x2={needleX}
            y2={needleY}
            stroke="#9e9e9e"
            strokeWidth={2}
            opacity={0.6}
          />

          <circle
            cx={CX}
            cy={CY}
            r={3.5}
            fill="#9e9e9e"
            opacity={0.6}
          />
        </svg>

        <span className={style.percent}>
          {pct === null ? "–" : Math.round(pct) + " %"}
        </span>
      </div>

      {/* <div className={style.labels}>
        <span className={style.title}>Current load</span>
        <span className={style.valueRow}>
          <span className={style.solarValue}>
            {solar === null ? "–" : formatKw(solar) + " kW"}
          </span>
          {" / "}
          <span className={style.loadValue}>
            {load === null ? "–" : formatKw(load) + " kW"}
          </span>
        </span>
      </div> */}
    </div>
  );
};

export default SolarGauge;
