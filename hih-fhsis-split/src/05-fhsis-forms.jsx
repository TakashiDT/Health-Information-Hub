/* ═══════════════════════════════════════════════════════════════════════
   05-fhsis-forms.jsx — Family Planning, Infectious Disease, Oral Care + Report
   Source: babel block(s) [18, 19, 20, 21, 22]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 18 ─── */

      // FHSIS — Family Planning data, mock records, and validation
      // Auto-generation simulates pulling from HIH Visits module.

      window.FP_METHODS = [
        { id: "fster", label: "Female Sterilization (BTL)", group: "a" },
        { id: "mster", label: "Male Sterilization (NSV)", group: "a" },
        { id: "condom", label: "Condom", group: "a" },
        { id: "pills", label: "Pills", group: "a", isParent: true },
        { id: "pills_pop", label: "Pills - POP", group: "a", indent: 1 },
        { id: "pills_coc", label: "Pills - COC", group: "a", indent: 1 },
        { id: "dmpa", label: "Injectables (DMPA)", group: "a" },
        { id: "implant", label: "Implant", group: "a", isParent: true },
        { id: "imp_int", label: "Implants - Interval", group: "a", indent: 1 },
        { id: "imp_pp", label: "Implants - Postpartum", group: "a", indent: 1 },
        { id: "iud", label: "IUD", group: "a", isParent: true },
        { id: "iud_int", label: "IUD - Interval", group: "a", indent: 1 },
        { id: "iud_pp", label: "IUD - Postpartum", group: "a", indent: 1 },
        { id: "lam", label: "NFP - LAM", group: "b" },
        { id: "bbt", label: "NFP - BBT", group: "b" },
        { id: "cmm", label: "NFP - CMM", group: "b" },
        { id: "stm", label: "NFP - STM", group: "b" },
        { id: "sdm", label: "NFP - SDM", group: "b" },
      ];

      window.FP_AGE_GROUPS = ["10-14", "15-19", "20-49"];

      // Generate a deterministic mock value based on row+col seed
      const seed = (...args) => {
        const s = args.join("|");
        let h = 0;
        for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
        return h;
      };

      const mockNum = (rowId, col, ageIdx, max = 18) => {
        const v = seed(rowId, col, ageIdx) % max;
        return ageIdx === 0 ? Math.floor(v / 4) : v; // 10-14 sparse
      };

      // Build full Family Planning dataset for a given period (auto-populated from "Visits")
      window.buildFPDataset = function (period) {
        const periodSeed = seed(period);
        const rows = {};
        for (const m of FP_METHODS) {
          const cells = {};
          for (const col of [
            "cuBegin",
            "newPrev",
            "otherPrev",
            "newPres",
            "otherPres",
            "dropouts",
          ]) {
            cells[col] = {};
            for (let a = 0; a < FP_AGE_GROUPS.length; a++) {
              cells[col][FP_AGE_GROUPS[a]] = mockNum(
                m.id + periodSeed,
                col,
                a,
                col === "cuBegin" ? 24 : 9
              );
            }
          }
          rows[m.id] = cells;
        }
        return {
          indicator1: {
            wraDemand: 80 + (periodSeed % 40), // total WRA 15-49 with demand using modern FP
          },
          methods: rows,
          autoPopulated: true,
        };
      };

      // Build full Oral Health Care dataset for a given period
      window.buildOCDataset = function (period) {
        const periodSeed = seed(period);
        const cells = {};
        // 1 infants row + 6 age groups × 6 rows = 37 ids
        const ids = ["inf"];
        for (let n = 1; n <= 6; n++) {
          for (const suffix of ["", "a", "b"]) {
            for (const variant of [1, 2]) {
              ids.push(`${n}${suffix}-${variant}`);
            }
          }
        }
        for (const rowId of ids) {
          const m = seed(rowId, periodSeed, "m") % 14;
          const f = seed(rowId, periodSeed, "f") % 16;
          const elig = m + f + ((seed(rowId, periodSeed, "e") % 30) + 20);
          cells[rowId] = { eligible: elig, male: m, female: f, remarks: "" };
        }
        return { cells, autoPopulated: true };
      };

      // Sum a column across age groups
      window.sumAges = (cells, col) =>
        FP_AGE_GROUPS.reduce((s, a) => s + (Number(cells?.[col]?.[a]) || 0), 0);

      // Total Current Users (Present Month) per method = cuBegin + new+other (present) − dropouts
      window.computeCurrentUsersPresent = (cells) => {
        const t = (col) => sumAges(cells, col);
        return t("cuBegin") + t("newPres") + t("otherPres") - t("dropouts");
      };

      // ─── Mock saved data entry records ───────────────────────────────
      const todayISO = new Date().toISOString().slice(0, 10);
      const daysAgo = (n) => {
        const d = new Date();
        d.setDate(d.getDate() - n);
        return d.toISOString().slice(0, 10);
      };

      const FIGMA_LOC = "Adams - Ilocos Norte - Adams (Pob.)";
      const FIGMA_DATE = "2024-06-20";

      const ED_MARIA = { name: "Maria Cruz", initials: "MC", tone: "#2A6FDB" };
      const ED_JUAN = {
        name: "Juan dela Cruz",
        initials: "JD",
        tone: "#1F8A5B",
      };
      const ED_ANNA = { name: "Anna Reyes", initials: "AR", tone: "#D97757" };
      const ED_LUIS = { name: "Luis Tan", initials: "LT", tone: "#7C3AED" };
      const ED_BELLA = {
        name: "Bella Santos",
        initials: "BS",
        tone: "#0EA5E9",
      };

      window.MOCK_FHSIS_RECORDS = [
        {
          id: "DE-2025-0040",
          module: "Oral Care & Services",
          moduleKey: "oc",
          period: "06/2025",
          location: FIGMA_LOC,
          status: "Finalized",
          created: "2024-06-15",
          finalizedAt: "2024-06-20",
          lastModified: "2024-06-20T15:42:00",
          completion: 100,
          editor: ED_MARIA,
        },
        {
          id: "DE-2025-0042",
          module: "Family Planning Services",
          moduleKey: "fp",
          period: "08/2025",
          location: FIGMA_LOC,
          status: "Finalized",
          created: "2024-06-18",
          finalizedAt: "2024-06-20",
          lastModified: "2024-06-20T11:08:00",
          completion: 100,
          editor: ED_JUAN,
          data: null,
        },
        {
          id: "DE-2025-0051",
          module: "Family Planning Services",
          moduleKey: "fp",
          period: "08/2025",
          location: FIGMA_LOC,
          status: "Finalized",
          created: "2024-06-19",
          finalizedAt: "2024-06-20",
          lastModified: "2024-06-20T09:24:00",
          completion: 100,
          editor: ED_ANNA,
          data: null,
        },
        {
          id: "DE-2025-0055",
          module: "Family Planning Services",
          moduleKey: "fp",
          period: "08/2025",
          location: FIGMA_LOC,
          status: "Drafted",
          created: "2024-06-20",
          lastModified: "2024-06-20T16:05:00",
          completion: 64,
          editor: ED_LUIS,
          data: null,
        },
        {
          id: "DE-2025-0058",
          module: "Family Planning Services",
          moduleKey: "fp",
          period: "08/2025",
          location: FIGMA_LOC,
          status: "Drafted",
          created: "2024-06-20",
          lastModified: "2024-06-20T17:32:00",
          completion: 28,
          editor: ED_BELLA,
          data: null,
        },
      ];

      window.FHSIS_MODULES = [
        { key: "fp", label: "Family Planning Services (M1)", enabled: true },
        { key: "oc", label: "Oral Health Care & Services", enabled: true },
        { key: "mc", label: "Maternal Care (M1)", enabled: false },
        { key: "cc", label: "Child Care (M1)", enabled: false },
        { key: "m2", label: "Morbidity Report (M2)", enabled: false },
        { key: "id", label: "Infectious Disease", enabled: false },
      ];

      // Period helpers — last 12 months
      window.fhsisPeriodOptions = () => {
        const out = [];
        const d = new Date();
        for (let i = 0; i < 12; i++) {
          const m = String(d.getMonth() + 1).padStart(2, "0");
          const y = d.getFullYear();
          out.push({
            value: `${m}/${y}`,
            label: `${d.toLocaleString("en-US", { month: "long" })} ${y}`,
          });
          d.setMonth(d.getMonth() - 1);
        }
        return out;
      };

      // ─── Validation: returns {missing:[], warnings:[], totalCells, filledCells} ──
      window.validateFP = function (record) {
        const missing = [];
        const warnings = [];
        let total = 0,
          filled = 0;

        // Indicator 1
        total++;
        if (
          record.indicator1?.wraDemand == null ||
          record.indicator1.wraDemand === ""
        ) {
          missing.push({
            section: "Indicator 1",
            field: "WRA 15-49 with FP demand using modern methods",
            severity: "error",
          });
        } else filled++;

        // Indicator 2 — each method × column × age
        for (const m of FP_METHODS) {
          if (m.isParent) continue;
          const cells = record.methods?.[m.id] || {};
          for (const col of ["newPrev", "newPres"]) {
            const colLabel =
              col === "newPrev"
                ? "New Acceptors (Previous)"
                : "New Acceptors (Present)";
            for (const a of FP_AGE_GROUPS) {
              total++;
              const v = cells?.[col]?.[a];
              if (v === "" || v == null) {
                warnings.push({
                  section: m.label,
                  field: `${colLabel} · Age ${a}`,
                  severity: "warning",
                });
              } else filled++;
            }
          }
        }
        return { missing, warnings, total, filled };
      };

      // ─── Validation: Oral Health Care ────────────────────────────────
      window.validateOC = function (record) {
        const missing = [];
        const warnings = [];
        let total = 0,
          filled = 0;

        if (!record?.cells)
          return {
            missing: [
              {
                section: "Oral Health Care",
                field: "No data loaded",
                severity: "error",
              },
            ],
            warnings,
            total: 1,
            filled: 0,
          };

        for (const [rowId, cell] of Object.entries(record.cells)) {
          for (const field of ["eligible", "male", "female"]) {
            total++;
            const v = cell?.[field];
            if (v === "" || v == null) {
              warnings.push({
                section: "First Visit · " + rowId,
                field,
                severity: "warning",
              });
            } else filled++;
          }
        }
        return { missing, warnings, total, filled };
      };

/* ─── block 19 ─── */

      // Family Planning Services (M1) form — Indicator 1 + Indicator 2 table
      const { useEffect, useMemo, useRef, useState } = React;

      // Tokens
      const FP_NAVY = "#123257";
      const FP_NAVY_DK = "#0E2647";
      const FP_HEADER_BG = "#F2F5FB";
      const FP_BORDER = "#BCC8D8";
      const FP_AUTO_BG = "#F0F9FF"; // soft blue for auto-populated cells
      const FP_AUTO_TXT = "#1E40AF";

      // ── Cell ─────────────────────────────────────────────────────────
      const Cell = ({ value, onChange, readOnly, auto }) => {
        if (readOnly) {
          return (
            <div
              style={{
                height: 32,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 600,
                color: "#0F172A",
                background: auto ? FP_AUTO_BG : "#fff",
                borderRight: `1px solid ${FP_BORDER}`,
              }}
            >
              {value === "" || value == null ? "—" : value}
            </div>
          );
        }
        return (
          <input
            type="number"
            min="0"
            value={value ?? ""}
            onChange={(e) =>
              onChange(e.target.value === "" ? "" : Number(e.target.value))
            }
            style={{
              width: "100%",
              height: 32,
              border: "none",
              outline: "none",
              textAlign: "center",
              fontSize: 12,
              fontWeight: 600,
              color: auto ? FP_AUTO_TXT : "#0F172A",
              background: auto ? FP_AUTO_BG : "#fff",
              borderRight: `1px solid ${FP_BORDER}`,
              fontFamily: "inherit",
            }}
            onFocus={(e) => e.target.select()}
          />
        );
      };

      // ── Header (3-row stacked) ───────────────────────────────────────
      const HEADER_H1 = 28;
      const HEADER_H2 = 24;
      const HEADER_H3 = 30;
      const ROW_H = 32;

      const COL_GROUPS = [
        // each: { key, label, sub: 'numeric'|'ages' }
        {
          key: "cuBegin",
          label: "Current Users\n(Beginning Month)",
          sub: "ages",
        },
        {
          key: "newPrev",
          label: "New Acceptors\n(Previous Month)",
          sub: "ages",
        },
        {
          key: "otherPrev",
          label: "Other Acceptors\n(Previous Month)",
          sub: "ages",
        },
        {
          key: "newPres",
          label: "New Acceptors\n(Present Month)",
          sub: "ages",
        },
        {
          key: "otherPres",
          label: "Other Acceptors\n(Present Month)",
          sub: "ages",
        },
        { key: "dropouts", label: "Drop-outs", sub: "ages" },
        {
          key: "cuEnd",
          label: "Current Users\n(End of Month)",
          sub: "computed",
        },
      ];

      const FPHeader = () => {
        const cellHead = (children, w, opts = {}) => (
          <div
            style={{
              width: w,
              borderRight: `1px solid ${FP_BORDER}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Poppins, system-ui, sans-serif",
              fontWeight: 700,
              fontSize: 10,
              lineHeight: "14px",
              color: "#fff",
              whiteSpace: "pre-line",
              textAlign: "center",
              padding: "0 4px",
              ...opts,
            }}
          >
            {children}
          </div>
        );
        return (
          <div
            style={{
              background: FP_NAVY,
              position: "sticky",
              top: 0,
              zIndex: 5,
            }}
          >
            {/* Row 1: top group labels */}
            <div
              style={{
                display: "flex",
                height: HEADER_H1 + HEADER_H2 + HEADER_H3,
              }}
            >
              {/* Method col */}
              <div
                style={{
                  width: 280,
                  borderRight: `1px solid ${FP_BORDER}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 11,
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                Modern FP Method
              </div>
              {/* For each group: a stacked header */}
              {COL_GROUPS.map((g) => (
                <div
                  key={g.key}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    borderRight: `1px solid ${FP_BORDER}`,
                  }}
                >
                  <div
                    style={{
                      height: HEADER_H1 + HEADER_H2,
                      borderBottom: `1px solid ${FP_BORDER}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      whiteSpace: "pre-line",
                      textAlign: "center",
                      color: "#fff",
                      fontFamily: "Poppins, system-ui, sans-serif",
                      fontWeight: 700,
                      fontSize: 10,
                      lineHeight: "14px",
                      padding: "0 4px",
                    }}
                  >
                    {g.label}
                  </div>
                  {/* age subheaders */}
                  <div style={{ height: HEADER_H3, display: "flex" }}>
                    {g.sub === "ages" ? (
                      <>
                        {FP_AGE_GROUPS.map((a, i) => (
                          <div
                            key={a}
                            style={{
                              flex: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              color: "#fff",
                              fontWeight: 600,
                              fontSize: 10,
                              borderRight:
                                i < FP_AGE_GROUPS.length - 1
                                  ? `1px solid ${FP_BORDER}`
                                  : "none",
                              fontFamily: "Poppins, system-ui, sans-serif",
                            }}
                          >
                            {a}
                          </div>
                        ))}
                      </>
                    ) : (
                      <div
                        style={{
                          flex: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#fff",
                          fontWeight: 600,
                          fontSize: 10,
                          fontFamily: "Poppins, system-ui, sans-serif",
                        }}
                      >
                        Total
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      };

      // ── Method row ───────────────────────────────────────────────────
      const FPMethodRow = ({ method, cells, onChange, readOnly }) => {
        const indent = method.indent ? 14 : 0;
        const isParent = method.isParent;
        const cuPresent = useMemo(
          () => computeCurrentUsersPresent(cells || {}),
          [cells]
        );

        const update = (col, age, val) => {
          onChange((prev) => ({
            ...prev,
            methods: {
              ...prev.methods,
              [method.id]: {
                ...prev.methods[method.id],
                [col]: {
                  ...(prev.methods[method.id]?.[col] || {}),
                  [age]: val,
                },
              },
            },
          }));
        };

        return (
          <div
            style={{
              display: "flex",
              height: ROW_H,
              borderBottom: `1px solid ${FP_BORDER}`,
              background: isParent ? "#F8FAFC" : "#fff",
            }}
          >
            <div
              style={{
                width: 280,
                padding: `0 12px 0 ${12 + indent}px`,
                display: "flex",
                alignItems: "center",
                fontSize: 12,
                fontWeight: isParent ? 700 : 500,
                color: isParent ? FP_NAVY : "#0F172A",
                borderRight: `1px solid ${FP_BORDER}`,
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              {method.label}
            </div>

            {COL_GROUPS.map((g) => (
              <div
                key={g.key}
                style={{
                  flex: 1,
                  display: "flex",
                  borderRight: `1px solid ${FP_BORDER}`,
                }}
              >
                {g.sub === "ages" ? (
                  FP_AGE_GROUPS.map((a) => (
                    <div
                      key={a}
                      style={{ flex: 1, borderRight: `1px solid ${FP_BORDER}` }}
                    >
                      {isParent ? (
                        <div style={{ height: ROW_H, background: "#F8FAFC" }} />
                      ) : (
                        <Cell
                          value={cells?.[g.key]?.[a]}
                          onChange={(v) => update(g.key, a, v)}
                          readOnly={readOnly}
                          auto={
                            !readOnly &&
                            cells?.[g.key]?.[a] != null &&
                            cells?.[g.key]?.[a] !== ""
                          }
                        />
                      )}
                    </div>
                  ))
                ) : (
                  <div style={{ flex: 1 }}>
                    {isParent ? (
                      <div style={{ height: ROW_H, background: "#F8FAFC" }} />
                    ) : (
                      <div
                        style={{
                          height: ROW_H,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontSize: 12,
                          fontWeight: 700,
                          color: FP_NAVY,
                          background: "#FAFCFF",
                        }}
                      >
                        {cuPresent || 0}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      };

      // ── Total Current Users row ─────────────────────────────────────
      const FPTotalRow = ({ data }) => {
        const totalsByCol = {};
        for (const col of [
          "cuBegin",
          "newPrev",
          "otherPrev",
          "newPres",
          "otherPres",
          "dropouts",
        ]) {
          totalsByCol[col] = {};
          for (const a of FP_AGE_GROUPS) {
            totalsByCol[col][a] = FP_METHODS.filter((m) => !m.isParent).reduce(
              (s, m) => s + (Number(data.methods?.[m.id]?.[col]?.[a]) || 0),
              0
            );
          }
        }
        const grandPresent = FP_METHODS.filter((m) => !m.isParent).reduce(
          (s, m) => s + computeCurrentUsersPresent(data.methods?.[m.id] || {}),
          0
        );

        return (
          <div
            style={{
              display: "flex",
              height: ROW_H + 4,
              background: FP_NAVY,
              color: "#fff",
              fontWeight: 700,
            }}
          >
            <div
              style={{
                width: 280,
                padding: "0 12px",
                display: "flex",
                alignItems: "center",
                fontSize: 12,
                fontFamily: "Poppins, system-ui, sans-serif",
                borderRight: `1px solid ${FP_BORDER}`,
              }}
            >
              Total Current Users
            </div>
            {COL_GROUPS.map((g) => (
              <div
                key={g.key}
                style={{
                  flex: 1,
                  display: "flex",
                  borderRight: `1px solid ${FP_BORDER}`,
                }}
              >
                {g.sub === "ages" ? (
                  FP_AGE_GROUPS.map((a) => (
                    <div
                      key={a}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                        borderRight: `1px solid ${FP_BORDER}`,
                      }}
                    >
                      {totalsByCol[g.key][a]}
                    </div>
                  ))
                ) : (
                  <div
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                    }}
                  >
                    {grandPresent}
                  </div>
                )}
              </div>
            ))}
          </div>
        );
      };

      // ── Indicator 1 panel ───────────────────────────────────────────
      const Indicator1 = ({ data, onChange, readOnly }) => {
        return (
          <div
            style={{
              background: "#fff",
              border: `1px solid #E2E8F0`,
              borderRadius: 12,
              padding: "16px 20px",
              display: "flex",
              alignItems: "center",
              gap: 20,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "linear-gradient(135deg,#123257,#1E3A5F)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontWeight: 700,
                fontSize: 14,
                fontFamily: "Poppins, system-ui, sans-serif",
                flexShrink: 0,
              }}
            >
              1
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#0F172A",
                  lineHeight: 1.4,
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                No. of women of reproductive age (WRA) 15–49 years old who have
                demand for Family Planning (FP) and currently using, or whose
                partner is currently using, any modern FP methods
              </div>
              <div style={{ fontSize: 11, color: "#64748B", marginTop: 4 }}>
                {readOnly
                  ? "Imported from Visits module"
                  : "Auto-populated from Visits — editable"}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {readOnly ? (
                <div
                  style={{
                    minWidth: 120,
                    textAlign: "right",
                    padding: "10px 14px",
                    borderRadius: 8,
                    background: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    fontSize: 18,
                    fontWeight: 700,
                    color: FP_NAVY,
                    fontFamily: "Poppins, system-ui, sans-serif",
                  }}
                >
                  {data.indicator1?.wraDemand ?? "—"}
                </div>
              ) : (
                <input
                  type="number"
                  min="0"
                  value={data.indicator1?.wraDemand ?? ""}
                  onChange={(e) =>
                    onChange((prev) => ({
                      ...prev,
                      indicator1: {
                        ...prev.indicator1,
                        wraDemand:
                          e.target.value === "" ? "" : Number(e.target.value),
                      },
                    }))
                  }
                  style={{
                    width: 120,
                    padding: "10px 14px",
                    borderRadius: 8,
                    border: `1px solid ${FP_BORDER}`,
                    background: FP_AUTO_BG,
                    fontSize: 18,
                    fontWeight: 700,
                    color: FP_AUTO_TXT,
                    textAlign: "right",
                    fontFamily: "Poppins, system-ui, sans-serif",
                    outline: "none",
                  }}
                />
              )}
            </div>
          </div>
        );
      };

      // ── Form root ───────────────────────────────────────────────────
      const FamilyPlanningForm = ({ data, onChange, readOnly = false }) => {
        return (
          <div>
            {/* Section header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 14,
                paddingTop: 6,
              }}
            >
              <div
                style={{
                  width: 4,
                  height: 22,
                  borderRadius: 2,
                  background: FP_NAVY,
                }}
              />
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: FP_NAVY,
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                Family Planning Services
              </div>
              <div style={{ flex: 1 }} />
              {data.autoPopulated && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "5px 10px",
                    borderRadius: 20,
                    background: "#EFF6FF",
                    border: "1px solid #BFDBFE",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#1E40AF",
                  }}
                >
                  <Icon name="database" size={11} stroke={2.2} /> Auto-populated
                  from Visits
                </div>
              )}
            </div>

            <Indicator1 data={data} onChange={onChange} readOnly={readOnly} />

            {/* Indicator 2 — methods table */}
            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: "linear-gradient(135deg,#123257,#1E3A5F)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 14,
                  fontFamily: "Poppins, system-ui, sans-serif",
                  flexShrink: 0,
                }}
              >
                2
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#0F172A",
                    lineHeight: 1.4,
                    fontFamily: "Poppins, system-ui, sans-serif",
                  }}
                >
                  Acceptors and Current Users by Modern FP Method
                </div>
                <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                  Disaggregated by age group (10–14, 15–19, 20–49). End-of-month
                  current users are auto-computed.
                </div>
              </div>
            </div>

            <div
              style={{
                background: "#fff",
                border: `1px solid ${FP_BORDER}`,
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <FPHeader />
              <div>
                {FP_METHODS.map((m) => (
                  <FPMethodRow
                    key={m.id}
                    method={m}
                    cells={data.methods?.[m.id]}
                    onChange={onChange}
                    readOnly={readOnly}
                  />
                ))}
                <FPTotalRow data={data} />
              </div>
            </div>

            {/* Legend */}
            {!readOnly && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  marginTop: 12,
                  fontSize: 11,
                  color: "#64748B",
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 3,
                      background: FP_AUTO_BG,
                      border: `1px solid ${FP_BORDER}`,
                    }}
                  />
                  Auto-populated from Visits (editable)
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 3,
                      background: "#FAFCFF",
                      border: `1px solid ${FP_BORDER}`,
                    }}
                  />
                  Computed: Current Users (End of Month) = Beginning + New +
                  Other − Drop-outs
                </div>
              </div>
            )}
          </div>
        );
      };

      Object.assign(window, { FamilyPlanningForm });

/* ─── block 20 ─── */

      // Infectious Disease Prevention & Control Services — FHSIS form
      // Pixel-faithful to Figma node 35813:110372

      const ID_NAVY = "#123257";
      const ID_MUTED = "#6D87AA";
      const ID_BG = "#CED8ED";
      const ID_HEAD_BG = "#F2F5FB";
      const ID_ROW_ALT = "#FAFCFF";
      const ID_ORANGE = "#FF5F47";

      // Indicator structure mirroring Figma sections
      const ID_SECTIONS = [
        {
          title: "Filariasis",
          groups: [
            {
              heading: "1. No. of individual examined for lymphatic filariasis",
              rows: [
                {
                  label: "1a. Nocturnal Blood Examination (NBE)",
                  metric: "Total examined",
                  target: "1 %",
                },
                {
                  label: "1b. Rapid Diagnostic Test (RDT)",
                  metric: "Total examined",
                  target: "0",
                },
                {
                  label:
                    "1c. Total no. of individuals examined for lymphedema through\nNBE and RDT",
                  metric: "Total cases",
                  target: "0",
                },
              ],
            },
            {
              heading:
                "2. No. of individual found positive for lymphatic filariasis",
              rows: [
                {
                  label: "2a. Nocturnal Blood Examination (NBE)",
                  metric: "Total examined",
                  target: "1 %",
                },
                {
                  label: "2b. Rapid Diagnostic Test (RDT)",
                  metric: "Total examined",
                  target: "0",
                },
                {
                  label:
                    "2c. Total no. of individuals found positive for lymphedema through\nNBE and RDT",
                  metric: "Total cases",
                  target: "0",
                },
              ],
            },
            {
              heading: "3. Lymphedema",
              rows: [
                {
                  label: "3a. 2-4 years old",
                  metric: "Total examined",
                  target: "1 %",
                },
                {
                  label: "3b. 5-14 years old",
                  metric: "Total examined",
                  target: "0",
                },
                {
                  label: "3c. 15 years old and above",
                  metric: "Total cases",
                  target: "0",
                },
                {
                  label:
                    "3d. Total no. of individuals aged 2 yrs old and above examined\nfor the 1st time with lymphedema",
                  metric: "Total examined",
                  target: "0",
                },
              ],
            },
          ],
        },
        {
          title: "Rabies",
          groups: [
            {
              heading: "1. Category I Rabies exposure",
              rows: [
                {
                  label: "1a. Patients seen",
                  metric: "Total cases",
                  target: "0",
                },
                {
                  label: "1b. Patients given complete PEP",
                  metric: "Total cases",
                  target: "0",
                },
              ],
            },
          ],
        },
        {
          title: "Soil-Transmitted Helminthiasis",
          groups: [
            {
              heading: "1. Screened for STH",
              rows: [
                {
                  label: "1a. 1-4 years old",
                  metric: "Total examined",
                  target: "0",
                },
                {
                  label: "1b. 5-9 years old",
                  metric: "Total examined",
                  target: "0",
                },
                {
                  label: "1c. 10-14 years old",
                  metric: "Total examined",
                  target: "0",
                },
              ],
            },
          ],
        },
      ];

      // ── Header chip (left icon + label) ─────────────────────────────
      const MetaChip = ({ icon, value, iconColor = ID_NAVY, flex = 1 }) => (
        <div
          style={{
            flex,
            height: 44,
            background: ID_HEAD_BG,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            padding: "0 14px",
            fontFamily: "Poppins, system-ui, sans-serif",
            fontSize: 14,
            color: ID_NAVY,
            overflow: "hidden",
          }}
        >
          <Icon
            name={icon}
            size={20}
            style={{ color: iconColor, flexShrink: 0 }}
          />
          <span
            style={{
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {value}
          </span>
        </div>
      );

      // ── Indicators table ───────────────────────────────────────────
      const IDIndicatorsHeader = () => {
        const cell = (label, w, opts = {}) => (
          <div
            style={{
              width: w,
              borderRight: "1px solid #fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontFamily: "Poppins, system-ui, sans-serif",
              fontWeight: 700,
              fontSize: 13,
              lineHeight: 1.2,
              textAlign: "center",
              padding: "0 8px",
              ...opts,
            }}
          >
            {label}
          </div>
        );
        return (
          <div
            style={{
              display: "flex",
              height: 68,
              background: ID_NAVY,
              border: "1px solid #fff",
            }}
          >
            {cell("Indicators", 326)}
            {cell("Eligible Population", 184)}
            {/* Sex (split) */}
            <div
              style={{
                width: 184,
                borderRight: "1px solid #fff",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  flex: 1,
                  borderBottom: "1px solid #fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontFamily: "Poppins, system-ui, sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                }}
              >
                Sex
              </div>
              <div style={{ flex: 1, display: "flex" }}>
                {["Male", "Female", "Total"].map((t, i) => (
                  <div
                    key={t}
                    style={{
                      flex: 1,
                      borderRight: i < 2 ? "1px solid #fff" : "none",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      fontFamily: "Poppins, system-ui, sans-serif",
                      fontWeight: 600,
                      fontSize: 11,
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>
            </div>
            {cell("Rate %", 184)}
            {cell("Target %", 184)}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#fff",
                fontFamily: "Poppins, system-ui, sans-serif",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              Recommendations / Actions Taken
            </div>
          </div>
        );
      };

      const SectionBand = ({ text, height = 34 }) => (
        <div
          style={{
            height,
            background: ID_NAVY,
            border: "1px solid #fff",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            fontFamily: "Poppins, system-ui, sans-serif",
            fontWeight: 700,
            fontSize: 13,
            color: "#fff",
          }}
        >
          {text}
        </div>
      );

      const ValueCell = ({
        value,
        onChange,
        readOnly,
        width,
        mono = false,
        muted = false,
        isTotal = false,
      }) => {
        const baseStyle = {
          width,
          borderRight: "1px solid #E2E8F0",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Poppins, system-ui, sans-serif",
          fontSize: mono ? 14 : 12,
          fontWeight: isTotal ? 700 : 400,
          color: muted ? ID_MUTED : ID_NAVY,
          height: "100%",
        };
        if (readOnly || onChange == null) {
          return <div style={baseStyle}>{value}</div>;
        }
        return (
          <input
            type="number"
            min="0"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={(e) => e.target.select()}
            style={{
              ...baseStyle,
              border: "none",
              borderRight: "1px solid #E2E8F0",
              outline: "none",
              textAlign: "center",
              background: "transparent",
            }}
          />
        );
      };

      const IndicatorRow = ({ row, alt, values, onChangeCell, readOnly }) => {
        return (
          <div
            style={{
              display: "flex",
              minHeight: 58,
              background: alt ? ID_ROW_ALT : "#fff",
              border: "1px solid #fff",
            }}
          >
            {/* Label */}
            <div
              style={{
                width: 326,
                borderRight: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                padding: "12px 14px",
                fontFamily: "Poppins, system-ui, sans-serif",
                fontWeight: 500,
                fontSize: 12,
                color: ID_NAVY,
                whiteSpace: "pre-line",
                lineHeight: 1.4,
              }}
            >
              {row.label}
            </div>

            {/* Eligible population */}
            <div
              style={{
                width: 184,
                borderRight: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: ID_MUTED,
                fontFamily: "Poppins, system-ui, sans-serif",
                fontWeight: 500,
                fontSize: 12,
              }}
            >
              {row.metric}
            </div>

            {/* Sex (M/F/Total) */}
            <div
              style={{
                width: 184,
                display: "flex",
                borderRight: "1px solid #E2E8F0",
              }}
            >
              <ValueCell
                value={values.male}
                onChange={readOnly ? null : (v) => onChangeCell("male", v)}
                readOnly={readOnly}
                width={"33.33%"}
                muted
              />
              <ValueCell
                value={values.female}
                onChange={readOnly ? null : (v) => onChangeCell("female", v)}
                readOnly={readOnly}
                width={"33.33%"}
                muted
              />
              <ValueCell
                value={values.total}
                readOnly
                width={"33.34%"}
                mono
                isTotal
              />
            </div>

            {/* Rate % */}
            <ValueCell value={values.rate} readOnly width={184} muted />

            {/* Target % */}
            <div
              style={{
                width: 184,
                borderRight: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: ID_MUTED,
                fontFamily: "Poppins, system-ui, sans-serif",
                fontWeight: 500,
                fontSize: 12,
              }}
            >
              {row.target}
            </div>

            {/* Recommendations */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                padding: "0 14px",
              }}
            >
              {readOnly ? (
                <span
                  style={{
                    color: ID_MUTED,
                    fontFamily: "Poppins, system-ui, sans-serif",
                    fontSize: 12,
                  }}
                >
                  {values.notes || "—"}
                </span>
              ) : (
                <input
                  type="text"
                  placeholder="Input Recommendations / Actions Taken"
                  value={values.notes || ""}
                  onChange={(e) => onChangeCell("notes", e.target.value)}
                  style={{
                    width: "100%",
                    border: "none",
                    outline: "none",
                    background: "transparent",
                    fontFamily: "Poppins, system-ui, sans-serif",
                    fontSize: 12,
                    fontWeight: 500,
                    color: ID_NAVY,
                  }}
                />
              )}
            </div>
          </div>
        );
      };

      // ── Main form ──────────────────────────────────────────────────
      const InfectiousDiseaseForm = ({
        data,
        onChange,
        readOnly = false,
        record,
      }) => {
        // Keyspace: section.group.row → {male, female, total, rate, notes}
        const getValues = (s, g, r) => {
          const key = `${s}-${g}-${r}`;
          const cell = data?.cells?.[key] || {};
          const m = Number(cell.male) || 0;
          const f = Number(cell.female) || 0;
          return {
            male: cell.male ?? "",
            female: cell.female ?? "",
            total: m + f,
            rate: cell.rate ?? "0",
            notes: cell.notes ?? "",
          };
        };
        const setCell = (s, g, r, field, v) => {
          const key = `${s}-${g}-${r}`;
          onChange((prev) => ({
            ...prev,
            cells: {
              ...(prev.cells || {}),
              [key]: { ...((prev.cells || {})[key] || {}), [field]: v },
            },
          }));
        };

        return (
          <div>
            {/* Top metadata header card */}
            <div
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: "14px 18px",
                marginBottom: 18,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {/* Title row */}
              <div style={{ display: "flex", alignItems: "center" }}>
                <div
                  style={{
                    fontFamily: "Poppins, system-ui, sans-serif",
                    fontWeight: 700,
                    fontSize: 17,
                    color: ID_NAVY,
                    flex: 1,
                  }}
                >
                  Infectious Disease Prevention &amp; Control Services
                </div>
                {!readOnly && (
                  <div style={{ display: "flex", gap: 12 }}>
                    <button title="Export" style={iconBtnStyle}>
                      <Icon
                        name="download"
                        size={18}
                        style={{ color: "#fff" }}
                      />
                    </button>
                    <button title="Save" style={iconBtnStyle}>
                      <Icon name="save" size={18} style={{ color: "#fff" }} />
                    </button>
                  </div>
                )}
              </div>

              {/* Metadata strip */}
              <div
                style={{
                  display: "flex",
                  gap: 14,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <MetaChip
                  icon="file"
                  value={
                    record?.id
                      ? `Report ${record.id}`
                      : "Report Name & Description Sample 2025"
                  }
                  flex={2}
                />
                <MetaChip
                  icon="mapPin"
                  iconColor={ID_ORANGE}
                  value={record?.location || "Dagupan City, Pangasinan"}
                  flex={2}
                />
                <MetaChip
                  icon="calendar"
                  value={
                    record?.period
                      ? periodToLabel(record.period)
                      : "June 01 - 31, 2025"
                  }
                  flex={1.4}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "0 14px",
                    height: 44,
                    background: ID_HEAD_BG,
                    borderRadius: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily: "Poppins, system-ui, sans-serif",
                      fontWeight: 700,
                      fontSize: 11,
                      letterSpacing: 0.6,
                      color: ID_MUTED,
                    }}
                  >
                    CODE
                  </span>
                  <span
                    style={{
                      fontFamily: "Poppins, system-ui, sans-serif",
                      fontWeight: 700,
                      fontSize: 14,
                      color: ID_NAVY,
                    }}
                  >
                    RHU
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    padding: "0 14px",
                    height: 44,
                    background: ID_HEAD_BG,
                    borderRadius: 8,
                  }}
                >
                  <Icon name="users" size={20} style={{ color: ID_ORANGE }} />
                  <span
                    style={{
                      fontFamily: "Poppins, system-ui, sans-serif",
                      fontWeight: 600,
                      fontSize: 14,
                      color: ID_NAVY,
                    }}
                  >
                    525,225
                  </span>
                </div>
              </div>
            </div>

            {/* Indicators table */}
            <div
              style={{
                background: ID_BG,
                padding: 0,
                borderRadius: 4,
                overflow: "hidden",
              }}
            >
              <IDIndicatorsHeader />
              {ID_SECTIONS.map((section, si) => (
                <div key={si}>
                  <SectionBand text={section.title} height={34} />
                  {section.groups.map((group, gi) => (
                    <div key={gi}>
                      <SectionBand text={group.heading} height={24} />
                      {group.rows.map((row, ri) => {
                        const vals = getValues(si, gi, ri);
                        return (
                          <IndicatorRow
                            key={ri}
                            row={row}
                            alt={ri % 2 === 1}
                            values={vals}
                            onChangeCell={(f, v) => setCell(si, gi, ri, f, v)}
                            readOnly={readOnly}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        );
      };

      const iconBtnStyle = {
        width: 40,
        height: 40,
        borderRadius: 8,
        border: "none",
        background: ID_NAVY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        boxShadow: "0 2px 6px rgba(18,50,87,0.18)",
      };

      Object.assign(window, { InfectiousDiseaseForm });

/* ─── block 21 ─── */

      // Oral Health Care & Services — FHSIS form
      // Pixel-faithful to Figma node 23408:82571

      

      // Local copy — "08/2025" → "August 2025"
      const ocPeriodToLabel = (p) => {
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
        return `${months[Number(m) - 1] || ""} ${y}`;
      };

      const OC_NAVY = "#123257";
      const OC_MUTED = "#6D87AA";
      const OC_BG = "#CED8ED";
      const OC_HEAD_BG = "#F2F5FB";
      const OC_ROW_ALT = "#FFFFFF";
      const OC_ROW = "#F4F7FC";
      const OC_ORANGE = "#FF5F47";

      // Build the indicator row list for a given age group / number prefix.
      // Returns 6 rows: (general 1st visit, general 2 visits, facility 1st, facility 2 visits, non-fac 1st, non-fac 2 visits)
      const ageRows = (num, audience) => [
        {
          id: `${num}-1`,
          label: `${num}. ${audience} who had their 1st visit to an oral health care professional within a year`,
        },
        {
          id: `${num}-2`,
          label: `${num}. ${audience} who completed 2 visits to an oral health care professional within a year`,
        },
        {
          id: `${num}a-1`,
          label: `${num}a. ${audience} who had their 1st visit to a __facility-based__ oral health care professional within a year`,
        },
        {
          id: `${num}a-2`,
          label: `${num}a. ${audience} who completed 2 visits to a __facility-based__ oral health care professional within a year`,
        },
        {
          id: `${num}b-1`,
          label: `${num}b. ${audience} who had their 1st visit to a __non-facility-based__ oral health care professional within a year`,
        },
        {
          id: `${num}b-2`,
          label: `${num}b. ${audience} who completed 2 visits to a __non-facility-based__ oral health care professional within a year`,
        },
      ];

      const OC_SECTIONS = [
        {
          title: "FIRST VISIT TO AN ORAL HEALTH CARE PROFESSIONAL",
          rows: [
            {
              id: "inf",
              label:
                "1. Infants 0-11 months old who had their __first dental visit__",
            },
            ...ageRows(1, "Children 1-4 years old"),
            ...ageRows(2, "Children 5-9 years old"),
            ...ageRows(3, "Adolescents 10-19 years old"),
            ...ageRows(4, "Adults 20-59 years old"),
            ...ageRows(5, "Senior Citizens 60 years old and above"),
            ...ageRows(6, "Pregnant Women"),
          ],
        },
      ];

      // Render a label string that supports __bold__ inline markers
      const renderLabel = (s) => {
        const parts = s.split(/__([^_]+)__/g);
        return parts.map((p, i) =>
          i % 2 === 1 ? (
            <strong key={i} style={{ fontWeight: 700 }}>
              {p}
            </strong>
          ) : (
            <span key={i}>{p}</span>
          )
        );
      };

      // ── Top header card (metadata strip) ───────────────────────────
      const OCMetaChip = ({ icon, value, iconColor = OC_NAVY, flex = 1 }) => (
        <div
          style={{
            flex,
            height: 44,
            background: OC_HEAD_BG,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 9,
            padding: "0 14px",
            fontFamily: "Poppins, system-ui, sans-serif",
            fontSize: 14,
            color: OC_NAVY,
            overflow: "hidden",
          }}
        >
          <Icon
            name={icon}
            size={20}
            style={{ color: iconColor, flexShrink: 0 }}
          />
          <span
            style={{
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {value}
          </span>
        </div>
      );

      // ── Indicators table header (Indicators | Eligible Pop | Sex (M/F/T) | Remarks) ──
      // Fixed column widths for perfect alignment
      const OC_COL = {
        indicator: "42%",
        eligible: "13%",
        male: "9%",
        female: "9%",
        total: "9%",
        remarks: "18%",
      };
      const OC_GRID = `${OC_COL.indicator} ${OC_COL.eligible} ${OC_COL.male} ${OC_COL.female} ${OC_COL.total} ${OC_COL.remarks}`;

      const OCIndicatorsHeader = () => {
        const ROW1 = 52;
        const ROW2 = 36;
        const TOTAL_H = ROW1 + ROW2;
        return (
          <div
            style={{
              background: OC_NAVY,
              borderRadius: "12px 12px 0 0",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: OC_GRID,
                gridTemplateRows: `${ROW1}px ${ROW2}px`,
                color: "#fff",
                fontFamily: "Poppins, system-ui, sans-serif",
              }}
            >
              {/* Indicators — spans both rows */}
              <div
                style={{
                  gridColumn: "1",
                  gridRow: "1 / span 2",
                  borderRight: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Indicators
              </div>
              {/* Eligible Population — spans both rows */}
              <div
                style={{
                  gridColumn: "2",
                  gridRow: "1 / span 2",
                  borderRight: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Eligible Population
              </div>
              {/* Sex — top */}
              <div
                style={{
                  gridColumn: "3 / span 3",
                  gridRow: "1",
                  borderRight: "1px solid rgba(255,255,255,0.25)",
                  borderBottom: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Sex
              </div>
              {/* Male / Female / Total — bottom */}
              <div
                style={{
                  gridColumn: "3",
                  gridRow: "2",
                  borderRight: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                Male
              </div>
              <div
                style={{
                  gridColumn: "4",
                  gridRow: "2",
                  borderRight: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                Female
              </div>
              <div
                style={{
                  gridColumn: "5",
                  gridRow: "2",
                  borderRight: "1px solid rgba(255,255,255,0.25)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 600,
                  fontSize: 13,
                }}
              >
                Total
              </div>
              {/* Remarks — spans both rows */}
              <div
                style={{
                  gridColumn: "6",
                  gridRow: "1 / span 2",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
              >
                Remarks
              </div>
            </div>
          </div>
        );
      };

      const OCSectionBand = ({ text }) => (
        <div
          style={{
            height: 32,
            background: OC_NAVY,
            borderTop: "1px solid #fff",
            display: "flex",
            alignItems: "center",
            padding: "0 14px",
            fontFamily: "Poppins, system-ui, sans-serif",
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: 0.4,
            color: "#fff",
          }}
        >
          {text}
        </div>
      );

      const OCValueCell = ({
        value,
        onChange,
        readOnly,
        mono = false,
        muted = false,
        isTotal = false,
      }) => {
        const baseStyle = {
          flex: 1,
          borderRight: "1px solid rgba(109,135,170,0.18)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "Poppins, system-ui, sans-serif",
          fontSize: mono ? 14 : 13,
          fontWeight: isTotal ? 700 : 500,
          color: muted ? OC_MUTED : OC_NAVY,
          height: "100%",
        };
        if (readOnly || onChange == null) {
          return <div style={baseStyle}>{value}</div>;
        }
        return (
          <input
            type="number"
            min="0"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={(e) => e.target.select()}
            style={{
              ...baseStyle,
              border: "none",
              outline: "none",
              textAlign: "center",
              background: "transparent",
              width: "100%",
              minWidth: 0,
            }}
          />
        );
      };

      // Remarks popover (small inline modal for entering remarks per row)
      const OCRemarksLink = ({ value, onChange, readOnly }) => {
        const [open, setOpen] = useState(false);
        const [draft, setDraft] = useState(value || "");
        const ref = useRef(null);

        useEffect(() => {
          setDraft(value || "");
        }, [value]);
        useEffect(() => {
          if (!open) return;
          const onDoc = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [open]);

        const has = (value || "").trim().length > 0;

        return (
          <div
            ref={ref}
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <button
              type="button"
              onClick={() => !readOnly && setOpen((o) => !o)}
              style={{
                background: "transparent",
                border: "none",
                padding: 0,
                margin: 0,
                fontFamily: "Poppins, system-ui, sans-serif",
                fontSize: 13,
                fontWeight: 600,
                color: has ? OC_NAVY : "#7DA2D5",
                cursor: readOnly ? "default" : "pointer",
                textDecoration: "underline",
                textUnderlineOffset: 3,
              }}
            >
              {has
                ? value.length > 18
                  ? value.slice(0, 16) + "…"
                  : value
                : "Remarks"}
            </button>
            {open && !readOnly && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  right: 0,
                  zIndex: 30,
                  width: 280,
                  padding: 12,
                  background: "#fff",
                  borderRadius: 10,
                  boxShadow: "0 12px 30px rgba(15,23,42,0.18)",
                  border: "1px solid #E2E8F0",
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: OC_NAVY,
                    letterSpacing: 0.3,
                    marginBottom: 6,
                  }}
                >
                  REMARKS
                </div>
                <textarea
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Add a remark for this indicator…"
                  rows={3}
                  style={{
                    width: "100%",
                    resize: "vertical",
                    padding: "8px 10px",
                    borderRadius: 6,
                    border: "1px solid #E2E8F0",
                    outline: "none",
                    fontFamily: "Poppins, system-ui, sans-serif",
                    fontSize: 12,
                    color: OC_NAVY,
                    lineHeight: 1.5,
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: 8,
                    marginTop: 8,
                  }}
                >
                  <button
                    onClick={() => {
                      setDraft(value || "");
                      setOpen(false);
                    }}
                    style={{
                      padding: "6px 12px",
                      borderRadius: 6,
                      border: "1px solid #E2E8F0",
                      background: "#fff",
                      color: OC_NAVY,
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "Poppins, system-ui, sans-serif",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      onChange(draft);
                      setOpen(false);
                    }}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 6,
                      border: "none",
                      background: OC_NAVY,
                      color: "#fff",
                      fontSize: 12,
                      fontWeight: 700,
                      cursor: "pointer",
                      fontFamily: "Poppins, system-ui, sans-serif",
                    }}
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      };

      const OCIndicatorRow = ({ row, alt, values, onChangeCell, readOnly }) => {
        const valCell = (val, onChange, opts = {}) => (
          <div
            style={{
              borderRight: "1px solid rgba(109,135,170,0.18)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "Poppins, system-ui, sans-serif",
              fontSize: opts.bold ? 14 : 13,
              fontWeight: opts.bold ? 700 : 500,
              color: opts.bold ? OC_NAVY : OC_MUTED,
              height: "100%",
            }}
          >
            {readOnly || !onChange ? (
              val
            ) : (
              <input
                type="number"
                min="0"
                value={val}
                onChange={(e) => onChange(e.target.value)}
                onFocus={(e) => e.target.select()}
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                  outline: "none",
                  textAlign: "center",
                  background: "transparent",
                  fontFamily: "inherit",
                  fontSize: "inherit",
                  fontWeight: "inherit",
                  color: "inherit",
                }}
              />
            )}
          </div>
        );
        return (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: OC_GRID,
              minHeight: 52,
              background: alt ? "#FFFFFF" : OC_ROW,
              borderBottom: "1px solid rgba(109,135,170,0.12)",
            }}
          >
            <div
              style={{
                borderRight: "1px solid rgba(109,135,170,0.18)",
                display: "flex",
                alignItems: "center",
                padding: "12px 16px",
                fontFamily: "Poppins, system-ui, sans-serif",
                fontWeight: 500,
                fontSize: 13,
                color: OC_NAVY,
                lineHeight: 1.4,
              }}
            >
              <div style={{ display: "block" }}>{renderLabel(row.label)}</div>
            </div>
            {valCell(
              values.eligible,
              readOnly ? null : (v) => onChangeCell("eligible", v),
              {}
            )}
            {valCell(
              values.male,
              readOnly ? null : (v) => onChangeCell("male", v),
              {}
            )}
            {valCell(
              values.female,
              readOnly ? null : (v) => onChangeCell("female", v),
              {}
            )}
            {valCell(values.total, null, { bold: true })}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: "0 10px",
              }}
            >
              <OCRemarksLink
                value={values.remarks}
                onChange={(v) => onChangeCell("remarks", v)}
                readOnly={readOnly}
              />
            </div>
          </div>
        );
      };

      // ── Main form ──────────────────────────────────────────────────
      const OralCareForm = ({ data, onChange, readOnly = false, record }) => {
        // Keyspace: row.id → {eligible, male, female, remarks}
        const getValues = (rowId) => {
          const cell = data?.cells?.[rowId] || {};
          const m = Number(cell.male) || 0;
          const f = Number(cell.female) || 0;
          return {
            eligible: cell.eligible ?? 0,
            male: cell.male ?? 0,
            female: cell.female ?? 0,
            total: m + f,
            remarks: cell.remarks ?? "",
          };
        };
        const setCell = (rowId, field, v) => {
          onChange((prev) => ({
            ...prev,
            cells: {
              ...(prev.cells || {}),
              [rowId]: { ...((prev.cells || {})[rowId] || {}), [field]: v },
            },
          }));
        };

        return (
          <div>
            {/* Top metadata header card */}
            <div
              style={{
                background: "#fff",
                borderRadius: 14,
                padding: "14px 18px",
                marginBottom: 18,
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {/* Title row */}
              <div style={{ display: "flex", alignItems: "center" }}>
                <div
                  style={{
                    fontFamily: "Poppins, system-ui, sans-serif",
                    fontWeight: 700,
                    fontSize: 17,
                    color: OC_NAVY,
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  Oral Health Care &amp; Services
                  <Icon
                    name="chevronDown"
                    size={16}
                    style={{ color: OC_NAVY }}
                  />
                </div>
                {!readOnly && (
                  <div style={{ display: "flex", gap: 12 }}>
                    <button title="Export" style={ocIconBtnStyle}>
                      <Icon
                        name="download"
                        size={18}
                        style={{ color: "#fff" }}
                      />
                    </button>
                    <button title="Save" style={ocIconBtnStyle}>
                      <Icon name="save" size={18} style={{ color: "#fff" }} />
                    </button>
                  </div>
                )}
              </div>

              {/* Metadata strip */}
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <OCMetaChip
                  icon="file"
                  iconColor={OC_NAVY}
                  value={
                    record?.id
                      ? `Report ${record.id}`
                      : "Report Name & Description Sample 2025"
                  }
                  flex={2}
                />
                <OCMetaChip
                  icon="mapPin"
                  iconColor="#FF5F47"
                  value={record?.location || "Dagupan City, Pangasinan"}
                  flex={1.5}
                />
                <OCMetaChip
                  icon="calendar"
                  iconColor={OC_NAVY}
                  value={
                    record?.period
                      ? ocPeriodToLabel(record.period)
                      : "June 01 - 31, 2025"
                  }
                  flex={1.3}
                />
                <OCMetaChip
                  icon="users"
                  iconColor={OC_NAVY}
                  value="525,225"
                  flex={1}
                />
              </div>
            </div>

            {/* Indicators table */}
            <div
              style={{
                background: OC_BG,
                borderRadius: 12,
                overflow: "hidden",
              }}
            >
              <OCIndicatorsHeader />
              {OC_SECTIONS.map((section, si) => (
                <div key={si}>
                  <OCSectionBand text={section.title} />
                  {section.rows.map((row, ri) => {
                    const vals = getValues(row.id);
                    return (
                      <OCIndicatorRow
                        key={row.id}
                        row={row}
                        alt={ri % 2 === 1}
                        values={vals}
                        onChangeCell={(f, v) => setCell(row.id, f, v)}
                        readOnly={readOnly}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      };

      const ocIconBtnStyle = {
        width: 40,
        height: 40,
        borderRadius: 8,
        border: "none",
        background: OC_NAVY,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        boxShadow: "0 2px 6px rgba(18,50,87,0.18)",
      };

      Object.assign(window, { OralCareForm, OC_SECTIONS });

/* ─── block 22 ─── */

      // DOH-format Oral Care Report — landscape table matching the Quezon PDF format
      // Uses current indicators from the data entry OC form

      const OCReportView = ({ report, data, onBack, onExport }) => {
        const NAVY = "#123257";
        const BORDER = "#94A3B8";
        const HEAD_BG = "#123257";
        const SUBHEAD_BG = "#1E3A5F";
        const ROW_ALT = "#F8FAFC";

        // Current indicators (matching oc-form.jsx)
        const INDICATOR_GROUPS = [
          {
            label: "Infants 0-11 months old who received first dental visit",
            ids: ["inf"],
          },
          {
            label:
              "Children 1-4 years old — 1st visit to oral health care professional",
            ids: ["1-1"],
          },
          {
            label:
              "Children 1-4 years old — 2 visits to oral health care professional",
            ids: ["1-2"],
          },
          { label: "Children 5-9 years old — 1st visit", ids: ["2-1"] },
          { label: "Children 5-9 years old — 2 visits", ids: ["2-2"] },
          { label: "Adolescents 10-19 years old — 1st visit", ids: ["3-1"] },
          { label: "Adolescents 10-19 years old — 2 visits", ids: ["3-2"] },
          { label: "Adults 20-59 years old — 1st visit", ids: ["4-1"] },
          { label: "Adults 20-59 years old — 2 visits", ids: ["4-2"] },
          { label: "Senior Citizens 60+ — 1st visit", ids: ["5-1"] },
          { label: "Senior Citizens 60+ — 2 visits", ids: ["5-2"] },
          { label: "Pregnant Women — 1st visit", ids: ["6-1"] },
          { label: "Pregnant Women — 2 visits", ids: ["6-2"] },
        ];

        // Mock area rows (simulating municipal breakdown)
        const AREAS = [
          "Adams (Pob.)",
          "Bacarra",
          "Badoc",
          "Bangui",
          "Burgos",
          "Currimao",
          "Dingras",
          "Dumalneg",
          "Laoag City",
          "Marcos",
          "Nueva Era",
          "Pagudpud",
          "Paoay",
          "Pasuquin",
          "Piddig",
          "Pinili",
          "San Nicolas",
          "Sarrat",
          "Solsona",
          "Vintar",
        ];

        // Generate area-level data from the single record
        const getVal = (id, field) => {
          const cell = data?.cells?.[id];
          return Number(cell?.[field]) || 0;
        };

        // Distribute the single-facility values across areas deterministically
        const areaData = AREAS.map((area, ai) => {
          const row = {};
          INDICATOR_GROUPS.forEach((g) => {
            const id = g.ids[0];
            const m = getVal(id, "male");
            const f = getVal(id, "female");
            const e = getVal(id, "eligible");
            // Simple deterministic distribution
            const frac = ((ai * 7 + 3) % 20) / 20;
            const am = Math.round(m * frac);
            const af = Math.round(f * frac);
            const ae = Math.round(e * frac) || 1;
            row[id] = {
              male: am,
              female: af,
              total: am + af,
              eligible: ae,
              pct: ae > 0 ? (((am + af) / ae) * 100).toFixed(1) + "%" : "0.0%",
            };
          });
          return { area, ...row };
        });

        // Totals
        const totals = {};
        INDICATOR_GROUPS.forEach((g) => {
          const id = g.ids[0];
          let tm = 0,
            tf = 0,
            te = 0;
          areaData.forEach((a) => {
            tm += a[id].male;
            tf += a[id].female;
            te += a[id].eligible;
          });
          totals[id] = {
            male: tm,
            female: tf,
            total: tm + tf,
            eligible: te,
            pct: te > 0 ? (((tm + tf) / te) * 100).toFixed(1) + "%" : "0.0%",
          };
        });

        const periodLabel = report?.period || "01/2025";
        const location = report?.location || "Adams - Ilocos Norte";

        const thStyle = {
          padding: "6px 8px",
          fontSize: 10,
          fontWeight: 700,
          color: "#fff",
          fontFamily: "Poppins, system-ui, sans-serif",
          textAlign: "center",
          borderRight: "1px solid rgba(255,255,255,0.25)",
          borderBottom: "1px solid rgba(255,255,255,0.25)",
          whiteSpace: "nowrap",
        };
        const tdStyle = (alt) => ({
          padding: "5px 6px",
          fontSize: 10,
          fontFamily: "Poppins, system-ui, sans-serif",
          textAlign: "center",
          color: NAVY,
          borderRight: "1px solid #E2E8F0",
          borderBottom: "1px solid #E2E8F0",
          background: alt ? ROW_ALT : "#fff",
        });
        const tdLeft = (alt) => ({
          ...tdStyle(alt),
          textAlign: "left",
          fontWeight: 500,
          paddingLeft: 10,
        });
        const tdBold = (alt) => ({ ...tdStyle(alt), fontWeight: 700 });

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              flex: 1,
              overflow: "hidden",
            }}
          >
            {/* Top action bar */}
            <div
              style={{
                height: 56,
                background: "#fff",
                borderBottom: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                gap: 12,
                flexShrink: 0,
              }}
            >
              <button
                onClick={onBack}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "Poppins, system-ui, sans-serif",
                  fontSize: 15,
                  fontWeight: 700,
                  color: NAVY,
                  padding: 0,
                }}
              >
                <Icon name="chevronLeft" size={18} stroke={2.2} /> Back to
                Reports
              </button>
              <div style={{ flex: 1 }} />
              <button
                onClick={() => onExport && onExport(report)}
                style={{
                  padding: "8px 18px",
                  borderRadius: 8,
                  border: "none",
                  background: NAVY,
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontFamily: "Poppins, system-ui, sans-serif",
                }}
              >
                <Icon name="download" size={14} stroke={2.2} /> Export
              </button>
            </div>

            {/* Report content — scrollable both directions */}
            <div style={{ flex: 1, overflow: "auto", padding: "24px" }}>
              <div
                style={{
                  background: "#fff",
                  borderRadius: 12,
                  padding: "32px 28px",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.06)",
                  overflow: "hidden",
                }}
              >
                {/* Report title block — official letterhead style */}
                <div
                  style={{
                    position: "relative",
                    marginBottom: 24,
                    fontFamily: "Poppins, system-ui, sans-serif",
                    display: "flex",
                    alignItems: "center",
                    gap: 18,
                    padding: "4px 6px",
                    minHeight: 92,
                  }}
                >
                  {/* Government insignia — upper left */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      flexShrink: 0,
                    }}
                  >
                    {/* Republika ng Pilipinas — stylized placeholder seal */}
                    <div
                      title="Republika ng Pilipinas"
                      aria-label="Republika ng Pilipinas seal"
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: "50%",
                        background:
                          "radial-gradient(circle at 50% 50%, #FFFFFF 0 26%, #0038A8 26% 54%, #FCD116 54% 60%, #CE1126 60% 100%)",
                        border: "2px solid #B8860B",
                        position: "relative",
                        flexShrink: 0,
                        boxShadow:
                          "inset 0 0 0 1px rgba(255,255,255,0.5), 0 1px 2px rgba(0,0,0,0.12)",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#0038A8",
                          fontFamily: "Georgia, serif",
                          fontSize: 8,
                          fontWeight: 800,
                          lineHeight: 1,
                          textAlign: "center",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 16,
                            color: "#FCD116",
                            textShadow: "0 1px 1px rgba(0,0,0,0.25)",
                            lineHeight: 1,
                            marginBottom: 1,
                          }}
                        >
                          ★
                        </div>
                        <div style={{ fontSize: 6, letterSpacing: "0.3px" }}>
                          REPUBLIKA NG
                        </div>
                        <div style={{ fontSize: 6, letterSpacing: "0.3px" }}>
                          PILIPINAS
                        </div>
                      </div>
                    </div>
                    {/* DILG — stylized placeholder seal */}
                    <div
                      title="Department of the Interior and Local Government"
                      aria-label="DILG seal"
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: "50%",
                        background:
                          "radial-gradient(circle at 50% 50%, #FFFFFF 0 38%, #0B4B8F 38% 100%)",
                        border: "2px solid #B8860B",
                        position: "relative",
                        flexShrink: 0,
                        boxShadow:
                          "inset 0 0 0 1px rgba(255,255,255,0.5), 0 1px 2px rgba(0,0,0,0.12)",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#0B4B8F",
                          fontFamily: "Georgia, serif",
                          fontSize: 9,
                          fontWeight: 900,
                          lineHeight: 1,
                          textAlign: "center",
                        }}
                      >
                        <div style={{ fontSize: 11, letterSpacing: "0.5px" }}>
                          DILG
                        </div>
                        <div
                          style={{
                            fontSize: 5,
                            letterSpacing: "0.3px",
                            marginTop: 2,
                            color: "#FFFFFF",
                          }}
                        >
                          ★ ★ ★
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Centered title block */}
                  <div style={{ flex: 1, textAlign: "center" }}>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#64748B",
                        fontWeight: 600,
                        letterSpacing: 1,
                      }}
                    >
                      REPUBLIC OF THE PHILIPPINES · DEPARTMENT OF HEALTH
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 800,
                        color: NAVY,
                        marginTop: 6,
                      }}
                    >
                      FIELD HEALTH SERVICES INFORMATION SYSTEM
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: NAVY,
                        marginTop: 4,
                      }}
                    >
                      Oral Health Care and Services
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#475569", marginTop: 6 }}
                    >
                      {location}
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#475569", marginTop: 2 }}
                    >
                      Reporting Period:{" "}
                      <strong style={{ color: NAVY }}>{periodLabel}</strong>
                    </div>
                  </div>

                  {/* Right spacer to balance the centered title against the left insignia */}
                  <div style={{ width: 158, flexShrink: 0 }} />
                </div>

                {/* Letterhead divider */}
                <div
                  style={{ borderBottom: `2px solid ${NAVY}`, marginBottom: 4 }}
                />
                <div
                  style={{
                    borderBottom: `1px solid ${NAVY}`,
                    marginBottom: 18,
                  }}
                />

                {/* Horizontal scroll wrapper — contains the wide DOH table within the card */}
                <div
                  style={{
                    width: "100%",
                    overflowX: "auto",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  <div style={{ minWidth: 1400 }}>
                    {/* The actual DOH table */}
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                        border: `1px solid ${BORDER}`,
                        fontFamily: "Poppins, system-ui, sans-serif",
                      }}
                    >
                      <thead>
                        {/* Row 1: grouped column headers */}
                        <tr style={{ background: HEAD_BG }}>
                          <th
                            rowSpan={2}
                            style={{
                              ...thStyle,
                              width: 140,
                              position: "sticky",
                              left: 0,
                              background: HEAD_BG,
                              zIndex: 2,
                            }}
                          >
                            Area
                          </th>
                          {INDICATOR_GROUPS.map((g, i) => (
                            <th
                              key={i}
                              colSpan={5}
                              style={{ ...thStyle, minWidth: 200 }}
                            >
                              {g.label}
                            </th>
                          ))}
                        </tr>
                        {/* Row 2: sub-column headers repeated per indicator */}
                        <tr style={{ background: SUBHEAD_BG }}>
                          {INDICATOR_GROUPS.map((g, i) => (
                            <React.Fragment key={i}>
                              <th style={thStyle}>Elig. Pop.</th>
                              <th style={thStyle}>M</th>
                              <th style={thStyle}>F</th>
                              <th style={thStyle}>T</th>
                              <th style={thStyle}>%</th>
                            </React.Fragment>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {areaData.map((a, ri) => {
                          const alt = ri % 2 === 1;
                          return (
                            <tr key={a.area}>
                              <td
                                style={{
                                  ...tdLeft(alt),
                                  position: "sticky",
                                  left: 0,
                                  background: alt ? ROW_ALT : "#fff",
                                  zIndex: 1,
                                  fontWeight: 600,
                                }}
                              >
                                {a.area}
                              </td>
                              {INDICATOR_GROUPS.map((g) => {
                                const id = g.ids[0];
                                const d = a[id];
                                return (
                                  <React.Fragment key={id}>
                                    <td style={tdStyle(alt)}>{d.eligible}</td>
                                    <td style={tdStyle(alt)}>{d.male}</td>
                                    <td style={tdStyle(alt)}>{d.female}</td>
                                    <td style={tdBold(alt)}>{d.total}</td>
                                    <td style={tdStyle(alt)}>{d.pct}</td>
                                  </React.Fragment>
                                );
                              })}
                            </tr>
                          );
                        })}
                        {/* Totals row */}
                        <tr style={{ background: HEAD_BG }}>
                          <td
                            style={{
                              ...thStyle,
                              textAlign: "left",
                              paddingLeft: 10,
                              position: "sticky",
                              left: 0,
                              background: HEAD_BG,
                              zIndex: 2,
                            }}
                          >
                            TOTAL
                          </td>
                          {INDICATOR_GROUPS.map((g) => {
                            const id = g.ids[0];
                            const d = totals[id];
                            return (
                              <React.Fragment key={id}>
                                <td style={thStyle}>{d.eligible}</td>
                                <td style={thStyle}>{d.male}</td>
                                <td style={thStyle}>{d.female}</td>
                                <td style={{ ...thStyle, fontWeight: 800 }}>
                                  {d.total}
                                </td>
                                <td style={thStyle}>{d.pct}</td>
                              </React.Fragment>
                            );
                          })}
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Footer */}
                <div
                  style={{
                    marginTop: 20,
                    paddingTop: 14,
                    borderTop: "1px solid #E2E8F0",
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: "Poppins, system-ui, sans-serif",
                    fontSize: 10,
                    color: "#64748B",
                  }}
                >
                  <div>Generated from BizBox HIH · FHSIS Data Entry Module</div>
                  <div>
                    Report ID: {report?.id || "RP-2025-XXXX"} ·{" "}
                    {new Date().toLocaleDateString("en-US", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      };

      Object.assign(window, { OCReportView });
