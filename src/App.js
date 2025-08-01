import "./App.css";
import UploadFile from "./components/UploadFile";
import TestModel from "./components/TestModel";
import React, { useState } from "react";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";

const App = () => {
  const [modelTrained, setModelTrained] = useState(false);
  const [trainData, setTrainData] = useState([]);
  const [fileName1, setFileName1] = useState("");
  const [fileName2, setFileName2] = useState("");
  const [rmseValues, setRmseValues] = useState([]);
  const [testData, setTestData] = useState([]);
  const [dataPrediction, setDataPrediction] = useState([]);

  return (
    <body>
      <head>
        <style></style>
      </head>
      <header class="app-header">
        <h1>Engine Prognostics Dashboard</h1>
      </header>
      <div className="main-container">
        <Tabs>
          <TabList>
            <Tab>Training</Tab>
            <Tab disabled={!modelTrained}>Testing</Tab>
          </TabList>

          <TabPanel>
            <UploadFile
              setModelTrained={setModelTrained}
              modelTrained={modelTrained}
              data={trainData}
              setData={setTrainData}
              fileName={fileName1}
              setFileName={setFileName1}
              rmseValues={rmseValues}
              setRmseValues={setRmseValues}
            />
          </TabPanel>
          <TabPanel>
            <TestModel
              modelTrained={modelTrained}
              data={testData}
              setData={setTestData}
              dataPrediction={dataPrediction}
              setDataPrediction={setDataPrediction}
              fileName={fileName2}
              setFileName={setFileName2}
            />
          </TabPanel>
        </Tabs>
      </div>
    </body>
  );
};

export default App;
