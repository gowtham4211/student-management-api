const http = require("http");
const url = require("url");

const port = 3010;

let students = [];

const sendResponse = (res, statusCode, data) => {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
};


const validateStudent = (student) => {
  const { name, email, course, year } = student;

  if (!name || !email || !course || !year) {
    return "All fields are required";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return "Invalid email format";
  }

  if (year < 1 || year > 4) {
    return "Year must be between 1 and 4";
  }

  return null;
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;


  if (req.method === "GET" && path === "/students") {
    return sendResponse(res, 200, {
      success: true,
      data: students,
    });
  }

  
  if (req.method === "GET" && path.startsWith("/students/")) {
    const id = path.split("/")[2];
    const student = students.find((s) => s.id === id);

    if (!student) {
      return sendResponse(res, 404, {
        success: false,
        message: "Student not found",
      });
    }

    return sendResponse(res, 200, {
      success: true,
      data: student,
    });
  }

  
  if (req.method === "POST" && path === "/students") {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const data = JSON.parse(body);

        const error = validateStudent(data);
        if (error) {
          return sendResponse(res, 400, {
            success: false,
            message: error,
          });
        }

        const newStudent = {
          id: Date.now().toString(),
          ...data,
        };

        students.push(newStudent);

        return sendResponse(res, 201, {
          success: true,
          data: newStudent,
        });

      } catch (err) {
        return sendResponse(res, 400, {
          success: false,
          message: "Invalid JSON format",
        });
      }
    });

    return;
  }

  
  if (req.method === "PUT" && path.startsWith("/students/")) {
    const id = path.split("/")[2];
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;
    });

    req.on("end", () => {
      try {
        const data = JSON.parse(body);

        const error = validateStudent(data);
        if (error) {
          return sendResponse(res, 400, {
            success: false,
            message: error,
          });
        }

        const index = students.findIndex((s) => s.id === id);

        if (index === -1) {
          return sendResponse(res, 404, {
            success: false,
            message: "Student not found",
          });
        }

        students[index] = { ...students[index], ...data };

        return sendResponse(res, 200, {
          success: true,
          data: students[index],
        });

      } catch (err) {
        return sendResponse(res, 400, {
          success: false,
          message: "Invalid JSON format",
        });
      }
    });

    return;
  }


  if (req.method === "DELETE" && path.startsWith("/students/")) {
    const id = path.split("/")[2];

    const index = students.findIndex((s) => s.id === id);

    if (index === -1) {
      return sendResponse(res, 404, {
        success: false,
        message: "Student not found",
      });
    }

    students.splice(index, 1);

    return sendResponse(res, 200, {
      success: true,
      message: "Deleted successfully",
    });
  }

  
  return sendResponse(res, 404, {
    success: false,
    message: "Route not found",
  });
});

server.listen(port, () => {
  console.log(`Server running on port ${port}`);
});