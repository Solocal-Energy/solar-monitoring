import style from "./index.module.css";
import qrImage from "../../../../assets/qrCodeRounded.png";
import schoolImage from "../../../../assets/pv-anlage.png";
import charginImage from "../../../../assets/smartphone.png";
import { useState, useEffect } from "react";
import { formatDefaultValueWithUnit } from "../../../../Component/utils/GraphUtils";

type CounterProps = {
  target: number;
  duration?: number;
  installedPower?: number;
};

const Tiles = ({
  target,
  duration = 1200,
  installedPower,
}: CounterProps) => {

  const [count, setCount] = useState(0);

  useEffect(() => {
    let animationFrame: number;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      setCount(Math.floor(progress * Math.floor((Math.floor(target) * 1000 * 0.85))));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [target, duration]);

  return (
    <div className={style.tiles}>
      <div className={style.center}>
      <div className={style.border}>
        <img className={style.tilesImg} src={schoolImage} alt="bild der schule" />
      </div>
      {installedPower ? <span>{formatDefaultValueWithUnit(installedPower, "W")}p</span> : null}
      </div>
      <div>
        <div className={style.transferRate}>
          <span className={style.normalText}>Die heute durch die PV-Anlage erzeugte Strommenge entspricht:</span>
          <span className={style.largeText}>{target.toFixed(2)} kWh</span>
        </div>
      </div>
      <div>
        <div className={style.transferRate}>
          <span className={style.normalText}>... das entspricht umgerechnet:</span>
          <div>
            <span>{count} x </span>
            <img className={style.transferRateImg} src={charginImage} alt="handy akku laden" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Tiles;