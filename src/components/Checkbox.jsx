export default function Checkbox({ checked, onChange, color = "#2563eb" }) {
  return (
    <button
      onClick={onChange}
      style={{
        width: 28,
        height: 28,
        borderRadius: 6,
        border: checked ? "none" : "2px solid #d1d5db",
        background: checked ? color : "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        flexShrink: 0,
        transition: "all 0.15s ease",
      }}
    >
      {checked && (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M3 8.5L6.5 12L13 4" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}
