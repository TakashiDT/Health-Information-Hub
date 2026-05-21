/* ═══════════════════════════════════════════════════════════════════════
   06-fhsis-data-entry.jsx — FHSIS Data Entry module
   Source: babel block(s) [23]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 23 ─── */

      // FHSIS Data Entries module
      const { useState, useEffect, useMemo, useRef } = React;

      // Tokens
      const HX_NAVY = "#123257";
      const HX_BG = "#E1E9F3";
      const HX_HEAD_BG = "#F2F5FB";
      const HX_BORDER = "#E2E8F0";
      const HX_ORANGE = "#FF5F47";

      // ── Bizbox-branded loader (assemble effect with rotating orange center) ──
      (() => {
        if (document.getElementById("bizbox-loader-css")) return;
        const s = document.createElement("style");
        s.id = "bizbox-loader-css";
        s.textContent = `
    @keyframes bzFrameIn {
      0%, 30%   { opacity: 0.6; transform: scale(0.94); }
      45%       { opacity: 1; transform: scale(1.02); }
      60%, 100% { opacity: 1; transform: scale(1); }
    }
    @keyframes bzTileFly {
      0%, 30%  { opacity: 0; transform: translate(var(--tx), var(--ty)) scale(0.85); }
      65%, 100% { opacity: 1; transform: translate(0, 0) scale(1); }
    }
    @keyframes bzCenterFly {
      0%, 30%  { opacity: 0; transform: rotate(-180deg) scale(0.6); background: #FFFFFF; box-shadow: 0 0 0 rgba(244,123,32,0); }
      65%      { opacity: 1; transform: rotate(0deg)    scale(1);   background: #FFFFFF; box-shadow: 0 0 0 rgba(244,123,32,0); }
      75%      { opacity: 1; transform: rotate(0deg)    scale(1);   background: #FFFFFF; box-shadow: 0 0 0 rgba(244,123,32,0); }
      85%      { opacity: 1; transform: rotate(0deg)    scale(1.18); background: #F47B20; box-shadow: 0 0 16px 2px rgba(244,123,32,0.65); }
      100%     { opacity: 1; transform: rotate(0deg)    scale(1);   background: #F47B20; box-shadow: 0 0 0 rgba(244,123,32,0); }
    }
  `;
        document.head.appendChild(s);
      })();

      const BizboxLoader = ({ size = 52, label = "Loading records" }) => {
        const tile = size * 0.22;
        const gap = size * 0.04;
        const padding = size * 0.06;
        const border = Math.max(2, size * 0.031);

        // Outward fly-in offsets, proportional like the reference
        const flyDist = size * 1.4;
        const offsets = [
          [-1, -1],
          [0, -1.2],
          [1, -1],
          [-1.2, 0],
          [0, 0],
          [1.2, 0],
          [-1, 1],
          [0, 1.2],
          [1, 1],
        ].map(([dx, dy]) => [dx * flyDist, dy * flyDist]);

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              minHeight: 280,
              padding: "24px",
              gap: 12,
              fontFamily: "Poppins, system-ui, sans-serif",
            }}
          >
            <div
              style={{
                background: "#1A2A47",
                borderRadius: 8,
                padding: padding,
                boxSizing: "border-box",
                display: "grid",
                gridTemplateColumns: `repeat(3, ${tile}px)`,
                gridTemplateRows: `repeat(3, ${tile}px)`,
                gap: gap,
                animation:
                  "bzFrameIn 1.6s cubic-bezier(0.34, 1.56, 0.64, 1) infinite",
              }}
            >
              {Array.from({ length: 9 }).map((_, idx) => {
                const isCenter = idx === 4;
                const [tx, ty] = offsets[idx];
                return (
                  <div
                    key={idx}
                    style={{
                      width: tile,
                      height: tile,
                      borderRadius: 2,
                      background: "#FFFFFF",
                      border: `${border}px solid #1A2A47`,
                      boxSizing: "border-box",
                      "--tx": `${tx}px`,
                      "--ty": `${ty}px`,
                      animation: isCenter
                        ? "bzCenterFly 1.6s cubic-bezier(0.34, 1.56, 0.64, 1) infinite"
                        : "bzTileFly 1.6s cubic-bezier(0.34, 1.56, 0.64, 1) infinite",
                      animationDelay: `${(idx * 0.04).toFixed(2)}s`,
                    }}
                  />
                );
              })}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 5,
                marginTop: 2,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "#1A2A47",
                  letterSpacing: "1.2px",
                }}
              >
                BIZ
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 800,
                  color: "#F47B20",
                  letterSpacing: "1.2px",
                }}
              >
                BOX
              </span>
            </div>
            <div
              style={{
                fontSize: 11,
                color: "#64748B",
                fontWeight: 500,
                letterSpacing: "0.3px",
              }}
            >
              {label}
              <span
                aria-hidden
                style={{ display: "inline-block", marginLeft: 2, width: 18 }}
              >
                ...
              </span>
            </div>
          </div>
        );
      };

      // ── Status dot+label (Figma) ────────────────────────────────────
      const StatusDot = ({ status }) => {
        const map = {
          Finalized: { dot: "#22C55E", tx: "#0F172A" },
          Drafted: { dot: "#3B82F6", tx: "#0F172A" },
          Draft: { dot: "#3B82F6", tx: "#0F172A" },
          "Not Started": { dot: "#94A3B8", tx: "#475569" },
        };
        const s = map[status] || map["Not Started"];
        const label = status === "Drafted" ? "Draft" : status;
        return (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              fontSize: 14,
              fontWeight: 500,
              color: s.tx,
              fontFamily: "Poppins, system-ui, sans-serif",
            }}
          >
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: s.dot,
                flexShrink: 0,
              }}
            />{" "}
            {label}
          </span>
        );
      };
      // (StatusPill is defined later, in the new RecordsList block, and reused by FormView)

      // ── Toast ────────────────────────────────────────────────────────
      const useToast = () => {
        const [t, setT] = useState(null);
        const show = (msg, kind = "success") => {
          setT({ msg, kind });
          setTimeout(() => setT(null), 2400);
        };
        const node = t && (
          <div
            style={{
              position: "fixed",
              bottom: 24,
              left: "50%",
              transform: "translateX(-50%)",
              background: t.kind === "error" ? "#FEE2E2" : "#D1FAE5",
              color: t.kind === "error" ? "#991B1B" : "#065F46",
              border: `1px solid ${t.kind === "error" ? "#FECACA" : "#A7F3D0"}`,
              padding: "10px 18px",
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 600,
              boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
              zIndex: 600,
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontFamily: "Poppins, system-ui, sans-serif",
            }}
          >
            <Icon
              name={t.kind === "error" ? "xCircle" : "checkCircle"}
              size={14}
            />{" "}
            {t.msg}
          </div>
        );

        return [show, node];
      };

      // ── Dropdown ────────────────────────────────────────────────────
      // Listbox is portalled into document.body via ReactDOM.createPortal so it
      // escapes ALL ancestor overflow, clip, and transform contexts (including modals
      // that use transform:scale for their open animation).
      const Dropdown = ({
        value,
        onChange,
        options,
        placeholder,
        width = 200,
        disabled,
      }) => {
        const [open, setOpen] = useState(false);
        const [pos, setPos] = useState({ top: 0, left: 0, width: 0 });
        const triggerRef = React.useRef(null);
        const listRef = React.useRef(null);

        useEffect(() => {
          if (!open) return;
          const onDown = (e) => {
            if (
              triggerRef.current &&
              !triggerRef.current.contains(e.target) &&
              listRef.current &&
              !listRef.current.contains(e.target)
            )
              setOpen(false);
          };
          const onScroll = () => setOpen(false);
          document.addEventListener("mousedown", onDown);
          window.addEventListener("scroll", onScroll, true);
          return () => {
            document.removeEventListener("mousedown", onDown);
            window.removeEventListener("scroll", onScroll, true);
          };
        }, [open]);

        const handleOpen = () => {
          if (disabled) return;
          if (!open && triggerRef.current) {
            const r = triggerRef.current.getBoundingClientRect();
            setPos({ top: r.bottom + 4, left: r.left, width: r.width });
          }
          setOpen((o) => !o);
        };

        const cur = options.find((o) => o.value === value);

        const listbox =
          open &&
          !disabled &&
          ReactDOM.createPortal(
            <div
              ref={listRef}
              style={{
                position: "fixed",
                top: pos.top,
                left: pos.left,
                width: pos.width,
                background: "#fff",
                border: `1px solid ${HX_BORDER}`,
                borderRadius: 8,
                boxShadow: "0 12px 28px rgba(0,0,0,0.14)",
                zIndex: 99999,
                maxHeight: 280,
                overflowY: "auto",
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              {options.map((o) => (
                <div
                  key={o.value}
                  onClick={() => {
                    if (o.disabled) return;
                    onChange(o.value);
                    setOpen(false);
                  }}
                  style={{
                    padding: "10px 14px",
                    fontSize: 13,
                    fontWeight: 500,
                    color: o.disabled ? "#94A3B8" : HX_NAVY,
                    fontFamily: "Poppins, system-ui, sans-serif",
                    background: value === o.value ? HX_HEAD_BG : "#fff",
                    cursor: o.disabled ? "not-allowed" : "pointer",
                    borderBottom: `1px solid #F1F5F9`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{o.label}</span>
                  {o.disabled && (
                    <span style={{ fontSize: 10, color: "#94A3B8" }}>
                      Coming soon
                    </span>
                  )}
                </div>
              ))}
            </div>,
            document.body
          );

        return (
          <div style={{ position: "relative", width }}>
            <div
              ref={triggerRef}
              onClick={handleOpen}
              style={{
                height: 44,
                padding: "0 14px",
                borderRadius: 8,
                background: disabled ? "#F8FAFC" : HX_HEAD_BG,
                border: `1px solid ${HX_BORDER}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                cursor: disabled ? "not-allowed" : "pointer",
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: cur ? HX_NAVY : "#64748B",
                }}
              >
                {cur ? cur.label : placeholder}
              </span>
              <Icon
                name="chevD"
                size={14}
                style={{
                  color: HX_NAVY,
                  transform: open ? "rotate(180deg)" : "none",
                  transition: "transform 140ms",
                }}
              />
            </div>
            {listbox}
          </div>
        );
      };

      // ── Header ───────────────────────────────────────────────────────
      const FHSISHeader = ({ subtitle }) => (
        <div
          style={{
            height: 74,
            background: "#fff",
            display: "flex",
            alignItems: "center",
            padding: "15px 20px",
            borderBottom: `1px solid ${HX_BORDER}`,
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontFamily: "Poppins, system-ui, sans-serif",
              fontSize: 22,
              fontWeight: 700,
              color: HX_NAVY,
            }}
          >
            Field Health Services Information System
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 10,
              background: HX_HEAD_BG,
              border: `1px solid ${HX_BORDER}`,
            }}
          >
            <Icon name="building" size={14} style={{ color: HX_NAVY }} />
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: HX_NAVY,
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              Bizbox Med BPA
            </span>
          </div>
        </div>
      );

      // ── Filter pill (Figma rounded pill, chevron right) ─────────────
      const FilterPill = ({ label, value, options, onChange, width = 200 }) => {
        const [open, setOpen] = useState(false);
        const ref = React.useRef(null);
        useEffect(() => {
          const h = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", h);
          return () => document.removeEventListener("mousedown", h);
        }, []);
        const cur = options.find((o) => o.value === value);
        return (
          <div ref={ref} style={{ position: "relative", width }}>
            <button
              onClick={() => setOpen((o) => !o)}
              style={{
                padding: "0 14px",
                borderRadius: 24,
                background: "#fff",
                border: `1.5px solid #CBD5E1`,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 8,
                cursor: "pointer",
                fontFamily: "Poppins, system-ui, sans-serif",
                height: 38,
                width: "100%",
              }}
            >
              <span style={{ fontSize: 14, fontWeight: 500, color: HX_NAVY }}>
                {cur && cur.value !== "" ? cur.label : label}
              </span>
              <Icon
                name="chevD"
                size={16}
                style={{
                  color: HX_NAVY,
                  transform: open ? "rotate(180deg)" : "none",
                  transition: "transform 140ms",
                }}
              />
            </button>
            {open && (
              <div
                style={{
                  position: "absolute",
                  top: 54,
                  left: 0,
                  right: 0,
                  background: "#fff",
                  border: `1px solid ${HX_BORDER}`,
                  borderRadius: 10,
                  boxShadow: "0 8px 20px rgba(0,0,0,0.08)",
                  zIndex: 50,
                  maxHeight: 280,
                  overflowY: "auto",
                }}
              >
                {options.map((o) => (
                  <div
                    key={o.value}
                    onClick={() => {
                      onChange(o.value);
                      setOpen(false);
                    }}
                    style={{
                      padding: "10px 16px",
                      fontSize: 13,
                      fontWeight: 500,
                      color: HX_NAVY,
                      fontFamily: "Poppins, system-ui, sans-serif",
                      background: value === o.value ? HX_HEAD_BG : "#fff",
                      cursor: "pointer",
                      borderBottom: `1px solid #F1F5F9`,
                    }}
                  >
                    {o.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      // ── Kebab menu ──────────────────────────────────────────────────
      const KebabMenu = ({ record, onView, onEdit }) => {
        const [open, setOpen] = useState(false);
        const ref = React.useRef(null);
        useEffect(() => {
          const h = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", h);
          return () => document.removeEventListener("mousedown", h);
        }, []);
        const items =
          record.status === "Finalized"
            ? [{ label: "View", icon: "eye", onClick: () => onView(record) }]
            : [
                {
                  label: "Continue Editing",
                  icon: "edit",
                  onClick: () => onEdit(record),
                },
                { label: "View", icon: "eye", onClick: () => onView(record) },
              ];

        return (
          <div ref={ref} style={{ position: "relative" }}>
            <button
              onClick={() => setOpen((o) => !o)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 6,
                border: "none",
                background: "transparent",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: HX_NAVY,
              }}
            >
              <Icon name="more" size={18} />
            </button>
            {open && (
              <div
                style={{
                  position: "absolute",
                  top: 36,
                  right: 0,
                  minWidth: 180,
                  background: "#fff",
                  border: `1px solid ${HX_BORDER}`,
                  borderRadius: 10,
                  boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
                  zIndex: 60,
                  overflow: "hidden",
                }}
              >
                {items.map((it, i) => (
                  <div
                    key={i}
                    onClick={() => {
                      it.onClick();
                      setOpen(false);
                    }}
                    style={{
                      padding: "10px 14px",
                      fontSize: 13,
                      fontWeight: 500,
                      color: HX_NAVY,
                      fontFamily: "Poppins, system-ui, sans-serif",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      borderBottom:
                        i < items.length - 1 ? "1px solid #F1F5F9" : "none",
                    }}
                  >
                    <Icon name={it.icon} size={13} /> {it.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      // ── Helpers (relative time, module accents, avatar) ─────────────
      const relTime = (iso) => {
        if (!iso) return "—";
        const d = new Date(iso);
        const now = new Date();
        const mins = Math.floor((now - d) / 60000);
        if (mins < 1) return "Just now";
        if (mins < 60) return `${mins}m ago`;
        const hrs = Math.floor(mins / 60);
        if (hrs < 24) return `${hrs}h ago`;
        const days = Math.floor(hrs / 24);
        if (days < 7) return `${days}d ago`;
        return d.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
      };

      const MODULE_ACCENTS = {
        fp: { tone: "#2A6FDB", bg: "#E8F0FE", glyph: "♀" },
        oc: { tone: "#0EA5E9", bg: "#E0F2FE", glyph: "☼" },
        mc: { tone: "#D97757", bg: "#FEEDD8", glyph: "⚭" },
        cc: { tone: "#1F8A5B", bg: "#DCFCE7", glyph: "◉" },
        m2: { tone: "#7C3AED", bg: "#EDE9FE", glyph: "≡" },
        id: { tone: "#9A3412", bg: "#FFEDD5", glyph: "∗" },
      };

      const ModuleChip = ({ moduleKey, name }) => {
        return (
          <div style={{ display: "flex", alignItems: "center", minWidth: 0 }}>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  color: HX_NAVY,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {name.replace(/\s*\(M\d+\)\s*$/, "")}
              </div>
              <div style={{ fontSize: 11, color: "#64748B", fontWeight: 500 }}>
                FHSIS · M1
              </div>
            </div>
          </div>
        );
      };

      const StatusPill = ({ status }) => {
        const s =
          status === "Finalized"
            ? {
                bg: "#DCFCE7",
                fg: "#166534",
                dot: "#1F8A5B",
                label: "Finalized",
              }
            : status === "Drafted"
            ? { bg: "#E8F0FE", fg: "#1E40AF", dot: "#2A6FDB", label: "Draft" }
            : {
                bg: "#F1F5F9",
                fg: "#475569",
                dot: "#94A3B8",
                label: "Not Started",
              };
        return (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "4px 11px 4px 9px",
              borderRadius: 999,
              background: s.bg,
              color: s.fg,
              fontFamily: "Poppins, system-ui, sans-serif",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: s.dot,
              }}
            />
            {s.label}
          </div>
        );
      };

      const ProgressMeter = ({ value, status }) => {
        const isDone = status === "Finalized";
        const pct = isDone ? 100 : Math.max(0, Math.min(100, value || 0));
        const fill = isDone
          ? "#1F8A5B"
          : pct >= 70
          ? "#2A6FDB"
          : pct >= 35
          ? "#D97757"
          : "#94A3B8";
        return (
          <div style={{ minWidth: 120 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "baseline",
                marginBottom: 4,
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 600, color: "#64748B" }}>
                Completion
              </div>
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: HX_NAVY,
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                {pct}%
              </div>
            </div>
            <div
              style={{
                height: 6,
                background: "#F1F5F9",
                borderRadius: 999,
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  height: "100%",
                  width: `${pct}%`,
                  background: fill,
                  borderRadius: 999,
                  transition: "width 240ms",
                }}
              />
            </div>
          </div>
        );
      };

      // ── Stats card ──────────────────────────────────────────────────
      const StatCard = ({ label, value, sub, accent, icon }) => (
        <div
          style={{
            flex: 1,
            background: "#fff",
            borderRadius: 14,
            padding: "18px 20px",
            border: `1px solid ${HX_BORDER}`,
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontFamily: "Poppins, system-ui, sans-serif",
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 11,
              background: accent.bg,
              color: accent.fg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flex: "0 0 auto",
            }}
          >
            <Icon name={icon} size={20} stroke={2} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: "#64748B",
                letterSpacing: "0.4px",
                textTransform: "uppercase",
              }}
            >
              {label}
            </div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  color: HX_NAVY,
                  lineHeight: 1.1,
                }}
              >
                {value}
              </div>
              {sub && (
                <div
                  style={{ fontSize: 12, color: "#64748B", fontWeight: 500 }}
                >
                  {sub}
                </div>
              )}
            </div>
          </div>
        </div>
      );

      // ── Records list page ───────────────────────────────────────────
      const RecordsList = ({ records, onEnterData, onView, onEdit }) => {
        const [query, setQuery] = useState("");
        const [moduleF, setModF] = useState("");
        const [statusF, setStatF] = useState("");
        const [dateF, setDateF] = useState("all");
        const [rowsPer, setRowsPer] = useState(10);
        const [page, setPage] = useState(1);
        const [hoverId, setHoverId] = useState(null);
        const [loading, setLoading] = useState(true);

        useEffect(() => {
          const t = setTimeout(() => setLoading(false), 3600);
          return () => clearTimeout(t);
        }, []);

        const filtered = useMemo(
          () =>
            records.filter((r) => {
              if (query) {
                const q = query.toLowerCase();
                if (
                  !r.module.toLowerCase().includes(q) &&
                  !r.location.toLowerCase().includes(q) &&
                  !r.id.toLowerCase().includes(q) &&
                  !(r.editor?.name || "").toLowerCase().includes(q)
                )
                  return false;
              }
              if (moduleF && r.moduleKey !== moduleF) return false;
              if (statusF && r.status !== statusF) return false;
              return true;
            }),
          [records, query, moduleF, statusF]
        );

        const stats = useMemo(() => {
          const total = records.length;
          const drafts = records.filter((r) => r.status === "Drafted").length;
          const finalized = records.filter(
            (r) => r.status === "Finalized"
          ).length;
          const now = new Date();
          const ym = `${String(now.getMonth() + 1).padStart(
            2,
            "0"
          )}/${now.getFullYear()}`;
          const thisMonth = records.filter((r) => r.period === ym).length;
          return { total, drafts, finalized, thisMonth };
        }, [records]);

        const total = filtered.length;
        const start = (page - 1) * rowsPer;
        const pageRows = filtered.slice(start, start + rowsPer);
        const fmtDate = (iso) => {
          if (!iso) return "—";
          const d = new Date(iso);
          return d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
        };

        return (
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              minHeight: 0,
              gap: 16,
            }}
          >
            {/* Hero — clean light card with subtle grid */}
            <div
              style={{
                position: "relative",
                overflow: "hidden",
                borderRadius: 18,
                padding: "34px 40px",
                border: `1px solid ${HX_BORDER}`,
                background: `
          repeating-linear-gradient(0deg, rgba(15,23,42,0.06) 0 1px, transparent 1px 32px),
          repeating-linear-gradient(90deg, rgba(15,23,42,0.06) 0 1px, transparent 1px 32px),
          #FBFCFE
        `,
                fontFamily: "Poppins, system-ui, sans-serif",
                display: "flex",
                alignItems: "flex-start",
                gap: 24,
              }}
            >
              {/* Artistic 3D illustration cluster — floating documents, clipboard, chart, pencil */}
              <div
                style={{
                  position: "absolute",
                  right: 40,
                  top: "50%",
                  transform: "translateY(-50%)",
                  width: 300,
                  height: 180,
                  pointerEvents: "none",
                  overflow: "hidden",
                }}
              >
                <svg
                  viewBox="0 0 340 200"
                  width="100%"
                  height="100%"
                  preserveAspectRatio="xMidYMid meet"
                  style={{ overflow: "hidden" }}
                >
                  <defs>
                    <linearGradient id="docGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#E8F0FE" />
                    </linearGradient>
                    <linearGradient id="clipGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2A6FDB" />
                      <stop offset="100%" stopColor="#0B1F3B" />
                    </linearGradient>
                    <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFFFF" />
                      <stop offset="100%" stopColor="#F1F5F9" />
                    </linearGradient>
                    <linearGradient id="penGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#D97757" />
                      <stop offset="100%" stopColor="#B85C3D" />
                    </linearGradient>
                    <filter
                      id="softShadow"
                      x="-20%"
                      y="-20%"
                      width="140%"
                      height="140%"
                    >
                      <feGaussianBlur in="SourceAlpha" stdDeviation="3" />
                      <feOffset dx="0" dy="4" result="offsetblur" />
                      <feComponentTransfer>
                        <feFuncA type="linear" slope="0.18" />
                      </feComponentTransfer>
                      <feMerge>
                        <feMergeNode />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Back document — tilted right, faded */}
                  <g
                    transform="translate(180, 30) rotate(8)"
                    filter="url(#softShadow)"
                    opacity="0.7"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="110"
                      height="140"
                      rx="10"
                      fill="url(#docGrad)"
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />
                    <rect
                      x="14"
                      y="22"
                      width="60"
                      height="5"
                      rx="2.5"
                      fill="#94A3B8"
                    />
                    <rect
                      x="14"
                      y="36"
                      width="82"
                      height="3"
                      rx="1.5"
                      fill="#CBD5E1"
                    />
                    <rect
                      x="14"
                      y="46"
                      width="70"
                      height="3"
                      rx="1.5"
                      fill="#CBD5E1"
                    />
                    <rect
                      x="14"
                      y="56"
                      width="82"
                      height="3"
                      rx="1.5"
                      fill="#CBD5E1"
                    />
                    <rect
                      x="14"
                      y="66"
                      width="50"
                      height="3"
                      rx="1.5"
                      fill="#CBD5E1"
                    />
                  </g>

                  {/* Front clipboard — navy gradient */}
                  <g
                    transform="translate(60, 22) rotate(-7)"
                    filter="url(#softShadow)"
                  >
                    <rect
                      x="0"
                      y="6"
                      width="118"
                      height="152"
                      rx="12"
                      fill="url(#clipGrad)"
                    />
                    {/* clip top */}
                    <rect
                      x="38"
                      y="-2"
                      width="42"
                      height="16"
                      rx="4"
                      fill="#0B1F3B"
                      stroke="#1B4D8B"
                      strokeWidth="1"
                    />
                    <rect
                      x="46"
                      y="2"
                      width="26"
                      height="6"
                      rx="2"
                      fill="#2A6FDB"
                    />
                    {/* paper inside */}
                    <rect
                      x="10"
                      y="22"
                      width="98"
                      height="128"
                      rx="6"
                      fill="#FFFFFF"
                    />
                    {/* form lines */}
                    <rect
                      x="20"
                      y="36"
                      width="54"
                      height="6"
                      rx="3"
                      fill="#0B1F3B"
                    />
                    <rect
                      x="20"
                      y="50"
                      width="78"
                      height="3"
                      rx="1.5"
                      fill="#E2E8F0"
                    />
                    <rect
                      x="20"
                      y="58"
                      width="66"
                      height="3"
                      rx="1.5"
                      fill="#E2E8F0"
                    />
                    {/* check rows */}
                    <circle cx="24" cy="78" r="4" fill="#1F8A5B" />
                    <path
                      d="M22 78 L23.5 79.5 L26 76.5"
                      stroke="#fff"
                      strokeWidth="1.4"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="34"
                      y="75"
                      width="56"
                      height="4"
                      rx="2"
                      fill="#CBD5E1"
                    />
                    <circle cx="24" cy="94" r="4" fill="#1F8A5B" />
                    <path
                      d="M22 94 L23.5 95.5 L26 92.5"
                      stroke="#fff"
                      strokeWidth="1.4"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <rect
                      x="34"
                      y="91"
                      width="48"
                      height="4"
                      rx="2"
                      fill="#CBD5E1"
                    />
                    <circle
                      cx="24"
                      cy="110"
                      r="4"
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="34"
                      y="107"
                      width="60"
                      height="4"
                      rx="2"
                      fill="#E2E8F0"
                    />
                    <circle
                      cx="24"
                      cy="126"
                      r="4"
                      fill="#FFFFFF"
                      stroke="#CBD5E1"
                      strokeWidth="1.2"
                    />
                    <rect
                      x="34"
                      y="123"
                      width="40"
                      height="4"
                      rx="2"
                      fill="#E2E8F0"
                    />
                  </g>

                  {/* Floating chart card — bottom right */}
                  <g
                    transform="translate(232, 110) rotate(6)"
                    filter="url(#softShadow)"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="86"
                      height="68"
                      rx="10"
                      fill="url(#chartGrad)"
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <rect
                      x="10"
                      y="10"
                      width="32"
                      height="4"
                      rx="2"
                      fill="#0B1F3B"
                    />
                    <rect
                      x="10"
                      y="19"
                      width="22"
                      height="3"
                      rx="1.5"
                      fill="#94A3B8"
                    />
                    {/* mini bars */}
                    <rect
                      x="12"
                      y="54"
                      width="8"
                      height="8"
                      rx="1"
                      fill="#CBD5E1"
                    />
                    <rect
                      x="24"
                      y="46"
                      width="8"
                      height="16"
                      rx="1"
                      fill="#2A6FDB"
                    />
                    <rect
                      x="36"
                      y="38"
                      width="8"
                      height="24"
                      rx="1"
                      fill="#2A6FDB"
                    />
                    <rect
                      x="48"
                      y="32"
                      width="8"
                      height="30"
                      rx="1"
                      fill="#1F8A5B"
                    />
                    <rect
                      x="60"
                      y="42"
                      width="8"
                      height="20"
                      rx="1"
                      fill="#94A3B8"
                    />
                    <rect
                      x="72"
                      y="36"
                      width="8"
                      height="26"
                      rx="1"
                      fill="#D97757"
                    />
                  </g>

                  {/* Floating pencil — top right */}
                  <g
                    transform="translate(248, 8) rotate(38)"
                    filter="url(#softShadow)"
                  >
                    <rect
                      x="0"
                      y="0"
                      width="70"
                      height="14"
                      rx="3"
                      fill="url(#penGrad)"
                    />
                    <rect
                      x="0"
                      y="0"
                      width="12"
                      height="14"
                      rx="3"
                      fill="#FBBF77"
                    />
                    <rect
                      x="10"
                      y="0"
                      width="2"
                      height="14"
                      fill="#0B1F3B"
                      opacity="0.25"
                    />
                    <polygon points="70,0 80,7 70,14" fill="#0B1F3B" />
                    <polygon points="74,4 80,7 74,10" fill="#FBBF77" />
                  </g>

                  {/* Tiny floating dots */}
                  <circle cx="50" cy="160" r="3" fill="#2A6FDB" opacity="0.5" />
                  <circle
                    cx="310"
                    cy="42"
                    r="2.5"
                    fill="#D97757"
                    opacity="0.6"
                  />
                  <circle cx="40" cy="40" r="2" fill="#1F8A5B" opacity="0.55" />
                </svg>
              </div>

              <div
                style={{
                  flex: 1,
                  position: "relative",
                  minWidth: 0,
                  maxWidth: "calc(100% - 380px)",
                }}
              >
                {/* pill chip */}
                <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
                  <div
                    style={{
                      padding: "6px 14px",
                      borderRadius: 999,
                      background: HX_NAVY,
                      color: "#fff",
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "1.2px",
                    }}
                  >
                    FIELD HEALTH SERVICES
                  </div>
                </div>

                {/* serif title */}
                <div
                  style={{
                    fontFamily:
                      '"Playfair Display", "Source Serif Pro", Georgia, serif',
                    fontSize: 54,
                    fontWeight: 600,
                    lineHeight: 1,
                    color: HX_NAVY,
                    letterSpacing: "-0.5px",
                    display: "flex",
                    gap: 14,
                    flexWrap: "wrap",
                    alignItems: "baseline",
                  }}
                >
                  <span>Data Entry</span>
                  <span
                    style={{
                      color: "#94A3B8",
                      fontStyle: "italic",
                      fontWeight: 500,
                    }}
                  >
                    Records
                  </span>
                </div>

                <div
                  style={{
                    fontSize: 14,
                    color: "#475569",
                    marginTop: 14,
                    maxWidth: 620,
                    lineHeight: 1.55,
                  }}
                >
                  Capture, review, and finalize monthly facility-level reports
                  for the Department of Health Field Health Services Information
                  System.
                </div>
              </div>

              {/* Action button — pinned top-right */}
              <div
                style={{ position: "absolute", top: 24, right: 24, zIndex: 2 }}
              >
                <button
                  onClick={onEnterData}
                  style={{
                    height: 44,
                    padding: "0 22px",
                    borderRadius: 10,
                    border: "none",
                    background: HX_NAVY,
                    color: "#fff",
                    fontSize: 13.5,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    fontFamily: "Poppins, system-ui, sans-serif",
                    boxShadow: "0 4px 14px rgba(11,31,59,0.25)",
                  }}
                >
                  <Icon name="plus" size={15} stroke={2.6} /> Enter Data
                </button>
              </div>
            </div>

            {/* Main panel: toolbar + table + footer */}
            <div
              style={{
                background: "#fff",
                borderRadius: 14,
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
                overflow: "hidden",
                border: `1px solid ${HX_BORDER}`,
              }}
            >
              {/* Toolbar */}
              <div
                style={{
                  padding: "18px 24px",
                  display: "flex",
                  gap: 12,
                  alignItems: "center",
                  borderBottom: `1px solid ${HX_BORDER}`,
                }}
              >
                {/* Search */}
                <div
                  style={{
                    flex: "0 0 320px",
                    height: 42,
                    padding: "0 16px",
                    background: "#F8FAFC",
                    border: `1px solid ${HX_BORDER}`,
                    borderRadius: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Icon name="search" size={16} style={{ color: "#64748B" }} />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search records, locations, editors…"
                    style={{
                      flex: 1,
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: 13.5,
                      fontFamily: "Poppins, system-ui, sans-serif",
                      color: HX_NAVY,
                    }}
                  />

                  {query && (
                    <button
                      onClick={() => {
                        setQuery("");
                        setPage(1);
                      }}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748B",
                        display: "flex",
                        padding: 2,
                      }}
                    >
                      <Icon name="x" size={14} stroke={2.4} />
                    </button>
                  )}
                </div>

                <FilterPill
                  label="Module"
                  value={moduleF}
                  onChange={(v) => {
                    setModF(v);
                    setPage(1);
                  }}
                  width={170}
                  options={[
                    { value: "", label: "All modules" },
                    ...FHSIS_MODULES.map((m) => ({
                      value: m.key,
                      label: m.label,
                    })),
                  ]}
                />
                <FilterPill
                  label="Status"
                  value={statusF}
                  onChange={(v) => {
                    setStatF(v);
                    setPage(1);
                  }}
                  width={150}
                  options={[
                    { value: "", label: "All statuses" },
                    { value: "Not Started", label: "Not Started" },
                    { value: "Drafted", label: "Draft" },
                    { value: "Finalized", label: "Finalized" },
                  ]}
                />
                <FilterPill
                  label="Period"
                  value={dateF}
                  onChange={setDateF}
                  width={140}
                  options={[
                    { value: "all", label: "All Time" },
                    { value: "today", label: "Today" },
                    { value: "week", label: "This Week" },
                    { value: "month", label: "This Month" },
                  ]}
                />

                <div style={{ flex: 1 }} />
                <div
                  style={{
                    fontSize: 12,
                    color: "#64748B",
                    fontFamily: "Poppins, system-ui, sans-serif",
                  }}
                >
                  <span>
                    {total} record{total === 1 ? "" : "s"}
                  </span>
                </div>
              </div>

              {/* Table */}
              <div style={{ flex: 1, overflow: "auto" }}>
                {/* head */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "minmax(220px, 2fr) 1fr 1.6fr 130px 170px 48px",
                    padding: "14px 24px",
                    alignItems: "center",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#64748B",
                    fontFamily: "Poppins, system-ui, sans-serif",
                    letterSpacing: "0.5px",
                    textTransform: "uppercase",
                    background: "#F8FAFC",
                    borderBottom: `1px solid ${HX_BORDER}`,
                    position: "sticky",
                    top: 0,
                    zIndex: 1,
                  }}
                >
                  <div>Module</div>
                  <div>Period</div>
                  <div>Location</div>
                  <div>Status</div>
                  <div>Last Modified</div>
                  <div></div>
                </div>

                {loading ? (
                  <div
                    style={{
                      gridColumn: "1 / -1",
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minHeight: 300,
                    }}
                  >
                    <BizboxLoader label="Loading records" />
                  </div>
                ) : pageRows.length === 0 ? (
                  <div
                    style={{
                      padding: "80px 24px",
                      textAlign: "center",
                      color: "#64748B",
                      fontSize: 14,
                      fontFamily: "Poppins, system-ui, sans-serif",
                    }}
                  >
                    <div
                      style={{
                        marginBottom: 6,
                        fontSize: 15,
                        fontWeight: 600,
                        color: HX_NAVY,
                      }}
                    >
                      No records match your filter
                    </div>
                    <div>Try adjusting search or filters above.</div>
                  </div>
                ) : (
                  pageRows.map((r) => {
                    const isHover = hoverId === r.id;
                    return (
                      <div
                        key={r.id}
                        onMouseEnter={() => setHoverId(r.id)}
                        onMouseLeave={() => setHoverId(null)}
                        onClick={() => onView(r)}
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "minmax(220px, 2fr) 1fr 1.6fr 130px 170px 48px",
                          padding: "16px 24px",
                          alignItems: "center",
                          borderBottom: `1px solid #F1F5F9`,
                          fontFamily: "Poppins, system-ui, sans-serif",
                          background: isHover ? "#EEF2F7" : "#fff",
                          cursor: "pointer",
                          position: "relative",
                          transition: "background 120ms",
                        }}
                      >
                        <ModuleChip moduleKey={r.moduleKey} name={r.module} />
                        <div
                          style={{
                            fontSize: 13.5,
                            color: HX_NAVY,
                            fontWeight: 500,
                          }}
                        >
                          {periodToLabel(r.period)}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#475569",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {r.location}
                        </div>
                        <div>
                          <StatusPill status={r.status} />
                        </div>
                        <div>
                          <div
                            style={{
                              fontSize: 13,
                              color: HX_NAVY,
                              fontWeight: 500,
                            }}
                          >
                            {relTime(r.lastModified || r.created)}
                          </div>
                          <div style={{ fontSize: 11, color: "#64748B" }}>
                            {fmtDate(r.lastModified || r.created)}
                          </div>
                        </div>
                        <div
                          style={{ display: "flex", justifyContent: "center" }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <KebabMenu
                            record={r}
                            onView={onView}
                            onEdit={onEdit}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer */}
              <div
                style={{
                  padding: "14px 24px",
                  borderTop: `1px solid ${HX_BORDER}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 24,
                  fontFamily: "Poppins, system-ui, sans-serif",
                  fontSize: 13,
                  color: HX_NAVY,
                  background: "#FAFBFC",
                }}
              >
                <div style={{ fontSize: 12.5, color: "#64748B" }}>
                  {total === 0
                    ? "No results"
                    : `Showing ${start + 1}–${Math.min(
                        start + rowsPer,
                        total
                      )} of ${total}`}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <span style={{ fontSize: 12.5, color: "#64748B" }}>
                      Rows per page
                    </span>
                    <div style={{ position: "relative" }}>
                      <select
                        value={rowsPer}
                        onChange={(e) => {
                          setRowsPer(Number(e.target.value));
                          setPage(1);
                        }}
                        style={{
                          appearance: "none",
                          WebkitAppearance: "none",
                          MozAppearance: "none",
                          border: `1px solid ${HX_BORDER}`,
                          background: "#fff",
                          fontSize: 13,
                          fontWeight: 600,
                          color: HX_NAVY,
                          padding: "6px 26px 6px 12px",
                          borderRadius: 8,
                          fontFamily: "inherit",
                          cursor: "pointer",
                          outline: "none",
                        }}
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                      </select>
                      <Icon
                        name="chevD"
                        size={11}
                        style={{
                          position: "absolute",
                          right: 8,
                          top: "50%",
                          transform: "translateY(-50%)",
                          color: HX_NAVY,
                          pointerEvents: "none",
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 8,
                        border: `1px solid ${HX_BORDER}`,
                        background: "#fff",
                        cursor: page === 1 ? "not-allowed" : "pointer",
                        color: page === 1 ? "#CBD5E1" : HX_NAVY,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon name="chevronLeft" size={14} />
                    </button>
                    <button
                      onClick={() =>
                        setPage((p) =>
                          p + 1 <= Math.ceil(total / rowsPer) ? p + 1 : p
                        )
                      }
                      disabled={page * rowsPer >= total}
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 8,
                        border: `1px solid ${HX_BORDER}`,
                        background: "#fff",
                        cursor:
                          page * rowsPer >= total ? "not-allowed" : "pointer",
                        color: page * rowsPer >= total ? "#CBD5E1" : HX_NAVY,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icon name="chevronRight" size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      };

      // Convert "08/2025" → "August 2025"
      const periodToLabel = (p) => {
        if (!p) return "";
        const [m, y] = p.split("/");
        const months = [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ];
        return `${months[parseInt(m, 10) - 1]} ${y}`;
      };

      // ── Month/Year picker ──────────────────────────────────────────
      const MONTH_NAMES = [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
      const MonthYearPicker = ({
        value,
        onChange,
        placeholder = "MM/YYYY",
      }) => {
        const [open, setOpen] = useState(false);
        const [view, setView] = useState("month"); // 'month' | 'year'
        const now = new Date();
        const parsed = (() => {
          if (!value) return null;
          const [m, y] = value.split("/").map(Number);
          if (!m || !y) return null;
          return { m: m - 1, y };
        })();
        const [year, setYear] = useState(parsed?.y ?? now.getFullYear());
        const [yearStart, setYearStart] = useState(
          Math.floor((parsed?.y ?? now.getFullYear()) / 12) * 12
        );
        const ref = useRef(null);

        useEffect(() => {
          if (!open) return;
          const onDoc = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [open]);

        const display = parsed ? `${MONTH_NAMES[parsed.m]} ${parsed.y}` : "";
        const selectedM = parsed?.m;
        const selectedY = parsed?.y;

        const pickMonth = (mIdx) => {
          onChange(`${String(mIdx + 1).padStart(2, "0")}/${year}`);
          setOpen(false);
        };

        return (
          <div ref={ref} style={{ position: "relative", width: "100%" }}>
            <button
              onClick={() => setOpen((o) => !o)}
              style={{
                width: "100%",
                padding: "10px 14px",
                borderRadius: 10,
                border: `1px solid ${open ? HX_NAVY : HX_BORDER}`,
                background: "#F4F7FB",
                color: display ? HX_NAVY : "#94A3B8",
                fontSize: 13,
                fontWeight: 500,
                fontFamily: "Poppins, system-ui, sans-serif",
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span>{display || placeholder}</span>
              <Icon name="calendar" size={15} style={{ color: HX_NAVY }} />
            </button>

            {open && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  left: 0,
                  right: 0,
                  zIndex: 50,
                  background: "#fff",
                  border: `1px solid ${HX_BORDER}`,
                  borderRadius: 12,
                  boxShadow: "0 14px 40px rgba(11,31,59,0.14)",
                  padding: 12,
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "4px 4px 10px",
                  }}
                >
                  <button
                    onClick={() =>
                      view === "month"
                        ? setYear((y) => y - 1)
                        : setYearStart((s) => s - 12)
                    }
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      color: HX_NAVY,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="chevronLeft" size={13} />
                  </button>
                  <button
                    onClick={() =>
                      setView((v) => (v === "month" ? "year" : "month"))
                    }
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 700,
                      color: HX_NAVY,
                      fontFamily: "inherit",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {view === "month"
                      ? year
                      : `${yearStart} – ${yearStart + 11}`}
                    <span style={{ fontSize: 9, color: "#EF4444" }}>▲</span>
                  </button>
                  <button
                    onClick={() =>
                      view === "month"
                        ? setYear((y) => y + 1)
                        : setYearStart((s) => s + 12)
                    }
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      color: HX_NAVY,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="chevronRight" size={13} />
                  </button>
                </div>

                {view === "month" ? (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: 4,
                    }}
                  >
                    {MONTH_NAMES.map((m, i) => {
                      const sel = selectedM === i && selectedY === year;
                      return (
                        <button
                          key={m}
                          onClick={() => pickMonth(i)}
                          style={{
                            padding: "10px 0",
                            borderRadius: 999,
                            border: "none",
                            background: sel ? "#FEE2E2" : "transparent",
                            color: sel ? "#0F172A" : HX_NAVY,
                            fontSize: 13,
                            fontWeight: sel ? 700 : 500,
                            cursor: "pointer",
                            fontFamily: "inherit",
                            transition: "background 120ms",
                          }}
                          onMouseEnter={(e) => {
                            if (!sel)
                              e.currentTarget.style.background = "#F1F5F9";
                          }}
                          onMouseLeave={(e) => {
                            if (!sel)
                              e.currentTarget.style.background = "transparent";
                          }}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: 4,
                      maxHeight: 220,
                      overflowY: "auto",
                    }}
                  >
                    {Array.from({ length: 12 }, (_, i) => yearStart + i).map(
                      (y) => {
                        const sel = y === year;
                        return (
                          <button
                            key={y}
                            onClick={() => {
                              setYear(y);
                              setView("month");
                            }}
                            style={{
                              padding: "10px 0",
                              borderRadius: 999,
                              border: "none",
                              background: sel ? "#FEE2E2" : "transparent",
                              color: sel ? "#0F172A" : "#3B82F6",
                              fontSize: 13,
                              fontWeight: sel ? 700 : 500,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              transition: "background 120ms",
                            }}
                            onMouseEnter={(e) => {
                              if (!sel)
                                e.currentTarget.style.background = "#F1F5F9";
                            }}
                            onMouseLeave={(e) => {
                              if (!sel)
                                e.currentTarget.style.background =
                                  "transparent";
                            }}
                          >
                            {y}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        );
      };

      // ── Enter Data — centered modal with backdrop & animation ───────
      const EnterDataPanel = ({ onCancel, onLoad }) => {
        const [moduleKey, setModuleKey] = useState("");
        const [period, setPeriod] = useState("");
        const [mounted, setMounted] = useState(false);
        const canLoad = moduleKey && period;

        useEffect(() => {
          const t = setTimeout(() => setMounted(true), 10);
          const onKey = (e) => {
            if (e.key === "Escape") onCancel();
          };
          document.addEventListener("keydown", onKey);
          document.body.style.overflow = "hidden";
          return () => {
            clearTimeout(t);
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
          };
        }, []);

        return (
          <div
            onClick={onCancel}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 1000,
              background: mounted ? "rgba(15,23,42,0.55)" : "rgba(15,23,42,0)",
              backdropFilter: mounted ? "blur(4px)" : "blur(0)",
              WebkitBackdropFilter: mounted ? "blur(4px)" : "blur(0)",
              transition: "background 240ms ease, backdrop-filter 240ms ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                maxWidth: 560,
                background: "#fff",
                borderRadius: 20,
                padding: "24px 28px 22px",
                position: "relative",
                fontFamily: "Poppins, system-ui, sans-serif",
                transform: mounted
                  ? "translateY(0) scale(1)"
                  : "translateY(16px) scale(0.96)",
                opacity: mounted ? 1 : 0,
                transition:
                  "transform 320ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease",
                boxShadow:
                  "0 30px 80px rgba(11,31,59,0.28), 0 8px 20px rgba(11,31,59,0.12)",
              }}
            >
              {/* Close button */}
              <button
                onClick={onCancel}
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  border: "none",
                  background: "#F1F5F9",
                  color: "#64748B",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 140ms",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.background = "#E2E8F0")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = "#F1F5F9")
                }
              >
                <Icon name="x" size={16} stroke={2.4} />
              </button>

              <div
                style={{
                  fontSize: 19,
                  fontWeight: 700,
                  color: HX_NAVY,
                  lineHeight: 1.25,
                  paddingRight: 28,
                }}
              >
                Import Data from Health Information Hub
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: "#64748B",
                  marginTop: 4,
                  marginBottom: 16,
                  lineHeight: 1.45,
                }}
              >
                Select module and period to aggregate data from patient records.
              </div>

              <div
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: HX_NAVY,
                      marginBottom: 6,
                    }}
                  >
                    Module
                  </div>
                  <Dropdown
                    value={moduleKey}
                    onChange={setModuleKey}
                    placeholder="Select Module"
                    width={"100%"}
                    options={FHSIS_MODULES.map((m) => ({
                      value: m.key,
                      label: m.label,
                      disabled: !m.enabled,
                    }))}
                  />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: HX_NAVY,
                      marginBottom: 6,
                    }}
                  >
                    Date Period
                  </div>
                  <MonthYearPicker
                    value={period}
                    onChange={setPeriod}
                    placeholder="MM/YYYY"
                  />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: HX_NAVY,
                      marginBottom: 6,
                    }}
                  >
                    Facility
                  </div>
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: 10,
                      background: "#F4F7FB",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 10,
                      fontSize: 13,
                      color: HX_NAVY,
                      fontWeight: 500,
                    }}
                  >
                    <Icon
                      name="building"
                      size={16}
                      style={{ color: HX_NAVY }}
                    />
                    Quezon City Health Center — Barangay 1
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                  alignItems: "center",
                  marginTop: 18,
                }}
              >
                <button
                  onClick={onCancel}
                  style={{
                    padding: "8px 16px",
                    borderRadius: 999,
                    border: "none",
                    background: "transparent",
                    color: HX_NAVY,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "Poppins, system-ui, sans-serif",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() => onLoad(moduleKey, period)}
                  disabled={!canLoad}
                  style={{
                    padding: "10px 22px",
                    borderRadius: 999,
                    border: "none",
                    background: canLoad ? HX_NAVY : "#CBD5E1",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: canLoad ? "pointer" : "not-allowed",
                    fontFamily: "Poppins, system-ui, sans-serif",
                    boxShadow: canLoad
                      ? "0 6px 16px rgba(11,31,59,0.25)"
                      : "none",
                    transition: "transform 120ms, box-shadow 120ms",
                  }}
                >
                  Load Data
                </button>
              </div>
            </div>
          </div>
        );
      };

      // ── Form view (Family Planning) ─────────────────────────────────
      const FormView = ({ record, onBack, onSave, onFinalize, mode }) => {
        const readOnly = mode === "view" || record.status === "Finalized";
        const [data, setData] = useState(record.data);
        const [dirty, setDirty] = useState(false);

        const update = (fn) => {
          setData(typeof fn === "function" ? fn(data) : fn);
          setDirty(true);
        };

        return (
          <div
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              left: useSidebarWidth(),
              background: "#CED8ED",
              zIndex: 50,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              transition: "left 220ms cubic-bezier(0.4,0,0.2,1)",
            }}
          >
            <FormSystemHeader onBack={onBack} subtitle={record.module} />

            <div style={{ flex: 1, overflow: "auto", padding: "24px 30px" }}>
              {record.moduleKey === "oc" ? (
                <OralCareForm
                  data={data}
                  onChange={update}
                  readOnly={readOnly}
                  record={record}
                />
              ) : (
                <InfectiousDiseaseForm
                  data={data}
                  onChange={update}
                  readOnly={readOnly}
                  record={record}
                />
              )}
            </div>
          </div>
        );
      };

      // ── System header for form view ─────────────────────────────────
      const FormSystemHeader = ({ onBack, subtitle }) => {
        const [open, setOpen] = useState(false);
        const [facility, setFacility] = useState("Bizbox Med BPA");
        const ref = useRef(null);
        useEffect(() => {
          if (!open) return;
          const onDoc = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [open]);
        const FACILITIES = [
          "Bizbox Med BPA",
          "Quezon City Health Center — Barangay 1",
          "Bacarra RHU — Buyon",
          "Dagupan City Health Office",
        ];

        return (
          <div
            style={{
              height: 76,
              background: "#fff",
              borderBottom: "1px solid #E2E8F0",
              display: "flex",
              alignItems: "center",
              padding: "0 32px",
              gap: 18,
              flexShrink: 0,
            }}
          >
            <button
              onClick={onBack}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                fontFamily: "Poppins, system-ui, sans-serif",
                padding: 0,
              }}
            >
              <Icon
                name="chevronLeft"
                size={22}
                stroke={2.4}
                style={{ color: HX_NAVY }}
              />
              <span
                style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: HX_NAVY,
                  letterSpacing: 0.3,
                }}
              >
                FHSIS
              </span>
            </button>
            <span
              style={{
                color: "#FF5F47",
                fontSize: 22,
                fontWeight: 300,
                opacity: 0.6,
              }}
            >
              |
            </span>
            <span
              style={{
                fontFamily: "Poppins, system-ui, sans-serif",
                fontSize: 22,
                fontWeight: 600,
                color: "#FF5F47",
                flex: 1,
              }}
            >
              {subtitle}
            </span>
            <div ref={ref} style={{ position: "relative" }}>
              <button
                onClick={() => setOpen((o) => !o)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "Poppins, system-ui, sans-serif",
                  padding: "6px 4px",
                }}
              >
                <Icon
                  name="building"
                  size={28}
                  stroke={1.8}
                  style={{ color: HX_NAVY }}
                />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    lineHeight: 1.2,
                  }}
                >
                  <span
                    style={{ fontSize: 13, color: HX_NAVY, fontWeight: 500 }}
                  >
                    Facility
                  </span>
                  <span
                    style={{ fontSize: 16, color: HX_NAVY, fontWeight: 700 }}
                  >
                    {facility}
                  </span>
                </div>
                <Icon
                  name="chevD"
                  size={14}
                  stroke={2.2}
                  style={{
                    color: HX_NAVY,
                    transform: open ? "rotate(180deg)" : "none",
                    transition: "transform 140ms",
                  }}
                />
              </button>
              {open && (
                <div
                  style={{
                    position: "absolute",
                    top: "calc(100% + 6px)",
                    right: 0,
                    minWidth: 260,
                    background: "#fff",
                    borderRadius: 12,
                    border: "1px solid #E2E8F0",
                    boxShadow:
                      "0 14px 40px rgba(11,31,59,0.18), 0 4px 12px rgba(11,31,59,0.08)",
                    padding: 6,
                    zIndex: 60,
                  }}
                >
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#64748B",
                      letterSpacing: 0.6,
                      padding: "8px 12px 6px",
                    }}
                  >
                    SWITCH FACILITY
                  </div>
                  {FACILITIES.map((f) => {
                    const sel = f === facility;
                    return (
                      <div
                        key={f}
                        onClick={() => {
                          setFacility(f);
                          setOpen(false);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "9px 12px",
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: sel ? 600 : 500,
                          color: sel ? HX_NAVY : "#475569",
                          background: sel ? "#F2F5FB" : "transparent",
                          cursor: "pointer",
                          fontFamily: "Poppins, system-ui, sans-serif",
                        }}
                        onMouseEnter={(e) => {
                          if (!sel)
                            e.currentTarget.style.background = "#FAFBFC";
                        }}
                        onMouseLeave={(e) => {
                          if (!sel)
                            e.currentTarget.style.background = "transparent";
                        }}
                      >
                        {sel ? (
                          <Icon
                            name="check"
                            size={12}
                            stroke={2.6}
                            style={{ color: HX_NAVY }}
                          />
                        ) : (
                          <span style={{ width: 12 }} />
                        )}
                        <span>{f}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      };

      // ── Finalization Summary modal ─────────────────────────────────
      const FinalizeSummaryModal = ({ result, onClose, onConfirm }) => {
        const [showAll, setShowAll] = useState(false);
        const completion = result.total
          ? Math.round((result.filled / result.total) * 100)
          : 100;
        const hasIssues = result.missing.length + result.warnings.length > 0;

        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15,23,42,0.45)",
              zIndex: 500,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              fontFamily: "Poppins, system-ui, sans-serif",
            }}
          >
            <div
              style={{
                width: 560,
                maxWidth: "100%",
                background: "#fff",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 24px 60px rgba(15,23,42,0.25)",
                display: "flex",
                flexDirection: "column",
                maxHeight: "90vh",
              }}
            >
              <div
                style={{
                  padding: "18px 24px",
                  background: "linear-gradient(135deg,#123257,#1E3A5F)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  color: "#fff",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: "rgba(255,255,255,0.12)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="checkCircle" size={18} stroke={2.2} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>
                    Finalization Summary
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
                    Review validation results before locking this record.
                  </div>
                </div>
                <button
                  onClick={onClose}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 8,
                    border: "none",
                    background: "rgba(255,255,255,0.15)",
                    cursor: "pointer",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>

              {/* Completion bar */}
              <div
                style={{
                  padding: "18px 24px 0",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontSize: 11,
                      fontWeight: 600,
                      color: "#64748B",
                      marginBottom: 6,
                    }}
                  >
                    <span>Completion</span>
                    <span style={{ color: HX_NAVY }}>
                      {result.filled} / {result.total} fields
                    </span>
                  </div>
                  <div
                    style={{
                      height: 8,
                      borderRadius: 4,
                      background: "#F1F5F9",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${completion}%`,
                        height: "100%",
                        background:
                          completion === 100
                            ? "#10B981"
                            : completion > 70
                            ? "#F59E0B"
                            : "#EF4444",
                        transition: "width 200ms",
                      }}
                    />
                  </div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 700, color: HX_NAVY }}>
                  {completion}%
                </div>
              </div>

              <div style={{ flex: 1, overflowY: "auto", padding: "18px 24px" }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: HX_NAVY,
                    marginBottom: 10,
                  }}
                >
                  Validation Result
                </div>

                {!hasIssues && (
                  <div
                    style={{
                      padding: 18,
                      borderRadius: 10,
                      background: "#D1FAE5",
                      border: "1px solid #A7F3D0",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      color: "#065F46",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <Icon name="checkCircle" size={16} stroke={2.2} /> All
                    required fields are complete. Ready to finalize.
                  </div>
                )}

                {result.missing.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#991B1B",
                        marginBottom: 6,
                        letterSpacing: "0.4px",
                      }}
                    >
                      MISSING REQUIRED ({result.missing.length})
                    </div>
                    {result.missing.map((m, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "10px 14px",
                          borderRadius: 8,
                          background: "#FEE2E2",
                          border: "1px solid #FECACA",
                          marginBottom: 6,
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <Icon
                          name="xCircle"
                          size={14}
                          style={{ color: "#DC2626" }}
                        />
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "#991B1B",
                            }}
                          >
                            {m.field}
                          </div>
                          <div style={{ fontSize: 11, color: "#7F1D1D" }}>
                            {m.section}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {result.warnings.length > 0 && (
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: 6,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#92400E",
                          letterSpacing: "0.4px",
                        }}
                      >
                        INCOMPLETE FIELDS ({result.warnings.length}) —
                        non-blocking
                      </div>
                      {result.warnings.length > 5 && (
                        <button
                          onClick={() => setShowAll((s) => !s)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: HX_NAVY,
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {showAll
                            ? "Show less"
                            : `Show all (${result.warnings.length})`}
                        </button>
                      )}
                    </div>
                    {(showAll
                      ? result.warnings
                      : result.warnings.slice(0, 5)
                    ).map((w, i) => (
                      <div
                        key={i}
                        style={{
                          padding: "8px 12px",
                          borderRadius: 6,
                          background: "#FFFBEB",
                          border: "1px solid #FDE68A",
                          marginBottom: 4,
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          fontSize: 11,
                        }}
                      >
                        <Icon
                          name="alertCircle"
                          size={12}
                          style={{ color: "#D97706" }}
                        />
                        <span style={{ color: "#78350F", fontWeight: 500 }}>
                          {w.section}
                        </span>
                        <span style={{ color: "#92400E" }}>·</span>
                        <span style={{ color: "#92400E" }}>{w.field}</span>
                      </div>
                    ))}
                    <div
                      style={{
                        marginTop: 8,
                        padding: "10px 14px",
                        borderRadius: 8,
                        background: "#FFFBEB",
                        border: "1px solid #FDE68A",
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 11,
                        color: "#78350F",
                      }}
                    >
                      <Icon name="info" size={12} />
                      You can still finalize. Once locked, you must import a new
                      record to make changes.
                    </div>
                  </div>
                )}
              </div>

              <div
                style={{
                  padding: "16px 24px",
                  borderTop: `1px solid ${HX_BORDER}`,
                  display: "flex",
                  gap: 10,
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={onClose}
                  style={{
                    padding: "10px 18px",
                    borderRadius: 10,
                    border: `1px solid ${HX_BORDER}`,
                    background: "#fff",
                    color: HX_NAVY,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Go Back &amp; Edit
                </button>
                <button
                  onClick={onConfirm}
                  disabled={result.missing.length > 0}
                  style={{
                    padding: "10px 22px",
                    borderRadius: 10,
                    border: "none",
                    background: result.missing.length > 0 ? "#E2E8F0" : HX_NAVY,
                    color: result.missing.length > 0 ? "#94A3B8" : "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor:
                      result.missing.length > 0 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow:
                      result.missing.length > 0
                        ? "none"
                        : "0 2px 8px rgba(18,50,87,0.25)",
                  }}
                >
                  <Icon name="lock" size={13} stroke={2.4} /> Confirm &amp;
                  Finalize
                </button>
              </div>
            </div>
          </div>
        );
      };

      // ── Main module ────────────────────────────────────────────────
      const FHSISModule = ({ onNavigate }) => {
        const [records, setRecords] = useState(() => {
          const saved = localStorage.getItem("fhsis.records");
          const SCHEMA = "v2-editor";
          const tag = localStorage.getItem("fhsis.records.schema");
          if (saved && tag === SCHEMA) return JSON.parse(saved);
          localStorage.setItem("fhsis.records.schema", SCHEMA);
          return MOCK_FHSIS_RECORDS;
        });
        const [view, setView] = useState({ kind: "list" }); // 'list' | 'enter' | 'form'
        const [finalizing, setFinalizing] = useState(null);
        const [showToast, toastNode] = useToast();

        useEffect(() => {
          localStorage.setItem("fhsis.records", JSON.stringify(records));
        }, [records]);

        const handleEnter = () => setView({ kind: "enter" });

        const handleLoad = (moduleKey, period) => {
          const cfg = (FHSIS_MODULES || []).find((m) => m.key === moduleKey);
          if (!cfg || !cfg.enabled) {
            showToast("That module is not enabled in this build.", "error");
            return;
          }
          const id = `DE-2025-${String(
            Math.floor(Math.random() * 9000) + 1000
          )}`;
          let data, moduleLabel, location;
          if (moduleKey === "fp") {
            data = buildFPDataset(period);
            moduleLabel = "Family Planning Services (M1)";
            location = "Lucena City — Ibabang Dupay";
          } else if (moduleKey === "oc") {
            data = buildOCDataset(period);
            moduleLabel = "Oral Health Care & Services";
            location = "Dagupan City, Pangasinan";
          } else {
            showToast("That module is not enabled in this build.", "error");
            return;
          }
          const newRecord = {
            id,
            module: moduleLabel,
            moduleKey,
            period,
            location,
            status: "Drafted",
            created: new Date().toISOString().slice(0, 10),
            data,
          };
          setRecords((rs) => [newRecord, ...rs]);
          setView({ kind: "form", recordId: id, mode: "edit" });
          showToast("Data loaded from Visits. Record saved as draft.");
        };

        const openRecord = (r, mode) => {
          let rec = r;
          if (!r.data) {
            if (r.moduleKey === "fp")
              rec = { ...r, data: buildFPDataset(r.period) };
            else if (r.moduleKey === "oc")
              rec = { ...r, data: buildOCDataset(r.period) };
            if (rec !== r)
              setRecords((rs) => rs.map((x) => (x.id === r.id ? rec : x)));
          }
          if (rec.moduleKey !== "fp" && rec.moduleKey !== "oc") {
            showToast("That module is not enabled in this build.", "error");
            return;
          }
          setView({ kind: "form", recordId: rec.id, mode });
        };

        const currentRecord =
          view.kind === "form"
            ? records.find((r) => r.id === view.recordId)
            : null;

        const handleSave = (data) => {
          setRecords((rs) =>
            rs.map((r) =>
              r.id === view.recordId
                ? {
                    ...r,
                    data,
                    status: r.status === "Finalized" ? r.status : "Drafted",
                  }
                : r
            )
          );
          showToast("Draft saved.");
        };

        const handleFinalizeOpen = (data) => {
          setRecords((rs) =>
            rs.map((r) => (r.id === view.recordId ? { ...r, data } : r))
          );
          const result = (
            currentRecord?.moduleKey === "oc" ? validateOC : validateFP
          )(data);
          setFinalizing({ data, result });
        };

        const handleFinalizeConfirm = () => {
          setRecords((rs) =>
            rs.map((r) =>
              r.id === view.recordId
                ? {
                    ...r,
                    status: "Finalized",
                    finalizedAt: new Date().toISOString().slice(0, 10),
                    data: finalizing.data,
                  }
                : r
            )
          );
          setFinalizing(null);
          setView({ kind: "list" });
          showToast("Record finalized and locked.");
        };

        return (
          <div
            style={{
              display: "flex",
              minHeight: "100vh",
              background: "linear-gradient(180deg, #0F1A2E 0%, #162036 100%)",
              fontFamily: "'Poppins', system-ui, sans-serif",
            }}
          >
            <Sidebar activeItem="Data Entries" onItemClick={onNavigate} />

            <div
              style={{
                marginLeft: useSidebarWidth(),
                marginRight: 12,
                marginTop: 12,
                marginBottom: 12,
                flex: 1,
                display: "flex",
                flexDirection: "column",
                minHeight: "calc(100vh - 24px)",
                background: HX_BG,
                borderRadius: 18,
                overflow: "hidden",
                boxShadow: "0 18px 40px rgba(8,15,30,0.25)",
                transition: "margin-left 220ms cubic-bezier(0.4,0,0.2,1)",
              }}
            >
              <FHSISHeader />
              <div
                style={{
                  flex: 1,
                  padding: "15px 15px",
                  display: "flex",
                  flexDirection: "column",
                  minHeight: 0,
                }}
              >
                {(view.kind === "list" || view.kind === "enter") && (
                  <RecordsList
                    records={records}
                    onEnterData={handleEnter}
                    onView={(r) => openRecord(r, "view")}
                    onEdit={(r) => openRecord(r, "edit")}
                  />
                )}
                {view.kind === "enter" && (
                  <EnterDataPanel
                    onCancel={() => setView({ kind: "list" })}
                    onLoad={handleLoad}
                  />
                )}
                {view.kind === "form" && currentRecord && (
                  <FormView
                    record={currentRecord}
                    mode={view.mode}
                    onBack={() => setView({ kind: "list" })}
                    onSave={handleSave}
                    onFinalize={handleFinalizeOpen}
                  />
                )}
              </div>
            </div>

            {finalizing && (
              <FinalizeSummaryModal
                result={finalizing.result}
                onClose={() => setFinalizing(null)}
                onConfirm={handleFinalizeConfirm}
              />
            )}

            {toastNode}
          </div>
        );
      };

      Object.assign(window, { FHSISModule });
