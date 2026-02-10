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
  animation: "skate 1.2s ease-in-out infinite",
  willChange: "transform",
};

const styleSheet = `@keyframes skate {
  0% { transform: translateX(-18px); }
  50% { transform: translateX(18px); }
  100% { transform: translateX(-18px); }
}`;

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
