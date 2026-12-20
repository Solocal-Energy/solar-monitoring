import { useState } from "react";
import Header from "../Header";
import Menu from "../Menu";
import Quiz from "../Quiz";
import Visualisation from "../Visualisation";
import style from "../../index.module.css";
import { SolarSystemDTO } from "../../../../api/SolarSystemAPI";
import { GraphDataDTO } from "../../../../api/GraphAPI";
import Logo0 from "../../../../assets/Logo0.jpg";
import Logo1 from "../../../../assets/Logo1.jpg";
import Logo2 from "../../../../assets/Logo2.jpg";
import Logo3 from "../../../../assets/solocalIcon.png";

const SchoolViewBody = ({ systemInfo, graphData, yesterdayGraphData, dayWindow, defaultTestView = false, presetNav, onDebugData, timezone }: {
  systemInfo: SolarSystemDTO | null;
  graphData: GraphDataDTO | null;
  yesterdayGraphData: GraphDataDTO | null;
  dayWindow: { start: number, end: number } | null;
  defaultTestView?: boolean;
  presetNav?: { current: number; onPrev: () => void; onNext: () => void };
  onDebugData?: () => void;
  timezone?: string;
}) => {
  const [menuOpen, setMenuOpen] = useState(true);
  const [displayBars, setDisplayBars] = useState(false);
  const [testView, setTestView] = useState(defaultTestView);
  const [isAdvancedDepiction, setIsAdvancedDepiction] = useState(true);

  if (graphData === null || dayWindow === null) {
    return (
      <div>
        ... Loading
      </div>
    )
  }

  return (
    <div className={style.page}>
      <Menu
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        displayBars={displayBars}
        setDisplayBars={setDisplayBars}
        testView={testView}
        setTestView={setTestView}
        presetNav={presetNav}
        onDebugData={onDebugData}
        isAdvancedDepiction={isAdvancedDepiction}
        setIsAdvancedDepiction={setIsAdvancedDepiction}
      />
      <div className={style.verticalContainer}>
        <Header
          schoolname={systemInfo?.name}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          testView={testView}
        />
        <div className={style.horizontalContainer}>
          <Visualisation
            displayBars={displayBars}
            graphData={graphData}
            yesterdayData={yesterdayGraphData?.data}
            yesterdayGraphData={yesterdayGraphData}
            installedPower={systemInfo?.maxInstalledSolarPower}
            dayWindow={dayWindow}
            testView={testView}
            timezone={timezone}
            isAdvancedDepiction={isAdvancedDepiction}
          />
          <Quiz 
            isAdvancedDepiction={isAdvancedDepiction}
          />
        </div>
        <div className={style.footer}>
          <div className={style.container}>
            <span>Ein Projekt der Stadt </span>
            <img className={style.logo0} src={Logo0} alt="Kassel"></img>
          </div>
          <div className={style.divider}></div>
          <div className={style.container}>
            <span>Gefördert durch:</span>
            <img className={style.logo2} src={Logo2} alt="Clever fürs Klima"></img>
          </div>
          <div className={style.divider}></div>
          <div className={style.container}>
            <span>Gefördert durch:</span>
            <img className={style.logo1} src={Logo1} alt="Bundesministerium fürUmwelt, Klimaschutz, Naturschutz und nukleare Sicherheit"></img>
          </div>
          <div className={style.divider}></div>
          <div className={style.container}>
            <span>Erstellt durch:</span>
            <img className={style.logo3} src={Logo3} alt="Solocal Energy"></img>
          </div>
        </div>

      </div>
    </div>
  )

}

export default SchoolViewBody;
