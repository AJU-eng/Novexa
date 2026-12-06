import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import "../src/index.css"
import { Provider } from "react-redux"
import App from './App.jsx'
import { store, persistor } from './redux/app/store.js'
import { PersistGate } from 'redux-persist/integration/react'
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <BrowserRouter>
          <App />
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar
            closeButton={false}
            toastStyle={{
              background: "#ffffff",
              color: "#111827",
              borderRadius: "16px",
              padding: 5,
              border: "1px solid #e5e7eb",
              boxShadow: "0 10px 30px rgba(0,0,0,.12)",
            }}
          />
        </BrowserRouter>
      </PersistGate>
    </Provider>
  </StrictMode>,
)
