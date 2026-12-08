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
    let timeout: number;
    let cancelled = false;

    const loadGraphData = (timezone: string) => {
      const dayWindow = computeDayWindow(timezone, 0);
      setDayWindow(dayWindow);
      getAllGraphData(""+params.id, dayWindow.start, dayWindow.end).then((data) => {
        if (data && !cancelled) {
          setGraphData(data);
        }
      }).catch((err) => {
        console.error("Error fetching school view data: ", err);
      });
      const yesterdayWindow = computeDayWindow(timezone, 1);
      getAllGraphData(""+params.id, yesterdayWindow.start, yesterdayWindow.end).then((data) => {
        if (data && !cancelled) {
          setYesterdayGraphData(data);
        }
      }).catch((err) => {
        console.error("Error fetching yesterday school view data: ", err);
      });
    };

    const scheduleNextRefresh = (timezone: string) => {
      const delay = 5 * 60 * 1000 - (Date.now() % (5 * 60 * 1000));
      timeout = window.setTimeout(() => {
        if (cancelled) return;
        loadGraphData(timezone);
        scheduleNextRefresh(timezone);
      }, delay);
    };

    getSystemInfo(""+params.id).then((info) => {
      if (cancelled) return;
      setSystemInfo(info);
      const timezone = info.timezone || "UTC";
      loadGraphData(timezone);
      scheduleNextRefresh(timezone);
    }).catch((err) => {
      console.error("Error fetching school view system info: ", err);
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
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
