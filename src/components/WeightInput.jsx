export default function WeightInput({ value, onChange, placeholder }) {
  return (
    <input
      type="text"
      inputMode="numeric"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder || "lbs"}
      style={{
        width: "100%",
        minWidth: 48,
        height: 36,
        border: "1.5px solid #e5e7eb",
        borderRadius: 8,
        textAlign: "center",
        fontSize: 14,
        fontWeight: 600,
        fontFamily: "'SF Mono', 'Fira Code', monospace",
        background: "#fafafa",
        color: "#1a1a2e",
        outline: "none",
        padding: 0,
      }}
      onFocus={(e) => {
        e.target.style.borderColor = "#2563eb";
        e.target.style.background = "#fff";
      }}
      onBlur={(e) => {
        e.target.style.borderColor = "#e5e7eb";
        e.target.style.background = "#fafafa";
      }}
    />
  );
}
