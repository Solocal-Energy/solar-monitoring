import style from "./index.module.css";

// static scale for now, later dynamic per system
const MAX_KW = 25;

const GridFlowBar = ({ gridWatt }: {
  gridWatt: number | undefined
}) => {
  const kw = gridWatt !== undefined ? gridWatt / 1000 : null;

  const feedIn = kw !== null && kw < 0;
  const consumption = kw !== null && kw > 0;

  const ratio = kw === null ? 0 : Math.min(Math.abs(kw), MAX_KW) / MAX_KW;
  const overflowRatio = kw === null ? 0 : Math.max(0, (Math.abs(kw) - MAX_KW)) / MAX_KW;

  const fillWidth = ratio * 50;
  const overflowWidth = overflowRatio * 50;
  const outerEdge = (ratio + overflowRatio) * 50;
  const labelInside = ratio > 0.3;

  const formatKw = (value: number) => Math.abs(value).toFixed(1).replace(".", ",");

  return (
    <div className={style.bar}>
      <div className={style.labels}>
        <span>Einspeisung</span>
        <span>Bezug</span>
      </div>
      <div className={style.track}>
        <div className={style.centerLine}></div>
        {consumption && (
          <div className={style.fillConsumption} style={{ width: fillWidth + "%" }}>
            {labelInside && <span className={style.valueInside}>{formatKw(kw!)} kW</span>}
          </div>
        )}
        {consumption && overflowRatio > 0 && (
          <div className={style.fillConsumptionOverflow} style={{ width: overflowWidth + "%" }}></div>
        )}
        {feedIn && (
          <div className={style.fillFeedIn} style={{ width: fillWidth + "%" }}>
            {labelInside && <span className={style.valueInside}>{formatKw(kw!)} kW</span>}
          </div>
        )}
        {feedIn && overflowRatio > 0 && (
          <div className={style.fillFeedInOverflow} style={{ width: overflowWidth + "%" }}></div>
        )}
        {kw === null ? (
          <span className={style.noValue}>–</span>
        ) : kw === 0 ? (
          <span className={style.zeroValue}>0,0 kW</span>
        ) : !labelInside ? (
          <span
            className={style.valueOutside}
            style={consumption
              ? { left: `calc(50% + ${outerEdge}% + 6px)` }
              : { right: `calc(50% + ${outerEdge}% + 6px)` }}
          >
            {formatKw(kw)} kW
          </span>
        ) : null}
      </div>
      <div className={style.marks}>
        <span>25 kW</span>
        <span className={style.zero}>0</span>
        <span>25 kW</span>
      </div>
    </div>
  )
}

export default GridFlowBar;
