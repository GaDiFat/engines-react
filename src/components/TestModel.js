import React, { useState } from "react";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import XYPlot from "./XYPlot";

const TestModel = ({
  modelTrained,
  data,
  setData,
  dataPrediction,
  setDataPrediction,
  fileName,
  setFileName,
}) => {
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (event) => {
    setDataPrediction([]);
    setLoading(true);
    const file = event.target.files[0];
    setFileName(file.name);
    const reader = new FileReader();
    const fileExtension = file.name.split(".").pop();

    reader.onload = (event) => {
      const binaryStr = event.target.result;

      if (fileExtension === "xlsx" || fileExtension === "xls") {
        const workbook = XLSX.read(binaryStr, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(sheet);
        setData(jsonData);
        // Move the fetch call here
        triggerApiCall(jsonData);
      } else if (fileExtension === "csv") {
        Papa.parse(binaryStr, {
          header: true,
          complete: (result) => {
            setData(result.data);
            // Move the fetch call here
            triggerApiCall(result.data);
          },
        });
      }
    };

    reader.readAsBinaryString(file);
  };

  const triggerApiCall = (data) => {
    fetch("/test", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
      .then((response) => response.json())
      .then((result) => {
        console.log(result);
        setDataPrediction(result);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error:", error);
        setLoading(false);
      });
  };

  return (
    <div className="upload-container">
      <h3>Load data from engines that haven't failed</h3>
      <label htmlFor="file-upload" className="custom-file-upload">
        Select File
      </label>
      <input
        id="file-upload"
        type="file"
        accept=".xlsx, .xls, .csv"
        onChange={handleFileUpload}
      />
      {fileName && <p>File loaded: {fileName}</p>}
      {loading && (
        <div className="spinner-border text-success" role="status">
          <span className="sr-only"> </span>
        </div>
      )}
      {Object.keys(dataPrediction).length > 0 && (
        <div style={{ width: "100%" }}>
          <h3>Compressor</h3>
          <div class="row">
            <XYPlot
              x={dataPrediction.HPCOutletTemperatureR}
              y={dataPrediction.HPCOutletPressurePsia}
              x_string="HPC Outlet Temperature (◦R)"
              y_string="HPC Outlet Pressure (psia)"
              color={dataPrediction.RUL}
              title="HPC Outlet Pressure VS HPC Outlet Temperature"
              text={dataPrediction.ID}
            />
            <XYPlot
              x={dataPrediction.PhysicalFanSpeedRpm}
              y={dataPrediction.CorrectedFanSpeed}
              x_string="Physical Fan Speed (rpm)"
              y_string="Corrected Fan Speed (rpm)"
              color={dataPrediction.RUL}
              title="Corrected Fan Speed VS Physical Fan Speed"
              text={dataPrediction.ID}
            />
          </div>
          <h3>Turbine</h3>
          <div class="row">
            <XYPlot
              x={dataPrediction.LPTOutletTemperatureR}
              y={dataPrediction.RUL}
              x_string="LPT Outlet Temperature (◦R)"
              y_string="Time To Failure (Cycles)"
              color={dataPrediction.RUL}
              title="TTF VS LPT Outlet Temperature"
              text={dataPrediction.ID}
            />
            <XYPlot
              x={dataPrediction.HighPressureTurbinesCoolAirFlow}
              y={dataPrediction.LowPressureTurbinesCoolAirFlow}
              x_string="HPT Cool Air Flow"
              y_string="LPT Cool Air Flow"
              color={dataPrediction.RUL}
              title="LPT Cool Air Flow VS HPT Cool Air Flow"
              text={dataPrediction.ID}
            />
          </div>
          <h3>Combustion Chamber</h3>
          <div class="row">
            <XYPlot
              x={dataPrediction.RatioofFuelFlowtoPs30PpsPsia}
              y={dataPrediction.RUL}
              x_string="Ratio of Fuel Flow to Ps30 (pps/psia)"
              y_string="Time To Failure (Cycles)"
              color={dataPrediction.RUL}
              title="TTF VS Ratio of Fuel Flow to Ps30"
              text={dataPrediction.ID}
            />
            <XYPlot
              x={dataPrediction.BypassRatio}
              y={dataPrediction.BleedEntalphy}
              x_string="Bypass Ratio"
              y_string="Bleed Entalphy"
              color={dataPrediction.RUL}
              title="Bleed Entalphy VS Bypass Ratio"
              text={dataPrediction.ID}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default TestModel;
