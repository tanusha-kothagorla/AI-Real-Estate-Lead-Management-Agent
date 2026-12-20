import { useEffect, useRef, useState } from "react";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");
const starters = [
  "Find 2-bedroom apartments in Hyderabad under 90 lakh.",
  "Show me villas in Bengaluru with a budget of 1.5 crore.",
  "What details do you need to register me as a property lead?"
];

export default function App() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! I’m HomeMatch. Tell me your preferred location, budget, and property type, and I’ll look for matching properties. I can also help register your interest and arrange a property visit." }
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [apiStatus, setApiStatus] = useState("checking");
  const [properties, setProperties] = useState([]);
  const endRef = useRef(null);

  useEffect(() => {
    fetch(`${API}/api/health`)
      .then(response => { if (!response.ok) throw new Error("API unavailable"); return response.json(); })
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
    fetch(`${API}/api/properties`)
      .then(response => response.json())
      .then(data => setProperties(data.properties || []))
      .catch(() => setProperties([]));
  }, []);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, busy]);

  async function sendMessage(event) {
    event?.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setInput("");
    setBusy(true);
    try {
      const response = await fetch(`${API}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-20) })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The agent could not complete the request.");
      const toolSummary = (data.toolEvents || []).map(event => {
        if (event.tool === "search_properties") return `Property search completed (${event.result?.count ?? 0} matches).`;
        if (event.tool === "create_lead" && event.result?.success) return `Lead saved (ID ${event.result.lead_id}).`;
        if (event.tool === "schedule_property_visit" && event.result?.success) return `Visit scheduled (ID ${event.result.visit_id}).`;
        return "A database action was attempted.";
      });
      setMessages([...nextMessages, { role: "assistant", content: data.reply || "I couldn't prepare a response.", toolSummary }]);
      if ((data.toolEvents || []).some(event => event.tool === "search_properties")) {
        const refreshed = await fetch(`${API}/api/properties`).then(r => r.json()).catch(() => ({ properties: [] }));
        setProperties(refreshed.properties || []);
      }
    } catch (error) {
      setMessages([...nextMessages, { role: "assistant", content: `I couldn't reach the agent: ${error.message}` }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark">H</span><span><strong>HomeMatch</strong><small>REAL ESTATE ASSISTANT</small></span></a>
        <span className={`connection ${apiStatus}`}><i />{apiStatus === "online" ? "Agent API connected" : apiStatus === "offline" ? "API offline" : "Connecting"}</span>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <span className="eyebrow">A SMARTER WAY TO FIND YOUR PLACE</span>
          <h1>Find a place that feels like <em>home.</em></h1>
          <p>Share your budget, preferred location, and must-haves. Your AI assistant can search properties, save your enquiry, and help arrange a visit.</p>
          <div className="hero-pills"><span>Property discovery</span><span>Lead management</span><span>Visit scheduling</span></div>
        </div>
        <div className="hero-art" aria-label="Stylized house illustration">
          <div className="sun" /><div className="house"><div className="roof" /><div className="house-body"><div className="window left" /><div className="door" /><div className="window right" /></div></div>
          <div className="plant plant-one" /><div className="plant plant-two" />
        </div>
      </section>

      <section className="workspace">
        <div className="chat-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR PROPERTY CONCIERGE</span><h2>Let’s find your match</h2></div><span className="sparkle">✦</span></div>
          <div className="messages">
            {messages.map((message, index) => (
              <div className={`message-row ${message.role}`} key={index}>
                {message.role === "assistant" && <div className="avatar">H</div>}
                <div className="message-bubble">
                  <p>{message.content}</p>
                  {message.toolSummary?.length > 0 && <div className="tool-summary">{message.toolSummary.map((summary, i) => <span key={i}>✓ {summary}</span>)}</div>}
                </div>
              </div>
            ))}
            {busy && <div className="message-row assistant"><div className="avatar">H</div><div className="message-bubble typing">HomeMatch is thinking<span>···</span></div></div>}
            <div ref={endRef} />
          </div>
          {messages.length < 3 && <div className="suggestions"><span>TRY ASKING</span>{starters.map(prompt => <button type="button" key={prompt} onClick={() => setInput(prompt)}>{prompt} <b>↗</b></button>)}</div>}
          <form className="composer" onSubmit={sendMessage}>
            <input value={input} onChange={event => setInput(event.target.value)} placeholder="Tell me what kind of property you’re looking for…" maxLength={1500} aria-label="Message HomeMatch" />
            <button type="submit" disabled={busy || !input.trim()} aria-label="Send message">➜</button>
          </form>
          <p className="privacy-note">Please use test details in this demo. Avoid sharing sensitive personal information.</p>
        </div>

        <aside className="side-panel">
          <div className="side-title"><div><span className="eyebrow">PROPERTY CATALOGUE</span><h2>Available homes</h2></div><span className="count">{properties.length}</span></div>
          <p className="side-intro">A sample of the properties the assistant can search.</p>
          <div className="property-list">
            {properties.slice(0, 5).map(property => (
              <article className="property-card" key={property.id}>
                <div className={`property-thumb thumb-${property.id % 4}`}><span>{property.property_type}</span><b>{String(property.id).padStart(2, "0")}</b></div>
                <div className="property-info"><strong>{property.title}</strong><span>{property.locality}, {property.city}</span><div><b>₹{Number(property.price).toLocaleString("en-IN")}</b><small>{property.bedrooms} bed · {Number(property.area_sqft).toLocaleString("en-IN")} sq.ft.</small></div></div>
              </article>
            ))}
            {properties.length === 0 && <p className="empty-state">Property examples will appear when the database is connected.</p>}
          </div>
          <div className="side-footer"><span>✦</span> Tell the assistant your requirements to get tailored matches.</div>
        </aside>
      </section>
      <footer className="footer">HOMEMATCH · AI PROPERTY DISCOVERY DEMO <span>Property information is fictional sample data.</span></footer>
    </main>
  );
}
