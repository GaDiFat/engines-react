import React, { useRef, useEffect, useState } from "react";
import Plot from "react-plotly.js";

const RMSEPlot = ({ rmseValues }) => {
  const plotRef = useRef(null);
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const handleResize = () => {
      if (plotRef.current) {
        forceUpdate(0);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="plot-container" ref={plotRef}>
      <Plot
        data={[
          {
            x: Array.from({ length: rmseValues.length }, (_, i) => i + 1),
            y: rmseValues,
            type: "scatter",
            mode: "lines+markers",
            marker: { color: "#27296d" },
          },
        ]}
        layout={{
          title: "RMSE Over Epochs",
          paper_bgcolor: "#a6b1e1", // Dark background color for the plot area
          plot_bgcolor: "#a6b1e1", // Dark background color for the plot itself
          font: {
            color: "#27296d", // Light text color
          },
          xaxis: {
            title: "Epoch",
            color: "#27296d", // Light color for x-axis labels
            tickcolor: "#27296d", // Light color for x-axis ticks
          },
          yaxis: {
            title: "RMSE",
            color: "#27296d", // Light color for y-axis labels
            tickcolor: "#27296d", // Light color for y-axis ticks
          },
        }}
        useResizeHandler={true} // Enable resize handler
        style={{ width: "100%", height: "100%" }} // Set width and height to 100%
        className="plot-container"
      />
    </div>
  );
};

export default RMSEPlot;
