import http from "http";

function verifyEndpoint(token, path) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: 3000,
      path: path,
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
      },
    };

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          body: body ? JSON.parse(body) : null,
        });
      });
    });

    req.on("error", reject);
    req.end();
  });
}

async function runVerification() {
  console.log("=== FINAL VERIFICATION FOR BOTH ACCOUNTS ===");

  // 1. Admin Login & Dashboard
  console.log("\n[Admin Account: admin@neetvault.com]");
  const adminLogin = await new Promise((resolve, reject) => {
    const data = JSON.stringify({ email: "admin@neetvault.com", password: "Admin@12345" });
    const req = http.request({ hostname: "localhost", port: 3000, path: "/api/v1/auth/login", method: "POST", headers: { "Content-Type": "application/json", "Content-Length": data.length } }, (res) => {
      let body = "";
      res.on("data", c => body += c);
      res.on("end", () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
    });
    req.write(data);
    req.end();
  });

  console.log(`- Login HTTP Status: ${adminLogin.statusCode} (Expected: 200)`);
  console.log(`- Role: ${adminLogin.body?.data?.user?.role} (Expected: admin)`);
  console.log(`- Access Token Generated: ${!!adminLogin.body?.data?.accessToken}`);

  const adminProfile = await verifyEndpoint(adminLogin.body.data.accessToken, "/api/v1/auth/me");
  console.log(`- Profile API Status (/api/v1/auth/me): ${adminProfile.statusCode} (Expected: 200)`);
  console.log(`- Profile Data Role: ${adminProfile.body?.data?.role}`);

  // 2. Student Login & Dashboard
  console.log("\n[Student Account: teststudent@gmail.com]");
  const studentLogin = await new Promise((resolve, reject) => {
    const data = JSON.stringify({ email: "teststudent@gmail.com", password: "Student@123" });
    const req = http.request({ hostname: "localhost", port: 3000, path: "/api/v1/auth/login", method: "POST", headers: { "Content-Type": "application/json", "Content-Length": data.length } }, (res) => {
      let body = "";
      res.on("data", c => body += c);
      res.on("end", () => resolve({ statusCode: res.statusCode, body: JSON.parse(body) }));
    });
    req.write(data);
    req.end();
  });

  console.log(`- Login HTTP Status: ${studentLogin.statusCode} (Expected: 200)`);
  console.log(`- Role: ${studentLogin.body?.data?.user?.role} (Expected: student)`);
  console.log(`- Access Token Generated: ${!!studentLogin.body?.data?.accessToken}`);

  const studentProfile = await verifyEndpoint(studentLogin.body.data.accessToken, "/api/v1/auth/me");
  console.log(`- Profile API Status (/api/v1/auth/me): ${studentProfile.statusCode} (Expected: 200)`);
  console.log(`- Profile Data Role: ${studentProfile.body?.data?.role}`);

  const studentDashboard = await verifyEndpoint(studentLogin.body.data.accessToken, "/api/v1/dashboard");
  console.log(`- Student Dashboard API Status (/api/v1/dashboard): ${studentDashboard.statusCode} (Expected: 200)`);
}

runVerification();
