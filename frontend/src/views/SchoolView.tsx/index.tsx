import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Header from "./components/Header";
import Menu from "./components/Menu";
import Quiz from "./components/Quiz";
import Visualisation, { computeDayWindow } from "./components/Visualisation";
import style from "./index.module.css";
import { getSystemInfo, SolarSystemDTO } from "../../api/SolarSystemAPI";
import { getAllGraphData, GraphDataDTO } from "../../api/GraphAPI";
import Logo0 from "../../assets/Logo0.jpg";
import Logo1 from "../../assets/Logo1.jpg";
import Logo2 from "../../assets/Logo2.jpg";
import Logo3 from "../../assets/solocalIcon.png";
const SchoolView = () => {
  const params = useParams()
  const [graphData, setGraphData] = useState<GraphDataDTO | null>(null);
  const [yesterdayGraphData, setYesterdayGraphData] = useState<GraphDataDTO | null>(null);
  const [systemInfo, setSystemInfo] = useState<SolarSystemDTO | null>(null);
  const [dayWindow, setDayWindow] = useState<{start: number, end: number} | null>(null);
  const [menuOpen, setMenuOpen] = useState(true);
  const [displayBars, setDisplayBars] = useState(false);
  const [testView, setTestView] = useState(false);

 useEffect(() => {
    if (!params.id) return;
    getSystemInfo(""+params.id).then((info) => {
      setSystemInfo(info);
      const timezone = info.timezone || "UTC";
      const dayWindow = computeDayWindow(timezone, 0);
      setDayWindow(dayWindow);
      getAllGraphData(""+params.id, dayWindow.start, dayWindow.end).then((data) => {
        if (data) {
          setGraphData(data);
        }
      }).catch((err) => {
        console.error("Error fetching school view data: ", err);
      });
      const yesterdayWindow = computeDayWindow(timezone, 1);
      getAllGraphData(""+params.id, yesterdayWindow.start, yesterdayWindow.end).then((data) => {
        if (data) {
          setYesterdayGraphData(data);
        }
      }).catch((err) => {
        console.error("Error fetching yesterday school view data: ", err);
      });
    }).catch((err) => {
      console.error("Error fetching school view system info: ", err);
    })
  }, [params.id]);

if (graphData === null || dayWindow === null) { return (
  <div>
    ... Loading
  </div>
)}

  return (
    <div className={style.page}>
      <Menu
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen} 
        displayBars={displayBars} 
        setDisplayBars={setDisplayBars} 
      />
      <div className={style.verticalContainer}>
        <Header
          schoolname={systemInfo?.name}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
          testView={testView}
          setTestView={setTestView}
        />
        <div className={style.horizontalContainer}>
          <Visualisation
            displayBars={displayBars}
            graphData={graphData}
            yesterdayData={yesterdayGraphData?.data}
            installedPower={systemInfo?.maxInstalledSolarPower}
            dayWindow={dayWindow}
            testView={testView}
          />
          <Quiz />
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

export default SchoolView;