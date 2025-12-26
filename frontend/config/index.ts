export const BACKEND_URL =
  process.env.NODE_ENV === "production"
    ? "https://sip-n-share.azurewebsites.net"
    : "http://localhost:7071";
export const MOCK_API_URL =
  process.env.NODE_ENV === "production"
    ? "https://frontend-229254591976.europe-west1.run.app/api"
    : "http://localhost:3000/api";
export const APP_NAME = "Sip 'n Share";
