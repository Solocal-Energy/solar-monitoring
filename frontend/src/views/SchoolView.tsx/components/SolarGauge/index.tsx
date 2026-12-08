import style from "./index.module.css";

const CX = 56;
const CY = 58;
const R = 43;
const ARC_LENGTH = Math.PI * R;

const SolarGauge = ({ inputWatt, gridWatt }: {
  inputWatt: number | undefined,
  gridWatt: number | undefined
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
  const needleX = CX + (R - 12) * Math.cos(Math.PI * (1 - frac));
  const needleY = CY - (R - 12) * Math.sin(Math.PI * (1 - frac));

  const formatKw = (value: number) => (value / 1000).toFixed(1).replace(".", ",");

  return (
    <div className={style.gauge}>
      <div className={style.gaugeBox}>
        <svg width={112} height={66} viewBox="0 0 112 66">
          {pct !== null && (
            <>
              <path
                d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
                fill="none"
                stroke="#4254fb"
                strokeWidth={8}
              />
              {frac > 0 && (
                <path
                  d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
                  fill="none"
                  stroke="#ffb422"
                  strokeWidth={8}
                  strokeDasharray={`${ARC_LENGTH * frac} ${ARC_LENGTH}`}
                />
              )}
            </>
          )}
          <line x1={CX} y1={CY} x2={needleX} y2={needleY} stroke="#9e9e9e" strokeWidth={2} opacity={0.6} />
          <circle cx={CX} cy={CY} r={3.5} fill="#9e9e9e" opacity={0.6} />
        </svg>
        <span className={style.percent}>{pct === null ? "–" : Math.round(pct) + " %"}</span>
      </div>
      <div className={style.labels}>
        <span className={style.title}>Current load</span>
        <span className={style.valueRow}>
          <span className={style.solarValue}>{solar === null ? "–" : formatKw(solar) + " kW"}</span>
          {" / "}
          <span className={style.loadValue}>{load === null ? "–" : formatKw(load) + " kW"}</span>
        </span>
      </div>
    </div>
  )
}

export default SolarGauge;
