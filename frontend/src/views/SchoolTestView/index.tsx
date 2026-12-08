import { useNavigate, useParams } from "react-router-dom";
import SchoolViewBody from "../SchoolView.tsx/components/SchoolViewBody";
import { computeDayWindow } from "../SchoolView.tsx/components/Visualisation";
import { getMockData, PRESETS } from "./mockData";

const TZ = "Europe/Berlin";

const PRESET_IDS = Object.keys(PRESETS);

const SchoolTestView = () => {
  const params = useParams();
  const navigate = useNavigate();
  const mock = getMockData("" + params.preset);

  if (!mock) {
    const known = PRESET_IDS.join(", ");
    return (
      <div style={{ padding: "2rem" }}>
        <h1>Unbekannter Preset</h1>
        <p>Verfügbare Presets: {known}</p>
        <p>Beispiel: /school-test/1</p>
      </div>
    );
  }

  const current = parseInt("" + params.preset, 10);
  const step = (delta: number) => {
    const index = PRESET_IDS.indexOf("" + current);
    const next = ((index + delta) % PRESET_IDS.length + PRESET_IDS.length) % PRESET_IDS.length;
    navigate("/school-test/" + PRESET_IDS[next]);
  };

  return (
    <SchoolViewBody
      systemInfo={mock.systemInfo}
      graphData={mock.graphData}
      yesterdayGraphData={mock.yesterdayGraphData}
      dayWindow={computeDayWindow(TZ, 0)}
      defaultTestView
      timezone={TZ}
      presetNav={{
        current,
        onPrev: () => step(-1),
        onNext: () => step(1),
      }}
    />
  );
};

export default SchoolTestView;
