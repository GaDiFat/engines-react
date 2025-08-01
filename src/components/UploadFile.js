import React, { useState } from "react";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import Plot from "react-plotly.js";
import RMSEPlot from "./RmsePlot";

const UploadFile = ({
  setModelTrained,
  modelTrained,
  data,
  setData,
  fileName,
  setFileName,
  rmseValues,
  setRmseValues,
}) => {
  const [loading, setLoading] = useState(false);
  const [training, setTraining] = useState(false);

  const handleFileUpload = (event) => {
    setModelTrained(false);
    setLoading(true);
    setRmseValues([]);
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
        setLoading(false);
      } else if (fileExtension === "csv") {
        Papa.parse(binaryStr, {
          header: true,
          complete: (result) => {
            setData(result.data);
            setLoading(false);
          },
        });
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleTrain = () => {
    setModelTrained(false);
    setTraining(true);
    setRmseValues([]);
    fetch("/train", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
      .then((response) => response.json())
      .then((result) => {
        console.log(result);
        setTraining(false);
        setModelTrained(true);
        setRmseValues(result.rmse);
      })
      .catch((error) => {
        console.error("Error:", error);
        setTraining(false);
      });
  };

  return (
    <div className="upload-container">
      <h3>
        Load data from <strong>failed</strong> engines
      </h3>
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
      {loading && fileName.length === 0 && (
        <div>Loading data... Please wait.</div>
      )}
      {fileName && (
        <button className="train-button" onClick={handleTrain}>
          Train Model
        </button>
      )}
      {training && (
        <div className="spinner-border text-success" role="status">
          <span className="sr-only"> </span>
        </div>
      )}
      {modelTrained && <RMSEPlot rmseValues={rmseValues} />}
    </div>
  );
};

export default UploadFile;
