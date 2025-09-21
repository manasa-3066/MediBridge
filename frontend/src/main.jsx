
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/globals.css";



// Make sure your index.html has <div id="root"></div>
const root = ReactDOM.createRoot(document.getElementById("root"));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
