import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import SchoolViewBody from "./components/SchoolViewBody";
import { computeDayWindow } from "./components/Visualisation";
import { getSystemInfo, SolarSystemDTO } from "../../api/SolarSystemAPI";
import { getAllGraphData, GraphDataDTO } from "../../api/GraphAPI";

const SchoolView = () => {
  const params = useParams()
  const navigate = useNavigate()
  const [graphData, setGraphData] = useState<GraphDataDTO | null>(null);
  const [yesterdayGraphData, setYesterdayGraphData] = useState<GraphDataDTO | null>(null);
  const [systemInfo, setSystemInfo] = useState<SolarSystemDTO | null>(null);
  const [dayWindow, setDayWindow] = useState<{start: number, end: number} | null>(null);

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

  return (
    <SchoolViewBody
      systemInfo={systemInfo}
      graphData={graphData}
      yesterdayGraphData={yesterdayGraphData}
      dayWindow={dayWindow}
      onDebugData={() => navigate("/school-test/1")}
      timezone={systemInfo?.timezone}
    />
  )

}

export default SchoolView;
