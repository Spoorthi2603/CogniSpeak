import React from "react"
import ReactDOM from "react-dom/client"
import { BrowserRouter } from "react-router-dom"
import { XPProvider } from "./components/XPToast"
import App from "./App.jsx"
import "./index.css"

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <XPProvider>
        <App />
      </XPProvider>
    </BrowserRouter>
  </React.StrictMode>
)

