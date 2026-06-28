import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ConfigProvider, theme } from "antd";
import zhCN from "antd/locale/zh_CN";
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: "#0066FF",
          colorInfo: "#00D4FF",
          colorSuccess: "#00C896",
          colorWarning: "#FF8800",
          colorError: "#FF4D4F",
          colorBgBase: "#0A0E1A",
          colorTextBase: "#E6EAF2",
          colorBorder: "#1F2740",
          borderRadius: 6,
          fontFamily: '"Inter", system-ui, sans-serif',
        },
        components: {
          Button: {
            colorPrimary: "#0066FF",
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
);
