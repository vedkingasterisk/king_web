import { useState } from "react";
import { RotateCcw, X } from "lucide-react";
import { comparisonOptions, type Project } from "../data/projectIndex";

export function ThemeComparison({ initial, close }: { initial: Project; close: () => void }) {
  const [pair, setPair] = useState([initial, comparisonOptions(initial)[0]]);
  const [split, setSplit] = useState(50);
  const [mobileSide, setMobileSide] = useState(0);

  return <section className="theme-comparison" aria-label="Compare themes">
    <div className="work-toolbar">
      <h2>Compare themes</h2>
      <button className="work-tool" onClick={close} autoFocus><X size={17} /> Exit comparison</button>
    </div>
    <div className="pair">
      {pair.map((item, i) => {
        const options = comparisonOptions(pair[1 - i]);
        return <label key={i}>
          {i === 0 ? "A" : "B"}
          <select aria-label={i === 0 ? "Theme A" : "Theme B"} value={item.url}
            onChange={event => {
              const next = options.find(project => project.url === event.target.value)!;
              setPair(pair.map((project, n) => n === i ? next : project));
              setMobileSide(i);
            }}>
            {options.map(project => <option key={project.url} value={project.url}>{project.title}</option>)}
          </select>
        </label>;
      })}
    </div>
    <div className="work-image split-view" data-side={mobileSide}>
      <img src={pair[1].screen} alt={pair[1].title} />
      <img src={pair[0].screen} alt={pair[0].title} style={{ clipPath: `inset(0 ${100-split}% 0 0)` }} />
      <div className="split-line" style={{ left: split+"%" }} aria-hidden="true"><span>‹ ›</span></div>
      <input data-guide-id="divider" type="range" min="0" max="100" value={split} aria-label="Theme divider"
        aria-valuetext={`${split}% of A, ${100-split}% of B`} onChange={e => setSplit(e.currentTarget.valueAsNumber)} />
    </div>
    <div className="work-toolbar">
      <div className="pair-buttons">
        {["A","B"].map((side, i) => <button data-guide-id="side" key={side} className="work-tool" aria-label={"Show " + side + " in full"}
          data-mobile-active={mobileSide===i} data-full={split===(i===0 ? 100 : 0)}
          onClick={() => {setSplit(i===0 ? 100 : 0); setMobileSide(i);}}>{side}</button>)}
      </div>
      <button className="work-tool reset-split" onClick={() => setSplit(50)}><RotateCcw size={16} /> Reset to 50%</button>
      <span className="mobile-compare" role="status">{pair[mobileSide].title}</span>
    </div>
  </section>;
}
