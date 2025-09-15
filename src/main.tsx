import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app";
import { PhysiologicalSyncProvider } from "./components/PhysiologicalSyncContext";
import { BrowserRouter } from "react-router-dom";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <PhysiologicalSyncProvider>
        <App />
      </PhysiologicalSyncProvider>
    </BrowserRouter>
  </React.StrictMode>
);
