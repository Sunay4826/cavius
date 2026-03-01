import { useState } from "react";

export default function AISuggestions({ onGenerate }) {
  const [context, setContext] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const data = await onGenerate(context);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to generate suggestions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel">
      <h2>AI Smart Suggestions</h2>
      <p className="panel-subtitle">Describe your project and get a clear step-by-step implementation plan.</p>
      <form onSubmit={handleSubmit} className="grid-form">
        <label className="input-group">
          <span>Project Context</span>
          <textarea
            rows={3}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder="Example: Build payment module and improve onboarding conversion. I need backend + frontend + testing steps."
          />
        </label>
        <button type="submit" disabled={loading}>{loading ? "Generating..." : "Generate Suggestions"}</button>
      </form>

      {error ? <p className="error-text">{error}</p> : null}

      {result ? (
        <div className="suggestions">
          <small className="provider-badge">Provider: {result.provider}</small>
          <ol>
            {result.suggestions.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ol>
        </div>
      ) : null}
    </section>
  );
}
