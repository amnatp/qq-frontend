import React from "react";

const spinnerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  height: "100%",
};

const imgStyle = {
  width: 64,
  height: 64,
  animation: "spin 1s linear infinite",
};

const styleSheet = `@keyframes spin { 100% { transform: rotate(360deg); } }`;

const LoadingSpinner = () => (
  <div style={spinnerStyle}>
    <style>{styleSheet}</style>
    <img
      src="/WICEGUY%20SKATEBOARD.png"
      alt="Loading..."
      style={imgStyle}
    />
  </div>
);

export default LoadingSpinner;
