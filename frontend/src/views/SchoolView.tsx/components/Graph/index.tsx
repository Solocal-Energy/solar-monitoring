
import { ChartsContainer, PieChart } from '@mui/x-charts';
import { ChartsXAxis } from '@mui/x-charts';
import { ChartsYAxis } from '@mui/x-charts';
import { ChartsGrid } from '@mui/x-charts';
import { LinePlot } from '@mui/x-charts';
import { ScatterPlot } from '@mui/x-charts';
import { ChartsTooltip } from '@mui/x-charts';
import { ChartsReferenceLine } from '@mui/x-charts';

import style from "./index.module.css";
import BoltIcon from '@mui/icons-material/Bolt';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import { useEffect, useState } from 'react';
import { LONGEST_DAY } from "../../../../utils/sunTimes";
import { GraphDataDTO } from '../../../../api/GraphAPI';

// Last 30-minute slot that starts inside the chart range
const LAST_SLOT = LONGEST_DAY.end - 30;
const SLOT_COUNT = Math.floor((LAST_SLOT - LONGEST_DAY.start) / 30) + 1;

/**
 * Creates a custom muiX chart-composition with a scatterplot for the current data and a lineplot for yesterdaysdata.
 */
export default function Graph({data, graphData, yesterdayData, yesterdayGraphData, testView, isAdvancedDepiction} : {
  data: any[] | undefined;
  graphData: GraphDataDTO | null;
  yesterdayData?: any[] | undefined;
  yesterdayGraphData: GraphDataDTO | null;
  testView?: boolean;
  isAdvancedDepiction: boolean;
}) {
  
  type GraphRow = { time: number, gestern: number | null, heute: number | null, loadHeute: number | null }

  const [finalData, setFinalData] = useState<Array<GraphRow>>([]);
  const producedYesterday = yesterdayGraphData?.totalData.producedKWH ?? 0;
  const consumedYesterday = 35; //yesterdayGraphData?.totalData.consumedKWH ?? 0;
  const producedToday = graphData?.totalData.producedKWH ?? 0;
  const consumedToday = 40; //graphData?.totalData.consumedKWH ?? 0;
  
  const producedConsumedRelationYesterday = [Math.round(100 / (producedYesterday + consumedYesterday) * producedYesterday), Math.round( 100 / (producedYesterday + consumedYesterday) * consumedYesterday)];
  const producedConsumedRelationToday = [Math.round( 100 / (producedToday + consumedToday) * producedToday), Math.round( 100 / (producedToday + consumedToday) * consumedToday)];
  
    
   // Sums the PV generation (InputWatt) of all samples in a day into 30-minute slots across the chart range in kWh
  function slotEnergy(inputData: any[] | undefined): Map<number, number> {
      const groupedData = new Map<number, number>();

      if (!inputData) {
          return groupedData;
      }

      for (const entry of inputData) {
          if (entry.time == null || entry.InputWatt == null) {
              continue;
          }

          const date = new Date(entry.time);
          const minutes = date.getHours() * 60 + date.getMinutes();

          const slot = Math.floor(minutes / 30) * 30;

          if (slot < LONGEST_DAY.start || slot > LAST_SLOT) {
              continue;
          }

          const duration = entry.Duration ?? 300;

          const kWh = (entry.InputWatt * duration) / 3600000;

          groupedData.set(slot, (groupedData.get(slot) ?? 0) + kWh);
      }

      return groupedData;
  }

  // Sums the load (InputWatt + GridWatt) of all samples in a day into 30-minute slots across the chart range in kWh
  function slotLoad(inputData: any[] | undefined): Map<number, number> {
      const groupedData = new Map<number, number>();

      if (!inputData) {
          return groupedData;
      }

      for (const entry of inputData) {
          if (entry.time == null || entry.GridWatt == null) {
              continue;
          }

          const date = new Date(entry.time);
          const minutes = date.getHours() * 60 + date.getMinutes();

          const slot = Math.floor(minutes / 30) * 30;

          if (slot < LONGEST_DAY.start || slot > LAST_SLOT) {
              continue;
          }

          const duration = entry.Duration ?? 300;
          const loadWatt = (entry.InputWatt ?? 0) + entry.GridWatt;

          const kWh = (loadWatt * duration) / 3600000;

          groupedData.set(slot, (groupedData.get(slot) ?? 0) + kWh);
      }

      return groupedData;
  }

  // Builds the chart rows: one 1kWh scatter dot per whole kWh produced in a slot today,
  // plus the rounded kWh value of the same slot yesterday on every row (line)
  function mapEnergyData(todaySlots: Map<number, number>, yesterdaySlots: Map<number, number>, todayLoadSlots: Map<number, number>): Array<GraphRow> {
      const result: Array<GraphRow> = [];

      for (let i = 0; i < SLOT_COUNT; i++) {
          const time = LONGEST_DAY.start + i * 30;
          const gestern = yesterdaySlots.has(time) ? Math.round(yesterdaySlots.get(time)!) : null;
          const count = todaySlots.has(time) ? Math.round(todaySlots.get(time)!) : 0;
          const loadHeute = todayLoadSlots.has(time) ? Math.round(todayLoadSlots.get(time)!) : null;

          for (let h = count; h >= 1; h--) {
              result.push({ time, gestern, heute: h, loadHeute });
          }
          if (count === 0) {
              result.push({ time, gestern, heute: null, loadHeute });
          }
      }

      return result;
  }

  useEffect(() => {
    if (data === undefined && yesterdayData === undefined) {
      return;
    }
    setFinalData(mapEnergyData(slotEnergy(data), slotEnergy(yesterdayData), slotLoad(data)));
  }, [data, yesterdayData])

 // calculate gridpositions based on given timeslots for full and half hours
const times = Array.from(new Set(finalData.map(d => d.time)));
const gridPositions = times
  .sort((a, b) => a - b)
  .slice(1)
  .map((time, i, arr) => {
    return (times[i] + time) / 2;
  });
const maxValue = finalData.reduce((max, d) => Math.max(max, d.heute ?? 0, d.gestern ?? 0, d.loadHeute ?? 0), 0);
const yAxisMax = Math.max(15, Math.ceil(maxValue) + 1);

  return (
    <div className={style.container}>
      <ChartsContainer
        dataset={finalData}
        height={200}
        width={800}
        
        xAxis={[
          {
            id: 'time',
            scaleType: 'linear',
            dataKey: 'time',
            min: LONGEST_DAY.start,
            max: LONGEST_DAY.end,
            tickNumber: 15,
            valueFormatter: (value: number) =>
              String(value / 60).includes(".")
                ? ""
                : String(value / 60) + ":00",
          },
        ]}
        yAxis={[
          {
            id: 'value',
            min: 0,
            max: yAxisMax,
            tickNumber: 5,
          },
        ]}
        series={[
          {
            type: 'line',
            dataKey: 'gestern',
            label: 'gestern',
            xAxisId: 'time',
            yAxisId: 'value',
            color: '#2bffe3',
          },
          {
            type: 'scatter',
            datasetKeys: {
              x: 'time',
              y: 'heute',
            },
            label: 'heute',
            xAxisId: 'time',
            yAxisId: 'value',
            color: '#ffb422',
            markerSize: 4,
          },
          ...(testView ? [{
            type: 'line' as const,
            id: 'loadHeute',
            dataKey: 'loadHeute',
            label: 'last',
            xAxisId: 'time',
            yAxisId: 'value',
            color: '#000000',
          }] : []),
        ]}
      >
        <LinePlot
          slotProps={{
            line: (ownerState) =>
              ownerState.seriesId === 'loadHeute' ? { strokeDasharray: '5 5' } : {},
          }}
        />
        <ChartsGrid vertical={false} />
        {gridPositions.map((position) => (
          <ChartsReferenceLine
            key={position}
            x={position}
            lineStyle={{ stroke: '#ddd', strokeWidth: 1 }}
          />
        ))}
        <ScatterPlot />
        <ChartsXAxis axisId="time" />
        <ChartsYAxis axisId="value" width={36} />
        <ChartsTooltip />
      </ChartsContainer>
      <div className={style.yAxisLabel}>
        <BoltIcon />
        <span>kWh</span>
      </div>
      <AccessTimeIcon className={style.xAxisLabel}/>
      <div className={style.legend} >
        <span className={style.title}>Legende:</span>
          <div className={style.row}>
            <span>Energieertrag heute:</span>
            <span className={style.ball}></span>
            <span>= 1kWh</span>
          </div>
          <div className={style.row}>
            <span>Energieverbrauch:</span>
            <span className={style.rect}></span>
          </div>
          <div className={style.row}>
            <span>Energieertrag gestern:</span>
            <span className={style.line}></span>
            <span></span>
          </div>
          {testView &&
            <div className={style.row}>
              <span>Lastverbrauch heute:</span>
              <span className={style.dashedLine}></span>
              <span></span>
            </div>
          }
      </div>
      {isAdvancedDepiction && (
        <div className={style.additionalCharts}>
          <span>Energie gestern und heute</span>
          <div className={style.chartContainer}>
            <div className={style.chartLegend}>
              <span className={style.legendProduce}>{producedYesterday.toFixed(1)} kWh</span>
              <span className={style.legendConsume}>{consumedYesterday.toFixed(1)} kWh</span>
            </div>
            <div className={style.chart}>
              <PieChart
                series={[
                  {
                    innerRadius: 20,
                    outerRadius: 40,
                    data: [
                      { label: 'current', value: producedConsumedRelationYesterday[0], color: '#ffb422' },
                      { label: 'empty', value: producedConsumedRelationYesterday[1], color: '#4254fb' },
                    ],  
                  }
                ]}
                width={80}
                height= {80}
                hideLegend={true}
              />
              <div className={style.chartLabel}>{producedConsumedRelationYesterday[0]}%</div>
            </div>
          </div>
          
          <div className={style.chartContainer}>
            <div className={style.chartLegend}>
              <span className={style.legendProduce}>{producedToday.toFixed(1)} kWh</span>
              <span className={style.legendConsume}>{consumedToday.toFixed(1)} kWh</span>
            </div>
            <div className={style.chart}>
              <PieChart
                series={[
                  {
                    innerRadius: 20,
                    outerRadius: 40,
                    data: [
                      { label: 'current', value: producedConsumedRelationToday[0], color: '#ffb422' },
                      { label: 'empty', value: producedConsumedRelationToday[1], color: '#4254fb' },
                    ],  
                  }
                ]}
                width={80}
                height= {80}
                hideLegend={true}
              />
              <div className={style.chartLabel}>{producedConsumedRelationToday[0]}%</div>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}
