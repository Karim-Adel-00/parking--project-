import React from "react";

const spinnerStyle = {
  display: "inline-block",
  width: "40px",
  height: "40px",
  border: "4px solid #ccc",
  borderTop: "4px solid #007bff",
  borderRadius: "50%",
  animation: "spin 1s linear infinite",
};

function Spinner() {
  return <div style={spinnerStyle} />;
}

export default Spinner;
