import http from "http";

const data = JSON.stringify({
  email: "testadmin@neetvault.com",
  password: "password123"
});

const req = http.request({
  hostname: "localhost",
  port: 3000,
  path: "/api/v1/auth/login",
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Content-Length": data.length
  }
}, (res) => {
  let responseBody = "";
  res.on("data", chunk => responseBody += chunk);
  res.on("end", () => {
    console.log("LOGIN Status:", res.statusCode);
    console.log("LOGIN Response:", responseBody);
  });
});

req.on("error", (e) => {
  console.error("Login request error:", e.message);
});

req.write(data);
req.end();
