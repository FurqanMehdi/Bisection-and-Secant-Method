import React, { useState } from "react";
import { parse } from "mathjs";
import "bootstrap/dist/css/bootstrap.min.css";

export default function Project() {
  const [method, setMethod] = useState("");
  const [funcStr, setFuncStr] = useState("");
  const [x0, setX0] = useState("");
  const [x1, setX1] = useState("");
  const [steps, setSteps] = useState([]);
  const [result, setResult] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    let f;
    try {
      const expr = parse(funcStr);
      f = (x) => expr.evaluate({ x });
      f(1); // test
    } catch (error) {
      setSteps(["Invalid function format."]);
      setResult("");
      return;
    }

    let s = [];
    let root = null;
    const tol = 1e-6;
    const maxIter = 100;

    if (method === "bisection") {
      let a = parseFloat(x0);
      let b = parseFloat(x1);

      if (f(a) * f(b) > 0) {
        setSteps(["Function has same sign at endpoints."]);
        setResult("");
        return;
      }

      let iter = 0;
      while (iter < maxIter) {
        let c = (a + b) / 2;
        s.push(`Iter ${iter + 1}: a=${a}, b=${b}, c=${c}, f(c)=${f(c)}`);

        if (Math.abs(f(c)) < tol) {
          root = c;
          break;
        }

        if (f(a) * f(c) < 0) b = c;
        else a = c;

        iter++;
      }
      root = root ?? (a + b) / 2;
    } else if (method === "secant") {
      let x_prev = parseFloat(x0);
      let x_curr = parseFloat(x1);
      let iter = 0;

      while (iter < maxIter) {
        const f0 = f(x_prev);
        const f1 = f(x_curr);

        if (f1 - f0 === 0) break;

        const x_next = x_curr - f1 * (x_curr - x_prev) / (f1 - f0);
        s.push(`Iter ${iter + 1}: x0=${x_prev}, x1=${x_curr}, x2=${x_next}, f(x2)=${f(x_next)}`);

        if (Math.abs(x_next - x_curr) < tol) {
          root = x_next;
          break;
        }

        x_prev = x_curr;
        x_curr = x_next;
        iter++;
      }
      root = root ?? x_curr;
    }

    setSteps(s);
    setResult(`Root: ${root}`);
  };

  return (
    <div className="container py-5">
      <h1 className="text-center mb-4">Numerical Methods Solver</h1>
      <div className="card p-4 shadow-sm">
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Select Method</label>
            <select
              className="form-select"
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              required
            >
              <option value="">Choose...</option>
              <option value="bisection">Bisection Method</option>
              <option value="secant">Secant Method</option>
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Function f(x)</label>
            <input
              type="text"
              className="form-control"
              value={funcStr}
              onChange={(e) => setFuncStr(e.target.value)}
              placeholder="e.g. x^2 - 4"
              required
            />
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">X₀</label>
              <input
                type="number"
                className="form-control"
                value={x0}
                onChange={(e) => setX0(e.target.value)}
                required
              />
            </div>
            <div className="col-md-6 mb-3">
              <label className="form-label">X₁</label>
              <input
                type="number"
                className="form-control"
                value={x1}
                onChange={(e) => setX1(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary">Solve</button>
        </form>
      </div>

      <div className="mt-5">
        <h3>Steps:</h3>
        <pre className="bg-white p-3 rounded shadow-sm">{steps.join("\n")}</pre>
      </div>

      <div className="mt-3">
        <h4>Final Result:</h4>
        <p className="fs-5">{result}</p>
      </div>
    </div>
  );
}
