import { useState } from "react";
export function SendInquiry() {
  const [result, setResult] = useState("");
  return (
    <div className="text-sm">
      <input hidden tabIndex={-1} name="website" autoComplete="off" />
      <p>
        Send directly to store this inquiry with KingAsterisk. Preparing a draft
        keeps it on this device.
      </p>
      <button
        type="button"
        className="my-3 rounded-xl border px-5 py-3 font-semibold"
        disabled={result === "Sending…"}
        onClick={async (e) => {
          const form = e.currentTarget.form!;
          if (!form.reportValidity()) return;
          setResult("Sending…");
          try {
            const response = await fetch("/api/v1/inquiries", {
              method: "POST",
              headers: { "Content-Type": "application/json", "X-King": "1" },
              body: JSON.stringify({
                ...Object.fromEntries(new FormData(form)),
                source: location.pathname.replace(/index\.html$/, "").replace(/^\/contact$/, "/contact/"),
              }),
            });
            if (!response.ok || (await response.json()).status !== "received") throw Error();
            setResult("Inquiry received. Thank you.");
          } catch {
            setResult(
              "Delivery could not be confirmed. Check your details and retry, or prepare a draft.",
            );
          }
        }}
      >
        Send inquiry directly
      </button>
      <p role="status">{result}</p>
    </div>
  );
}
