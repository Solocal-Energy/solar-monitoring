import Graph from "../Graph";
import Tiles from "../Tiles";
import Status from "../Status";
import SunnyTimer from "./SunnyTimer";
import style from "./index.module.css";
import Groundlevel from "../Groundlevel";
import clouds from "../../../../assets/overcast.png";
import sunsetIcon from "../../../../assets/sunset.png";
import SettingsIcon from '@mui/icons-material/Settings';
import sunriseIcon from "../../../../assets/sunrise.png";
import FilterAltIcon from '@mui/icons-material/FilterAlt';

import { useEffect, useRef, useState } from "react";
import moment from "moment-timezone";
import { handleDataAndClasses } from "../../../../utils/handleDataAndClasses/handleDataAndClasses";
import { getAllGraphData, GraphDataDTO } from "../../../../api/GraphAPI";

export const DAY_START = "06:00";
export const DAY_END = "19:25";

export function computeDayWindow(tz: string, daysBack = 0): {start: number, end: number} {
  const atTime = (hhmm: string) => moment.tz(tz)
    .subtract(daysBack, "day")
    .hour(parseInt(hhmm.slice(0, 2), 10))
    .minute(parseInt(hhmm.slice(3, 5), 10))
    .second(0).millisecond(0);
  return {start: atTime(DAY_START).valueOf(), end: atTime(DAY_END).valueOf()};
}

const Visualisation = ({displayBars, graphData, yesterdayData, installedPower, dayWindow, testView} : {
  displayBars: boolean;
  graphData: GraphDataDTO | null;
  yesterdayData: any[] | undefined;
  installedPower?: number;
  dayWindow: {start: number, end: number};
  testView: boolean;
}) => {

  const [elapsed, setElapsed] = useState<number | null>(null);
  const previousElapsed = useRef(0);

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      if (now < dayWindow.start || now >= dayWindow.end) {
        setElapsed(null);
      } else {
        setElapsed((now - dayWindow.start) / (dayWindow.end - dayWindow.start));
      }
    };
    update();
    const interval = window.setInterval(update, 1000);

    const reload = window.setInterval(() => {
      window.location.reload();
    }, 15 * 60 * 1000);
    return () => {
      window.clearInterval(interval);
      window.clearInterval(reload);
    };
  }, [dayWindow.start, dayWindow.end]);   

  
  /* useEffect(() => {
    handleDataAndClasses(previousElapsed, elapsed, setGraph)
    previousElapsed.current = elapsed; 
  }, [elapsed]);  */
  
  return (
    <div className={style.container}>
      <div className={style.containerLeft}>
        <div className={style.visualisation}>
          <Status elapsed={elapsed} isOnline={graphData?.isOnline ? graphData.isOnline : false}/>
          <div className={style.skybox}>
            {/* <img src={clouds} className={style.cloud} alt="wolken" /> */}
            <SunnyTimer elapsed={elapsed} />
            <div className={style.horizon}></div>
            <div className={style.times}>
              <div>
                <img src={sunriseIcon} alt="sunrise" />
                <span>{DAY_START}</span>
              </div>
              <div>
                <img src={sunsetIcon} alt="sunrise" />
                <span>{DAY_END}</span>
              </div>
            </div>
          </div>
          <Groundlevel
            displayBars={displayBars}
            graphData={graphData}
            testView={testView}
          />
      <div className={style.underground}>
        <div className={style.conveyor}>
          <div className={style.belt}></div>
          <div className={style.static}>
            <SettingsIcon id="cogwheel"/>
          </div>
          <div className={style.dynamic}>
            <FilterAltIcon id="filter"/>
          </div>
        </div>
      </div> 
          <div id="energyBall" className={style.hidden}></div>
          <Graph data={graphData?.data} yesterdayData={yesterdayData} testView={testView}/>
        </div>
      </div>
      <div className={style.containerRight}>
        <Tiles target={graphData?.totalData.producedKWH ? Math.floor((Math.floor(graphData.totalData.producedKWH) * 1000 * 0.85) / 15) : 0} duration={3500} installedPower={installedPower}/>
      </div>
    </div>
  )
}

export default Visualisation;