  export async function predictMovie(input) {
    console.log("🚀 Sending to backend:", input);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    try {
      const res = await fetch("http://localhost:5000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: input }),
        signal: controller.signal,
      });

      let data;
      try {
        data = await res.json();
      } catch (e) {
        throw new Error("Invalid JSON response from backend");
      }

      if (!res.ok) {
        throw new Error(
          `Backend error (status ${res.status}): ${JSON.stringify(data)}`
        );
      }

      return data;
    } catch (e) {
      if (e.name === "AbortError") {
        throw new Error("Request timed out");
      }
      throw new Error(e.message || "Network request failed");
    } finally {
      clearTimeout(timeout);
    }
  }
