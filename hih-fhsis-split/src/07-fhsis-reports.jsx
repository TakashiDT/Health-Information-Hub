/* ═══════════════════════════════════════════════════════════════════════
   07-fhsis-reports.jsx — FHSIS Reports module
   Source: babel block(s) [24]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 24 ─── */

      // FHSIS Reports module
      const RP_NAVY = '#123257';
      const RP_BG = '#E1E9F3';
      const RP_HEAD_BG = '#F2F5FB';
      const RP_BORDER = '#E2E8F0';
      const RP_ORANGE = '#FF5F47';

      // Module eligibility per Report Type (M1 = 8 modules, M2 = Morbidity only)
      const RP_M1_MODULES = [
        'Family Planning & Services',
        'Maternal Care & Prenatal Care',
        'Child Care — Immunization',
        'Oral Health Care & Services',
        'Non-Communicable Disease',
        'Environmental Health & Sanitation',
        'Infectious Disease Prevention',
        'Mortality & Natality',
      ];
      const RP_M2_MODULES = ['Morbidity Report'];
      const RP_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
      const RP_YEARS = [2024, 2025, 2026];

      // Deterministic mock statuses per (report type, month, year)
      const rpModuleStatuses = (reportType, month, year) => {
        const list = reportType === 'M2' ? RP_M2_MODULES : RP_M1_MODULES;
        let h = 0;
        const key = `${reportType}|${month}|${year}`;
        for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
        return list.map((name, i) => {
          const r = (h + i * 17) % 9;
          const status = r < 2 ? 'Finalize' : r < 4 ? 'Draft' : 'Not Started';
          return { name, status };
        });
      };

      // ─── FHSIS Module Progress card ────────────────────────────────
      const FHSISModuleProgress = () => {
        const [reportType, setReportType] = useState('M1');
        const [month, setMonth] = useState(RP_MONTHS[new Date().getMonth()]);
        const [year, setYear] = useState(new Date().getFullYear());
        const [tipOpen, setTipOpen] = useState(false);

        const modules = useMemo(() => rpModuleStatuses(reportType, month, year), [reportType, month, year]);
        const counts = useMemo(() => {
          const c = { Finalize: 0, Draft: 0, 'Not Started': 0 };
          modules.forEach((m) => { c[m.status]++; });
          return c;
        }, [modules]);
        const total = modules.length;

        const SEG_COLOR = { Finalize: '#1D9E75', Draft: '#EF9F27', 'Not Started': '#B4B2A9' };

        // Modern pill dropdown
        const Pill = ({ icon, value, onChange, options, width }) => {
          const [open, setOpen] = useState(false);
          const ref = useRef(null);
          useEffect(() => {
            if (!open) return;
            const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
            document.addEventListener('mousedown', onDoc);
            return () => document.removeEventListener('mousedown', onDoc);
          }, [open]);
          return (
            <div ref={ref} style={{ position: 'relative' }}>
              <button
                onClick={() => setOpen((o) => !o)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: '#FAFAF8', border: '0.5px solid #E2E8F0', borderRadius: 20,
                  padding: '6px 10px 6px 12px', cursor: 'pointer',
                  fontFamily: 'Poppins, system-ui, sans-serif',
                  fontSize: 12, fontWeight: 500, color: '#0C1B33',
                  minWidth: width || 'auto',
                  transition: 'background 140ms, box-shadow 140ms',
                  boxShadow: open ? '0 0 0 2px rgba(12,27,51,0.10)' : 'none',
                }}>
                {icon && <Icon name={icon} size={14} style={{ color: '#64748B' }} />}
                <span style={{ flex: 1, textAlign: 'left' }}>{value}</span>
                <Icon name="chevD" size={12} style={{ color: '#0C1B33', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 140ms' }} />
              </button>
              {open && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                  minWidth: 168, maxHeight: 280, overflowY: 'auto',
                  background: '#fff', borderRadius: 12,
                  border: '0.5px solid #E2E8F0',
                  boxShadow: '0 14px 40px rgba(11,31,59,0.18), 0 4px 12px rgba(11,31,59,0.08)',
                  padding: 6, zIndex: 60,
                  fontFamily: 'Poppins, system-ui, sans-serif',
                }}>
                  {options.map((o) => {
                    const sel = String(o) === String(value);
                    return (
                      <div key={o} onClick={() => { onChange(o); setOpen(false); }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '9px 12px', borderRadius: 8,
                          fontSize: 13, fontWeight: sel ? 600 : 500,
                          color: sel ? '#0C1B33' : '#475569',
                          background: sel ? '#F2F5FB' : 'transparent',
                          cursor: 'pointer', transition: 'background 100ms',
                        }}
                        onMouseEnter={(e) => { if (!sel) e.currentTarget.style.background = '#FAFBFC'; }}
                        onMouseLeave={(e) => { if (!sel) e.currentTarget.style.background = 'transparent'; }}
                      >
                        {sel ? <Icon name="check" size={12} stroke={2.6} style={{ color: '#0C1B33' }} /> : <span style={{ width: 12 }} />}
                        <span>{o}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        };

        // Segment tooltip
        const [segHover, setSegHover] = useState(null);

        return (
          <div style={{
            width: '100%', background: '#fff',
            border: '0.5px solid #E2E8F0', borderRadius: 12,
            padding: '16px 20px', boxSizing: 'border-box', flexShrink: 0,
            fontFamily: 'Poppins, system-ui, sans-serif',
          }}>
            {/* Row 1 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 12, color: '#888780', marginBottom: 4 }}>Current total</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, position: 'relative' }}>
                  <div style={{ fontSize: 28, fontWeight: 500, color: '#0C1B33', lineHeight: 1 }}>{total}</div>
                  <div
                    tabIndex={0}
                    onMouseEnter={() => setTipOpen(true)}
                    onMouseLeave={() => setTipOpen(false)}
                    onFocus={() => setTipOpen(true)}
                    onBlur={() => setTipOpen(false)}
                    style={{
                      fontSize: 16, color: '#0C1B33',
                      borderBottom: '1px dashed #888780', cursor: 'help', paddingBottom: 1,
                      position: 'relative',
                    }}
                  >
                    Modules
                    {tipOpen && (
                      <div style={{
                        position: 'absolute', top: 'calc(100% + 6px)', left: 0,
                        background: '#fff', color: '#0C1B33',
                        padding: '10px 14px', borderRadius: 8,
                        fontSize: 11, lineHeight: 1.7, whiteSpace: 'nowrap',
                        zIndex: 10, boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                        pointerEvents: 'none',
                        border: '1px solid #E2E8F0',
                      }}>
                        <div style={{ color: '#475569', fontWeight: 700, letterSpacing: 1, marginBottom: 4, textTransform: 'uppercase', fontSize: 10 }}>
                          Eligible Modules · {reportType}
                        </div>
                        {modules.length === 0
                          ? <div>No modules available for this Report Type.</div>
                          : <ol style={{ margin: 0, paddingLeft: 18 }}>
                              {modules.map((m, i) => <li key={i} style={{ fontWeight: 400 }}>{m.name}</li>)}
                            </ol>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <Pill icon="calendar" value={reportType} onChange={setReportType} options={['M1','M2']} />
                <Pill value={month} onChange={setMonth} options={RP_MONTHS} />
                <Pill value={year} onChange={(v) => setYear(Number(v))} options={RP_YEARS} />
              </div>
            </div>

            {/* Row 2 — segmented bar with hover tooltips */}
            <div style={{ display: 'flex', gap: 4, marginTop: 14, marginBottom: 12, height: 12, position: 'relative' }}>
              {['Finalize', 'Draft', 'Not Started'].map((s) => counts[s] > 0 && (
                <div key={s}
                  onMouseEnter={() => setSegHover(s)}
                  onMouseLeave={() => setSegHover(null)}
                  style={{
                    flex: counts[s],
                    background: SEG_COLOR[s],
                    borderRadius: 4,
                    transition: 'flex 0.3s ease, transform 140ms ease, box-shadow 140ms ease',
                    cursor: 'pointer',
                    position: 'relative',
                    transform: segHover === s ? 'scaleY(1.25)' : 'scaleY(1)',
                    boxShadow: segHover === s ? `0 4px 12px ${SEG_COLOR[s]}55` : 'none',
                  }}>
                  {segHover === s && (
                    <div style={{
                      position: 'absolute', bottom: 'calc(100% + 12px)', left: '50%',
                      transform: 'translateX(-50%)',
                      background: '#fff', color: '#0C1B33',
                      padding: '10px 14px', borderRadius: 10,
                      minWidth: 220, maxWidth: 280,
                      boxShadow: '0 14px 40px rgba(0,0,0,0.12)',
                      zIndex: 20,
                      fontFamily: 'Poppins, system-ui, sans-serif',
                      pointerEvents: 'none',
                      border: '1px solid #E2E8F0',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 8, borderBottom: '1px solid rgba(12,27,51,0.10)', marginBottom: 8 }}>
                        <span style={{ width: 9, height: 9, borderRadius: '50%', background: SEG_COLOR[s] }} />
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: 1, textTransform: 'uppercase' }}>
                          {s} · {counts[s]} {counts[s] === 1 ? 'module' : 'modules'}
                        </span>
                      </div>
                      <ul style={{ margin: 0, padding: 0, listStyle: 'none', fontSize: 11, lineHeight: 1.7 }}>
                        {modules.filter((m) => m.status === s).map((m) => (
                          <li key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(12,27,51,0.3)', flexShrink: 0 }} />
                            <span>{m.name}</span>
                          </li>
                        ))}
                      </ul>
                      <div style={{
                        position: 'absolute', top: '100%', left: '50%', transform: 'translateX(-50%)',
                        width: 0, height: 0,
                        borderLeft: '6px solid transparent',
                        borderRight: '6px solid transparent',
                        borderTop: '6px solid #fff',
                      }} />
                    </div>
                  )}
                </div>
              ))}
              {total === 0 && (
                <div style={{ flex: 1, background: '#B4B2A9', borderRadius: 4 }} />
              )}
            </div>

            {/* Row 3 — legend */}
            <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
              {['Finalize', 'Draft', 'Not Started'].map((s) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 9, height: 9, borderRadius: '50%', background: SEG_COLOR[s], flexShrink: 0 }} />
                  <span style={{ fontSize: 14, color: '#0C1B33' }}>{s}</span>
                  <span style={{ fontSize: 13, color: '#888780' }}>·</span>
                  <span style={{ fontSize: 14, color: '#64748B' }}>
                    {counts[s]} {counts[s] === 1 ? 'module' : 'modules'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      };

      // Shorten verbose report-type names to compact codes for table display
      const shortenReportType = (full) => {
        if (!full) return '—';
        // Match patterns like "M1 — Monthly Module Report", "Q2 — Quarterly Consolidated", "A1 — Annual Consolidated"
        const m = full.match(/^([MQA]\d)\s*[—\-]/);
        if (m) return m[1];
        // Legacy labels (e.g. "Monthly Module Report (M1)")
        const paren = full.match(/\(([MQA]\d)\)/);
        if (paren) return paren[1];
        if (/quarterly/i.test(full)) return 'Q';
        if (/annual/i.test(full)) return 'A1';
        if (/summary/i.test(full)) return 'Summary';
        if (/target client list|\bTCL\b/i.test(full)) return 'TCL';
        return full;
      };

      // ─── Mock data ─────────────────────────────────────────────────
      const MOCK_REPORTS = [
        { id: 'RP-2025-0021', name: 'June 2025 — Family Planning M1',           category: 'fhsis',   type: 'Monthly Module Report (M1)', moduleKey: 'fp', period: '06/2025', created: '2025-06-30', status: 'Finalized', size: '1.2 MB' },
        { id: 'RP-2025-0022', name: 'June 2025 — Oral Health Care Services',    category: 'fhsis',   type: 'Monthly Module Report (M1)', moduleKey: 'oc', period: '06/2025', created: '2025-06-30', status: 'Finalized', size: '0.9 MB' },
        { id: 'RP-2025-0023', name: 'Q2 2025 — Quarterly Consolidated',         category: 'fhsis',   type: 'Quarterly Consolidated',     moduleKey: 'all', period: 'Q2/2025', created: '2025-07-02', status: 'Drafted',   size: '2.4 MB' },
        { id: 'RP-2025-0019', name: 'May 2025 — Family Planning Summary',       category: 'summary', type: 'Summary Table',              moduleKey: 'fp', period: '05/2025', periodKind: 'month', created: '2025-05-31', status: 'Finalized', size: '0.4 MB' },
        { id: 'RP-2025-0018', name: 'May 2025 — Maternal Care TCL',             category: 'tcl',     type: 'Target Client List (TCL)',   moduleKey: 'mc', period: '05/2025', created: '2025-05-31', status: 'Finalized', size: '1.4 MB' },
        { id: 'RP-2025-0017', name: 'May 2025 — Morbidity M2',                  category: 'fhsis',   type: 'Morbidity Report (M2)',      moduleKey: 'm2', period: '05/2025', created: '2025-05-30', status: 'Finalized', size: '0.8 MB' },
        { id: 'RP-2025-0014', name: 'April 2025 — Family Planning M1',          category: 'fhsis',   type: 'Monthly Module Report (M1)', moduleKey: 'fp', period: '04/2025', created: '2025-04-30', status: 'Finalized', size: '1.0 MB' },
        { id: 'RP-2025-0010', name: 'Q1 2025 — Quarterly Consolidated',         category: 'fhsis',   type: 'Quarterly Consolidated',     moduleKey: 'all', period: 'Q1/2025', created: '2025-04-04', status: 'Finalized', size: '2.6 MB' },
        { id: 'RP-2025-0009', name: 'Q1 2025 — Child Care TCL',                 category: 'tcl',     type: 'Target Client List (TCL)',   moduleKey: 'cc', period: 'Q1/2025', created: '2025-04-03', status: 'Drafted',   size: '0.7 MB' },
        { id: 'RP-2025-0008', name: 'Q1 2025 — Oral Care Summary',              category: 'summary', type: 'Summary Table',              moduleKey: 'oc', period: 'Q1/2025', periodKind: 'quarter', created: '2025-04-02', status: 'Finalized', size: '0.3 MB' },
        { id: 'RP-2024-0098', name: 'CY 2024 — Annual Consolidated',            category: 'fhsis',   type: 'Annual Consolidated',        moduleKey: 'all', period: 'CY/2024', created: '2025-01-15', status: 'Finalized', size: '4.8 MB' },
      ];

      const REPORT_CATEGORIES = [
        { key: 'summary', label: 'Summary Table',      desc: 'Aggregated M / F / T counts per period — no computation', tone: '#1F8A5B', icon: 'barChart' },
        { key: 'tcl',     label: 'TCL Report',          desc: 'Target Client List — line listing of patients & visits', tone: '#D97757', icon: 'edit' },
        { key: 'fhsis',   label: 'FHSIS Report',        desc: 'Official DOH reports with targets, rates, and percentages', tone: '#2A6FDB', icon: 'database' },
      ];

      const FHSIS_REPORT_TYPES = [
        { key: 'm1', label: 'M1 — Monthly Module Report'    },
        { key: 'm2', label: 'M2 — Morbidity Report'         },
        { key: 'q1', label: 'Q1 — Quarterly Consolidated'   },
        { key: 'q2', label: 'Q2 — Quarterly Consolidated'   },
        { key: 'q3', label: 'Q3 — Quarterly Consolidated'   },
        { key: 'q4', label: 'Q4 — Quarterly Consolidated'   },
        { key: 'a1', label: 'A1 — Annual Consolidated'      },
      ];

      const REPORT_TYPES = [
        { key: 'm1',  label: 'Monthly Module Report (M1)' },
        { key: 'm2',  label: 'Morbidity Report (M2)' },
        { key: 'qcr', label: 'Quarterly Consolidated' },
        { key: 'acr', label: 'Annual Consolidated' },
      ];

      // ─── Reusable: filter pill (matches the data-entry one) ────────
      const RPFilterPill = ({ label, value, options, onChange, width = 170 }) => {
        const [open, setOpen] = useState(false);
        const ref = useRef(null);
        useEffect(() => {
          const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
          document.addEventListener('mousedown', h);
          return () => document.removeEventListener('mousedown', h);
        }, []);
        const cur = options.find((o) => o.value === value);
        return (
          <div ref={ref} style={{ position: 'relative', width }}>
            <button onClick={() => setOpen((o) => !o)} style={{
              padding: '0 14px', borderRadius: 24,
              background: '#fff', border: `1.5px solid #CBD5E1`,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
              cursor: 'pointer', fontFamily: 'Poppins, system-ui, sans-serif', height: 38, width: '100%'
            }}>
              <span style={{ fontSize: 14, fontWeight: 500, color: RP_NAVY }}>
                {cur && cur.value !== '' ? cur.label : label}
              </span>
              <Icon name="chevD" size={14} style={{ color: RP_NAVY, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 140ms' }} />
            </button>
            {open && (
              <div style={{ position: 'absolute', top: 44, left: 0, right: 0, background: '#fff', border: `1px solid ${RP_BORDER}`, borderRadius: 10, boxShadow: '0 8px 20px rgba(0,0,0,0.08)', zIndex: 50, maxHeight: 280, overflowY: 'auto' }}>
                {options.map((o) =>
                  <div key={o.value} onClick={() => { onChange(o.value); setOpen(false); }} style={{
                    padding: '10px 16px', fontSize: 13, fontWeight: 500,
                    color: RP_NAVY, fontFamily: 'Poppins, system-ui, sans-serif',
                    background: value === o.value ? RP_HEAD_BG : '#fff',
                    cursor: 'pointer', borderBottom: `1px solid #F1F5F9`
                  }}>{o.label}</div>
                )}
              </div>
            )}
          </div>
        );
      };

      // ─── Kebab menu ─────────────────────────────────────────────────
      const RPKebab = ({ report, onView, onExport }) => {
        const [open, setOpen] = useState(false);
        const ref = useRef(null);
        useEffect(() => {
          const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
          document.addEventListener('mousedown', h);
          return () => document.removeEventListener('mousedown', h);
        }, []);
        return (
          <div ref={ref} style={{ position: 'relative' }}>
            <button onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }} style={{
              width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent',
              cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: RP_NAVY
            }}>
              <Icon name="more" size={18} />
            </button>
            {open && (
              <div style={{ position: 'absolute', top: 36, right: 0, minWidth: 160, background: '#fff', border: `1px solid ${RP_BORDER}`, borderRadius: 10, boxShadow: '0 8px 20px rgba(0,0,0,0.12)', zIndex: 60, overflow: 'hidden' }}>
                <div onClick={() => { setOpen(false); onView(report); }} style={menuItemStyle}>
                  <Icon name="eye" size={13} /> View Report
                </div>
                <div onClick={() => { setOpen(false); onExport(report); }} style={menuItemStyle}>
                  <Icon name="download" size={13} /> Export
                </div>
              </div>
            )}
          </div>
        );
      };
      const menuItemStyle = {
        padding: '10px 14px', fontSize: 13, fontWeight: 500, color: RP_NAVY,
        fontFamily: 'Poppins, system-ui, sans-serif', cursor: 'pointer',
        display: 'flex', alignItems: 'center', gap: 10,
        borderBottom: '1px solid #F1F5F9'
      };

      // ─── Status pill (Finalized / Drafted / Not Started) ───────────
      const RPStatusPill = ({ status }) => {
        const s = status === 'Finalized'
          ? { bg: '#DCFCE7', fg: '#166534', dot: '#1F8A5B', label: 'Finalized' }
          : status === 'Drafted'
          ? { bg: '#E8F0FE', fg: '#1E40AF', dot: '#2A6FDB', label: 'Draft' }
          : { bg: '#F1F5F9', fg: '#475569', dot: '#94A3B8', label: 'Not Started' };
        return (
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            padding: '4px 11px 4px 9px', borderRadius: 999,
            background: s.bg, color: s.fg,
            fontFamily: 'Poppins, system-ui, sans-serif', fontSize: 12, fontWeight: 600
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: s.dot }} />
            {s.label}
          </div>
        );
      };

      // ─── Generate Report modal — category-first 3-branch flow ─────
      const GenerateReportModal = ({ onCancel, onGenerate }) => {
        // Step 1: pick a category (Summary / TCL / FHSIS)
        const [category, setCategory] = useState('');
        // Branch-specific fields
        const [reportType, setReportType] = useState('');   // FHSIS only — M1/M2/Q1.../A1
        const [period, setPeriod] = useState('');           // all branches
        const [moduleKey, setModuleKey] = useState('');     // all branches
        const [periodKind, setPeriodKind] = useState('month'); // Summary/TCL — month or quarter

        const [mounted, setMounted] = useState(false);

        useEffect(() => {
          const t = setTimeout(() => setMounted(true), 10);
          const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
          document.addEventListener('keydown', onKey);
          document.body.style.overflow = 'hidden';
          return () => {
            clearTimeout(t);
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
          };
        }, []);

        // When category changes, reset branch-specific fields
        useEffect(() => {
          setReportType('');
          setPeriod('');
          setModuleKey('');
          setPeriodKind('month');
        }, [category]);

        const isFHSIS = category === 'fhsis';
        const needsReportType = isFHSIS;

        // Period placeholder depends on branch
        const periodPlaceholder = isFHSIS
          ? (['q1','q2','q3','q4'].includes(reportType) ? 'Quarter / Year (e.g. Q2/2025)'
              : reportType === 'a1' ? 'Year (e.g. 2025)'
              : 'MM/YYYY')
          : (periodKind === 'quarter' ? 'Quarter / Year (e.g. Q2/2025)' : 'MM/YYYY');

        const canGenerate = isFHSIS
          ? (reportType && period && moduleKey)
          : (category && period && moduleKey);

        const submit = () => {
          if (!canGenerate) return;
          onGenerate({
            category,
            reportType: isFHSIS ? reportType : (category === 'summary' ? 'summary' : 'tcl'),
            period,
            moduleKey,
            periodKind: isFHSIS ? undefined : periodKind,
          });
        };

        return (
          <div onClick={onCancel} style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: mounted ? 'rgba(15,23,42,0.55)' : 'rgba(15,23,42,0)',
            backdropFilter: mounted ? 'blur(4px)' : 'blur(0)',
            WebkitBackdropFilter: mounted ? 'blur(4px)' : 'blur(0)',
            transition: 'background 240ms ease, backdrop-filter 240ms ease',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
          }}>
            <div onClick={(e) => e.stopPropagation()} style={{
              width: '100%', maxWidth: 620, background: '#fff', borderRadius: 18,
              position: 'relative',
              fontFamily: 'Poppins, system-ui, sans-serif',
              transform: mounted ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.96)',
              opacity: mounted ? 1 : 0,
              transition: 'transform 320ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease',
              boxShadow: '0 30px 80px rgba(11,31,59,0.28), 0 8px 20px rgba(11,31,59,0.12)',
              maxHeight: 'calc(100vh - 48px)', overflow: 'hidden',
              display: 'flex', flexDirection: 'column',
            }}>
              <div className="rpModalInner" style={{ flex: 1, overflowY: 'auto', padding: '24px 28px 22px', scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <style>{`.rpModalInner::-webkit-scrollbar { display: none; }`}</style>
              <button onClick={onCancel} aria-label="Close generate report dialog" style={{
                position: 'absolute', top: 14, right: 14,
                width: 32, height: 32, borderRadius: '50%', border: 'none',
                background: '#F1F5F9', color: '#475569', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon name="x" size={16} stroke={2.4} />
              </button>

              <div style={{ fontSize: 19, fontWeight: 700, color: RP_NAVY, lineHeight: 1.25, paddingRight: 28 }}>
                Generate New FHSIS Report
              </div>
              <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 4, marginBottom: 18, lineHeight: 1.45 }}>
                Choose a report category, then provide the required inputs. Reports save to Generated Records and can be exported as PDF or Excel.
              </div>

              {/* STEP 1 — Category cards */}
              <div style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: 0.8, marginBottom: 8, textTransform: 'uppercase' }}>
                  Step 1 · Report Category
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                  {REPORT_CATEGORIES.map((c) => {
                    const on = category === c.key;
                    return (
                      <button key={c.key} onClick={() => setCategory(c.key)}
                        aria-pressed={on}
                        style={{
                          textAlign: 'left', padding: '14px 14px 12px', borderRadius: 12,
                          border: `2px solid ${on ? c.tone : RP_BORDER}`,
                          background: on ? `${c.tone}10` : '#fff',
                          cursor: 'pointer', fontFamily: 'inherit',
                          transition: 'all 140ms ease',
                          boxShadow: on ? `0 4px 12px ${c.tone}25` : 'none',
                        }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: `${c.tone}22`, color: c.tone,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          marginBottom: 8,
                        }}>
                          <Icon name={c.icon} size={16} stroke={2.2} aria-hidden="true" />
                        </div>
                        <div style={{ fontSize: 13.5, fontWeight: 700, color: RP_NAVY, marginBottom: 3 }}>
                          {c.label}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.4 }}>
                          {c.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* STEP 2 — branch-specific fields */}
              {category && (
                <div style={{ borderTop: `1px solid ${RP_BORDER}`, paddingTop: 16, animation: 'rpFade 220ms ease' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#475569', letterSpacing: 0.8, marginBottom: 10, textTransform: 'uppercase' }}>
                    Step 2 · {isFHSIS ? 'Report Type, Period & Module' : 'Module & Period'}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {/* FHSIS Report Type */}
                    {needsReportType && (
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: RP_NAVY, marginBottom: 6 }}>Report Type</div>
                        <Dropdown value={reportType} onChange={(v) => { setReportType(v); setPeriod(''); }} placeholder="Select Report Type (M1 / M2 / Q1–Q4 / A1)" width={'100%'}
                          options={FHSIS_REPORT_TYPES.map((t) => ({ value: t.key, label: t.label }))} />
                      </div>
                    )}

                    {/* Module — all branches */}
                    <div>
                      <div style={{ fontSize: 12.5, fontWeight: 600, color: RP_NAVY, marginBottom: 6 }}>Module</div>
                      <Dropdown value={moduleKey} onChange={setModuleKey} placeholder="Select Module" width={'100%'}
                        options={[
                          ...(isFHSIS ? [{ value: 'all', label: 'All Modules (consolidated)' }] : []),
                          ...(FHSIS_MODULES || []).map((m) => ({ value: m.key, label: m.label, disabled: !m.enabled })),
                        ]} />
                    </div>

                    {/* Period kind toggle — only for Summary/TCL */}
                    {!isFHSIS && (
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: RP_NAVY, marginBottom: 6 }}>Period Type</div>
                        <div role="group" aria-label="Period type" style={{
                          display: 'inline-flex', padding: 3, borderRadius: 999,
                          background: '#F1F5F9', border: `1px solid ${RP_BORDER}`,
                        }}>
                          {[
                            { key: 'month',   label: 'Monthly' },
                            { key: 'quarter', label: 'Quarterly' },
                          ].map(opt => {
                            const on = periodKind === opt.key;
                            return (
                              <button key={opt.key}
                                onClick={() => { setPeriodKind(opt.key); setPeriod(''); }}
                                aria-pressed={on}
                                style={{
                                  padding: '7px 16px', borderRadius: 999, border: 'none',
                                  background: on ? '#FFFFFF' : 'transparent',
                                  color: on ? RP_NAVY : '#475569',
                                  fontSize: 13, fontWeight: on ? 700 : 500,
                                  cursor: 'pointer', fontFamily: 'inherit',
                                  boxShadow: on ? '0 1px 2px rgba(15,23,42,0.08)' : 'none',
                                  transition: 'all 160ms ease',
                                }}>
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Date Period */}
                    {(isFHSIS ? reportType : true) && (
                      <div>
                        <div style={{ fontSize: 12.5, fontWeight: 600, color: RP_NAVY, marginBottom: 6 }}>Date Period</div>
                        {(isFHSIS && (reportType === 'm1' || reportType === 'm2')) || (!isFHSIS && periodKind === 'month') ? (
                          <MonthYearPicker value={period} onChange={setPeriod} placeholder={periodPlaceholder} />
                        ) : (!isFHSIS && periodKind === 'quarter') ? (
                          <div style={{ display: 'flex', gap: 10 }}>
                            <Dropdown
                              value={period ? period.split('/')[0] : ''}
                              onChange={(q) => {
                                const yr = period ? period.split('/')[1] : '';
                                setPeriod(yr ? `${q}/${yr}` : q);
                              }}
                              placeholder="Select Quarter"
                              width={'50%'}
                              options={[
                                { value: 'Q1', label: 'Q1 — Jan to Mar' },
                                { value: 'Q2', label: 'Q2 — Apr to Jun' },
                                { value: 'Q3', label: 'Q3 — Jul to Sep' },
                                { value: 'Q4', label: 'Q4 — Oct to Dec' },
                              ]}
                            />
                            <Dropdown
                              value={period ? period.split('/')[1] || '' : ''}
                              onChange={(yr) => {
                                const q = period ? period.split('/')[0] : '';
                                setPeriod(q ? `${q}/${yr}` : `/${yr}`);
                              }}
                              placeholder="Select Year"
                              width={'50%'}
                              options={[
                                { value: '2024', label: '2024' },
                                { value: '2025', label: '2025' },
                                { value: '2026', label: '2026' },
                                { value: '2027', label: '2027' },
                              ]}
                            />
                          </div>
                        ) : (
                          <input value={period} onChange={(e) => setPeriod(e.target.value)} placeholder={periodPlaceholder}
                            style={{
                              width: '100%', height: 40, padding: '0 14px', borderRadius: 10,
                              border: '1px solid #E2E8F0', background: '#F4F7FB',
                              fontFamily: 'Poppins, system-ui, sans-serif', fontSize: 13, color: RP_NAVY, outline: 'none'
                            }} />
                        )}
                      </div>
                    )}

                    {/* What the system will pull — helper */}
                    <div style={{
                      marginTop: 4, padding: '10px 12px', borderRadius: 10,
                      background: '#F8FAFC', border: `1px solid ${RP_BORDER}`,
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      fontSize: 12, color: '#475569', lineHeight: 1.5,
                    }}>
                      <Icon name="info" size={13} style={{ color: RP_NAVY, marginTop: 2, flexShrink: 0 }} aria-hidden="true" />
                      <div>
                        {category === 'summary' && (
                          <>The system will pull <strong style={{ color: RP_NAVY }}>finalized Data Entry counts</strong> and render M / F / T per {periodKind === 'month' ? 'month' : 'quarter'}. <strong>No computation applied.</strong></>
                        )}
                        {category === 'tcl' && (
                          <>The system will pull <strong style={{ color: RP_NAVY }}>patients enrolled in the selected module</strong> from HIH Patient Profiles + visits within the period, and render a line listing. <strong>No computation applied.</strong></>
                        )}
                        {category === 'fhsis' && (
                          <>The system will pull <strong style={{ color: RP_NAVY }}>finalized Data Entry + Eligible Population (Reference Library) + DOH 2026 Targets</strong>, then apply FHSIS 2026 formulas (Numerator, Denominator, %, Target vs Accomplishment).</>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, alignItems: 'center', marginTop: 20 }}>
                <button onClick={onCancel} style={{
                  padding: '8px 16px', borderRadius: 999, border: 'none', background: 'transparent',
                  color: RP_NAVY, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'Poppins, system-ui, sans-serif'
                }}>Cancel</button>
                <button onClick={submit} disabled={!canGenerate} style={{
                  padding: '10px 22px', borderRadius: 999, border: 'none',
                  background: canGenerate ? RP_NAVY : '#CBD5E1', color: '#fff',
                  fontSize: 13, fontWeight: 700,
                  cursor: canGenerate ? 'pointer' : 'not-allowed',
                  fontFamily: 'Poppins, system-ui, sans-serif',
                  display: 'flex', alignItems: 'center', gap: 6,
                  boxShadow: canGenerate ? '0 4px 14px rgba(11,31,59,0.2)' : 'none',
                }}>
                  <Icon name="barChart" size={13} stroke={2.4} /> Generate
                </button>
              </div>

              <style>{`@keyframes rpFade { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            </div>{/* end inner scroll */}
            </div>
          </div>
        );
      };

      // ─── Export Summary modal (PDF/Excel) ──────────────────────────
      const ExportSummaryModal = ({ report, onCancel, onExport }) => {
        const [fileType, setFileType] = useState('pdf');
        const [mounted, setMounted] = useState(false);

        useEffect(() => {
          const t = setTimeout(() => setMounted(true), 10);
          const onKey = (e) => { if (e.key === 'Escape') onCancel(); };
          document.addEventListener('keydown', onKey);
          document.body.style.overflow = 'hidden';
          return () => {
            clearTimeout(t);
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = '';
          };
        }, []);

        const choices = [
          { key: 'pdf',   label: 'PDF Document',  ext: '.pdf',  desc: 'Print-ready, formatted layout', icon: 'filePdf', tone: '#DC2626' },
          { key: 'excel', label: 'Excel Spreadsheet', ext: '.xlsx', desc: 'Editable with raw values',     icon: 'file',    tone: '#1F8A5B' },
        ];

        return (
          <div onClick={onCancel} style={{
            position: 'fixed', inset: 0, zIndex: 1000,
            background: mounted ? 'rgba(15,23,42,0.55)' : 'rgba(15,23,42,0)',
            backdropFilter: mounted ? 'blur(4px)' : 'blur(0)',
            WebkitBackdropFilter: mounted ? 'blur(4px)' : 'blur(0)',
            transition: 'background 240ms ease, backdrop-filter 240ms ease',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
          }}>
            <div onClick={(e) => e.stopPropagation()} style={{
              width: '100%', maxWidth: 480, background: '#fff', borderRadius: 20,
              padding: '24px 28px 22px', position: 'relative',
              fontFamily: 'Poppins, system-ui, sans-serif',
              transform: mounted ? 'translateY(0) scale(1)' : 'translateY(16px) scale(0.96)',
              opacity: mounted ? 1 : 0,
              transition: 'transform 320ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease',
              boxShadow: '0 30px 80px rgba(11,31,59,0.28), 0 8px 20px rgba(11,31,59,0.12)'
            }}>
              <button onClick={onCancel} style={{
                position: 'absolute', top: 14, right: 14, width: 30, height: 30, borderRadius: '50%', border: 'none',
                background: '#F1F5F9', color: '#64748B', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 140ms'
              }}><Icon name="x" size={16} stroke={2.4} /></button>

              <div style={{ fontSize: 19, fontWeight: 700, color: RP_NAVY, lineHeight: 1.25, paddingRight: 28 }}>Export Report</div>
              <div style={{ fontSize: 12.5, color: '#64748B', marginTop: 4, marginBottom: 16, lineHeight: 1.45 }}>
                {report ? <>Exporting <strong style={{ color: RP_NAVY }}>{report.name}</strong></> : 'Select a file format.'}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {choices.map((c) => {
                  const on = fileType === c.key;
                  return (
                    <div key={c.key} onClick={() => setFileType(c.key)} style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '14px 16px', borderRadius: 12,
                      border: `2px solid ${on ? RP_NAVY : RP_BORDER}`,
                      background: on ? '#F4F7FB' : '#fff',
                      cursor: 'pointer',
                      transition: 'background 140ms ease, border 140ms ease'
                    }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 8,
                        background: c.tone + '22', color: c.tone,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <Icon name={c.icon} size={18} stroke={2} />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: RP_NAVY }}>{c.label} <span style={{ color: '#94A3B8', fontWeight: 500 }}>{c.ext}</span></div>
                        <div style={{ fontSize: 11.5, color: '#64748B', marginTop: 2 }}>{c.desc}</div>
                      </div>
                      <div style={{
                        width: 18, height: 18, borderRadius: '50%',
                        border: `2px solid ${on ? RP_NAVY : '#CBD5E1'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        {on && <div style={{ width: 8, height: 8, borderRadius: '50%', background: RP_NAVY }} />}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, alignItems: 'center', marginTop: 20 }}>
                <button onClick={onCancel} style={{
                  padding: '8px 16px', borderRadius: 999, border: 'none', background: 'transparent',
                  color: RP_NAVY, fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'Poppins, system-ui, sans-serif'
                }}>Cancel</button>
                <button onClick={() => onExport(fileType)} style={{
                  padding: '10px 22px', borderRadius: 999, border: 'none',
                  background: RP_NAVY, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                  fontFamily: 'Poppins, system-ui, sans-serif',
                  display: 'flex', alignItems: 'center', gap: 6
                }}>
                  <Icon name="download" size={13} stroke={2.4} /> Export
                </button>
              </div>
            </div>
          </div>
        );
      };

      // ─── Report viewer (read-only preview) ─────────────────────────
      // ═══ SUMMARY TABLE — Oral Health Care Indicators (from codebase) ═══
      const OC_ST_SECTION = {
        title: 'FIRST VISIT TO AN ORAL HEALTH CARE PROFESSIONAL',
        rows: [
          '1. Infants 0-11 months old who had their first dental visit',
          '1. Children 1-4 years old who had their 1st visit to an oral health care professional within a year',
          '1. Children 1-4 years old who completed 2 visits to an oral health care professional within a year',
          '1a. Children 1-4 years old who had their 1st visit to a facility-based oral health care professional within a year',
          '1a. Children 1-4 years old who completed 2 visits to a facility-based oral health care professional within a year',
          '1b. Children 1-4 years old who had their 1st visit to a non-facility-based oral health care professional within a year',
          '1b. Children 1-4 years old who completed 2 visits to a non-facility-based oral health care professional within a year',
          '2. Children 5-9 years old who had their 1st visit to an oral health care professional within a year',
          '2. Children 5-9 years old who completed 2 visits to an oral health care professional within a year',
          '2a. Children 5-9 years old who had their 1st visit to a facility-based oral health care professional within a year',
          '2a. Children 5-9 years old who completed 2 visits to a facility-based oral health care professional within a year',
          '2b. Children 5-9 years old who had their 1st visit to a non-facility-based oral health care professional within a year',
          '2b. Children 5-9 years old who completed 2 visits to a non-facility-based oral health care professional within a year',
          '3. Adolescents 10-19 years old who had their 1st visit to an oral health care professional within a year',
          '3. Adolescents 10-19 years old who completed 2 visits to any oral health care professional within a year',
          '3a. Adolescents 10-19 years old who had their 1st visit to a facility-based oral health care professional within a year',
          '3a. Adolescents 10-19 years old who completed 2 visits to a facility-based oral health care professional within a year',
          '3b. Adolescents 10-19 years old who had their 1st visit to a non-facility-based oral health care professional within a year',
          '3b. Adolescents 10-19 years old who completed 2 visits to a non-facility-based oral health care professional within a year',
          '4. Adults 20-59 years old who had their 1st visit to an oral health care professional within a year',
          '4. Adults 20-59 years old who completed 2 visits to an oral health care professional within a year',
          '4a. Adults 20-59 years old who had their 1st visit to a facility-based oral health care professional within a year',
          '4a. Adults 20-59 years old who completed 2 visits to a facility-based oral health care professional within a year',
          '4b. Adults 20-59 years old who had their 1st visit to a non-facility-based oral health care professional within a year',
          '4b. Adults 20-59 years old who completed 2 visits to a non-facility-based oral health care professional within a year',
          '5. Senior Citizens 60 years old and above who had their 1st visit to an oral health care professional within a year',
          '5. Senior Citizens 60 years old and above who completed 2 visits to an oral health care professional within a year',
          '5a. Senior Citizens 60 years old and above who had their 1st visit to a facility-based oral health care professional within a year',
          '5a. Senior Citizens 60 years old and above who completed 2 visits to a facility-based oral health care professional within a year',
          '5b. Senior Citizens 60 years old and above who had their 1st visit to a non-facility-based oral health care professional within a year',
          '5b. Senior Citizens 60 years old and above who completed 2 visits to a non-facility-based oral health care professional within a year',
          '6. Pregnant Women who had their 1st visit to an oral health care professional within a year',
          '6. Pregnant Women who completed 2 visits to an oral health care professional within a year',
          '6a. Pregnant Women who had their 1st visit to a facility-based oral health care professional within a year',
          '6a. Pregnant Women who completed 2 visits to a facility-based oral health care professional within a year',
          '6b. Pregnant Women who had their 1st visit to a non-facility-based oral health care professional within a year',
          '6b. Pregnant Women who completed 2 visits to a non-facility-based oral health care professional within a year',
        ],
      };

      // ── Build dynamic column groups based on period selection ──
      const ST_MONTHS = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
      const ST_QTR_MAP = { Q1: [0,1,2], Q2: [3,4,5], Q3: [6,7,8], Q4: [9,10,11] };

      const buildSTColumns = (period, periodKind) => {
        // Returns array of { label, sub: ['M','F','T'] }
        // periodKind: 'month' or 'quarter'
        // period: 'MM/YYYY' for monthly, 'Q1/2025' for quarterly
        const cols = [];

        if (periodKind === 'month') {
          // Single month — just that month column + no quarterly/total
          const monthIdx = parseInt(period.split('/')[0], 10) - 1;
          const label = ST_MONTHS[monthIdx] || period;
          cols.push({ label, sub: ['M','F','T'] });
        } else if (periodKind === 'quarter') {
          // Quarter — show the 3 months in that quarter + quarter total
          const qtr = period.split('/')[0].toUpperCase(); // Q1, Q2, Q3, Q4
          const monthIndices = ST_QTR_MAP[qtr] || [0,1,2];
          monthIndices.forEach(mi => cols.push({ label: ST_MONTHS[mi], sub: ['M','F','T'] }));
          // Add quarter subtotal column
          const qtrNum = parseInt(qtr.replace('Q',''), 10);
          const qtrLabels = ['1st Qtr','2nd Qtr','3rd Qtr','4th Qtr'];
          cols.push({ label: qtrLabels[qtrNum - 1] || qtr, sub: ['M','F','T'], isSubtotal: true });
        } else {
          // Fallback — show single column
          cols.push({ label: period, sub: ['M','F','T'] });
        }

        return cols;
      };

      // ── Summary Table Viewer Component ──
      const SummaryTableViewer = ({ report, onBack, onExport }) => {
        const columns = buildSTColumns(report.period, report.periodKind);
        const section = OC_ST_SECTION;
        const moduleLabel = ((FHSIS_MODULES || []).find(m => m.key === report.moduleKey) || {}).label || 'Oral Health Care & Services';

        const genData = () => {
          const d = {};
          let total = 0;
          section.rows.forEach((_, ri) => {
            d[ri] = {};
            columns.forEach((col, ci) => {
              const m = Math.floor(Math.random() * 15);
              const f = Math.floor(Math.random() * 12);
              d[ri][ci] = { m, f, t: m + f };
              total += m + f;
            });
          });
          return { cells: d, totalRecords: total };
        };
        const [{ cells: data, totalRecords }] = useState(genData);
        const [headerStyle, setHeaderStyle] = useState('cover');

        const F = "'DM Sans', system-ui, sans-serif";
        const NAVY = '#123257';
        const BORDER = '#E2E8F0';
        const ALT = '#F8FAFC';
        const HEAD_BG = '#123257';

        const periodRange = (() => {
          if (report.periodKind === 'quarter') {
            const q = report.period.split('/')[0];
            const yr = report.period.split('/')[1] || '2025';
            const ranges = { Q1: 'January \u2013 March', Q2: 'April \u2013 June', Q3: 'July \u2013 September', Q4: 'October \u2013 December' };
            return (ranges[q] || q) + ' ' + yr;
          }
          if (report.periodKind === 'month') {
            const mi = parseInt(report.period.split('/')[0], 10) - 1;
            const yr = report.period.split('/')[1] || '2025';
            const names = ['January','February','March','April','May','June','July','August','September','October','November','December'];
            return (names[mi] || '') + ' ' + yr;
          }
          return report.period;
        })();

        const cadenceLabel = report.periodKind === 'month' ? 'Monthly' : 'Quarterly';
        const monthCount = report.periodKind === 'quarter' ? 3 : 1;
        const monthNames = (() => {
          if (report.periodKind === 'quarter') {
            const q = report.period.split('/')[0];
            const map = { Q1: ['Jan','Feb','Mar'], Q2: ['Apr','May','Jun'], Q3: ['Jul','Aug','Sep'], Q4: ['Oct','Nov','Dec'] };
            return (map[q] || ['\u2014']).join(' \u00b7 ');
          }
          const mi = parseInt(report.period.split('/')[0], 10) - 1;
          return ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][mi] || '\u2014';
        })();

        const SegmentedControl = () => (
          <div style={{ display: 'inline-flex', background: '#F1F5F9', borderRadius: 8, padding: 3, gap: 2, flexShrink: 0 }}>
            {['original', 'cover'].map(v => (
              <button key={v} onClick={() => setHeaderStyle(v)} style={{
                padding: '5px 14px', borderRadius: 6, border: 'none',
                background: headerStyle === v ? '#fff' : 'transparent',
                color: headerStyle === v ? NAVY : '#64748B',
                fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: F, letterSpacing: 0.3,
                boxShadow: headerStyle === v ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 150ms ease',
              }}>{v === 'original' ? 'Standard' : 'Cover'}</button>
            ))}
          </div>
        );

        // HEADER A \u2014 Standard (flat white card with accent bar)
        const OriginalHeader = () => (
          <div style={{ background: '#fff', borderRadius: 14, flexShrink: 0, marginBottom: 12, overflow: 'hidden' }}>
            <div style={{ height: 4, background: 'linear-gradient(90deg, #123257 0%, #1A4A7A 40%, #2A6FDB 100%)' }} />
            <div style={{ padding: '14px 22px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button onClick={onBack} style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid ' + BORDER, background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: NAVY }}><Icon name="chevronLeft" size={14} /></button>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: F, fontSize: 12, color: '#64748B', fontWeight: 500 }}>
                    <span style={{ fontFamily: F, fontWeight: 700, fontSize: 10, letterSpacing: 0.8, color: '#fff', background: NAVY, padding: '3px 8px', borderRadius: 4 }}>FHSIS</span>
                    <span style={{ color: '#CBD5E1' }}>\u00b7</span>
                    <span style={{ fontWeight: 600, color: '#475569', letterSpacing: 0.5 }}>SUMMARY REPORT</span>
                    <span style={{ color: '#CBD5E1' }}>\u00b7</span>
                    <span style={{ color: '#94A3B8' }}>OH-{report.period.replace('/', '-')}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <SegmentedControl />
                  <button onClick={() => onExport(report)} style={{ padding: '8px 16px', borderRadius: 10, border: 'none', background: NAVY, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 7, fontFamily: F, boxShadow: '0 2px 10px rgba(18,50,87,0.25)' }}><Icon name="download" size={14} stroke={2.2} /> Export</button>
                </div>
              </div>
              <div style={{ fontFamily: '"Playfair Display", "Source Serif Pro", Georgia, serif', fontSize: 24, fontWeight: 700, color: NAVY, lineHeight: 1.15 }}>{moduleLabel}</div>
              <div style={{ fontFamily: F, fontSize: 13, color: '#64748B', marginTop: 4, lineHeight: 1.4 }}>{cadenceLabel} indicator summary for the reporting period <strong style={{ color: NAVY }}>{periodRange}</strong></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginTop: 10 }}>
                {[{ icon: 'calendar', label: 'PERIOD', value: report.period.replace('/', ' ') }, { icon: 'clock', label: 'CADENCE', value: cadenceLabel }, { icon: 'calendar', label: 'ISSUED', value: report.created }, { icon: 'checkCircle', label: 'STATUS', value: 'Final' }].map((tag, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Icon name={tag.icon} size={11} style={{ color: '#94A3B8' }} />
                    <span style={{ fontFamily: F, fontSize: 10.5, fontWeight: 700, color: '#94A3B8', letterSpacing: 0.5 }}>{tag.label}</span>
                    <span style={{ fontFamily: F, fontSize: 12, fontWeight: 600, color: tag.label === 'STATUS' ? '#16A34A' : NAVY }}>{tag.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

        // HEADER B — Cover (final magazine design — navy panel + clean right with absolute Download)
        const CoverHeader = () => (
          <div style={{
            display: 'flex', borderRadius: 18, overflow: 'hidden', flexShrink: 0, marginBottom: 12,
            boxShadow: '0 8px 28px rgba(0,0,0,0.10)', minHeight: 180, background: '#fff',
          }}>
            {/* ═══ LEFT — Navy panel ═══ */}
            <div style={{
              flex: '0 0 25%', position: 'relative', overflow: 'hidden',
              background: 'linear-gradient(135deg, #1A2A47 0%, #0F1A2E 100%)',
              boxShadow: 'inset 0 0 50px rgba(0,0,0,0.25)',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between', color: '#fff',
            }}>
              {/* Grid pattern — fine (24px) */}
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }} />
              {/* Grid pattern — bold (72px) */}
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)',
                backgroundSize: '54px 54px',
              }} />
              {/* Grid dots */}
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.15) 1.2px, transparent 1.2px)',
                backgroundSize: '54px 54px', backgroundPosition: '-1px -1px',
              }} />
              {/* Grid fade overlay */}
              <div style={{
                position: 'absolute', inset: 0, pointerEvents: 'none',
                background: 'linear-gradient(135deg, rgba(15,26,46,0) 0%, rgba(15,26,46,0.4) 60%, rgba(15,26,46,0.8) 100%)',
              }} />
              {/* Top — Back button */}
              <div style={{ position: 'relative', padding: '14px 20px', zIndex: 10 }}>
                <button onClick={onBack} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '4px 10px', borderRadius: 5,
                  border: '1px solid rgba(255,255,255,0.25)',
                  background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(4px)',
                  color: '#fff', cursor: 'pointer',
                  fontFamily: F, fontSize: 10, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
                  transition: 'all 150ms ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.03)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)'; }}>
                  <Icon name="chevronLeft" size={13} /> Back to Reports
                </button>
              </div>

              {/* Bottom — Title block */}
              <div style={{ position: 'relative', padding: '0 20px 14px 20px', zIndex: 10 }}>
                <div style={{
                  fontFamily: F, fontSize: 11, fontWeight: 700, letterSpacing: '0.12em',
                  color: 'rgba(255,255,255,0.95)', marginBottom: 2,
                }}>{report.period.replace('/', ' ')}</div>
                <div style={{
                  fontFamily: F, fontSize: 10, fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.5)', marginBottom: 8,
                }}>FHSIS Summary Table</div>
                <div style={{
                  fontFamily: '"Playfair Display", "Source Serif Pro", Georgia, serif',
                  fontSize: 44, fontWeight: 400, color: '#fff', lineHeight: 0.85, letterSpacing: '-0.02em',
                }}>{report.period.split('/')[0]}</div>
                <div style={{
                  fontFamily: F, fontSize: 10, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.7)', marginTop: 6,
                }}>OHCS {new Date().getFullYear()}</div>
              </div>
            </div>

            {/* ═══ RIGHT — Content area (white) ═══ */}
            <div style={{
              flex: 1, background: '#fff', padding: '18px 26px', position: 'relative',
              display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            }}>
              {/* Download button — anchored to top-right */}
              <button onClick={() => onExport(report)} style={{
                position: 'absolute', top: 16, right: 16, zIndex: 10,
                height: 30, padding: '0 14px', borderRadius: 999, border: 'none',
                background: '#1A2A47', color: '#fff',
                fontFamily: F, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase',
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 8,
                transition: 'background 200ms ease',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#F47B20'}
              onMouseLeave={e => e.currentTarget.style.background = '#1A2A47'}>
                <Icon name="download" size={13} stroke={2.2} /> Download
              </button>

              {/* Standard / Cover toggle — placed just below the Download to keep both visible without crowding */}
              <div style={{ position: 'absolute', top: 20, right: 140, zIndex: 10 }}>
                <SegmentedControl />
              </div>

              <div>
                {/* Headline — Playfair 48px, reserved right space for Download */}
                <h1 style={{
                  fontFamily: '"Playfair Display", "Source Serif Pro", Georgia, serif',
                  fontSize: 32, fontWeight: 400, color: '#0F172A', lineHeight: 1.05, margin: 0,
                  marginBottom: 8, paddingRight: 110,
                }}>
                  Oral Health<br />
                  <span style={{ fontStyle: 'italic', color: '#F47B20' }}>Care & Services</span>
                </h1>

                {/* Subhead */}
                <p style={{
                  fontFamily: F, fontSize: 12.5, color: '#475569', lineHeight: 1.5, maxWidth: 460,
                  margin: 0, marginBottom: 10,
                }}>
                  Aggregated facility-level oral health indicators for {report.period.replace('/', ' ')}. Drawn from finalized monthly FHSIS data entries.
                </p>

                {/* Stats row — newspaper-style, 2px top border */}
                <div style={{
                  display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18, paddingTop: 10,
                  borderTop: '2px solid #0F172A',
                }}>
                  {[
                    { value: totalRecords.toLocaleString(), label: 'Total Records', sub: null },
                    { value: String(section.rows.length), label: 'Indicators', sub: 'DOH CY26' },
                    { value: monthCount + '/' + monthCount, label: 'Months Sealed', sub: monthNames },
                  ].map((stat, i) => (
                    <div key={i}>
                      <div style={{
                        fontFamily: '"Playfair Display", "Source Serif Pro", Georgia, serif',
                        fontSize: 22, fontWeight: 400, color: '#0F172A', lineHeight: 1,
                      }}>{stat.value}</div>
                      <div style={{
                        fontFamily: F, fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
                        color: '#64748B', marginTop: 4, textTransform: 'uppercase',
                      }}>{stat.label}</div>
                      {stat.sub && <div style={{
                        fontFamily: "'JetBrains Mono', 'DM Mono', monospace", fontSize: 10, fontWeight: 400,
                        color: '#94A3B8', marginTop: 2,
                      }}>{stat.sub}</div>}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

        return (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
            {headerStyle === 'cover' ? <CoverHeader /> : <OriginalHeader />}

            {/* ── Summary Table ── */}
            <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', overflowX: 'auto', borderRadius: 6 }}>
              <div style={{ minWidth: 500 + columns.length * 200 }}>
                {/* ─ Header Row 1: Indicators | Eligible Pop | [Month/Qtr cols with M/F/T] ─ */}
                <div style={{ display: 'flex', background: HEAD_BG, position: 'sticky', top: 0, zIndex: 2, borderBottom: '2px solid rgba(255,255,255,0.25)' }}>
                  {/* Indicators header */}
                  <div style={{
                    width: 380, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRight: '1px solid rgba(255,255,255,0.15)',
                    fontFamily: F, fontWeight: 700, fontSize: 12, color: '#fff',
                    padding: '0 12px',
                  }}>Indicators</div>
                  {/* Eligible Pop header */}
                  <div style={{
                    width: 100, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRight: '1px solid rgba(255,255,255,0.15)',
                    fontFamily: F, fontWeight: 700, fontSize: 11, color: '#fff',
                    textAlign: 'center', lineHeight: 1.3,
                  }}>Eligible<br/>Population</div>
                  {/* Period columns */}
                  {columns.map((col, ci) => (
                    <div key={ci} style={{
                      flex: 1, minWidth: 160,
                      display: 'flex', flexDirection: 'column',
                      borderRight: ci < columns.length - 1 ? '1px solid rgba(255,255,255,0.15)' : 'none',
                    }}>
                      {/* Month/Qtr label */}
                      <div style={{
                        height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        borderBottom: '1px solid rgba(255,255,255,0.15)',
                        fontFamily: F, fontWeight: col.isSubtotal ? 800 : 700, fontSize: 12,
                        color: '#fff', letterSpacing: col.isSubtotal ? 0.5 : 0,
                      }}>{col.label}</div>
                      {/* M / F / T sub-headers */}
                      <div style={{ display: 'flex', height: 28 }}>
                        {['M','F','T'].map((s, si) => (
                          <div key={si} style={{
                            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                            borderRight: si < 2 ? '1px solid rgba(255,255,255,0.1)' : 'none',
                            fontFamily: F, fontWeight: 600, fontSize: 11, color: 'rgba(255,255,255,0.8)',
                          }}>{s}</div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* ─ Section band ─ */}
                <div style={{
                  height: 36, background: HEAD_BG, display: 'flex', alignItems: 'center',
                  padding: '0 16px',
                  fontFamily: F, fontWeight: 700, fontSize: 11, letterSpacing: 0.5, color: '#fff',
                  borderTop: '2px solid rgba(255,255,255,0.25)',
                }}>{section.title}</div>

                {/* ─ Data rows ─ */}
                {section.rows.map((label, ri) => {
                  const alt = ri % 2 === 1;
                  const rowData = data[ri] || {};
                  return (
                    <div key={ri} style={{
                      display: 'flex', minHeight: 44,
                      background: alt ? ALT : '#fff',
                      borderBottom: `1px solid ${BORDER}`,
                    }}>
                      {/* Indicator label */}
                      <div style={{
                        width: 380, flexShrink: 0,
                        display: 'flex', alignItems: 'center',
                        padding: '8px 14px',
                        fontFamily: F, fontSize: 12, fontWeight: 400, color: NAVY, lineHeight: 1.5,
                        borderRight: `1px solid ${BORDER}`,
                      }}>{label}</div>
                      {/* Eligible pop */}
                      <div style={{
                        width: 100, flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: F, fontSize: 12, color: '#64748B',
                        borderRight: `1px solid ${BORDER}`,
                      }}>0</div>
                      {/* Period data cells */}
                      {columns.map((col, ci) => {
                        const cd = rowData[ci] || { m: 0, f: 0, t: 0 };
                        return (
                          <div key={ci} style={{
                            flex: 1, minWidth: 160, display: 'flex',
                            borderRight: ci < columns.length - 1 ? `1px solid ${BORDER}` : 'none',
                          }}>
                            {[cd.m, cd.f, cd.t].map((v, vi) => (
                              <div key={vi} style={{
                                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                borderRight: vi < 2 ? `1px solid ${BORDER}20` : 'none',
                                fontFamily: F, fontSize: 12,
                                fontWeight: vi === 2 ? 700 : 400,
                                color: vi === 2 ? NAVY : '#64748B',
                              }}>{v}</div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}

                {/* Footer */}
                <div style={{
                  padding: '14px 16px', fontSize: 11, color: '#64748B', fontFamily: F,
                  textAlign: 'center', background: '#fff', borderTop: `1px solid ${BORDER}`,
                }}>
                  Consolidated from finalized Data Entry records · BizBox HIH · Summary Table · {report.period} · {report.created}
                </div>
              </div>
            </div>
          </div>
        );
      };

      const ReportViewer = ({ report, onBack, onExport }) => {
        return (
          <div style={{ position: 'fixed', inset: 0, background: '#CED8ED', zIndex: 50, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', top: 18, right: 24, display: 'flex', alignItems: 'center', gap: 10, zIndex: 5 }}>
              <button onClick={onBack} title="Back" style={{
                width: 38, height: 38, borderRadius: 10, border: `1px solid ${RP_BORDER}`,
                background: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: RP_NAVY, boxShadow: '0 2px 8px rgba(15,23,42,0.08)'
              }}><Icon name="chevronLeft" size={15} /></button>
              <button onClick={() => onExport(report)} style={{
                padding: '10px 18px', borderRadius: 10, border: 'none',
                background: RP_NAVY, color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Poppins, system-ui, sans-serif',
                boxShadow: '0 4px 14px rgba(18,50,87,0.3)'
              }}><Icon name="download" size={13} stroke={2.4} /> Export</button>
            </div>

            <div style={{ flex: 1, overflow: 'auto', padding: '24px 30px' }}>
              {/* Report cover */}
              <div style={{
                background: '#fff', borderRadius: 14, padding: '32px 36px', marginBottom: 18,
                fontFamily: 'Poppins, system-ui, sans-serif', maxWidth: 980, margin: '0 auto 18px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
                  <div style={{
                    width: 56, height: 56, borderRadius: 12,
                    background: `${RP_NAVY}15`, color: RP_NAVY,
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <Icon name="barChart" size={26} stroke={2} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#64748B', letterSpacing: 1.2 }}>{report.type.toUpperCase()}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, color: RP_NAVY, marginTop: 2 }}>{report.name}</div>
                  </div>
                  <RPStatusPill status={report.status} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18, paddingTop: 18, borderTop: `1px solid ${RP_BORDER}` }}>
                  {[
                    ['Reporting Period', report.period],
                    ['Date Created', report.created],
                    ['Module', report.moduleKey === 'all' ? 'All modules' : (report.moduleKey || '—').toUpperCase()],
                    ['File Size', report.size || '—'],
                  ].map(([k, v], i) => (
                    <div key={i}>
                      <div style={{ fontSize: 10.5, color: '#64748B', fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase' }}>{k}</div>
                      <div style={{ fontSize: 14, color: RP_NAVY, fontWeight: 600, marginTop: 3 }}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Skeleton "report page" */}
              <div style={{
                background: '#fff', borderRadius: 14, padding: '40px 48px',
                maxWidth: 980, margin: '0 auto 24px',
                fontFamily: 'Poppins, system-ui, sans-serif'
              }}>
                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                  <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, letterSpacing: 1 }}>FIELD HEALTH SERVICES INFORMATION SYSTEM</div>
                  <div style={{ fontSize: 20, fontWeight: 800, color: RP_NAVY, marginTop: 6 }}>{report.type}</div>
                  <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>Reporting Period: <strong style={{ color: RP_NAVY }}>{report.period}</strong></div>
                </div>

                {[1, 2, 3].map((s) => (
                  <div key={s} style={{ marginBottom: 22 }}>
                    <div style={{
                      background: RP_NAVY, color: '#fff', padding: '8px 14px',
                      fontSize: 12, fontWeight: 700, letterSpacing: 0.4,
                      borderRadius: 4
                    }}>SECTION {s} — Aggregated Indicators</div>
                    {[1, 2, 3, 4].map((r) => (
                      <div key={r} style={{
                        display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr',
                        borderBottom: '1px solid #F1F5F9',
                        padding: '12px 14px',
                        background: r % 2 === 0 ? '#FAFCFF' : '#fff',
                        fontSize: 12, color: RP_NAVY
                      }}>
                        <div style={{ fontWeight: 500 }}>Indicator {s}.{r} — Aggregated rollup row</div>
                        <div style={{ textAlign: 'center', color: '#64748B' }}>{120 + s * 11 + r * 3}</div>
                        <div style={{ textAlign: 'center', color: '#64748B' }}>{45 + s * 7 + r * 2}</div>
                        <div style={{ textAlign: 'center', fontWeight: 700 }}>{165 + s * 18 + r * 5}</div>
                      </div>
                    ))}
                  </div>
                ))}

                <div style={{ paddingTop: 18, borderTop: `1px solid ${RP_BORDER}`, fontSize: 11, color: '#64748B', textAlign: 'center' }}>
                  Consolidated from finalized Data Entry records · BizBox HIH · {report.created}
                </div>
              </div>
            </div>
          </div>
        );
      };

      // ─── Reports list page ─────────────────────────────────────────
      const ReportsList = ({ reports, onGenerate, onView, onExport }) => {
        const [query, setQuery] = useState('');
        const [categoryF, setCatF] = useState('');
        const [typeF, setTypeF] = useState('');
        const [moduleF, setModF] = useState('');
        const [statusF, setStatF] = useState('');
        const [page, setPage] = useState(1);
        const [rowsPer, setRowsPer] = useState(10);
        const [hoverId, setHoverId] = useState(null);
        const [loading, setLoading] = useState(true);

        useEffect(() => {
          const t = setTimeout(() => setLoading(false), 1500);
          return () => clearTimeout(t);
        }, []);

        const filtered = useMemo(() => reports.filter((r) => {
          if (query) {
            const q = query.toLowerCase();
            if (!r.name.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q)) return false;
          }
          if (categoryF && r.category !== categoryF) return false;
          if (typeF && r.type !== typeF) return false;
          if (moduleF && r.moduleKey !== moduleF) return false;
          if (statusF && r.status !== statusF) return false;
          return true;
        }), [reports, query, categoryF, typeF, moduleF, statusF]);

        const total = filtered.length;
        const start = (page - 1) * rowsPer;
        const pageRows = filtered.slice(start, start + rowsPer);

        const fmtDate = (iso) => {
          if (!iso) return '—';
          const d = new Date(iso);
          return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        };

        return (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, gap: 12 }}>
            {/* Hero — compact with analytics illustration */}
            <div style={{
              position: 'relative', overflow: 'hidden',
              borderRadius: 14, padding: '18px 24px',
              border: `1px solid ${RP_BORDER}`,
              background: `
                repeating-linear-gradient(0deg, rgba(15,23,42,0.06) 0 1px, transparent 1px 28px),
                repeating-linear-gradient(90deg, rgba(15,23,42,0.06) 0 1px, transparent 1px 28px),
                #FBFCFE
              `,
              fontFamily: 'Poppins, system-ui, sans-serif',
              display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0,
              minHeight: 92,
            }}>
              {/* Text */}
              <div style={{ flex: 1, position: 'relative', minWidth: 0, zIndex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: RP_NAVY, letterSpacing: '1.2px', marginBottom: 2 }}>FHSIS REPORTS</div>
                <div style={{
                  fontFamily: '"Playfair Display", "Source Serif Pro", Georgia, serif',
                  fontSize: 26, fontWeight: 600, lineHeight: 1.1, color: RP_NAVY,
                  letterSpacing: '-0.3px', display: 'flex', gap: 8, alignItems: 'baseline'
                }}>
                  <span>Generated</span>
                  <span style={{ color: '#94A3B8', fontStyle: 'italic', fontWeight: 500 }}>Reports</span>
                </div>
              </div>

              {/* Analytics illustration — right side, before Generate button */}
              <div style={{ flexShrink: 0, pointerEvents: 'none', display: 'flex', alignItems: 'flex-end', alignSelf: 'stretch', marginTop: -18, marginBottom: -18 }}>
                <svg viewBox="0 0 340 92" width="340" height="92" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
                  <defs>
                    <linearGradient id="rp-bar1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2A6FDB"/><stop offset="100%" stopColor="#1E3A8A" stopOpacity="0.8"/></linearGradient>
                    <linearGradient id="rp-bar2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#1F8A5B"/><stop offset="100%" stopColor="#166534" stopOpacity="0.8"/></linearGradient>
                    <linearGradient id="rp-bar3" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#D97757"/><stop offset="100%" stopColor="#9A3412" stopOpacity="0.8"/></linearGradient>
                    <linearGradient id="rp-bar4" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7C3AED"/><stop offset="100%" stopColor="#4C1D95" stopOpacity="0.8"/></linearGradient>
                    <linearGradient id="rp-bar5" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0EA5E9"/><stop offset="100%" stopColor="#0369A1" stopOpacity="0.8"/></linearGradient>
                    <linearGradient id="rp-bar6" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#123257"/><stop offset="100%" stopColor="#0B1F3B" stopOpacity="0.8"/></linearGradient>
                  </defs>
                  {/* Baseline */}
                  <line x1="0" y1="91" x2="340" y2="91" stroke="#CBD5E1" strokeWidth="1"/>
                  {/* Bars — spread full width, taller, flush to bottom */}
                  {[
                    { x: 4,   h: 62, g: 'rp-bar1' },
                    { x: 40,  h: 44, g: 'rp-bar2' },
                    { x: 76,  h: 72, g: 'rp-bar1' },
                    { x: 112, h: 34, g: 'rp-bar3' },
                    { x: 148, h: 54, g: 'rp-bar4' },
                    { x: 184, h: 66, g: 'rp-bar2' },
                    { x: 220, h: 38, g: 'rp-bar5' },
                    { x: 256, h: 56, g: 'rp-bar1' },
                    { x: 292, h: 78, g: 'rp-bar6' },
                  ].map((b, i) => (
                    <rect key={i} x={b.x} y={91 - b.h} width={26} height={b.h} rx="3" fill={`url(#${b.g})`} />
                  ))}
                  {/* Trend line overlay */}
                  <polyline
                    points="17,26 53,44 89,14 125,54 161,34 197,18 233,46 269,30 305,8"
                    fill="none" stroke="#2A6FDB" strokeWidth="1.8" strokeDasharray="4 2"
                    strokeLinecap="round" strokeLinejoin="round"
                  />
                  {/* Dots on trend line */}
                  {[[17,26],[53,44],[89,14],[125,54],[161,34],[197,18],[233,46],[269,30],[305,8]].map(([cx,cy],i) => (
                    <circle key={i} cx={cx} cy={cy} r="3" fill="#2A6FDB" />
                  ))}
                </svg>
              </div>

              <button onClick={onGenerate} style={{
                height: 38, padding: '0 16px', borderRadius: 10, border: 'none',
                background: RP_NAVY, color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
                fontFamily: 'Poppins, system-ui, sans-serif',
                boxShadow: '0 4px 14px rgba(11,31,59,0.25)', flexShrink: 0, zIndex: 1, position: 'relative',
              }}>
                <Icon name="plus" size={14} stroke={2.6} /> Generate Report
              </button>
            </div>

            <FHSISModuleProgress />

            {/* Table panel */}
            <div style={{
              background: '#fff', borderRadius: 14,
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden',
              border: `1px solid ${RP_BORDER}`
            }}>
              {/* Toolbar */}
              <div style={{ padding: '18px 24px', display: 'flex', gap: 12, alignItems: 'center', borderBottom: `1px solid ${RP_BORDER}` }}>
                <div style={{
                  flex: '0 0 320px', height: 42, padding: '0 16px',
                  background: '#F8FAFC', border: `1px solid ${RP_BORDER}`, borderRadius: 10,
                  display: 'flex', alignItems: 'center', gap: 10
                }}>
                  <Icon name="search" size={16} style={{ color: '#64748B' }} />
                  <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                    placeholder="Search reports by name or ID…"
                    style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: 13.5, fontFamily: 'Poppins, system-ui, sans-serif', color: RP_NAVY }} />
                  {query && (
                    <button onClick={() => { setQuery(''); setPage(1); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', padding: 2 }}>
                      <Icon name="x" size={14} stroke={2.4} />
                    </button>
                  )}
                </div>

                <RPFilterPill label="Category" value={categoryF} onChange={(v) => { setCatF(v); setPage(1); }} width={160}
                  options={[
                    { value: '', label: 'All categories' },
                    ...REPORT_CATEGORIES.map((c) => ({ value: c.key, label: c.label })),
                  ]} />
                <RPFilterPill label="Report Type" value={typeF} onChange={(v) => { setTypeF(v); setPage(1); }} width={150}
                  options={[
                    { value: '', label: 'All types' },
                    { value: 'Summary Table',            label: 'Summary' },
                    { value: 'Target Client List (TCL)', label: 'TCL' },
                    ...FHSIS_REPORT_TYPES.map((t) => ({ value: t.label, label: t.key.toUpperCase() })),
                  ]} />
                <RPFilterPill label="Module" value={moduleF} onChange={(v) => { setModF(v); setPage(1); }} width={170}
                  options={[
                    { value: '', label: 'All modules' },
                    { value: 'all', label: 'All Modules (consolidated)' },
                    ...(FHSIS_MODULES || []).map((m) => ({ value: m.key, label: m.label }))
                  ]} />
                <RPFilterPill label="Status" value={statusF} onChange={(v) => { setStatF(v); setPage(1); }} width={150}
                  options={[
                    { value: '', label: 'All statuses' },
                    { value: 'Not Started', label: 'Not Started' },
                    { value: 'Drafted', label: 'Draft' },
                    { value: 'Finalized', label: 'Finalized' }
                  ]} />
                <div style={{ flex: 1 }} />
                <div style={{ fontSize: 12, color: '#64748B', fontFamily: 'Poppins, system-ui, sans-serif' }}>
                  <span>{total} report{total === 1 ? '' : 's'}</span>
                </div>
              </div>

              {/* Table */}
              <div style={{ flex: 1, overflow: 'auto' }}>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr 1fr 48px',
                  padding: '14px 24px', alignItems: 'center', gap: 12,
                  fontSize: 11, fontWeight: 600, color: '#64748B',
                  fontFamily: 'Poppins, system-ui, sans-serif',
                  letterSpacing: '0.5px', textTransform: 'uppercase',
                  background: '#F8FAFC', borderBottom: `1px solid ${RP_BORDER}`,
                  position: 'sticky', top: 0, zIndex: 1
                }}>
                  <div>Report Name</div>
                  <div>Category</div>
                  <div>Report Type</div>
                  <div>Reporting Period</div>
                  <div>Date Created</div>
                  <div>Status</div>
                  <div></div>
                </div>

                {loading ? (
                  <BizboxLoader label="Loading reports" />
                ) : pageRows.length === 0 ? (
                  <div style={{ padding: '80px 24px', textAlign: 'center', color: '#64748B', fontSize: 14, fontFamily: 'Poppins, system-ui, sans-serif' }}>
                    <div style={{ marginBottom: 6, fontSize: 15, fontWeight: 600, color: RP_NAVY }}>No reports match your filter</div>
                    <div>Try adjusting search or filters above.</div>
                  </div>
                ) : pageRows.map((r) => {
                  const isHover = hoverId === r.id;
                  return (
                    <div key={r.id}
                      onMouseEnter={() => setHoverId(r.id)}
                      onMouseLeave={() => setHoverId(null)}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '3fr 1fr 1fr 1fr 1fr 1fr 48px',
                        padding: '16px 24px', alignItems: 'center', gap: 12,
                        borderBottom: '1px solid #F1F5F9',
                        fontFamily: 'Poppins, system-ui, sans-serif',
                        background: isHover ? '#F8FAFC' : '#fff',
                        cursor: 'default',
                        transition: 'background 120ms'
                      }}>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13.5, fontWeight: 600, color: RP_NAVY, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={r.name}>{r.name}</div>
                      </div>
                      <div style={{ minWidth: 0 }}>
                        {r.category && (() => {
                          const c = REPORT_CATEGORIES.find(x => x.key === r.category);
                          if (!c) return <span style={{ fontSize: 12, color: '#94A3B8' }}>—</span>;
                          return (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 5,
                              padding: '4px 10px', borderRadius: 999,
                              background: `${c.tone}18`, color: c.tone,
                              fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
                            }}>
                              <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: '50%', background: c.tone }} />
                              {c.label.replace(' Report','').replace(' Table','')}
                            </span>
                          );
                        })()}
                      </div>
                      <div style={{ fontSize: 13, color: '#475569', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={r.type}>
                        {shortenReportType(r.type)}
                      </div>
                      <div style={{ fontSize: 13, color: RP_NAVY, fontWeight: 500 }}>{r.period}</div>
                      <div style={{ fontSize: 13, color: RP_NAVY, fontWeight: 500 }}>{fmtDate(r.created)}</div>
                      <div><RPStatusPill status={r.status} /></div>
                      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', justifyContent: 'center' }}>
                        <RPKebab report={r} onView={onView} onExport={onExport} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer */}
              <div style={{
                padding: '14px 24px', borderTop: `1px solid ${RP_BORDER}`,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24,
                fontFamily: 'Poppins, system-ui, sans-serif', fontSize: 13, color: RP_NAVY,
                background: '#FAFBFC'
              }}>
                <div style={{ fontSize: 12.5, color: '#64748B' }}>
                  {total === 0 ? 'No results' : `Showing ${start + 1}–${Math.min(start + rowsPer, total)} of ${total}`}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 12.5, color: '#64748B' }}>Rows per page</span>
                    <select value={rowsPer} onChange={(e) => { setRowsPer(Number(e.target.value)); setPage(1); }}
                      style={{
                        appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none',
                        border: `1px solid ${RP_BORDER}`, background: '#fff', fontSize: 13, fontWeight: 600, color: RP_NAVY,
                        padding: '6px 26px 6px 12px', borderRadius: 8, fontFamily: 'inherit', cursor: 'pointer', outline: 'none'
                      }}>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1} style={{
                      width: 34, height: 34, borderRadius: 8, border: `1px solid ${RP_BORDER}`, background: '#fff',
                      cursor: page === 1 ? 'not-allowed' : 'pointer', color: page === 1 ? '#CBD5E1' : RP_NAVY,
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}><Icon name="chevronLeft" size={14} /></button>
                    <button onClick={() => setPage((p) => p + 1 <= Math.ceil(total / rowsPer) ? p + 1 : p)}
                      disabled={page * rowsPer >= total}
                      style={{
                        width: 34, height: 34, borderRadius: 8, border: `1px solid ${RP_BORDER}`, background: '#fff',
                        cursor: page * rowsPer >= total ? 'not-allowed' : 'pointer', color: page * rowsPer >= total ? '#CBD5E1' : RP_NAVY,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}><Icon name="chevronRight" size={14} /></button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      };

      // ─── Main module ────────────────────────────────────────────────
      const ReportsModule = ({ onNavigate }) => {
        const [reports, setReports] = useState(MOCK_REPORTS);
        const [view, setView] = useState({ kind: 'list' });
        const [generateOpen, setGenerateOpen] = useState(false);
        const [exporting, setExporting] = useState(null);
        const [toast, setToast] = useState(null);

        const showToast = (msg, kind = 'success') => {
          setToast({ msg, kind });
          setTimeout(() => setToast(null), 2400);
        };

        const handleGenerate = ({ category, reportType, period, moduleKey, periodKind }) => {
          setGenerateOpen(false);
          const id = `RP-2025-${String(Math.floor(Math.random() * 9000) + 1000)}`;

          // Type label depends on category
          let typeLabel;
          if (category === 'summary') {
            typeLabel = 'Summary Table';
          } else if (category === 'tcl') {
            typeLabel = 'Target Client List (TCL)';
          } else {
            const fhsisType = FHSIS_REPORT_TYPES.find((t) => t.key === reportType);
            typeLabel = fhsisType ? fhsisType.label : 'FHSIS Report';
          }

          const modLabel = moduleKey === 'all'
            ? 'Consolidated'
            : ((FHSIS_MODULES || []).find((m) => m.key === moduleKey) || {}).label || moduleKey;
          const name = `${period} — ${modLabel.replace(/\s*\(.+\)\s*$/, '')}${category === 'summary' ? ' Summary' : category === 'tcl' ? ' TCL' : ''}`;
          const newReport = {
            id, name, category, type: typeLabel, moduleKey, period,
            periodKind: category === 'summary' || category === 'tcl' ? periodKind : (reportType === 'a1' ? 'annual' : (['q1','q2','q3','q4'].includes(reportType) ? 'quarter' : 'month')),
            created: new Date().toISOString().slice(0, 10),
            status: 'Finalized', size: '1.0 MB',
          };
          setReports((rs) => [newReport, ...rs]);
          showToast('Report saved to Generated Records.');
        };

        const handleExportConfirm = (fileType) => {
          showToast(`Exported as ${fileType.toUpperCase()}.`);
          setExporting(null);
        };

        if (view.kind === 'viewer' && view.report) {
          // Summary Table — use new Summary Table viewer
          if (view.report.category === 'summary') {
            return (
              <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(180deg, #0F1A2E 0%, #162036 100%)', fontFamily: "'Poppins', system-ui, sans-serif" }}>
                <Sidebar activeItem="Reports" onItemClick={onNavigate} />
                <div style={{ marginLeft: useSidebarWidth(), marginRight: 12, marginTop: 12, marginBottom: 12, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 24px)', background: '#D6DDE8', borderRadius: 18, overflow: 'hidden', boxShadow: '0 18px 40px rgba(8,15,30,0.25)', transition: 'margin-left 220ms cubic-bezier(0.4,0,0.2,1)' }}>
                  <div style={{ height: 74, background: '#fff', display: 'flex', alignItems: 'center', padding: '15px 20px', borderBottom: `1px solid ${RP_BORDER}`, justifyContent: 'space-between', flexShrink: 0 }}>
                    <div style={{ fontFamily: 'Poppins, system-ui, sans-serif', fontSize: 22, fontWeight: 700, color: RP_NAVY }}>Field Health Services Information System</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: RP_HEAD_BG, border: `1px solid ${RP_BORDER}` }}>
                      <Icon name="building" size={14} style={{ color: RP_NAVY }} />
                      <span style={{ fontSize: 13, fontWeight: 600, color: RP_NAVY, fontFamily: 'Poppins, system-ui, sans-serif' }}>Bizbox Med BPA</span>
                    </div>
                  </div>
                  <div style={{ flex: 1, padding: '15px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <SummaryTableViewer report={view.report} onBack={() => setView({ kind: 'list' })} onExport={(r) => setExporting(r)} />
                  </div>
                </div>
                {exporting && <ExportSummaryModal report={exporting} onCancel={() => setExporting(null)} onExport={handleExportConfirm} />}
                {toast && <RPToast toast={toast} />}
              </div>
            );
          }

          // Use DOH-format report for OC module
          if (view.report.moduleKey === 'oc') {
            const ocData = buildOCDataset(view.report.period);
            return (
              <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(180deg, #0F1A2E 0%, #162036 100%)', fontFamily: "'Poppins', system-ui, sans-serif" }}>
                <Sidebar activeItem="Reports" onItemClick={onNavigate} />
                <div style={{ marginLeft: useSidebarWidth(), marginRight: 12, marginTop: 12, marginBottom: 12, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 24px)', background: '#D6DDE8', borderRadius: 18, overflow: 'hidden', boxShadow: '0 18px 40px rgba(8,15,30,0.25)', transition: 'margin-left 220ms cubic-bezier(0.4,0,0.2,1)' }}>
                  <OCReportView report={view.report} data={ocData} onBack={() => setView({ kind: 'list' })} onExport={(r) => setExporting(r)} />
                </div>
                {exporting && <ExportSummaryModal report={exporting} onCancel={() => setExporting(null)} onExport={handleExportConfirm} />}
                {toast && <RPToast toast={toast} />}
              </div>
            );
          }
          return (
            <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(180deg, #0F1A2E 0%, #162036 100%)', fontFamily: "'Poppins', system-ui, sans-serif" }}>
              <Sidebar activeItem="Reports" onItemClick={onNavigate} />
              <ReportViewer report={view.report} onBack={() => setView({ kind: 'list' })} onExport={(r) => setExporting(r)} />
              {exporting && <ExportSummaryModal report={exporting} onCancel={() => setExporting(null)} onExport={handleExportConfirm} />}
              {toast && <RPToast toast={toast} />}
            </div>
          );
        }

        return (
          <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(180deg, #0F1A2E 0%, #162036 100%)', fontFamily: "'Poppins', system-ui, sans-serif" }}>
            <Sidebar activeItem="Reports" onItemClick={onNavigate} />

            <div style={{
              marginLeft: useSidebarWidth(), marginRight: 12, marginTop: 12, marginBottom: 12,
              flex: 1, display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 24px)',
              background: RP_BG, borderRadius: 18, overflow: 'hidden',
              boxShadow: '0 18px 40px rgba(8,15,30,0.25)',
              transition: 'margin-left 220ms cubic-bezier(0.4,0,0.2,1)'
            }}>
              <div style={{ height: 74, background: '#fff', display: 'flex', alignItems: 'center', padding: '15px 20px', borderBottom: `1px solid ${RP_BORDER}`, justifyContent: 'space-between', flexShrink: 0 }}>
                <div style={{ fontFamily: 'Poppins, system-ui, sans-serif', fontSize: 22, fontWeight: 700, color: RP_NAVY }}>
                  Field Health Services Information System
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 10, background: RP_HEAD_BG, border: `1px solid ${RP_BORDER}` }}>
                  <Icon name="building" size={14} style={{ color: RP_NAVY }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: RP_NAVY, fontFamily: 'Poppins, system-ui, sans-serif' }}>Bizbox Med BPA</span>
                </div>
              </div>

              <div style={{ flex: 1, padding: '15px 15px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <ReportsList
                  reports={reports}
                  onGenerate={() => setGenerateOpen(true)}
                  onView={(r) => setView({ kind: 'viewer', report: r })}
                  onExport={(r) => setExporting(r)} />
              </div>
            </div>

            {generateOpen && (
              <GenerateReportModal onCancel={() => setGenerateOpen(false)} onGenerate={handleGenerate} />
            )}
            {exporting && (
              <ExportSummaryModal report={exporting} onCancel={() => setExporting(null)} onExport={handleExportConfirm} />
            )}
            {toast && <RPToast toast={toast} />}
          </div>
        );
      };

      // ─── Toast (matches data-entry style) ──────────────────────────
      const RPToast = ({ toast }) => (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: toast.kind === 'error' ? '#FEE2E2' : '#D1FAE5',
          color: toast.kind === 'error' ? '#991B1B' : '#065F46',
          border: `1px solid ${toast.kind === 'error' ? '#FECACA' : '#A7F3D0'}`,
          padding: '10px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.12)', zIndex: 600,
          display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'Poppins, system-ui, sans-serif'
        }}>
          <Icon name={toast.kind === 'error' ? 'xCircle' : 'checkCircle'} size={14} /> {toast.msg}
        </div>
      );

      Object.assign(window, { ReportsModule });
