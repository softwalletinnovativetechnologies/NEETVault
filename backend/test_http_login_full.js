import http from "http";

function testHttpLogin(email, password) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ email, password });
    const options = {
      hostname: "localhost",
      port: 3000,
      path: "/api/v1/auth/login",
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": data.length,
      },
    };

    const req = http.request(options, (res) => {
      let body = "";
      res.on("data", (chunk) => (body += chunk));
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: body ? JSON.parse(body) : null,
        });
      });
    });

    req.on("error", reject);
    req.write(data);
    req.end();
  });
}

async function runHttpTests() {
  console.log("Testing HTTP Login for admin@neetvault.com...");
  const adminRes = await testHttpLogin("admin@neetvault.com", "Admin@12345");
  console.log(`Admin Status: ${adminRes.statusCode}`);
  console.log(`Admin Response:`, adminRes.body);

  console.log("\nTesting HTTP Login for teststudent@gmail.com...");
  const studentRes = await testHttpLogin("teststudent@gmail.com", "Student@123");
  console.log(`Student Status: ${studentRes.statusCode}`);
  console.log(`Student Response:`, studentRes.body);
}

runHttpTests();
