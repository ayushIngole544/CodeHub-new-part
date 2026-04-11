import { exec } from "child_process";
import fs from "fs";

export const runCode = (
  code: string,
  language: string,
  input: string
): Promise<{ output: string; error: string | null }> => {
  return new Promise((resolve) => {
    let command = "";

    try {
      // 🔹 PYTHON
      if (language === "python") {
        command = `python -c "${code}"`;
      }

      // 🔹 JAVASCRIPT
      else if (language === "javascript") {
        command = `node -e "${code}"`;
      }

      // 🔹 C++
      else if (language === "cpp") {
        fs.writeFileSync("temp.cpp", code);
        command = `g++ temp.cpp -o temp && ./temp`;
      }

      // 🔹 C
      else if (language === "c") {
        fs.writeFileSync("temp.c", code);
        command = `gcc temp.c -o temp && ./temp`;
      }

      // 🔹 JAVA
      else if (language === "java") {
        fs.writeFileSync("Main.java", code);
        command = `javac Main.java && java Main`;
      }

      else {
        return resolve({
          output: "",
          error: "Unsupported language",
        });
      }

      const process = exec(command, { timeout: 2000 }, (error, stdout, stderr) => {
        // 🔴 TIME LIMIT
        if (error && (error as any).killed) {
          return resolve({
            output: "",
            error: "TIME_LIMIT_EXCEEDED",
          });
        }

        // 🔴 Runtime Error
        if (error) {
          return resolve({
            output: "",
            error: stderr || error.message,
          });
        }

        resolve({
          output: stdout,
          error: null,
        });
      });

      // 🔹 Pass input
      if (process.stdin) {
        process.stdin.write(input);
        process.stdin.end();
      }
    } catch (err: any) {
      resolve({
        output: "",
        error: err.message,
      });
    }
  });
};