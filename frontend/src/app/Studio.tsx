import { useRef, useState } from "react";
import {
  ArrowRight,
  Box,
  Check,
  ChevronRight,
  Crosshair,
  FileUp,
  Focus,
  Layers3,
  Minus,
  Network,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import {
  analyzeDiagram,
  getArViewerUrl,
  loadStoredContract,
  saveContract,
  type GraphContract,
} from "./lib/api";
import "./studio.css";

const labels = [
  "Input tokens",
  "Embeddings",
  "Position signals",
  "Encoder",
  "Attention",
  "Decoder",
  "Output tokens",
];
const demo: GraphContract = {
  nodes: labels.map((label, i) => ({
    id: String(i),
    label,
    type: [0, 2, 6].includes(i) ? "data" : i === 4 ? "process" : "component",
    x: Math.cos(i) * 1.5,
    y: Math.sin(i) * 1.5,
    z: i / 4,
  })),
  edges: [
    [0, 1, "feed"],
    [1, 3, "feed"],
    [2, 3, "inform"],
    [3, 4, "provides context for"],
    [4, 5, "guides"],
    [5, 6, "generates"],
  ].map(([a, b, c]) => ({ from: String(a), to: String(b), label: String(c) })),
  explanation: "A simplified encoder–decoder Transformer.",
  quiz: [
    {
      q: "Which component generates output tokens?",
      options: ["Embeddings", "Encoder", "Decoder"],
      answer: 2,
    },
  ],
};
const relation = (s: string) => s.replaceAll("_", " ");
export function Studio() {
  const [graph, setGraph] = useState<GraphContract>(
    () => loadStoredContract() ?? demo,
  );
  const [title, setTitle] = useState(() =>
    loadStoredContract() ? "Saved diagram" : "Transformer architecture",
  );
  const [current, select] = useState("3"),
    [query, search] = useState(""),
    [zoom, scale] = useState(1);
  const [busy, loading] = useState(false),
    [error, report] = useState(""),
    [drag, hover] = useState(false);
  const [mode, setMode] = useState("Explore"),
    [question, setQuestion] = useState(0),
    [answer, setAnswer] = useState<number | null>(null);
  const file = useRef<HTMLInputElement>(null),
    lock = useRef(false);
  const active = graph.nodes.find((n) => n.id === current) ?? graph.nodes[0];
  const edges = graph.edges.filter(
    (e) => e.from === active?.id || e.to === active?.id,
  );
  const linked = Array.from(
    new Set(edges.map((e) => (e.from === active.id ? e.to : e.from))),
  );
  const visible = [
    active,
    ...linked.map((id) => graph.nodes.find((n) => n.id === id)).filter(Boolean),
  ]
    .filter(Boolean)
    .slice(0, 9);
  const pts = visible.map((_, i) =>
    i === 0
      ? [50, 50]
      : [
          50 +
            32 *
              Math.cos(
                ((i - 1) * 2 * Math.PI) / Math.max(1, visible.length - 1) -
                  0.67,
              ),
          50 +
            31 *
              Math.sin(
                ((i - 1) * 2 * Math.PI) / Math.max(1, visible.length - 1) -
                  0.67,
              ),
        ],
  );
  const quiz = graph.quiz?.[question];
  function open(g: GraphContract, name: string) {
    saveContract(g);
    setGraph(g);
    setTitle(name);
    select(g === demo ? "3" : g.nodes[0]?.id);
    search("");
    scale(1);
    setQuestion(0);
    setAnswer(null);
    setMode("Explore");
    report("");
  }
  async function upload(f?: File) {
    if (!f || lock.current) return;
    if (!/\.(pdf|png|jpe?g)$/i.test(f.name) || f.size > 4 * 1024 * 1024) {
      report("Choose a PNG, JPEG or PDF under 4 MB.");
      return;
    }
    lock.current = true;
    loading(true);
    report("");
    try {
      const g = await analyzeDiagram(f);
      open(g, f.name);
    } catch (e) {
      report(
        e instanceof Error ? e.message : "Upload failed. Please try again.",
      );
    } finally {
      loading(false);
      lock.current = false;
      if (file.current) file.current.value = "";
    }
  }
  return (
    <main className="studio">
      <header>
        <div className="brand">
          <span>
            <Layers3 size={22} />
          </span>
          ArchViz<b>XR</b>
        </div>
        <span className="studio-name">Diagram studio</span>
        <button disabled={busy} onClick={() => file.current?.click()}>
          <FileUp size={16} /> Upload diagram
        </button>
      </header>
      <section className="intro">
        <div>
          <h1>
            Diagram studio<span>.</span>
          </h1>
          <p>Explore a diagram one concept at a time.</p>
        </div>
        <button
          className="quiet"
          disabled={busy}
          onClick={() => open(demo, "Transformer architecture")}
        >
          Load example <ArrowRight size={15} />
        </button>
      </section>
      <input
        ref={file}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        hidden
        onChange={(e) => upload(e.target.files?.[0])}
      />
      <section
        className={"work " + (drag ? "drag" : "")}
        onDragOver={(e) => {
          e.preventDefault();
          hover(true);
        }}
        onDragLeave={() => hover(false)}
        onDrop={(e) => {
          e.preventDefault();
          hover(false);
          upload(e.dataTransfer.files[0]);
        }}
      >
        <div className="board-head">
          <div>
            <Network size={19} />
            <strong>{title}</strong>
          </div>
          <div className="tabs">
            {["Explore", "Quiz"].map((m) => (
              <button
                key={m}
                aria-pressed={m === mode}
                onClick={() => setMode(m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
        {(busy || error || drag) && (
          <p className="notice" role="status">
            {busy
              ? "Reading your diagram and extracting relationships…"
              : drag
                ? "Drop your diagram here"
                : error}
          </p>
        )}
        <div className="work-body">
          <aside>
            <h2>
              Concepts <small>{graph.nodes.length}</small>
            </h2>
            <label>
              <Search size={15} />
              <input
                aria-label="Search concepts"
                placeholder="Find a concept"
                value={query}
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <div className="node-list">
              {graph.nodes
                .filter((n) =>
                  n.label.toLowerCase().includes(query.toLowerCase()),
                )
                .map((n) => (
                  <button
                    key={n.id}
                    aria-pressed={n.id === active?.id}
                    onClick={() => {
                      select(n.id);
                      setMode("Explore");
                    }}
                  >
                    <i className={n.type} />
                    {n.label}
                  </button>
                ))}
              {!graph.nodes.some((n) =>
                n.label.toLowerCase().includes(query.toLowerCase()),
              ) && <p>No matching concepts.</p>}
            </div>
          </aside>
          <section className="canvas" aria-label="Concept map">
            {mode === "Explore" ? (
              <>
                <div className="canvas-label">
                  <Crosshair size={14} /> Focus map
                </div>
                <div className="viewport">
                  <div
                    className="plane"
                    style={{ transform: "scale(" + zoom + ")" }}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      {pts.slice(1).map(([x, y], i) => (
                        <line key={i} x1="50" y1="50" x2={x} y2={y} />
                      ))}
                    </svg>
                    {visible.map(
                      (n, i) =>
                        n && (
                          <button
                            key={n.id}
                            className={
                              "map-node " + (i === 0 ? "selected" : "")
                            }
                            style={{
                              left: pts[i][0] + "%",
                              top: pts[i][1] + "%",
                            }}
                            onClick={() => select(n.id)}
                          >
                            <i className={n.type} />
                            {n.label}
                          </button>
                        ),
                    )}
                  </div>
                </div>
                <div className="canvas-foot">
                  <span>{graph.edges.length} relationships</span>
                  <div>
                    <button
                      aria-label="Zoom out"
                      disabled={zoom <= 0.8}
                      onClick={() => scale(Math.max(0.8, zoom - 0.2))}
                    >
                      <Minus size={15} />
                    </button>
                    <button aria-label="Reset zoom" onClick={() => scale(1)}>
                      <Focus size={16} />
                    </button>
                    <button
                      aria-label="Zoom in"
                      disabled={zoom >= 1.6}
                      onClick={() => scale(Math.min(1.6, zoom + 0.2))}
                    >
                      <Plus size={15} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="quiz-card">
                <Sparkles />
                <h2>Knowledge check</h2>
                {quiz ? (
                  <>
                    <p>
                      Question {question + 1} of {graph.quiz?.length}
                    </p>
                    <h3>{quiz.q}</h3>
                    {quiz.options.map((o, i) => (
                      <button
                        key={i}
                        disabled={answer !== null}
                        onClick={() => setAnswer(i)}
                      >
                        {o}
                        {answer !== null && i === quiz.answer && (
                          <Check size={15} />
                        )}
                      </button>
                    ))}
                    {answer !== null && (
                      <>
                        <p role="status">
                          {answer === quiz.answer
                            ? "Correct."
                            : "Answer: " + quiz.options[quiz.answer]}
                        </p>
                        <button
                          onClick={() => {
                            setQuestion(
                              (question + 1) % (graph.quiz?.length || 1),
                            );
                            setAnswer(null);
                          }}
                        >
                          {question + 1 === (graph.quiz?.length || 1)
                            ? "Restart quiz"
                            : "Next question"}{" "}
                          <ArrowRight size={15} />
                        </button>
                      </>
                    )}
                  </>
                ) : (
                  <p>No quiz was generated for this graph.</p>
                )}
              </div>
            )}
          </section>
          <section className="inspector">
            <h2>Concept details</h2>
            <span className="type">{active?.type}</span>
            <h3>{active?.label || "Empty graph"}</h3>
            <h4>Connections</h4>
            {edges.map((e, i) => {
              const outgoing = e.from === active.id;
              const other = graph.nodes.find(
                (n) => n.id === (outgoing ? e.to : e.from),
              );
              return (
                other && (
                  <button
                    key={i}
                    onClick={() => {
                      select(other.id);
                      setMode("Explore");
                    }}
                  >
                    <span>
                      <small>
                        {outgoing ? "Outgoing" : "Incoming"} ·{" "}
                        {relation(e.label)}
                      </small>
                      {other.label}
                    </span>
                    <ChevronRight size={14} />
                  </button>
                )
              );
            })}
            {!edges.length && <p>No extracted relationships.</p>}
            <a href={getArViewerUrl()} onClick={() => saveContract(graph)}>
              <Box size={16} /> Open 3D viewer <ArrowRight size={14} />
            </a>
          </section>
        </div>
      </section>
      <footer>
        <span>
          <i /> Diagram workspace
        </span>
        PNG · JPEG · PDF
      </footer>
    </main>
  );
}
