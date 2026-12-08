import style from "./index.module.css";
import { PieChart } from '@mui/x-charts/PieChart';
import { GraphDataDTO } from "../../../../api/GraphAPI";

const AutarkyDonut = ({ graphData }: {
  graphData: GraphDataDTO | null
}) => {
  const total = graphData?.totalData;

  const produced = total?.producedKWHDay ?? 0;
  const feedIn = total?.gridFeedInKWHDay ?? 0;
  const gridConsumed = total?.gridConsumedKWHDay ?? 0;

  const solarUsed = Math.max(0, produced - feedIn);
  const totalUsed = total?.calcOverallConsumedKWHDay ?? (solarUsed + gridConsumed);
  const autarky = totalUsed > 0 ? (solarUsed / totalUsed) * 100 : null;

  const formatKwh = (value: number) => value.toFixed(1).replace(".", ",");

  const hasData = totalUsed > 0;
  const hasFeedIn = feedIn > 0;

  return (
    <div className={style.donut}>
      <div className={style.donutBorder}>
        <div className={style.center}>
          <span className={style.autarky}>{autarky === null ? "–" : Math.round(autarky) + " %"}</span>
          <span className={style.label}>Autarkie</span>
        </div>
        {(hasData || hasFeedIn) && (
          <PieChart
            series={[
              {
                innerRadius: 51.5,
                outerRadius: 53.5,
                data: [
                  { id: 0, value: 100, label: 'border', color: '#00000087' },
                ],
              },
              {
                innerRadius: 30,
                outerRadius: 50,
                data: [
                  { id: 0, value: solarUsed, label: 'solar', color: '#ffb422' },
                  { id: 1, value: gridConsumed, label: 'grid', color: '#4254fb' },
                ],
              },
              ...(hasFeedIn ? [{
                innerRadius: 55,
                outerRadius: 60,
                data: [
                  { id: 0, value: solarUsed, label: 'self-used', color: '#ffb422' },
                  { id: 1, value: feedIn, label: 'feed-in', color: '#43a047' },
                ],
              }] : []),
            ]}
            hideLegend={true}
            width={124}
            height={124}
          />
        )}
      </div>
      <div className={style.legend}>
        <div className={style.legendRow}>
          <span className={style.solarDot}></span>
          <span>von Solar: {formatKwh(solarUsed)} kWh</span>
        </div>
        <div className={style.legendRow}>
          <span className={style.gridDot}></span>
          <span>vom Netz: {formatKwh(gridConsumed)} kWh</span>
        </div>
        {hasFeedIn && (
          <div className={style.legendRow}>
            <span className={style.feedInDot}></span>
            <span>Eingespeist: {formatKwh(feedIn)} kWh</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default AutarkyDonut;
