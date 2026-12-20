import Graph from "../Graph";
import Tiles from "../Tiles";
import Status from "../Status";
import SunnyTimer from "./SunnyTimer";
import style from "./index.module.css";
import Groundlevel from "../Groundlevel";
import clouds from "../../../../assets/overcast.png";
import SettingsIcon from '@mui/icons-material/Settings';
import FilterAltIcon from '@mui/icons-material/FilterAlt';

import { useEffect, useRef, useState } from "react";
import moment from "moment-timezone";
import { handleDataAndClasses } from "../../../../utils/handleDataAndClasses/handleDataAndClasses";
import { getAllGraphData, GraphDataDTO } from "../../../../api/GraphAPI";
import { formatSunTime, getSunTimes, LONGEST_DAY } from "../../../../utils/sunTimes";

// Fixed data window covering the longest day, so the chart timeline is stable all year
export function computeDayWindow(tz: string, daysBack = 0): {start: number, end: number} {
  const day = moment.tz(tz).subtract(daysBack, "day").hour(0).minute(0).second(0).millisecond(0);
  return {
    start: day.clone().minute(LONGEST_DAY.start).valueOf(),
    end: day.clone().minute(LONGEST_DAY.end).valueOf(),
  };
}

const Visualisation = ({displayBars, graphData, yesterdayData, yesterdayGraphData, installedPower, dayWindow, testView, timezone = "Europe/Berlin", isAdvancedDepiction} : {
  displayBars: boolean;
  graphData: GraphDataDTO | null;
  yesterdayGraphData: GraphDataDTO | null;
  yesterdayData: any[] | undefined;
  installedPower?: number;
  dayWindow: {start: number, end: number};
  testView: boolean;
  timezone?: string;
  isAdvancedDepiction: boolean;
}) => {

  
  const [sunFrac, setSunFrac] = useState<number | null>(null);
  const previousElapsed = useRef(0);

  // Real sunrise/sunset for the day the window belongs to
  const sunTimes = getSunTimes(new Date(dayWindow.start), timezone);

  // Position of sunrise/sunset inside the full day window (same scale as the graph)
  const sunriseFrac = (sunTimes.sunrise - dayWindow.start) / (dayWindow.end - dayWindow.start);
  const sunsetFrac = (sunTimes.sunset - dayWindow.start) / (dayWindow.end - dayWindow.start);

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      if (now < sunTimes.sunrise || now >= sunTimes.sunset) {
        setSunFrac(null);
      } else {
        setSunFrac((now - sunTimes.sunrise) / (sunTimes.sunset - sunTimes.sunrise));
      }
    };
    update();
    const interval = window.setInterval(update, 1000);

    // is this still needed if backend update is performed?
    // const reload = window.setInterval(() => {
    //   window.location.reload();
    // }, 15 * 60 * 1000);
    return () => {
      window.clearInterval(interval);
      // window.clearInterval(reload);
    };
  }, [sunTimes.sunrise, sunTimes.sunset]);

  
  /* useEffect(() => {
    handleDataAndClasses(previousElapsed, elapsed, setGraph)
    previousElapsed.current = elapsed; 
  }, [elapsed]);  */
  return (
    <div className={style.container}>
      <div className={style.containerLeft}>
        <div className={style.visualisation}>
          <Status elapsed={sunFrac} isOnline={graphData?.isOnline ? graphData.isOnline : false}/>
          <div className={style.skybox}>
            {/* <img src={clouds} className={style.cloud} alt="wolken" /> */}
            <SunnyTimer
              sunFrac={sunFrac}
              sunriseFrac={sunriseFrac}
              sunsetFrac={sunsetFrac}
              sunriseLabel={formatSunTime(sunTimes.sunrise, timezone)}
              sunsetLabel={formatSunTime(sunTimes.sunset, timezone)}
              isSunShining={graphData?.currentValues?.inputWatt ? graphData?.currentValues?.inputWatt > 0 : false}
            />
            <div className={style.horizon}></div>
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
          <Graph 
            data={graphData?.data} 
            graphData={graphData} 
            yesterdayData={yesterdayData} 
            yesterdayGraphData={yesterdayGraphData} 
            testView={testView}
            isAdvancedDepiction={isAdvancedDepiction}  
          />
        </div>
      </div>
      {isAdvancedDepiction && (
        <div className={style.containerRight}>
          <Tiles target={graphData?.totalData.producedKWH ? graphData?.totalData.producedKWH : 0} duration={3500} installedPower={installedPower}/>
        </div>
      )}
    </div>
  )
}

export default Visualisation;