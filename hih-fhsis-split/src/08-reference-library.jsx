/* ═══════════════════════════════════════════════════════════════════════
   08-reference-library.jsx — Reference Library
   Source: babel block(s) [25]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 25 ─── */

      // FHSIS — Reference Library module
      // Centralized DOH MOP (Manual of Operations) population data used as denominators
      // for FHSIS reporting. Display-only viewer scoped by Region → Province →
      // Municipality/City → Barangay → Year. Auto-feeds eligible-population values
      // into FHSIS data-entry forms.

      const { useState, useEffect, useMemo, useRef } = React;

      // Tokens (match fhsis.jsx)
      const RL_NAVY = "#123257";
      const RL_BG = "#E1E9F3";
      const RL_HEAD_BG = "#F2F5FB";
      const RL_BORDER = "#E2E8F0";
      const RL_FIELD = "#F2F5FB";
      // Default placeholder fails WCAG AA (3.3:1 on #F2F5FB). WCAG mode swaps to #475569 (8.5:1).
      const RL_PLACEHOLDER = "#6D87AA";
      const RL_PLACEHOLDER_AA = "#475569";

      // WCAG context — flipped by toggle button. true => apply AA enhancements.
      const WCAGContext = React.createContext(false);
      const useWCAG = () => React.useContext(WCAGContext);

      // Inject focus-ring styles once (only takes effect when an element has data-wcag="on")
      (() => {
        if (document.getElementById("rl-wcag-css")) return;
        const s = document.createElement("style");
        s.id = "rl-wcag-css";
        s.textContent = `
    [data-wcag="on"] :focus-visible {
      outline: 3px solid #2563EB !important;
      outline-offset: 2px !important;
      border-radius: 6px;
    }
    [data-wcag="on"] .rl-row:hover { background: #EFF4FB !important; }
    .rl-sr-only {
      position: absolute; width: 1px; height: 1px; padding: 0;
      margin: -1px; overflow: hidden; clip: rect(0,0,0,0);
      white-space: nowrap; border: 0;
    }
  `;
        document.head.appendChild(s);
      })();

      // ── Mock geographic hierarchy ────────────────────────────────────
      const RL_GEO = {
        "REGION IV-A (CALABARZON)": {
          QUEZON: {
            "LUCENA CITY": [
              "BARANGAY 1 (POB.)",
              "BARANGAY 2 (POB.)",
              "IBABANG DUPAY",
              "IYAM",
              "KANLURANG MAYAO",
            ],
            AGDANGAN: ["BINAGBAG", "KANLURAN", "IBABANG KINAGUNAN", "SILANGAN"],
            ALABAT: ["BERNABE", "CAGBALOGO", "PIRIS", "POBLACION"],
            ATIMONAN: [
              "ANGELES",
              "BUHO",
              "INALIG",
              "MALUSAK",
              "SILANGAN POBLACION",
            ],
          },
          LAGUNA: {
            "CALAMBA CITY": ["BUCAL", "CANLUBANG", "HALANG", "PARIAN", "REAL"],
            "SAN PABLO CITY": ["BAGONG POOK", "CONCEPCION", "STA. ELENA"],
          },
        },
        "REGION I (ILOCOS REGION)": {
          "ILOCOS NORTE": {
            "LAOAG CITY": ["BARANGAY 1", "BARANGAY 5", "GABU NORTE"],
            BACARRA: ["BUYON", "CABARUAN", "NATBA"],
          },
        },
        "NCR (NATIONAL CAPITAL REGION)": {
          "METRO MANILA": {
            "QUEZON CITY": [
              "BAGONG SILANGAN",
              "COMMONWEALTH",
              "BARANGAY HOLY SPIRIT",
            ],
            MANILA: ["BINONDO", "INTRAMUROS", "TONDO"],
          },
        },
      };

      // ── Mock MOP population data per (year, barangay) ───────────────
      // Deterministic synthesis based on a string hash so the same selection
      // returns the same numbers every time.
      const rlHash = (s) => {
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return h;
      };

      const RL_AGE_GROUPS = [
        { key: "0-11m", label: "0–11 months", tag: "Infants" },
        { key: "12-59m", label: "12–59 months", tag: "Under-5" },
        { key: "5-9", label: "5–9 years", tag: "School age" },
        { key: "10-14", label: "10–14 years", tag: "Adolescent" },
        { key: "15-19", label: "15–19 years", tag: "Adolescent" },
        {
          key: "wra",
          label: "WRA 15–49 (Female)",
          tag: "Women, reproductive age",
          femaleOnly: true,
        },
        { key: "20-49", label: "20–49 years", tag: "Adult" },
        { key: "50-59", label: "50–59 years", tag: "Adult" },
        { key: "60p", label: "60+ years", tag: "Senior Citizen" },
      ];

      const computeRLData = (
        region,
        province,
        municipality,
        barangay,
        year
      ) => {
        // Base population scales with municipality + year
        const seed = rlHash(
          `${region}|${province}|${municipality}|${barangay}|${year}`
        );
        const base = 4500 + (seed % 9500); // 4500..14000
        const yearMul = year === 2027 ? 1.06 : year === 2026 ? 1.03 : 1.0;

        const distributions = [
          { k: "0-11m", pct: 0.02 },
          { k: "12-59m", pct: 0.085 },
          { k: "5-9", pct: 0.105 },
          { k: "10-14", pct: 0.11 },
          { k: "15-19", pct: 0.105 },
          { k: "20-49", pct: 0.42 },
          { k: "50-59", pct: 0.09 },
          { k: "60p", pct: 0.065 },
        ];
        const rows = {};
        let totalM = 0,
          totalF = 0;

        for (const d of distributions) {
          const total = Math.round(base * d.pct * yearMul);
          // mild M/F skew per age group
          const fSkew =
            d.k === "60p"
              ? 0.54
              : d.k === "20-49"
              ? 0.52
              : d.k === "0-11m"
              ? 0.49
              : 0.51;
          const female = Math.round(total * fSkew);
          const male = total - female;
          rows[d.k] = { male, female, total };
          totalM += male;
          totalF += female;
        }
        // WRA 15-49 (Female) = sum of female 15-19 + 20-49 (partial, but we estimate 0.85 of 20-49 female falls within 20-49 range)
        const wraF = Math.round(
          rows["15-19"].female + rows["20-49"].female * 0.84
        );
        rows["wra"] = { male: 0, female: wraF, total: wraF };

        const totalPop = totalM + totalF;
        const households = Math.round(totalPop / 4.3); // PSA avg household size ~4.3

        return {
          rows,
          totals: { male: totalM, female: totalF, total: totalPop },
          households,
        };
      };

      // ── Toast ────────────────────────────────────────────────────────
      const useRLToast = () => {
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

      // ── Field dropdown — WCAG AA compliant (combobox pattern) ───────
      const RLField = ({
        label,
        value,
        placeholder,
        options,
        onChange,
        disabled,
        width,
      }) => {
        const wcag = useWCAG();
        const [open, setOpen] = useState(false);
        const [activeIdx, setActiveIdx] = useState(-1);
        const ref = useRef(null);
        const btnRef = useRef(null);
        const listId = React.useId
          ? React.useId()
          : `rl-list-${label.replace(/\W/g, "")}`;
        const labelId = `${listId}-label`;

        useEffect(() => {
          if (!open) {
            setActiveIdx(-1);
            return;
          }
          const h = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", h);
          return () => document.removeEventListener("mousedown", h);
        }, [open]);

        const commit = (o) => {
          onChange(o);
          setOpen(false);
          btnRef.current?.focus();
        };

        const onKeyDown = (e) => {
          if (disabled) return;
          if (!open) {
            if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen(true);
              setActiveIdx(Math.max(0, options.indexOf(value)));
            }
            return;
          }
          if (e.key === "Escape") {
            e.preventDefault();
            setOpen(false);
            btnRef.current?.focus();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIdx((i) => Math.min(options.length - 1, i + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIdx((i) => Math.max(0, i - 1));
          } else if (e.key === "Home") {
            e.preventDefault();
            setActiveIdx(0);
          } else if (e.key === "End") {
            e.preventDefault();
            setActiveIdx(options.length - 1);
          } else if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            if (activeIdx >= 0 && options[activeIdx])
              commit(options[activeIdx]);
          } else if (e.key === "Tab") {
            setOpen(false);
          }
        };

        const rowHeight = wcag ? 44 : 38;
        const phColor = wcag ? RL_PLACEHOLDER_AA : RL_PLACEHOLDER;

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              minWidth: width ? undefined : 180,
              flex: width ? `0 0 ${width}px` : "1 1 200px",
            }}
          >
            <label
              id={labelId}
              htmlFor={`${listId}-btn`}
              style={{
                fontFamily: "Poppins, system-ui, sans-serif",
                fontSize: 13,
                fontWeight: 500,
                color: RL_NAVY,
              }}
            >
              {label}
            </label>
            <div ref={ref} style={{ position: "relative" }}>
              <button
                id={`${listId}-btn`}
                ref={btnRef}
                onClick={() => !disabled && setOpen((o) => !o)}
                onKeyDown={onKeyDown}
                disabled={disabled}
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={open}
                aria-controls={listId}
                aria-labelledby={labelId}
                aria-disabled={disabled}
                style={{
                  width: "100%",
                  height: 46,
                  padding: "0 16px",
                  borderRadius: 8,
                  background: disabled ? "#F8FAFC" : RL_FIELD,
                  border: `1px solid ${open ? RL_NAVY : RL_BORDER}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  cursor: disabled ? "not-allowed" : "pointer",
                  fontFamily: "Poppins, system-ui, sans-serif",
                  transition: "border 140ms ease, background 140ms ease",
                }}
              >
                <span
                  style={{
                    fontSize: 13.5,
                    fontWeight: value ? 500 : 400,
                    color: value ? RL_NAVY : phColor,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                    flex: 1,
                    textAlign: "left",
                  }}
                >
                  {value || placeholder}
                </span>
                <Icon
                  name="chevD"
                  size={14}
                  style={{
                    color: disabled ? "#CBD5E1" : RL_NAVY,
                    transform: open ? "rotate(180deg)" : "none",
                    transition: "transform 140ms",
                    flexShrink: 0,
                  }}
                />
              </button>
              {open && !disabled && (
                <ul
                  id={listId}
                  role="listbox"
                  aria-labelledby={labelId}
                  tabIndex={-1}
                  style={{
                    position: "absolute",
                    top: 50,
                    left: 0,
                    right: 0,
                    zIndex: 50,
                    background: "#fff",
                    border: `1px solid ${RL_BORDER}`,
                    borderRadius: 10,
                    boxShadow: "0 14px 40px rgba(11,31,59,0.14)",
                    padding: 4,
                    maxHeight: 260,
                    overflowY: "auto",
                    margin: 0,
                    listStyle: "none",
                    fontFamily: "Poppins, system-ui, sans-serif",
                  }}
                >
                  {options.length === 0 && (
                    <li
                      role="presentation"
                      style={{
                        padding: "14px 12px",
                        fontSize: 12,
                        color: "#64748B",
                      }}
                    >
                      No options — select a parent first
                    </li>
                  )}
                  {options.map((o, i) => {
                    const sel = o === value;
                    const active = i === activeIdx;
                    return (
                      <li
                        key={o}
                        role="option"
                        aria-selected={sel}
                        onClick={() => commit(o)}
                        onMouseEnter={() => setActiveIdx(i)}
                        style={{
                          padding: "0 12px",
                          minHeight: rowHeight,
                          borderRadius: 7,
                          cursor: "pointer",
                          fontSize: 13,
                          fontWeight: sel ? 600 : 500,
                          color: sel ? RL_NAVY : "#334155",
                          background: active
                            ? "#E8F0FE"
                            : sel
                            ? "#F2F5FB"
                            : "transparent",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {sel ? (
                          <Icon
                            name="check"
                            size={12}
                            stroke={2.6}
                            style={{ color: RL_NAVY }}
                          />
                        ) : (
                          <span style={{ width: 12 }} />
                        )}
                        <span>{o}</span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        );
      };

      // ── Stat card — MODERN 2 (split: navy gradient header + white body, w/ curve) ──
      const RLStatCardModern2 = ({
        label,
        value,
        icon,
        accent,
        trend,
        trendKind,
      }) => {
        const trendColors =
          trendKind === "down"
            ? { bg: "#FEF3C7", fg: "#92400E", arrow: "↘" }
            : { bg: "#DCFCE7", fg: "#166534", arrow: "↗" };

        return (
          <div
            style={{
              flex: 1,
              minWidth: 180,
              borderRadius: 18,
              background: "#FFFFFF",
              boxShadow: `
        0 1px 0 0 rgba(255,255,255,0.9) inset,
        0 0 0 1px rgba(15,23,42,0.05),
        0 4px 8px rgba(15,23,42,0.05),
        0 18px 32px -10px rgba(15,23,42,0.14)
      `,
              fontFamily: "Poppins, system-ui, sans-serif",
              position: "relative",
              overflow: "hidden",
              transition: "transform 200ms ease, box-shadow 200ms ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-3px)";
              e.currentTarget.style.boxShadow = `
          0 1px 0 0 rgba(255,255,255,0.9) inset,
          0 0 0 1px rgba(15,23,42,0.05),
          0 6px 12px rgba(15,23,42,0.08),
          0 24px 40px -10px rgba(15,23,42,0.18)
        `;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = `
          0 1px 0 0 rgba(255,255,255,0.9) inset,
          0 0 0 1px rgba(15,23,42,0.05),
          0 4px 8px rgba(15,23,42,0.05),
          0 18px 32px -10px rgba(15,23,42,0.14)
        `;
            }}
          >
            {/* Navy gradient header */}
            <div
              style={{
                background: `
          radial-gradient(circle at 85% 30%, rgba(96,165,250,0.18), transparent 55%),
          linear-gradient(135deg, #0F2A4D 0%, #1F518A 60%, #2A6FDB 100%)
        `,
                padding: "16px 18px 24px",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                position: "relative",
              }}
            >
              {/* Icon badge — round, translucent */}
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.14)",
                  backdropFilter: "blur(2px)",
                  border: "1px solid rgba(255,255,255,0.18)",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.22)",
                  flexShrink: 0,
                }}
              >
                <Icon name={icon} size={17} stroke={2} aria-hidden="true" />
              </div>

              {/* Top-right arrow */}
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.10)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  color: "#FFFFFF",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
                aria-hidden="true"
              >
                ↗
              </div>
            </div>

            {/* Curved divider — white svg "scoop" notched into the header */}
            <svg
              viewBox="0 0 100 12"
              preserveAspectRatio="none"
              aria-hidden="true"
              style={{
                display: "block",
                width: "100%",
                height: 14,
                marginTop: -12,
                position: "relative",
                zIndex: 1,
              }}
            >
              <path d="M0,12 L0,4 Q50,-8 100,4 L100,12 Z" fill="#FFFFFF" />
            </svg>

            {/* White body */}
            <div style={{ padding: "4px 18px 16px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  flexWrap: "wrap",
                  marginBottom: 6,
                }}
              >
                <div
                  style={{
                    fontSize: 28,
                    fontWeight: 700,
                    color: RL_NAVY,
                    lineHeight: 1,
                    letterSpacing: "-0.5px",
                  }}
                >
                  {value}
                </div>
                {trend && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 3,
                      padding: "3px 8px",
                      borderRadius: 999,
                      background: trendColors.bg,
                      color: trendColors.fg,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    <span aria-hidden="true">{trendColors.arrow}</span>
                    {trend}
                  </div>
                )}
              </div>
              <div
                style={{ fontSize: 12.5, color: "#64748B", fontWeight: 500 }}
              >
                {label}
              </div>
            </div>
          </div>
        );
      };

      // ── Stat card — CLASSIC (original navy gradient) ────────────
      const RLStatCardClassic = ({ label, value, icon, tone }) => (
        <div
          style={{
            flex: 1,
            minWidth: 180,
            borderRadius: 12,
            padding: "20px 22px",
            background:
              tone || "linear-gradient(135deg, #123257 0%, #1F518A 100%)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
            fontFamily: "Poppins, system-ui, sans-serif",
            color: "#fff",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.82)",
                  letterSpacing: "0.2px",
                }}
              >
                {label}
              </div>
              <div
                style={{
                  fontSize: 30,
                  fontWeight: 700,
                  marginTop: 6,
                  lineHeight: 1.1,
                  letterSpacing: "-0.3px",
                }}
              >
                {value}
              </div>
            </div>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 9,
                background: "rgba(255,255,255,0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                flexShrink: 0,
              }}
            >
              <Icon name={icon} size={18} stroke={2} aria-hidden="true" />
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              right: -28,
              bottom: -28,
              width: 100,
              height: 100,
              borderRadius: "50%",
              border: "1px solid rgba(255,255,255,0.08)",
              pointerEvents: "none",
            }}
          />
        </div>
      );

      // ── Stat card — MODERN (light, 3D-layered, with trend chips) ───────
      const RLStatCard = ({
        label,
        value,
        icon,
        accent,
        trend,
        trendKind,
        lift,
      }) => {
        // accent: { bg, fg } for the icon badge
        // trend: optional string like "+3.72%" — trendKind: 'up' | 'down'
        const trendColors =
          trendKind === "down"
            ? { bg: "#FEF3C7", fg: "#92400E", arrow: "↘" }
            : { bg: "#DCFCE7", fg: "#166534", arrow: "↗" };

        return (
          <div
            style={{
              flex: 1,
              minWidth: 180,
              borderRadius: 18,
              padding: "18px 20px 20px",
              background: "#FFFFFF",
              // layered shadow → "floating 3D" effect
              boxShadow: `
        0 1px 0 0 rgba(255,255,255,0.9) inset,
        0 0 0 1px rgba(15,23,42,0.04),
        0 2px 4px rgba(15,23,42,0.04),
        0 12px 24px -8px rgba(15,23,42,0.10),
        0 24px 48px -16px rgba(15,23,42,0.08)
      `,
              fontFamily: "Poppins, system-ui, sans-serif",
              position: "relative",
              // subtle vertical lift for staggered 3D row
              transform: `translateY(${lift || 0}px)`,
              transition:
                "transform 220ms cubic-bezier(0.22,1,0.36,1), box-shadow 220ms ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = `translateY(${
                (lift || 0) - 4
              }px)`;
              e.currentTarget.style.boxShadow = `
          0 1px 0 0 rgba(255,255,255,0.9) inset,
          0 0 0 1px rgba(15,23,42,0.04),
          0 4px 8px rgba(15,23,42,0.06),
          0 16px 32px -8px rgba(15,23,42,0.14),
          0 32px 56px -16px rgba(15,23,42,0.10)
        `;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = `translateY(${lift || 0}px)`;
              e.currentTarget.style.boxShadow = `
          0 1px 0 0 rgba(255,255,255,0.9) inset,
          0 0 0 1px rgba(15,23,42,0.04),
          0 2px 4px rgba(15,23,42,0.04),
          0 12px 24px -8px rgba(15,23,42,0.10),
          0 24px 48px -16px rgba(15,23,42,0.08)
        `;
            }}
          >
            {/* Top row: icon badge + decorative arrow link */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: accent.bg,
                  color: accent.fg,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  // inner highlight for 3D
                  boxShadow:
                    "inset 0 1px 0 rgba(255,255,255,0.6), 0 2px 4px rgba(15,23,42,0.06)",
                  flexShrink: 0,
                }}
              >
                <Icon name={icon} size={18} stroke={2} aria-hidden="true" />
              </div>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  background: "#F1F5F9",
                  color: "#475569",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 700,
                }}
                aria-hidden="true"
              >
                ↗
              </div>
            </div>

            {/* Value + trend chip */}
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 10,
                flexWrap: "wrap",
                marginBottom: 6,
              }}
            >
              <div
                style={{
                  fontSize: 28,
                  fontWeight: 700,
                  color: RL_NAVY,
                  lineHeight: 1,
                  letterSpacing: "-0.5px",
                }}
              >
                {value}
              </div>
              {trend && (
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 3,
                    padding: "3px 8px",
                    borderRadius: 999,
                    background: trendColors.bg,
                    color: trendColors.fg,
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  <span aria-hidden="true">{trendColors.arrow}</span>
                  {trend}
                </div>
              )}
            </div>

            {/* Label */}
            <div style={{ fontSize: 12.5, color: "#64748B", fontWeight: 500 }}>
              {label}
            </div>
          </div>
        );
      };

      // ── Import MOP modal ────────────────────────────────────────────
      const RLImportModal = ({ onCancel, onImport }) => {
        const [year, setYear] = useState("2025");
        const [file, setFile] = useState(null);
        const [stage, setStage] = useState("pick"); // pick | parsing | done
        const [mounted, setMounted] = useState(false);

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

        const startImport = () => {
          setStage("parsing");
          setTimeout(() => setStage("done"), 1600);
        };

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
                maxWidth: 540,
                background: "#fff",
                borderRadius: 16,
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
              <button
                onClick={onCancel}
                aria-label="Close import dialog"
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  width: 32,
                  height: 32,
                  borderRadius: "50%",
                  border: "none",
                  background: "#F1F5F9",
                  color: "#475569",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="x" size={16} stroke={2.4} />
              </button>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginBottom: 8,
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 10,
                    background: "#E8F0FE",
                    color: RL_NAVY,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon
                    name="download"
                    size={20}
                    stroke={2}
                    style={{ transform: "rotate(180deg)" }}
                  />
                </div>
                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: RL_NAVY,
                      lineHeight: 1.25,
                    }}
                  >
                    Import DOH MOP Population Data
                  </div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                    Upload the official DOH Manual of Operations Excel file
                  </div>
                </div>
              </div>

              {stage === "pick" && (
                <>
                  <div style={{ marginTop: 16 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: RL_NAVY,
                        marginBottom: 6,
                      }}
                    >
                      Projection Year
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      {["2024", "2025", "2026", "2027"].map((y) => {
                        const on = year === y;
                        return (
                          <button
                            key={y}
                            onClick={() => setYear(y)}
                            style={{
                              padding: "8px 16px",
                              borderRadius: 8,
                              border: `1.5px solid ${on ? RL_NAVY : RL_BORDER}`,
                              background: on ? RL_NAVY : "#fff",
                              color: on ? "#fff" : RL_NAVY,
                              fontSize: 13,
                              fontWeight: 600,
                              cursor: "pointer",
                              fontFamily: "inherit",
                              transition: "all 120ms",
                            }}
                          >
                            {y}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        color: RL_NAVY,
                        marginBottom: 6,
                      }}
                    >
                      Source File
                    </div>
                    <label
                      htmlFor="rl-file"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "16px 18px",
                        borderRadius: 10,
                        border: `2px dashed ${file ? RL_NAVY : "#CBD5E1"}`,
                        background: file ? "#F2F5FB" : "#FAFBFC",
                        cursor: "pointer",
                        transition: "border 140ms, background 140ms",
                      }}
                    >
                      <input
                        id="rl-file"
                        type="file"
                        accept=".xlsx,.xls,.csv"
                        style={{ display: "none" }}
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                      />
                      <div
                        style={{
                          width: 36,
                          height: 36,
                          borderRadius: 8,
                          background: "#E8F0FE",
                          color: RL_NAVY,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="file" size={18} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13.5,
                            fontWeight: 600,
                            color: RL_NAVY,
                          }}
                        >
                          {file ? file.name : "Click to choose an Excel file"}
                        </div>
                        <div
                          style={{
                            fontSize: 11.5,
                            color: "#64748B",
                            marginTop: 2,
                          }}
                        >
                          {file
                            ? `${(file.size / 1024).toFixed(1)} KB`
                            : "Accepted formats: .xlsx, .xls, .csv"}
                        </div>
                      </div>
                    </label>
                    <div
                      style={{
                        fontSize: 11.5,
                        color: "#94A3B8",
                        marginTop: 8,
                        lineHeight: 1.5,
                      }}
                    >
                      Example:{" "}
                      <span
                        style={{
                          fontFamily: "ui-monospace, monospace",
                          color: "#475569",
                        }}
                      >
                        DOH_Quezon_Prov_Population_2025.xlsx
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      gap: 10,
                      marginTop: 22,
                    }}
                  >
                    <button
                      onClick={onCancel}
                      style={{
                        padding: "9px 18px",
                        borderRadius: 999,
                        border: "none",
                        background: "transparent",
                        color: RL_NAVY,
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={startImport}
                      disabled={!file}
                      style={{
                        padding: "10px 22px",
                        borderRadius: 999,
                        border: "none",
                        background: file ? RL_NAVY : "#CBD5E1",
                        color: "#fff",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: file ? "pointer" : "not-allowed",
                        fontFamily: "inherit",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Icon name="check" size={13} stroke={2.6} /> Parse &
                      Import
                    </button>
                  </div>
                </>
              )}

              {stage === "parsing" && (
                <div style={{ padding: "40px 12px 28px", textAlign: "center" }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      margin: "0 auto 16px",
                      background: "#E8F0FE",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: RL_NAVY,
                      animation: "rlSpin 1.2s linear infinite",
                    }}
                  >
                    <Icon name="rotate" size={26} stroke={2.2} />
                  </div>
                  <div
                    style={{ fontSize: 15, fontWeight: 700, color: RL_NAVY }}
                  >
                    Parsing population data…
                  </div>
                  <div
                    style={{ fontSize: 12.5, color: "#64748B", marginTop: 4 }}
                  >
                    Reading worksheet, normalizing age groups, validating
                    totals.
                  </div>
                  <style>{`@keyframes rlSpin { from{transform:rotate(0)} to{transform:rotate(360deg)} }`}</style>
                </div>
              )}

              {stage === "done" && (
                <div style={{ padding: "32px 12px 20px", textAlign: "center" }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: "50%",
                      margin: "0 auto 16px",
                      background: "#DCFCE7",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#1F8A5B",
                    }}
                  >
                    <Icon name="check" size={28} stroke={2.6} />
                  </div>
                  <div
                    style={{ fontSize: 16, fontWeight: 700, color: RL_NAVY }}
                  >
                    Import successful
                  </div>
                  <div
                    style={{
                      fontSize: 12.5,
                      color: "#64748B",
                      marginTop: 6,
                      lineHeight: 1.5,
                    }}
                  >
                    Loaded population projections for year{" "}
                    <strong style={{ color: RL_NAVY }}>{year}</strong> from{" "}
                    <strong style={{ color: RL_NAVY }}>
                      {file?.name || "source file"}
                    </strong>
                    .<br />
                    These values are now available as denominators in FHSIS
                    modules.
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginTop: 18,
                    }}
                  >
                    <button
                      onClick={() => onImport({ year, fileName: file?.name })}
                      style={{
                        padding: "10px 22px",
                        borderRadius: 999,
                        border: "none",
                        background: RL_NAVY,
                        color: "#fff",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      };

      // ── Header (reuses system header) ───────────────────────────────
      const RLHeader = () => (
        <div
          style={{
            height: 74,
            background: "#fff",
            display: "flex",
            alignItems: "center",
            padding: "15px 20px",
            borderBottom: `1px solid ${RL_BORDER}`,
            justifyContent: "space-between",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontFamily: "Poppins, system-ui, sans-serif",
              fontSize: 22,
              fontWeight: 700,
              color: RL_NAVY,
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
              background: RL_HEAD_BG,
              border: `1px solid ${RL_BORDER}`,
            }}
          >
            <Icon name="building" size={14} style={{ color: RL_NAVY }} />
            <span
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: RL_NAVY,
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              Bizbox Med BPA
            </span>
          </div>
        </div>
      );

      // ── Empty state — pre-load ──────────────────────────────────────
      const RLEmptyState = () => (
        <div
          style={{
            flex: 1,
            background: "#fff",
            borderRadius: 12,
            border: `1px solid ${RL_BORDER}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 40,
            minHeight: 380,
            fontFamily: "Poppins, system-ui, sans-serif",
          }}
        >
          <div style={{ textAlign: "center", maxWidth: 460 }}>
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: 20,
                margin: "0 auto 18px",
                background: "#F2F5FB",
                color: RL_NAVY,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <Icon name="book" size={36} stroke={1.6} />
              <div
                style={{
                  position: "absolute",
                  right: -6,
                  bottom: -6,
                  width: 30,
                  height: 30,
                  borderRadius: "50%",
                  background: "#fff",
                  border: `2px solid ${RL_FIELD}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: RL_NAVY,
                }}
              >
                <Icon name="search" size={13} stroke={2.4} />
              </div>
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, color: RL_NAVY }}>
              Select an Address &amp; Year
            </div>
            <div
              style={{
                fontSize: 13,
                color: "#64748B",
                marginTop: 8,
                lineHeight: 1.55,
              }}
            >
              Choose a Region → Province → Municipality/City → Barangay, pick a
              projection year, then click{" "}
              <strong style={{ color: RL_NAVY }}>Load Data</strong> to view DOH
              MOP population figures for that location.
            </div>
            <div
              style={{
                marginTop: 18,
                padding: "12px 14px",
                borderRadius: 8,
                background: "#FFF7ED",
                border: "1px solid #D97757",
                color: "#7C2D12",
                fontSize: 13,
                fontWeight: 500,
                lineHeight: 1.5,
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
              role="note"
            >
              <Icon name="info" size={14} aria-hidden="true" />
              Values come from the DOH-issued MOP file — they cannot be edited
              here.
            </div>
          </div>
        </div>
      );

      // ── Loaded view — stats + age-group table ───────────────────────
      const RLLoadedView = ({
        region,
        province,
        municipality,
        barangay,
        year,
        importMeta,
        cardStyle,
      }) => {
        const data = useMemo(
          () => computeRLData(region, province, municipality, barangay, year),
          [region, province, municipality, barangay, year]
        );

        const fmt = (n) => n.toLocaleString("en-US");

        return (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Stat cards — toggleable between classic, modern, and modern2 */}
            {cardStyle === "classic" ? (
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <RLStatCardClassic
                  label="Total Projected Population"
                  value={fmt(data.totals.total)}
                  icon="users"
                />
                <RLStatCardClassic
                  label="Total Projected Households"
                  value={fmt(data.households)}
                  icon="home"
                  tone="linear-gradient(135deg, #1F518A 0%, #2A6FDB 100%)"
                />
                <RLStatCardClassic
                  label="Male Population"
                  value={fmt(data.totals.male)}
                  icon="user"
                  tone="linear-gradient(135deg, #0F3D75 0%, #1B5BA8 100%)"
                />
                <RLStatCardClassic
                  label="Female Population"
                  value={fmt(data.totals.female)}
                  icon="user"
                  tone="linear-gradient(135deg, #122E54 0%, #234C84 100%)"
                />
              </div>
            ) : cardStyle === "modern2" ? (
              <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
                <RLStatCardModern2
                  label="Total Projected Population"
                  value={fmt(data.totals.total)}
                  icon="users"
                  trend="+3.20%"
                  trendKind="up"
                />
                <RLStatCardModern2
                  label="Total Projected Households"
                  value={fmt(data.households)}
                  icon="home"
                  trend="+5.02%"
                  trendKind="up"
                />
                <RLStatCardModern2
                  label="Male Population"
                  value={fmt(data.totals.male)}
                  icon="user"
                  trend="+1.84%"
                  trendKind="up"
                />
                <RLStatCardModern2
                  label="Female Population"
                  value={fmt(data.totals.female)}
                  icon="user"
                  trend="+2.11%"
                  trendKind="up"
                />
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  gap: 16,
                  flexWrap: "wrap",
                  paddingTop: 14,
                  paddingBottom: 6,
                }}
              >
                <RLStatCard
                  label="Total Projected Population"
                  value={fmt(data.totals.total)}
                  icon="users"
                  accent={{ bg: "#DBEAFE", fg: "#1E40AF" }}
                  trend="+3.20%"
                  trendKind="up"
                  lift={0}
                />
                <RLStatCard
                  label="Total Projected Households"
                  value={fmt(data.households)}
                  icon="home"
                  accent={{ bg: "#DCFCE7", fg: "#166534" }}
                  trend="+5.02%"
                  trendKind="up"
                  lift={-10}
                />
                <RLStatCard
                  label="Male Population"
                  value={fmt(data.totals.male)}
                  icon="user"
                  accent={{ bg: "#EDE9FE", fg: "#5B21B6" }}
                  trend="+1.84%"
                  trendKind="up"
                  lift={-4}
                />
                <RLStatCard
                  label="Female Population"
                  value={fmt(data.totals.female)}
                  icon="user"
                  accent={{ bg: "#FEE2E2", fg: "#9F1239" }}
                  trend="+2.11%"
                  trendKind="up"
                  lift={-14}
                />
              </div>
            )}

            {/* Age-group table */}
            <section
              aria-labelledby="rl-breakdown-title"
              style={{
                background: "#fff",
                borderRadius: 12,
                border: `1px solid ${RL_BORDER}`,
                overflow: "hidden",
                fontFamily: "Poppins, system-ui, sans-serif",
                boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
              }}
            >
              {/* Section header */}
              <div
                style={{
                  padding: "18px 24px",
                  borderBottom: `1px solid ${RL_BORDER}`,
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <h2
                    id="rl-breakdown-title"
                    style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: RL_NAVY,
                      margin: 0,
                    }}
                  >
                    Population Breakdown by Age Group
                  </h2>
                  <div style={{ fontSize: 13, color: "#475569", marginTop: 4 }}>
                    DOH Population Projection Age Groupings
                  </div>
                </div>
                <div
                  role="status"
                  aria-label="This table is read-only. Values are not editable."
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "6px 12px",
                    borderRadius: 999,
                    background: "#F2F5FB",
                    border: `1px solid ${RL_BORDER}`,
                    fontSize: 12,
                    fontWeight: 600,
                    color: RL_NAVY,
                  }}
                >
                  <Icon name="lock" size={12} stroke={2.2} aria-hidden="true" />
                  Display only — values not editable
                </div>
              </div>

              {/* Semantic table */}
              <div style={{ overflowX: "auto" }}>
                <table
                  role="table"
                  aria-describedby="rl-breakdown-title"
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontFamily: "Poppins, system-ui, sans-serif",
                  }}
                >
                  <caption className="rl-sr-only">
                    Population breakdown by age group for {barangay},{" "}
                    {municipality}, {province}, year {year}.
                  </caption>
                  <thead
                    style={{
                      background: RL_HEAD_BG,
                      borderBottom: `1px solid ${RL_BORDER}`,
                    }}
                  >
                    <tr>
                      <th
                        scope="col"
                        style={{
                          padding: "14px 24px",
                          textAlign: "left",
                          fontSize: 12,
                          fontWeight: 700,
                          color: RL_NAVY,
                          letterSpacing: "0.3px",
                        }}
                      >
                        Age Group
                      </th>
                      <th
                        scope="col"
                        style={{
                          padding: "14px 20px",
                          textAlign: "right",
                          fontSize: 12,
                          fontWeight: 700,
                          color: RL_NAVY,
                          letterSpacing: "0.3px",
                        }}
                      >
                        Male
                      </th>
                      <th
                        scope="col"
                        style={{
                          padding: "14px 20px",
                          textAlign: "right",
                          fontSize: 12,
                          fontWeight: 700,
                          color: RL_NAVY,
                          letterSpacing: "0.3px",
                        }}
                      >
                        Female
                      </th>
                      <th
                        scope="col"
                        style={{
                          padding: "14px 24px 14px 20px",
                          textAlign: "right",
                          fontSize: 12,
                          fontWeight: 700,
                          color: RL_NAVY,
                          letterSpacing: "0.3px",
                        }}
                      >
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {RL_AGE_GROUPS.map((g) => {
                      const row = data.rows[g.key];
                      const isWRA = g.key === "wra";
                      return (
                        <tr
                          key={g.key}
                          className="rl-row"
                          style={{
                            borderBottom: "1px solid #F1F5F9",
                            background: isWRA ? "#FFF9F2" : "#fff",
                            fontSize: 13.5,
                            color: RL_NAVY,
                          }}
                        >
                          <th
                            scope="row"
                            style={{
                              padding: "14px 24px",
                              textAlign: "left",
                              fontWeight: 600,
                            }}
                          >
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 10,
                              }}
                            >
                              <span>{g.label}</span>
                              <span
                                style={{
                                  fontSize: 10.5,
                                  fontWeight: 600,
                                  padding: "2px 8px",
                                  borderRadius: 999,
                                  background: isWRA ? "#FFEDD8" : "#F1F5F9",
                                  color: isWRA ? "#7C2D12" : "#475569",
                                  whiteSpace: "nowrap",
                                }}
                              >
                                {g.tag}
                              </span>
                            </span>
                          </th>
                          <td
                            style={{
                              padding: "14px 20px",
                              textAlign: "right",
                              fontFamily: 'ui-monospace, "SF Mono", monospace',
                              fontWeight: 500,
                            }}
                          >
                            {g.femaleOnly ? (
                              <span
                                style={{ color: "#64748B" }}
                                aria-label="not applicable"
                              >
                                —
                              </span>
                            ) : (
                              fmt(row.male)
                            )}
                          </td>
                          <td
                            style={{
                              padding: "14px 20px",
                              textAlign: "right",
                              fontFamily: 'ui-monospace, "SF Mono", monospace',
                              fontWeight: 500,
                            }}
                          >
                            {fmt(row.female)}
                          </td>
                          <td
                            style={{
                              padding: "14px 24px 14px 20px",
                              textAlign: "right",
                              fontFamily: 'ui-monospace, "SF Mono", monospace',
                              fontWeight: 700,
                            }}
                          >
                            {fmt(row.total)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr
                      style={{
                        background: RL_NAVY,
                        color: "#fff",
                        fontSize: 13.5,
                        fontWeight: 700,
                      }}
                    >
                      <th
                        scope="row"
                        style={{
                          padding: "14px 24px",
                          textAlign: "left",
                          color: "#fff",
                        }}
                      >
                        TOTAL
                      </th>
                      <td
                        style={{
                          padding: "14px 20px",
                          textAlign: "right",
                          fontFamily: 'ui-monospace, "SF Mono", monospace',
                        }}
                      >
                        {fmt(data.totals.male)}
                      </td>
                      <td
                        style={{
                          padding: "14px 20px",
                          textAlign: "right",
                          fontFamily: 'ui-monospace, "SF Mono", monospace',
                        }}
                      >
                        {fmt(data.totals.female)}
                      </td>
                      <td
                        style={{
                          padding: "14px 24px 14px 20px",
                          textAlign: "right",
                          fontFamily: 'ui-monospace, "SF Mono", monospace',
                        }}
                      >
                        {fmt(data.totals.total)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Provenance footer */}
              <div
                style={{
                  padding: "12px 24px",
                  borderTop: `1px solid ${RL_BORDER}`,
                  background: "#FAFBFC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  flexWrap: "wrap",
                  fontFamily: "Poppins, system-ui, sans-serif",
                  fontSize: 12,
                  color: "#475569",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Icon name="file" size={12} aria-hidden="true" />
                  <span>
                    Source:{" "}
                    <span style={{ color: RL_NAVY, fontWeight: 600 }}>
                      {importMeta?.fileName ||
                        `DOH_${province}_Population.xlsx`}
                    </span>{" "}
                    · {year} projections
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <span>
                    Last imported:{" "}
                    <span style={{ color: RL_NAVY, fontWeight: 600 }}>
                      Apr 12, 2025
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Used by:{" "}
                    <span style={{ color: RL_NAVY, fontWeight: 600 }}>
                      FP, MCH, CCM, ESH
                    </span>{" "}
                    reports
                  </span>
                </div>
              </div>
            </section>

            {/* Dependent modules info */}
            <section
              aria-labelledby="rl-deps-title"
              style={{
                background: "#fff",
                borderRadius: 12,
                border: `1px solid ${RL_BORDER}`,
                padding: "18px 22px",
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 12,
                }}
              >
                <Icon
                  name="sparkle"
                  size={14}
                  style={{ color: RL_NAVY }}
                  aria-hidden="true"
                />
                <h2
                  id="rl-deps-title"
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: RL_NAVY,
                    margin: 0,
                  }}
                >
                  Auto-populated denominators
                </h2>
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: "#475569",
                  marginBottom: 14,
                  lineHeight: 1.5,
                }}
              >
                These population figures are automatically used as
                eligible-population denominators across FHSIS rate-based
                indicators.
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: 10,
                }}
              >
                {[
                  {
                    mod: "Family Planning",
                    uses: "WRA 15–49 (Female)",
                    tone: "#2A6FDB",
                  },
                  {
                    mod: "Maternal Care",
                    uses: "WRA 15–49 (Female)",
                    tone: "#D97757",
                  },
                  {
                    mod: "Child Care",
                    uses: "0–11m · 12–59m",
                    tone: "#1F8A5B",
                  },
                  {
                    mod: "Environmental Health",
                    uses: "Projected Households",
                    tone: "#7C3AED",
                  },
                  {
                    mod: "Oral Health",
                    uses: "All age groups",
                    tone: "#0EA5E9",
                  },
                  { mod: "NCD", uses: "20+ years", tone: "#9A3412" },
                ].map((m, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 12px",
                      borderRadius: 8,
                      background: "#FAFBFC",
                      border: `1px solid ${RL_BORDER}`,
                    }}
                  >
                    <div
                      style={{
                        width: 6,
                        height: 32,
                        borderRadius: 3,
                        background: m.tone,
                        flexShrink: 0,
                      }}
                      aria-hidden="true"
                    />
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: RL_NAVY,
                        }}
                      >
                        {m.mod}
                      </div>
                      <div style={{ fontSize: 11.5, color: "#475569" }}>
                        {m.uses}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        );
      };

      // ── Main module ─────────────────────────────────────────────────
      const ReferenceLibraryModule = ({ onNavigate }) => {
        const [region, setRegion] = useState("");
        const [province, setProvince] = useState("");
        const [municipality, setMunicipality] = useState("");
        const [barangay, setBarangay] = useState("");
        const [year, setYear] = useState("");
        const [loaded, setLoaded] = useState(null); // null or {region, province, municipality, barangay, year}
        const [importing, setImporting] = useState(false);
        const [importMeta, setImportMeta] = useState({
          fileName: "DOH_Quezon_Prov_Population_2025.xlsx",
        });
        // Card style toggle — 'modern' (new 3D) vs 'classic' (original navy gradient)
        const [cardStyle, setCardStyle] = useState(
          () => localStorage.getItem("rl.cardStyle") || "modern"
        );
        const [showToast, toastNode] = useRLToast();

        useEffect(() => {
          localStorage.setItem("rl.cardStyle", cardStyle);
        }, [cardStyle]);

        const provinces = useMemo(
          () => (region ? Object.keys(RL_GEO[region] || {}) : []),
          [region]
        );
        const municipalities = useMemo(
          () => (province ? Object.keys(RL_GEO[region]?.[province] || {}) : []),
          [region, province]
        );
        const barangays = useMemo(
          () =>
            municipality
              ? RL_GEO[region]?.[province]?.[municipality] || []
              : [],
          [region, province, municipality]
        );

        // Cascade resets
        useEffect(() => {
          setProvince("");
          setMunicipality("");
          setBarangay("");
        }, [region]);
        useEffect(() => {
          setMunicipality("");
          setBarangay("");
        }, [province]);
        useEffect(() => {
          setBarangay("");
        }, [municipality]);

        const canLoad = region && province && municipality && barangay && year;

        const handleLoad = () => {
          if (!canLoad) return;
          setLoaded({ region, province, municipality, barangay, year });
          showToast("Population data loaded.");
        };

        const handleImport = ({ year: y, fileName }) => {
          setImporting(false);
          setImportMeta({ fileName: fileName || `DOH_MOP_${y}.xlsx`, year: y });
          showToast(`MOP file imported for ${y}.`);
        };

        return (
          <WCAGContext.Provider value={true}>
            <div
              data-wcag="on"
              style={{
                display: "flex",
                minHeight: "100vh",
                background: "linear-gradient(180deg, #0F1A2E 0%, #162036 100%)",
                fontFamily: "'Poppins', system-ui, sans-serif",
              }}
              data-screen-label="Reference Library"
            >
              <Sidebar
                activeItem="Reference Library"
                onItemClick={onNavigate}
              />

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
                  background: RL_BG,
                  borderRadius: 18,
                  overflow: "hidden",
                  boxShadow: "0 18px 40px rgba(8,15,30,0.25)",
                  transition: "margin-left 220ms cubic-bezier(0.4,0,0.2,1)",
                }}
              >
                <RLHeader />

                <div
                  style={{
                    flex: 1,
                    padding: "20px 22px",
                    display: "flex",
                    flexDirection: "column",
                    gap: 16,
                    minHeight: 0,
                    overflowY: "auto",
                  }}
                >
                  {/* Filter card */}
                  <div
                    style={{
                      background: "#fff",
                      borderRadius: 12,
                      border: `1px solid ${RL_BORDER}`,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                      padding: "20px 22px",
                      fontFamily: "Poppins, system-ui, sans-serif",
                    }}
                  >
                    {/* Title row */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 16,
                        marginBottom: 20,
                        flexWrap: "wrap",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          minWidth: 0,
                        }}
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: 10,
                            background: "#E8F0FE",
                            color: RL_NAVY,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Icon name="book" size={18} stroke={2} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 22,
                              fontWeight: 700,
                              color: RL_NAVY,
                              lineHeight: 1.15,
                            }}
                          >
                            Reference Library – Population
                          </div>
                          <div
                            style={{
                              fontSize: 12.5,
                              color: "#64748B",
                              marginTop: 2,
                            }}
                          >
                            DOH-issued MOP projections used as denominators
                            across FHSIS reports
                          </div>
                        </div>
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {/* Card design switcher — compare Modern (3D) vs Classic (navy gradient) */}
                        <div
                          role="group"
                          aria-label="Card design"
                          style={{
                            display: "inline-flex",
                            padding: 3,
                            borderRadius: 999,
                            background: "#F1F5F9",
                            border: `1px solid ${RL_BORDER}`,
                          }}
                        >
                          {[
                            {
                              key: "modern",
                              label: "Modern",
                              hint: "3D layered, trend chips",
                            },
                            {
                              key: "modern2",
                              label: "Modern 2",
                              hint: "Split header + white body",
                            },
                            {
                              key: "classic",
                              label: "Classic",
                              hint: "Original navy gradient",
                            },
                          ].map((opt) => {
                            const on = cardStyle === opt.key;
                            return (
                              <button
                                key={opt.key}
                                onClick={() => setCardStyle(opt.key)}
                                aria-pressed={on}
                                aria-label={`${opt.label} cards — ${opt.hint}`}
                                title={opt.hint}
                                style={{
                                  padding: "7px 14px",
                                  borderRadius: 999,
                                  border: "none",
                                  background: on ? "#FFFFFF" : "transparent",
                                  color: on ? RL_NAVY : "#475569",
                                  fontSize: 13,
                                  fontWeight: on ? 700 : 500,
                                  cursor: "pointer",
                                  fontFamily: "inherit",
                                  boxShadow: on
                                    ? "0 1px 2px rgba(15,23,42,0.08), 0 4px 8px rgba(15,23,42,0.06)"
                                    : "none",
                                  transition: "all 160ms ease",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 6,
                                }}
                              >
                                {on && (
                                  <span
                                    aria-hidden="true"
                                    style={{
                                      width: 6,
                                      height: 6,
                                      borderRadius: "50%",
                                      background: "#1F8A5B",
                                    }}
                                  />
                                )}
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          onClick={() => setImporting(true)}
                          style={{
                            padding: "9px 16px",
                            borderRadius: 10,
                            border: `1.5px solid ${RL_NAVY}`,
                            background: "#fff",
                            color: RL_NAVY,
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontFamily: "inherit",
                          }}
                        >
                          <Icon
                            name="download"
                            size={13}
                            stroke={2.2}
                            style={{ transform: "rotate(180deg)" }}
                            aria-hidden="true"
                          />
                          Import MOP Data
                        </button>
                      </div>
                    </div>

                    {/* Filter row */}
                    <div
                      style={{
                        display: "flex",
                        gap: 16,
                        alignItems: "flex-end",
                        flexWrap: "wrap",
                      }}
                    >
                      <RLField
                        label="Region"
                        value={region}
                        placeholder="Select Region"
                        options={Object.keys(RL_GEO)}
                        onChange={setRegion}
                      />
                      <RLField
                        label="Province"
                        value={province}
                        placeholder="Select Province"
                        options={provinces}
                        onChange={setProvince}
                        disabled={!region}
                      />
                      <RLField
                        label="Municipality / City"
                        value={municipality}
                        placeholder="Select Municipality"
                        options={municipalities}
                        onChange={setMunicipality}
                        disabled={!province}
                      />
                      <RLField
                        label="Barangay"
                        value={barangay}
                        placeholder="Select Barangay"
                        options={barangays}
                        onChange={setBarangay}
                        disabled={!municipality}
                      />
                      <RLField
                        label="Year"
                        value={year}
                        placeholder="Select Year"
                        options={["2024", "2025", "2026", "2027"]}
                        onChange={setYear}
                        width={160}
                      />
                      <button
                        onClick={handleLoad}
                        disabled={!canLoad}
                        style={{
                          flex: "0 0 168px",
                          height: 46,
                          borderRadius: 10,
                          border: "none",
                          background: canLoad ? RL_NAVY : "#CBD5E1",
                          color: "#fff",
                          fontSize: 14,
                          fontWeight: 600,
                          cursor: canLoad ? "pointer" : "not-allowed",
                          fontFamily: "inherit",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          boxShadow: canLoad
                            ? "0 4px 14px rgba(11,31,59,0.2)"
                            : "none",
                          transition: "background 140ms",
                        }}
                      >
                        <Icon name="check" size={14} stroke={2.4} />
                        Load Data
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  {loaded ? (
                    <RLLoadedView
                      region={loaded.region}
                      province={loaded.province}
                      municipality={loaded.municipality}
                      barangay={loaded.barangay}
                      year={loaded.year}
                      importMeta={importMeta}
                      cardStyle={cardStyle}
                    />
                  ) : (
                    <RLEmptyState />
                  )}
                </div>
              </div>

              {importing && (
                <RLImportModal
                  onCancel={() => setImporting(false)}
                  onImport={handleImport}
                />
              )}
              {toastNode}
            </div>
          </WCAGContext.Provider>
        );
      };

      Object.assign(window, { ReferenceLibraryModule });
