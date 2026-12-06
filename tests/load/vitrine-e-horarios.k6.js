import http from "k6/http";
import { check, sleep } from "k6";

const BASE_URL = __ENV.STAGING_URL || "https://horacertaapp-staging.vercel.app";

if (BASE_URL.includes("horacertaapp.vercel.app")) {
  throw new Error("Teste de carga permitido somente no ambiente de staging.");
}

export const options = {
  stages: [
    { duration: "20s", target: 10 },
    { duration: "40s", target: 25 },
    { duration: "20s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<800"],
  },
};

export default function () {
  const home = http.get(`${BASE_URL}/`);
  check(home, {
    "home responde 200": (r) => r.status === 200,
  });

  const health = http.get(`${BASE_URL}/api/health`);
  check(health, {
    "health responde 200": (r) => r.status === 200,
  });

  if (__ENV.STUDIO_ID) {
    const studio = http.get(`${BASE_URL}/espaco/${__ENV.STUDIO_ID}`);
    check(studio, {
      "espaco responde 200": (r) => r.status === 200,
    });
  }

  sleep(1);
}
