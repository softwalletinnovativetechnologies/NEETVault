import http from "http";

function testEndpoint(path) {
  return new RegExp("http://localhost:8004" + path).exec || true; // just structure
  http.get(`http://localhost:8004${path}`, (res) => {
    let data = "";
    res.on("data", chunk => data += chunk);
    res.on("end", () => {
      console.log(`GET ${path} Status:`, res.statusCode);
      try {
        const json = JSON.parse(data);
        console.log(`GET ${path} Response data summary:`, JSON.stringify(json, null, 2).substring(0, 500) + "...");
      } catch (e) {
        console.log(`GET ${path} Raw response:`, data.substring(0, 300));
      }
    });
  }).on("error", err => {
    console.error(`Error calling ${path}:`, err.message);
  });
}

console.log("Testing live endpoints on port 8004...");
http.get(`http://localhost:8004/api/v1/current-affairs/categories`, (res) => {
  let data = "";
  res.on("data", chunk => data += chunk);
  res.on("end", () => {
    console.log("GET /api/v1/current-affairs/categories Status:", res.statusCode);
    console.log("Response:", data);
  });
});

setTimeout(() => {
  http.get(`http://localhost:8004/api/v1/current-affairs?limit=5`, (res) => {
    let data = "";
    res.on("data", chunk => data += chunk);
    res.on("end", () => {
      console.log("GET /api/v1/current-affairs Status:", res.statusCode);
      console.log("Response (first 500 chars):", data.substring(0, 500));
    });
  });
}, 1000);
