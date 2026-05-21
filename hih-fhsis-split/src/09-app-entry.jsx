/* ═══════════════════════════════════════════════════════════════════════
   09-app-entry.jsx — TelemedicineModule + App mount
   Source: babel block(s) [26]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 26 ─── */

      // TelemedicineModule — full state machine per HIH Telemedicine spec
      const { useState, useMemo } = React;

      const TABS = [
        { key: "All", label: "All", dot: "#0F172A" },
        { key: "New Request", label: "New Request", dot: "#F59E0B" },
        { key: "Accepted", label: "Accepted", dot: "#3B82F6" },
        { key: "Pending", label: "Pending", dot: "#8B5CF6" },
        { key: "Scheduled", label: "Scheduled", dot: "#F97316" },
        { key: "Completed", label: "Completed", dot: "#10B981" },
        { key: "Declined", label: "Declined", dot: "#EF4444" },
      ];

      const FACILITIES = [
        "Bizbox Med BPA",
        "Quezon City Health Center - Barangay 1",
        "Bacarra RHU - Buyon",
      ];

      const FacilityDropdown = ({ active, onChange }) => {
        const [open, setOpen] = useState(false);
        const ref = React.useRef(null);
        React.useEffect(() => {
          if (!open) return;
          const onDoc = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [open]);
        return (
          <div ref={ref} style={{ position: "relative" }}>
            <button
              onClick={() => setOpen((o) => !o)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 18px",
                borderRadius: 12,
                border: "1px solid #E2E8F0",
                background: "#fff",
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              <Icon name="database" size={16} style={{ color: "#64748B" }} />
              <span style={{ fontSize: 14, fontWeight: 700, color: "#123257" }}>
                {active}
              </span>
              <Icon
                name="chevronDown"
                size={16}
                style={{
                  color: "#123257",
                  transform: open ? "rotate(180deg)" : "none",
                  transition: "transform 0.15s",
                }}
              />
            </button>
            {open && (
              <div
                style={{
                  position: "absolute",
                  top: 50,
                  right: 0,
                  minWidth: 280,
                  background: "#fff",
                  borderRadius: 10,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  zIndex: 200,
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    padding: "10px 14px",
                    fontSize: 11,
                    fontWeight: 700,
                    color: "#6D87AA",
                    textTransform: "uppercase",
                    letterSpacing: "0.6px",
                    borderBottom: "1px solid #F1F5F9",
                  }}
                >
                  Switch Facility
                </div>
                {FACILITIES.map((f) => (
                  <div
                    key={f}
                    onClick={() => {
                      onChange(f);
                      setOpen(false);
                    }}
                    style={{
                      padding: "10px 14px",
                      fontSize: 13,
                      color: "#0F172A",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      background: f === active ? "#F2F5FB" : "transparent",
                      fontWeight: f === active ? 600 : 400,
                    }}
                    onMouseEnter={(e) => {
                      if (f !== active)
                        e.currentTarget.style.background = "#F8FAFC";
                    }}
                    onMouseLeave={(e) => {
                      if (f !== active)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    {f === active && (
                      <Icon
                        name="check"
                        size={14}
                        style={{ color: "#10B981" }}
                      />
                    )}
                    <span style={{ marginLeft: f === active ? 0 : 22 }}>
                      {f}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      const TelemedicineModule = ({ onNavigate }) => {
        // State per spec §4
        const [requests, setRequests] = useState(MOCK_REQUESTS);
        const [activeTab, setActiveTab] = useState("All");
        const [query, setQuery] = useState("");
        const [activeFacility, setActiveFacility] = useState(FACILITIES[0]);

        const [selectedRequest, setSelectedRequest] = useState(null);
        const [showChart, setShowChart] = useState(null);
        const [showConsent, setShowConsent] = useState(false);
        const [acceptConfirm, setAcceptConfirm] = useState(null);
        const [scheduleTarget, setScheduleTarget] = useState(null);
        const [showProfileModal, setShowProfileModal] = useState(null);
        const [declineConfirm, setDeclineConfirm] = useState(null);
        const [toast, setToast] = useState(null);

        const showToast = (msg, kind = "success") => {
          setToast({ msg, kind, id: Math.random() });
          setTimeout(
            () => setToast((t) => (t && t.msg === msg ? null : t)),
            2200
          );
        };

        const counts = useMemo(() => {
          const c = { All: requests.length };
          for (const t of TABS)
            if (t.key !== "All")
              c[t.key] = requests.filter((r) => r.status === t.key).length;
          return c;
        }, [requests]);

        const filtered = useMemo(() => {
          let rows = requests;
          if (activeTab !== "All")
            rows = rows.filter((r) => r.status === activeTab);
          const q = query.trim().toLowerCase();
          if (q)
            rows = rows.filter(
              (r) =>
                r.name.toLowerCase().includes(q) ||
                r.id.toLowerCase().includes(q) ||
                r.reason.toLowerCase().includes(q)
            );
          return rows;
        }, [requests, activeTab, query]);

        // §5 — Central updateStatus, intercepts for confirmations
        const updateStatus = (id, newStatus, patch = {}) => {
          const req = requests.find((r) => r.id === id);
          if (!req) return;

          if (newStatus === "Declined") {
            setDeclineConfirm(req);
            return;
          }
          if (newStatus === "Accepted" && req.status === "New Request") {
            setAcceptConfirm(req);
            return;
          }
          if (newStatus === "Pending" && req.status === "Accepted") {
            setScheduleTarget(req);
            return;
          }
          if (newStatus === "Scheduled" && req.status === "Pending") {
            setRequests((rs) =>
              rs.map((r) =>
                r.id === id ? { ...r, status: "Scheduled", ...patch } : r
              )
            );
            showToast("Patient confirmed — consultation is now scheduled");
            // §13.1 — 500ms delay before profile modal
            setTimeout(() => {
              const live = requests.find((r) => r.id === id);
              setShowProfileModal({
                ...(live || req),
                status: "Scheduled",
                ...patch,
              });
            }, 500);
            return;
          }
          if (newStatus === "Completed") {
            setRequests((rs) =>
              rs.map((r) =>
                r.id === id ? { ...r, status: "Completed", ...patch } : r
              )
            );
            showToast("Consultation completed");
            return;
          }
          if (newStatus === "New Request" && req.status === "Declined") {
            setRequests((rs) =>
              rs.map((r) =>
                r.id === id ? { ...r, status: "New Request", ...patch } : r
              )
            );
            showToast("Request has been reopened");
            return;
          }
          // Direct (uncommon)
          setRequests((rs) =>
            rs.map((r) =>
              r.id === id ? { ...r, status: newStatus, ...patch } : r
            )
          );
        };

        // §6.1 — Accept Confirmation handler
        const handleAcceptConfirm = (scheduleNow) => {
          if (!acceptConfirm) return;
          const req = acceptConfirm;
          setRequests((rs) =>
            rs.map((r) => (r.id === req.id ? { ...r, status: "Accepted" } : r))
          );
          setAcceptConfirm(null);
          if (scheduleNow) {
            setScheduleTarget({ ...req, status: "Accepted" });
          } else {
            showToast("Request has been accepted");
          }
        };

        // §6.2 — Schedule confirm
        const handleScheduleConfirm = ({ doctor, date, time }) => {
          if (!scheduleTarget) return;
          const req = scheduleTarget;
          const wasReschedule =
            req.status === "Scheduled" || req.status === "Pending";
          setRequests((rs) =>
            rs.map((r) =>
              r.id === req.id
                ? {
                    ...r,
                    status: wasReschedule ? r.status : "Pending",
                    doctor,
                    schedule: `${date} | ${time}`,
                  }
                : r
            )
          );
          setScheduleTarget(null);
          showToast(
            wasReschedule
              ? "Schedule updated — patient will be notified"
              : "Schedule assigned — confirmation email sent to patient"
          );
        };

        // §6.3 — Decline confirm
        const handleDeclineConfirm = () => {
          if (!declineConfirm) return;
          const prev = declineConfirm.status;
          const id = declineConfirm.id;
          setRequests((rs) =>
            rs.map((r) => (r.id === id ? { ...r, status: "Declined" } : r))
          );
          const t =
            prev === "Scheduled"
              ? "Scheduled consultation has been cancelled"
              : prev === "Pending"
              ? "Pending consultation has been cancelled"
              : prev === "Accepted"
              ? "Accepted request has been declined"
              : "Request has been declined";
          showToast(t, "error");
          setDeclineConfirm(null);
          setSelectedRequest(null);
        };

        const liveSelected = selectedRequest
          ? requests.find((r) => r.id === selectedRequest.id)
          : null;
        const liveChart = showChart
          ? requests.find((r) => r.id === showChart.id)
          : null;

        // Full-viewport consultation page replaces everything
        if (liveChart) {
          return (
            <ConsultationPage
              request={liveChart}
              onBack={() => setShowChart(null)}
              onComplete={() => {
                updateStatus(liveChart.id, "Completed");
                setShowChart(null);
              }}
            />
          );
        }

        return (
          <div
            style={{
              display: "flex",
              minHeight: "100vh",
              background: "linear-gradient(180deg, #0F1A2E 0%, #162036 100%)",
              fontFamily: "'DM Sans', system-ui, sans-serif",
            }}
          >
            <Sidebar activeItem="Telemedicine" onItemClick={onNavigate} />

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
                background: "#F1F5F9",
                borderRadius: 18,
                overflow: "hidden",
                boxShadow: "0 18px 40px rgba(8,15,30,0.25)",
                transition: "margin-left 220ms cubic-bezier(0.4,0,0.2,1)",
              }}
            >
              <div
                style={{
                  height: 64,
                  background: "#fff",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 28px",
                  justifyContent: "space-between",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{ fontSize: 22, fontWeight: 700, color: "#0F172A" }}
                >
                  Field Health Services Information System
                </div>
                <FacilityDropdown
                  active={activeFacility}
                  onChange={setActiveFacility}
                />
              </div>

              <div style={{ padding: "18px 28px 32px", flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 18,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 14 }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
                        background: "linear-gradient(135deg,#1E3A8A,#3B82F6)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                      }}
                    >
                      <Icon name="video" size={22} />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 24,
                          fontWeight: 700,
                          color: "#0F172A",
                          lineHeight: 1.1,
                        }}
                      >
                        Telemedicine
                      </div>
                      <div
                        style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}
                      >
                        Manage teleconsultation requests, scheduling, and
                        patient charts
                      </div>
                    </div>
                  </div>
                  <button
                    style={{
                      padding: "12px 22px",
                      borderRadius: 10,
                      background: "#0F172A",
                      color: "#fff",
                      border: "none",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Icon name="plus" size={15} stroke={2.5} /> New Request
                  </button>
                </div>

                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderRadius: 12,
                    padding: "12px 18px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 10 }}
                  >
                    <button
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        border: "1px solid #E2E8F0",
                        background: "#fff",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#64748B",
                      }}
                    >
                      <Icon name="chevronLeft" size={15} />
                    </button>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#0F172A",
                      }}
                    >
                      Thursday, April 17, 2026
                    </div>
                    <button
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 8,
                        border: "1px solid #E2E8F0",
                        background: "#fff",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#64748B",
                      }}
                    >
                      <Icon name="chevronRight" size={15} />
                    </button>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 18,
                      fontSize: 12,
                      color: "#64748B",
                    }}
                  >
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 6 }}
                    >
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "#10B981",
                        }}
                      />{" "}
                      Active
                    </span>
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 5 }}
                    >
                      <Icon name="mapPin" size={13} /> Room 201
                    </span>
                    <span
                      style={{ display: "flex", alignItems: "center", gap: 5 }}
                    >
                      <Icon name="clock" size={13} /> 8:00 AM – 5:00 PM
                    </span>
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginBottom: 12,
                    flexWrap: "wrap",
                  }}
                >
                  {TABS.map((t) => {
                    const on = activeTab === t.key;
                    return (
                      <button
                        key={t.key}
                        onClick={() => setActiveTab(t.key)}
                        style={{
                          padding: "9px 16px",
                          borderRadius: 24,
                          cursor: "pointer",
                          background: on ? "#0F172A" : "#fff",
                          color: on ? "#fff" : "#475569",
                          fontSize: 13,
                          fontWeight: on ? 600 : 500,
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                          fontFamily: "inherit",
                          border: on
                            ? "1px solid #0F172A"
                            : "1px solid #E2E8F0",
                        }}
                      >
                        <span
                          style={{
                            width: 7,
                            height: 7,
                            borderRadius: "50%",
                            background: t.dot,
                            opacity: on ? 1 : 0.85,
                          }}
                        />
                        {t.label}
                        <span
                          style={{
                            padding: "1px 8px",
                            borderRadius: 10,
                            fontSize: 11,
                            fontWeight: 700,
                            background: on
                              ? "rgba(255,255,255,0.18)"
                              : "#F1F5F9",
                            color: on ? "#fff" : "#475569",
                          }}
                        >
                          {counts[t.key] || 0}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderRadius: 12,
                    padding: "10px 16px",
                    marginBottom: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <Icon name="search" size={16} style={{ color: "#64748B" }} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by patient name…"
                    style={{
                      border: "none",
                      background: "transparent",
                      fontSize: 14,
                      flex: 1,
                      outline: "none",
                      color: "#0F172A",
                      fontFamily: "inherit",
                    }}
                  />
                  {query && (
                    <button
                      onClick={() => setQuery("")}
                      style={{
                        background: "transparent",
                        border: "none",
                        cursor: "pointer",
                        color: "#64748B",
                        padding: 0,
                        display: "flex",
                      }}
                    >
                      <Icon name="x" size={14} />
                    </button>
                  )}
                </div>

                {filtered.length === 0 ? (
                  <div
                    style={{
                      padding: 60,
                      background: "#fff",
                      borderRadius: 12,
                      border: "1px solid #E2E8F0",
                      textAlign: "center",
                      color: "#64748B",
                      fontSize: 13,
                    }}
                  >
                    No requests match your filter.
                  </div>
                ) : (
                  filtered.map((r) => (
                    <RequestRow
                      key={r.id}
                      request={r}
                      onClick={() => setSelectedRequest(r)}
                      onUpdateStatus={updateStatus}
                      onChart={() => {
                        setShowChart(r);
                        setSelectedRequest(null);
                      }}
                      onReschedule={() => setScheduleTarget(r)}
                    />
                  ))
                )}
              </div>
            </div>

            {/* Detail drawer */}
            {liveSelected && (
              <>
                <div
                  onClick={() => setSelectedRequest(null)}
                  style={{
                    position: "fixed",
                    inset: 0,
                    background: "rgba(15,23,42,0.32)",
                    zIndex: 150,
                  }}
                />
                <RequestDetailDrawer
                  request={liveSelected}
                  onClose={() => setSelectedRequest(null)}
                  onViewConsent={() => setShowConsent(true)}
                  onUpdateStatus={updateStatus}
                  onOpenChart={() => {
                    setShowChart(liveSelected);
                    setSelectedRequest(null);
                  }}
                />
              </>
            )}

            {showConsent && liveSelected && (
              <ConsentFormModal
                request={liveSelected}
                onClose={() => setShowConsent(false)}
              />
            )}

            {acceptConfirm && (
              <AcceptConfirmModal
                request={acceptConfirm}
                onClose={() => setAcceptConfirm(null)}
                onConfirm={handleAcceptConfirm}
              />
            )}

            {scheduleTarget && (
              <ScheduleModal
                request={scheduleTarget}
                mode={
                  scheduleTarget.status === "Scheduled" ||
                  scheduleTarget.status === "Pending"
                    ? "reschedule"
                    : "assign"
                }
                onClose={() => setScheduleTarget(null)}
                onConfirm={handleScheduleConfirm}
              />
            )}

            {showProfileModal && (
              <PatientProfileModal
                request={showProfileModal}
                onClose={() => setShowProfileModal(null)}
              />
            )}

            {declineConfirm && (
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
                }}
              >
                <div
                  style={{
                    width: 420,
                    background: "#fff",
                    borderRadius: 14,
                    overflow: "hidden",
                    boxShadow: "0 24px 60px rgba(15,23,42,0.25)",
                  }}
                >
                  <div
                    style={{
                      padding: "16px 24px",
                      background: "linear-gradient(135deg,#DC2626,#EF4444)",
                      color: "#fff",
                      fontSize: 16,
                      fontWeight: 700,
                    }}
                  >
                    {declineConfirm.status === "Scheduled" ||
                    declineConfirm.status === "Pending"
                      ? "Cancel Consultation"
                      : "Decline Request"}
                  </div>
                  <div style={{ padding: "20px 24px" }}>
                    <div
                      style={{
                        fontSize: 13,
                        color: "#475569",
                        marginBottom: 14,
                        lineHeight: 1.5,
                      }}
                    >
                      Are you sure you want to{" "}
                      {declineConfirm.status === "Scheduled" ||
                      declineConfirm.status === "Pending"
                        ? "cancel"
                        : "decline"}{" "}
                      <strong style={{ color: "#0F172A" }}>
                        {declineConfirm.name}
                      </strong>
                      's teleconsultation? The patient will be notified.
                    </div>
                    <div style={{ display: "flex", gap: 10 }}>
                      <button
                        onClick={() => setDeclineConfirm(null)}
                        style={{
                          flex: 1,
                          padding: "10px 0",
                          borderRadius: 10,
                          background: "#fff",
                          color: "#475569",
                          border: "1px solid #E2E8F0",
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Go Back
                      </button>
                      <button
                        onClick={handleDeclineConfirm}
                        style={{
                          flex: 1,
                          padding: "10px 0",
                          borderRadius: 10,
                          background: "#DC2626",
                          color: "#fff",
                          border: "none",
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Yes,{" "}
                        {declineConfirm.status === "Scheduled" ||
                        declineConfirm.status === "Pending"
                          ? "Cancel"
                          : "Decline"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {toast && (
              <div
                style={{
                  position: "fixed",
                  bottom: 24,
                  left: "50%",
                  transform: "translateX(-50%)",
                  background: toast.kind === "error" ? "#FEE2E2" : "#D1FAE5",
                  color: toast.kind === "error" ? "#991B1B" : "#065F46",
                  border: `1px solid ${
                    toast.kind === "error" ? "#FECACA" : "#A7F3D0"
                  }`,
                  padding: "10px 18px",
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 600,
                  boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                  zIndex: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Icon
                  name={toast.kind === "error" ? "xCircle" : "checkCircle"}
                  size={14}
                />
                {toast.msg}
              </div>
            )}
          </div>
        );
      };

      const App = () => {
        const [route, setRoute] = useState(
          () => localStorage.getItem("bps.route") || "Telemedicine"
        );
        const navigate = (name) => {
          setRoute(name);
          localStorage.setItem("bps.route", name);
        };
        window.__navigate = navigate;
        if (route === "User Management")
          return <UserManagement onNavigate={navigate} />;
        if (route === "Reference Library")
          return <ReferenceLibraryModule onNavigate={navigate} />;
        if (route === "Data Entries")
          return <FHSISModule onNavigate={navigate} />;
        if (route === "Reports") return <ReportsModule onNavigate={navigate} />;
        return <TelemedicineModule onNavigate={navigate} />;
      };

      ReactDOM.createRoot(document.getElementById("root")).render(<App />);
