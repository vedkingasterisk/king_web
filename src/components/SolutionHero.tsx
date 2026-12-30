import { ArrowDown, ArrowUpRight, Check, CircleDollarSign, PhoneOutgoing } from "lucide-react";
import { destinations, rateCall, type Carrier, type Destination, type Rule } from "../data/solutionExamples";

type Copy = {
  label: string;
  title: string;
  lead: string;
  action: string;
  secondary?: string;
};

export function HeroCopy({ label, title, lead, action, secondary = "Request a demo" }: Copy) {
  return (
    <div className="solution-copy">
      <span className="eyebrow">{label}</span>
      <h1>{title}</h1>
      <p className="lead">{lead}</p>
      <div className="actions">
        <a data-guide-id="try" href="#try" className="action">
          {action}
          <ArrowDown size={17} />
        </a>
        <a href="/#submit-request" className="text-link">
          {secondary}
          <ArrowUpRight size={17} />
        </a>
      </div>
    </div>
  );
}

export function VoiceWave() {
  return (
    <div className="voice-wave" aria-hidden="true">
      {Array.from({ length: 54 }, (_, i) => (
        <i
          key={i}
          style={{
            height: 10 + 72 * Math.pow(Math.sin(i * 0.23), 2) * (0.55 + 0.45 * Math.cos(i * 1.54)) + "%",
            animationDelay: -0.11 * i + "s",
          }}
        />
      ))}
    </div>
  );
}

export function ProductBlueprint() {
  return (
    <svg className="product-blueprint" viewBox="0 0 500 340" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="blueprint-glass" x2="1" y2="1">
          <stop stopColor="#70e3ff" stopOpacity=".45" />
          <stop offset="1" stopColor="#145598" stopOpacity=".84" />
        </linearGradient>
        <path
          id="blueprint-plane"
          d="M60 90 242 14Q250 11 258 14L440 90Q448 94 440 98L258 174Q250 177 242 174L60 98Q52 94 60 90Z"
        />
      </defs>
      <g stroke="#8bdbff" strokeOpacity=".65" strokeDasharray="4 5">
        <path d="M56 55V277M444 55V277M250 0V340M15 75 486 272M15 272 486 75" />
      </g>
      {[2, 1, 0].map((level) => (
        <g key={level} transform={`translate(0 ${level * 70})`}>
          <g className="blueprint-layer" style={{ animationDelay: level * -0.54 + "s" }}>
            <use href="#blueprint-plane" y="8" fill="#0b376b" stroke="#66caff" />
            <use
              href="#blueprint-plane"
              fill={level ? "url(#blueprint-glass)" : "#e4f6ff"}
              stroke="#9ee9ff"
              strokeWidth="2"
            />
            {level === 0 ? (
              <g transform="matrix(1 .42 -1 .42 250 21)">
                <rect width="174" height="174" rx="9" fill="#fff" />
                <rect width="174" height="28" rx="6" fill="#144778" />
                {[10, 23, 36].map((x) => (
                  <circle key={x} cx={x} cy="14" r="4" fill="#ff9c3d" />
                ))}
                <rect x="8" y="35" width="34" height="130" rx="4" fill="#99c9ed" />
                <rect x="49" y="35" width="117" height="70" rx="5" fill="#d8efff" />
                <path d="M58 84 85 62 107 74 132 50 152 57" stroke="#126bc4" strokeWidth="5" />
                {[0, 1, 2].map((i) => (
                  <rect
                    key={i}
                    x={49 + 41 * i}
                    y="114"
                    width="35"
                    height="51"
                    rx="4"
                    fill={i === 1 ? "#ff9734" : "#4ea5e5"}
                  />
                ))}
              </g>
            ) : (
              <path
                d="m94 94 156 65 156-65"
                stroke={level === 1 ? "#ffac55" : "#74e7ff"}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="26 9"
              />
            )}
          </g>
        </g>
      ))}
    </svg>
  );
}

type Routes = { area: Destination; offline: Carrier[]; winner?: Carrier; backup?: Carrier };
export function CarrierMap({ area, offline, winner, backup }: Routes) {
  return (
    <div className="carrier-map" aria-label="Sample carrier selection">
      <div className="carrier-origin">
        <PhoneOutgoing />
        {area}
      </div>
      <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true">
        {destinations[area].map(({ id }, i) => (
          <path
            key={id}
            data-picked={winner === id}
            d={`M0 150 C52 150 40 ${50 + i * 100} 100 ${50 + i * 100}`}
            pathLength="100"
          />
        ))}
      </svg>
      <div className="carrier-options">
        {destinations[area].map(({ id, rate }) => (
          <div key={id} data-picked={id === winner} data-offline={offline.includes(id)}>
            <b>Carrier {id}</b>
            <strong>{(rate / 10).toFixed(1)}¢/min</strong>
            <span>
              {id === winner ? (
                <>
                  <Check size={15} />
                  Selected
                </>
              ) : offline.includes(id) ? (
                "Offline"
              ) : id === backup ? (
                "Fallback"
              ) : (
                "Eligible"
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

type Comparison = { seconds: string; rate: string; answered: boolean; rule: Rule };
export function BillingComparison({ seconds, rate, answered, rule }: Comparison) {
  const rules = ["60/60", "60/6"] as const;
  const bills = rules.map((increment) => rateCall(seconds, rate, answered, increment));
  const [sample] = bills;
  const longest = Math.max(1, ...bills.map((b) => b.billed ?? 0));
  return (
    <div className="bill-comparison">
      <div>
        <CircleDollarSign />
        Sample call
        {sample.error ? (
          <span>Check inputs</span>
        ) : (
          <span>
            {answered ? sample.raw + " sec" : "Unanswered"} · ${sample.rate}/min
          </span>
        )}
      </div>
      {bills.map((bill, i) => (
        <div key={rules[i]} data-selected={rules[i] === rule}>
          <b>{rules[i]} billing</b>
          <strong>{bill.error ? "—" : "$" + (bill.cents / 100).toFixed(2)}</strong>
          <span>{bill.error ? "Awaiting valid input" : bill.billed + " seconds billed"}</span>
          <div className="bill-track">
            <i style={{ width: ((bill.billed ?? 0) / longest) * 100 + "%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}
