import React, { useRef, useEffect, useState } from "react";
import Plot from "react-plotly.js";

const XYPlot = ({ x, y, x_string, y_string, color, title, text }) => {
  const plotRef = useRef(null);
  const [, forceUpdate] = useState(0);
  const formattedText = text.map((e) => "Engine ID: " + e);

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
    <div className="plot-container" class="col-lg-6 col-sm-12" ref={plotRef}>
      <Plot
        data={[
          {
            x: x,
            y: y,
            type: "scatter",
            mode: "markers",
            marker: {
              color: color,
              colorscale: "Blackbody", // Set the colorscale
              showscale: true, // Show the color scale
              colorbar: {
                title: "Time To Failure (cycles)", // Title of the colorbar
              },
            },
            text: formattedText,
          },
        ]}
        layout={{
          title: title,
          paper_bgcolor: "#a6b1e1", // Dark background color for the plot area
          plot_bgcolor: "#a6b1e1", // Dark background color for the plot itself
          font: {
            color: "#27296d", // Light text color
          },
          xaxis: {
            title: x_string,
            color: "#27296d", // Light color for x-axis labels
            tickcolor: "#27296d", // Light color for x-axis ticks
          },
          yaxis: {
            title: y_string,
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

export default XYPlot;
