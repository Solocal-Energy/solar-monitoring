import style from "./index.module.css";
import powerlineIcon from "../../../../assets/powerline.png";
import solarPanelIcon from "../../../../assets/solarPanel.png";
import lightBulbIcon from "../../../../assets/lightBulb.png";
import school from "../../../../assets/finalSchool.svg";
import { PieChart } from '@mui/x-charts/PieChart';
import { GraphDataDTO } from "../../../../api/GraphAPI";
import AutarkyDonut from "../AutarkyDonut";
import GridFlowBar from "../GridFlowBar";
import SolarGauge from "../SolarGauge";
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';


const Groundlevel = ({ displayBars, graphData, testView }: {
  displayBars: boolean,
  graphData: GraphDataDTO | null,
  testView: boolean
}) => {
  const changeWatts = (value:number | undefined) => {
    if (value === undefined) {
      return 0;
    } 

    value /= 1000;

    let result = value.toFixed(2);
    result.replace(".",",");
    return result
  }

  const calculatePercentage = (value: number | undefined, reference: number) => {
    if (value === undefined) {
      return 0;
    }
    return (100 / reference) * (value / 1000)
  }

  const calculateComparison = (generation: number | undefined, consumption: number | undefined) => {
    if (generation === undefined || consumption === undefined) {
      return [100, 100];
    }


  }
  
  return (
    <div className={style.groundlevel}>
      <img className={style.school} src={school} alt="School" />
      <div className={style.charts} >
        {testView ? (
          <>
            <div className={style.testPanel}>
              <AutarkyDonut graphData={graphData} />
            </div>
            <div className={style.gaugePanel}>
              <SolarGauge
                inputWatt={graphData?.currentValues?.inputWatt}
                gridWatt={graphData?.currentValues?.gridWatt}
                colorValue1="#4254fb"
                colorValue2="#e08a00"
              />
            </div>
          </>
        ) : (
          <>
            <div className={style.chart}>
              <SolarGauge 
                inputWatt={graphData?.currentValues?.inputWatt}
                gridWatt={800}
                colorValue1="#535353"
                colorValue2="#e08a00"
              />
            </div>
            <div className={style.chart}>
              <SolarGauge 
                inputWatt={graphData?.currentValues?.inputWatt}
                gridWatt={graphData?.currentValues?.gridWatt}
                colorValue1="#4254fb"
                colorValue2="#e08a00"
              />
            </div>
          </>
        )}
      </div>

      <div className={style.powerCable}></div>
      
      <div className={graphData?.currentValues?.outputWatt !== undefined && graphData?.currentValues?.inputWatt !== undefined && graphData?.currentValues?.inputWatt > graphData?.currentValues?.outputWatt ? style.powerDotFeed : style.powerDot}></div>
      
      <div className={style.powerDot2}></div>
      <div className={style.poleArea}>
        <div className={style.powerLine}>
          <img src={powerlineIcon} alt="powerline" />
        </div>
        
      </div>

    </div>
  )
}

export default Groundlevel;