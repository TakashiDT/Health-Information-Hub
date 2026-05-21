/* ═══════════════════════════════════════════════════════════════════════
   02-telemedicine-base.jsx — Modals: Accept/Schedule/Profile/Drawer/Consent/Chart
   Source: babel block(s) [5, 6, 7, 8, 9, 10, 11, 12, 13]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 5 ─── */

      // Row with hover, kebab menu, and action dispatch
      const HOVER_BORDER = {
        "New Request": "#F59E0B",
        Accepted: "#3B82F6",
        Pending: "#8B5CF6",
        Declined: "#EF4444",
        Scheduled: "#F97316",
        Completed: "#10B981",
      };

      const ACTION_MENU = {
        "New Request": [
          { label: "View Details", action: "view", icon: "eye" },
          {
            label: "Accept",
            action: "accept",
            icon: "check",
            color: "#059669",
          },
          {
            label: "Decline",
            action: "decline",
            icon: "xCircle",
            color: "#DC2626",
          },
        ],
        Accepted: [
          { label: "View Details", action: "view", icon: "eye" },
          {
            label: "Assign & Schedule",
            action: "assign",
            icon: "calendar",
            color: "#0F1A2E",
          },
          {
            label: "Decline",
            action: "decline",
            icon: "xCircle",
            color: "#DC2626",
          },
        ],
        Pending: [
          { label: "View Details", action: "view", icon: "eye" },
          {
            label: "Resend Email",
            action: "resend",
            icon: "send",
            color: "#5B21B6",
          },
          {
            label: "Cancel",
            action: "decline",
            icon: "xCircle",
            color: "#DC2626",
          },
        ],
        Scheduled: [
          { label: "View Details", action: "view", icon: "eye" },
          {
            label: "Start Consultation",
            action: "start",
            icon: "video",
            color: "#0F1A2E",
          },
          {
            label: "Reschedule",
            action: "reschedule",
            icon: "calendar",
            color: "#C2410C",
          },
          {
            label: "Cancel",
            action: "decline",
            icon: "xCircle",
            color: "#DC2626",
          },
        ],
        Completed: [
          { label: "View Details", action: "view", icon: "eye" },
          { label: "View Chart", action: "view", icon: "clipboard" },
        ],
        Declined: [
          { label: "View Details", action: "view", icon: "eye" },
          {
            label: "Reopen",
            action: "reopen",
            icon: "rotate",
            color: "#F59E0B",
          },
        ],
      };

      const STATUS_DOT = {
        "New Request": "#F59E0B",
        Accepted: "#3B82F6",
        Pending: "#8B5CF6",
        Scheduled: "#F97316",
        Completed: "#10B981",
        Declined: "#EF4444",
      };
      const STATUS_BG = {
        "New Request": "#FEF3C7",
        Accepted: "#DBEAFE",
        Pending: "#EDE9FE",
        Scheduled: "#FFEDD5",
        Completed: "#D1FAE5",
        Declined: "#FEE2E2",
      };
      const STATUS_TXT = {
        "New Request": "#92400E",
        Accepted: "#1E40AF",
        Pending: "#5B21B6",
        Scheduled: "#9A3412",
        Completed: "#065F46",
        Declined: "#991B1B",
      };

      const StatusPill = ({ status }) => (
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "4px 12px",
            borderRadius: 20,
            fontSize: 12,
            fontWeight: 600,
            background: STATUS_BG[status] || "#F1F5F9",
            color: STATUS_TXT[status] || "#475569",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: STATUS_DOT[status] || "#64748B",
            }}
          />
          {status}
        </span>
      );

      const RequestRow = ({
        request,
        onClick,
        onChart,
        onUpdateStatus,
        onReschedule,
      }) => {
        const [hovered, setHovered] = React.useState(false);
        const [menuOpen, setMenuOpen] = React.useState(false);
        const menuRef = React.useRef(null);
        const triggerRef = React.useRef(null);

        React.useEffect(() => {
          if (!menuOpen) return;
          const onDoc = (e) => {
            if (menuRef.current && menuRef.current.contains(e.target)) return;
            if (triggerRef.current && triggerRef.current.contains(e.target))
              return;
            setMenuOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [menuOpen]);

        const borderColor = HOVER_BORDER[request.status] || "#E2E8F0";
        const items = ACTION_MENU[request.status] || ACTION_MENU["New Request"];
        const showSchedule =
          request.status === "Scheduled" || request.status === "Pending";

        const handle = (action, e) => {
          e.stopPropagation();
          setMenuOpen(false);
          switch (action) {
            case "view":
              onClick();
              break;
            case "accept":
              onUpdateStatus(request.id, "Accepted");
              break;
            case "decline":
              onUpdateStatus(request.id, "Declined");
              break;
            case "assign":
              onUpdateStatus(request.id, "Pending");
              break;
            case "start":
              onChart && onChart();
              break;
            case "reschedule":
              onReschedule && onReschedule();
              break;
            case "reopen":
              onUpdateStatus(request.id, "New Request");
              break;
            case "resend":
              /* no-op stub */ break;
            default:
              break;
          }
        };

        // Right column: SCHEDULE date + doctor (Scheduled/Pending) or SUBMITTED timestamp
        const scheduleDate = request.schedule
          ? request.schedule.split("|")[0].trim()
          : "";
        const scheduleTime = request.schedule
          ? (request.schedule.split("|")[1] || "").trim()
          : "";
        const scheduleColor =
          request.status === "Scheduled"
            ? "#9A3412"
            : request.status === "Pending"
            ? "#5B21B6"
            : "#64748B";

        return (
          <div
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "14px 18px",
              borderRadius: 12,
              background: "#fff",
              border: `1px solid ${hovered ? borderColor : "#E2E8F0"}`,
              marginBottom: 10,
              cursor: "pointer",
              gap: 18,
              position: "relative",
              boxShadow: hovered ? "0 4px 16px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.15s ease",
            }}
          >
            {/* ID — last 4 digits */}
            <div
              style={{
                fontSize: 14,
                fontWeight: 700,
                color: "#0F172A",
                minWidth: 50,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {request.id.split("-").pop()}
            </div>

            {/* Avatar */}
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#0F1A2E,#334155)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 12,
                fontWeight: 700,
                color: "#fff",
                flexShrink: 0,
              }}
            >
              {request.avatar}
            </div>

            {/* Name + consent + age/sex */}
            <div style={{ minWidth: 200, flexShrink: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#0F172A",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                {request.name}
                <ConsentTag type={request.consentType} />
              </div>
              <div style={{ fontSize: 12, color: "#64748B", marginTop: 3 }}>
                {request.age} yrs · {request.sex}
              </div>
            </div>

            {/* Reason */}
            <div
              style={{
                flex: 1,
                fontSize: 13,
                color: "#475569",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
                minWidth: 0,
              }}
            >
              {request.reason}
            </div>

            {/* Status pill */}
            <div style={{ flexShrink: 0 }}>
              <StatusPill status={request.status} />
            </div>

            {/* Right column: SCHEDULE / SUBMITTED */}
            <div style={{ minWidth: 160, textAlign: "right", flexShrink: 0 }}>
              {showSchedule && request.schedule ? (
                <>
                  <div
                    style={{
                      fontSize: 10,
                      color: scheduleColor,
                      textTransform: "uppercase",
                      letterSpacing: "0.6px",
                      fontWeight: 700,
                    }}
                  >
                    SCHEDULE
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#0F172A",
                      marginTop: 2,
                      fontWeight: 600,
                    }}
                  >
                    {scheduleDate}
                  </div>
                  <div style={{ fontSize: 11, color: "#64748B", marginTop: 1 }}>
                    {scheduleTime}
                    {request.doctor
                      ? ` · ${request.doctor.replace("Dr. ", "Dr.")}`
                      : ""}
                  </div>
                </>
              ) : (
                <>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#64748B",
                      textTransform: "uppercase",
                      letterSpacing: "0.6px",
                      fontWeight: 700,
                    }}
                  >
                    SUBMITTED
                  </div>
                  <div style={{ fontSize: 11, color: "#64748B", marginTop: 3 }}>
                    {request.submitted}
                  </div>
                </>
              )}
            </div>

            {/* Kebab */}
            <div style={{ position: "relative", flexShrink: 0 }}>
              <button
                ref={triggerRef}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((o) => !o);
                }}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                  background: menuOpen ? "#F1F5F9" : "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#64748B",
                }}
              >
                <Icon name="more" size={15} />
              </button>
              {menuOpen && (
                <div
                  ref={menuRef}
                  style={{
                    position: "absolute",
                    top: 38,
                    right: 0,
                    background: "#fff",
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                    boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    zIndex: 80,
                    minWidth: 200,
                    padding: "4px 0",
                  }}
                >
                  {items.map((it, i) => (
                    <button
                      key={i}
                      onClick={(e) => handle(it.action, e)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        width: "100%",
                        padding: "9px 14px",
                        border: "none",
                        background: "transparent",
                        cursor: "pointer",
                        fontSize: 13,
                        fontWeight: 500,
                        color: it.color || "#0F172A",
                        textAlign: "left",
                        borderTop:
                          it.color === "#DC2626" ? "1px solid #F1F5F9" : "none",
                        fontFamily: "inherit",
                      }}
                      onMouseEnter={(e) =>
                        (e.currentTarget.style.background = "#F8FAFC")
                      }
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = "transparent")
                      }
                    >
                      <Icon
                        name={it.icon}
                        size={13}
                        style={{ color: it.color || "#64748B" }}
                      />
                      {it.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      };

      Object.assign(window, { RequestRow, StatusPill });

/* ─── block 6 ─── */

      // Reusable DatePicker + TimePicker for scheduling

      const {
        useState: useDpState,
        useEffect: useDpEffect,
        useRef: useDpRef,
      } = React;

      const MONTHS = [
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
      const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

      const parseDate = (s) => {
        if (!s) return null;
        // tolerate "Oct 24, 2025" or "2025-10-24" or "10/24/2025"
        const d = new Date(s);
        return isNaN(d.getTime()) ? null : d;
      };

      const fmtDate = (d) =>
        d
          ? d.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "";

      const sameDay = (a, b) =>
        a &&
        b &&
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

      const DatePicker = ({
        value,
        onChange,
        placeholder = "Select date…",
        minDate,
        style,
      }) => {
        const parsed = parseDate(value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [open, setOpen] = useDpState(false);
        const [cursor, setCursor] = useDpState(() => parsed || new Date());
        const rootRef = useDpRef(null);

        useDpEffect(() => {
          if (!open) return;
          const onDoc = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target))
              setOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [open]);

        const year = cursor.getFullYear();
        const month = cursor.getMonth();
        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrev = new Date(year, month, 0).getDate();

        const cells = [];
        for (let i = firstDay - 1; i >= 0; i--)
          cells.push({
            day: daysInPrev - i,
            outside: true,
            date: new Date(year, month - 1, daysInPrev - i),
          });
        for (let d = 1; d <= daysInMonth; d++)
          cells.push({
            day: d,
            outside: false,
            date: new Date(year, month, d),
          });
        while (cells.length % 7 !== 0 || cells.length < 42)
          cells.push({
            day: cells.length - daysInMonth - firstDay + 1,
            outside: true,
            date: new Date(
              year,
              month + 1,
              cells.length - daysInMonth - firstDay + 1
            ),
          });

        const minDateObj = minDate
          ? minDate instanceof Date
            ? minDate
            : parseDate(minDate)
          : null;

        const pick = (d) => {
          const formatted = d.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });
          onChange(formatted);
          setOpen(false);
        };

        return (
          <div ref={rootRef} style={{ position: "relative", ...style }}>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              style={{
                width: "100%",
                height: 40,
                padding: "0 12px",
                borderRadius: 8,
                border: `1px solid ${open ? "#3B82F6" : "#E2E8F0"}`,
                background: "#fff",
                fontSize: 13,
                color: parsed ? "#0F172A" : "#64748B",
                fontWeight: parsed ? 500 : 400,
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: "inherit",
                outline: "none",
                boxShadow: open ? "0 0 0 3px rgba(59,130,246,0.12)" : "none",
                transition: "all 140ms",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon
                  name="calendar"
                  size={14}
                  style={{ color: open ? "#3B82F6" : "#64748B" }}
                />
                {parsed ? fmtDate(parsed) : placeholder}
              </span>
              <Icon
                name="chevD"
                size={13}
                style={{
                  color: "#64748B",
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
                  left: 0,
                  zIndex: 60,
                  background: "#fff",
                  borderRadius: 12,
                  padding: 14,
                  border: "1px solid #E2E8F0",
                  boxShadow:
                    "0 12px 32px rgba(15,23,42,0.18), 0 2px 6px rgba(15,23,42,0.06)",
                  width: 280,
                  fontFamily: "inherit",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <button
                    onClick={() => setCursor(new Date(year, month - 1, 1))}
                    style={navBtn}
                  >
                    <Icon name="chevL" size={14} />
                  </button>
                  <div
                    style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}
                  >
                    {MONTHS[month]} {year}
                  </div>
                  <button
                    onClick={() => setCursor(new Date(year, month + 1, 1))}
                    style={navBtn}
                  >
                    <Icon name="chevR" size={14} />
                  </button>
                </div>
                {/* Weekday row */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: 2,
                    marginBottom: 4,
                  }}
                >
                  {WEEKDAYS.map((w, i) => (
                    <div
                      key={i}
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#64748B",
                        textAlign: "center",
                        padding: "6px 0",
                        letterSpacing: "0.5px",
                      }}
                    >
                      {w}
                    </div>
                  ))}
                </div>
                {/* Days */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: 2,
                  }}
                >
                  {cells.map((c, i) => {
                    const isToday = sameDay(c.date, today);
                    const isSelected = sameDay(c.date, parsed);
                    const isDisabled = minDateObj && c.date < minDateObj;
                    return (
                      <button
                        key={i}
                        onClick={() => !isDisabled && pick(c.date)}
                        disabled={isDisabled}
                        style={{
                          aspectRatio: "1",
                          border: "none",
                          borderRadius: 8,
                          fontSize: 12,
                          fontWeight: isSelected ? 700 : isToday ? 600 : 500,
                          cursor: isDisabled ? "not-allowed" : "pointer",
                          fontFamily: "inherit",
                          background: isSelected
                            ? "linear-gradient(135deg,#0F1A2E,#1E3A5F)"
                            : isToday
                            ? "#EFF6FF"
                            : "transparent",
                          color: isSelected
                            ? "#fff"
                            : isDisabled
                            ? "#CBD5E1"
                            : c.outside
                            ? "#CBD5E1"
                            : isToday
                            ? "#1D4ED8"
                            : "#0F172A",
                          opacity: c.outside && !isSelected ? 0.6 : 1,
                          transition: "all 120ms",
                        }}
                        onMouseEnter={(e) => {
                          if (!isDisabled && !isSelected)
                            e.currentTarget.style.background = "#F1F5F9";
                        }}
                        onMouseLeave={(e) => {
                          if (!isDisabled && !isSelected && !isToday)
                            e.currentTarget.style.background = "transparent";
                          else if (!isSelected && isToday)
                            e.currentTarget.style.background = "#EFF6FF";
                        }}
                      >
                        {c.day}
                      </button>
                    );
                  })}
                </div>
                {/* Footer shortcuts */}
                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: "1px solid #F1F5F9",
                  }}
                >
                  <button
                    onClick={() => {
                      pick(today);
                    }}
                    style={chipBtn}
                  >
                    Today
                  </button>
                  <button
                    onClick={() => {
                      const t = new Date(today);
                      t.setDate(t.getDate() + 1);
                      pick(t);
                    }}
                    style={chipBtn}
                  >
                    Tomorrow
                  </button>
                  <button
                    onClick={() => {
                      const t = new Date(today);
                      t.setDate(t.getDate() + 7);
                      pick(t);
                    }}
                    style={chipBtn}
                  >
                    Next week
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      };

      const navBtn = {
        width: 28,
        height: 28,
        borderRadius: 6,
        border: "1px solid #E2E8F0",
        background: "#fff",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#475569",
        fontFamily: "inherit",
      };

      const chipBtn = {
        flex: 1,
        padding: "6px 8px",
        borderRadius: 6,
        border: "1px solid #E2E8F0",
        background: "#F8FAFC",
        fontSize: 11,
        fontWeight: 600,
        color: "#475569",
        cursor: "pointer",
        fontFamily: "inherit",
      };

      // ─── TimePicker ───────────────────────────────────────────────────

      const TIME_SLOTS = (() => {
        const slots = [];
        for (let h = 8; h <= 17; h++) {
          for (const m of [0, 30]) {
            const hour12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
            const suffix = h >= 12 ? "PM" : "AM";
            slots.push(`${hour12}:${String(m).padStart(2, "0")} ${suffix}`);
          }
        }
        return slots;
      })();

      const TimePicker = ({
        value,
        onChange,
        placeholder = "Select time…",
      }) => {
        const [open, setOpen] = useDpState(false);
        const rootRef = useDpRef(null);

        useDpEffect(() => {
          if (!open) return;
          const onDoc = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target))
              setOpen(false);
          };
          document.addEventListener("mousedown", onDoc);
          return () => document.removeEventListener("mousedown", onDoc);
        }, [open]);

        return (
          <div ref={rootRef} style={{ position: "relative" }}>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              style={{
                width: "100%",
                height: 40,
                padding: "0 12px",
                borderRadius: 8,
                border: `1px solid ${open ? "#3B82F6" : "#E2E8F0"}`,
                background: "#fff",
                fontSize: 13,
                color: value ? "#0F172A" : "#64748B",
                fontWeight: value ? 500 : 400,
                textAlign: "left",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: "inherit",
                outline: "none",
                boxShadow: open ? "0 0 0 3px rgba(59,130,246,0.12)" : "none",
                transition: "all 140ms",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon
                  name="clock"
                  size={14}
                  style={{ color: open ? "#3B82F6" : "#64748B" }}
                />
                {value || placeholder}
              </span>
              <Icon
                name="chevD"
                size={13}
                style={{
                  color: "#64748B",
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
                  left: 0,
                  right: 0,
                  zIndex: 60,
                  background: "#fff",
                  borderRadius: 10,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 12px 32px rgba(15,23,42,0.18)",
                  padding: 6,
                  maxHeight: 240,
                  overflowY: "auto",
                }}
              >
                {TIME_SLOTS.map((s) => (
                  <div
                    key={s}
                    onClick={() => {
                      onChange(s);
                      setOpen(false);
                    }}
                    style={{
                      padding: "8px 12px",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: s === value ? 600 : 500,
                      color: "#0F172A",
                      background: s === value ? "#EFF6FF" : "transparent",
                    }}
                    onMouseEnter={(e) => {
                      if (s !== value)
                        e.currentTarget.style.background = "#F8FAFC";
                    }}
                    onMouseLeave={(e) => {
                      if (s !== value)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    {s}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      Object.assign(window, { DatePicker, TimePicker });

/* ─── block 7 ─── */

      // Accept Request Modal — shown when accepting a Pending request from the list
      const { useState: useAState } = React;

      const AcceptRequestModal = ({
        request,
        onClose,
        onConfirm,
        onDecline,
      }) => {
        const [doctor, setDoctor] = useAState("");
        const [date, setDate] = useAState("");
        const [time, setTime] = useAState("");
        const [docOpen, setDocOpen] = useAState(false);

        if (!request) return null;
        const canAccept = doctor && date && time;

        return (
          <>
            <div
              onClick={onClose}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(15,23,42,0.45)",
                zIndex: 200,
                animation: "fadeIn 160ms ease-out",
              }}
            />
            <div
              style={{
                position: "fixed",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                zIndex: 201,
                pointerEvents: "none",
                padding: 24,
              }}
            >
              <div
                style={{
                  width: 560,
                  maxWidth: "100%",
                  pointerEvents: "auto",
                  background: "#fff",
                  borderRadius: 14,
                  overflow: "hidden",
                  boxShadow:
                    "0 24px 60px rgba(15,23,42,0.25), 0 2px 8px rgba(15,23,42,0.08)",
                  animation: "slideUp 220ms cubic-bezier(.2,.8,.2,1)",
                  fontFamily: "'DM Sans', system-ui, sans-serif",
                  display: "flex",
                  flexDirection: "column",
                  maxHeight: "calc(100vh - 48px)",
                }}
              >
                {/* Header */}
                <div
                  style={{
                    padding: "22px 28px 18px",
                    borderBottom: "1px solid #F1F5F9",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: "linear-gradient(135deg,#F59E0B,#D97706)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      flexShrink: 0,
                    }}
                  >
                    <Icon name="checkCircle" size={20} stroke={2.2} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#0F172A",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      Accept Teleconsultation
                    </div>
                    <div
                      style={{ fontSize: 12, color: "#64748B", marginTop: 3 }}
                    >
                      Assign a doctor and schedule the consultation to accept
                      this request.
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      border: "none",
                      background: "#F1F5F9",
                      color: "#475569",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="x" size={15} />
                  </button>
                </div>

                {/* Body */}
                <div
                  style={{ padding: "20px 28px", overflowY: "auto", flex: 1 }}
                >
                  {/* Patient summary */}
                  <div
                    style={{
                      background: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                      borderRadius: 10,
                      padding: "12px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 20,
                    }}
                  >
                    <div
                      style={{
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg,#0F1A2E,#334155)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#fff",
                      }}
                    >
                      {request.avatar}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#0F172A",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {request.name}
                        <ConsentTag type={request.consentType} />
                      </div>
                      <div
                        style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}
                      >
                        {request.age} yrs · {request.sex} · ID {request.id}
                      </div>
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        padding: "3px 10px",
                        borderRadius: 20,
                        background: "#FEF3C7",
                        color: "#92400E",
                        border: "1px solid #FDE68A",
                        fontWeight: 600,
                      }}
                    >
                      Pending
                    </div>
                  </div>

                  {/* Reason */}
                  <div
                    style={{
                      background: "#FFFBEB",
                      border: "1px solid #FEF3C7",
                      borderLeft: "3px solid #F59E0B",
                      borderRadius: 8,
                      padding: "10px 12px",
                      marginBottom: 20,
                      fontSize: 12,
                      color: "#92400E",
                      fontWeight: 500,
                      lineHeight: 1.5,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: "0.5px",
                        color: "#B45309",
                        marginBottom: 3,
                        textTransform: "uppercase",
                      }}
                    >
                      Reason for consultation
                    </div>
                    {request.reason}
                  </div>

                  {/* Assignment */}
                  <div
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      letterSpacing: "1px",
                      color: "#64748B",
                      textTransform: "uppercase",
                      marginBottom: 10,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Icon name="calendar" size={12} /> Assignment &amp;
                    Scheduling
                  </div>

                  {/* Doctor */}
                  <div style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#64748B",
                        fontWeight: 600,
                        marginBottom: 5,
                        letterSpacing: "0.5px",
                      }}
                    >
                      ASSIGN DOCTOR
                    </div>
                    <div style={{ position: "relative" }}>
                      <div
                        onClick={() => setDocOpen((o) => !o)}
                        style={{
                          padding: "0 12px",
                          height: 40,
                          borderRadius: 8,
                          border: `1px solid ${
                            docOpen ? "#3B82F6" : "#E2E8F0"
                          }`,
                          background: "#fff",
                          fontSize: 13,
                          color: doctor ? "#0F172A" : "#64748B",
                          fontWeight: doctor ? 500 : 400,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          cursor: "pointer",
                          boxShadow: docOpen
                            ? "0 0 0 3px rgba(59,130,246,0.12)"
                            : "none",
                        }}
                      >
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <Icon
                            name="stethoscope"
                            size={14}
                            style={{ color: docOpen ? "#3B82F6" : "#64748B" }}
                          />
                          {doctor || "Select a doctor…"}
                        </span>
                        <Icon
                          name="chevD"
                          size={13}
                          style={{
                            color: "#64748B",
                            transform: docOpen ? "rotate(180deg)" : "none",
                            transition: "transform 140ms",
                          }}
                        />
                      </div>
                      {docOpen && (
                        <div
                          style={{
                            position: "absolute",
                            top: 44,
                            left: 0,
                            right: 0,
                            background: "#fff",
                            borderRadius: 8,
                            border: "1px solid #E2E8F0",
                            boxShadow: "0 8px 24px rgba(15,23,42,0.18)",
                            zIndex: 10,
                            overflow: "hidden",
                          }}
                        >
                          {DOCTORS.map((d, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                setDoctor(d);
                                setDocOpen(false);
                              }}
                              style={{
                                padding: "9px 12px",
                                fontSize: 13,
                                cursor: "pointer",
                                background:
                                  doctor === d ? "#F0F9FF" : "transparent",
                                fontWeight: doctor === d ? 600 : 400,
                                color: "#0F172A",
                              }}
                              onMouseEnter={(e) => {
                                if (doctor !== d)
                                  e.currentTarget.style.background = "#F8FAFC";
                              }}
                              onMouseLeave={(e) => {
                                if (doctor !== d)
                                  e.currentTarget.style.background =
                                    "transparent";
                              }}
                            >
                              {d}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Date & Time */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 12,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 10,
                          color: "#64748B",
                          fontWeight: 600,
                          marginBottom: 5,
                          letterSpacing: "0.5px",
                        }}
                      >
                        CONSULTATION DATE
                      </div>
                      <DatePicker
                        value={date}
                        onChange={setDate}
                        minDate={new Date(new Date().setHours(0, 0, 0, 0))}
                      />
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 10,
                          color: "#64748B",
                          fontWeight: 600,
                          marginBottom: 5,
                          letterSpacing: "0.5px",
                        }}
                      >
                        CONSULTATION TIME
                      </div>
                      <TimePicker value={time} onChange={setTime} />
                    </div>
                  </div>

                  {!canAccept && (
                    <div
                      style={{
                        marginTop: 14,
                        padding: "8px 12px",
                        background: "#FEF3C7",
                        borderRadius: 8,
                        fontSize: 11,
                        color: "#92400E",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <Icon name="xCircle" size={12} />
                      Complete all fields to accept the request.
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div
                  style={{
                    padding: "14px 28px 18px",
                    borderTop: "1px solid #F1F5F9",
                    background: "#FAFBFC",
                    display: "flex",
                    gap: 10,
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <button
                    onClick={() => {
                      onDecline && onDecline();
                      onClose();
                    }}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 10,
                      background: "#fff",
                      color: "#DC2626",
                      border: "1px solid #FECACA",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontFamily: "inherit",
                    }}
                  >
                    <Icon name="xCircle" size={14} /> Decline Instead
                  </button>
                  <div style={{ display: "flex", gap: 10 }}>
                    <button
                      onClick={onClose}
                      style={{
                        padding: "10px 22px",
                        borderRadius: 22,
                        border: "none",
                        background: "transparent",
                        color: "#475569",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                        fontFamily: "inherit",
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() =>
                        canAccept && onConfirm({ doctor, date, time })
                      }
                      disabled={!canAccept}
                      style={{
                        padding: "10px 22px",
                        borderRadius: 22,
                        border: "none",
                        background: canAccept
                          ? "linear-gradient(135deg,#0F1A2E,#1E3A5F)"
                          : "#E2E8F0",
                        color: canAccept ? "#fff" : "#64748B",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: canAccept ? "pointer" : "not-allowed",
                        fontFamily: "inherit",
                        display: "flex",
                        alignItems: "center",
                        gap: 6,
                        boxShadow: canAccept
                          ? "0 2px 8px rgba(15,26,46,0.25)"
                          : "none",
                      }}
                    >
                      <Icon name="checkCircle" size={14} /> Accept &amp;
                      Schedule
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        );
      };

      Object.assign(window, { AcceptRequestModal });

/* ─── block 8 ─── */

      // AcceptConfirmModal — "Accept now, schedule later?" gate
      const AcceptConfirmModal = ({ request, onClose, onConfirm }) => {
        if (!request) return null;
        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15,23,42,0.45)",
              zIndex: 400,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
            }}
          >
            <div
              style={{
                width: 480,
                background: "#fff",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 24px 60px rgba(15,23,42,0.25)",
                fontFamily: "'DM Sans', system-ui, sans-serif",
              }}
            >
              <div
                style={{
                  padding: "18px 24px",
                  background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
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
                    color: "#fff",
                  }}
                >
                  <Icon name="checkCircle" size={18} stroke={2.2} />
                </div>
                <div style={{ flex: 1, color: "#fff" }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>
                    Accept Request
                  </div>
                  <div
                    style={{
                      fontSize: 11,
                      color: "rgba(255,255,255,0.7)",
                      marginTop: 2,
                    }}
                  >
                    Would you like to schedule the consultation now?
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
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
              <div style={{ padding: "20px 24px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 12,
                    background: "#F8FAFC",
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg,#0F1A2E,#334155)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {request.avatar}
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#0F172A",
                      }}
                    >
                      {request.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>
                      {request.age} yrs · {request.sex} · {request.id}
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: "#475569",
                    lineHeight: 1.5,
                    marginBottom: 18,
                  }}
                >
                  Accepting marks the request as ready for assignment. You can
                  either schedule now or come back to it later.
                </div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={() => onConfirm(false)}
                    style={{
                      flex: 1,
                      padding: "11px 0",
                      borderRadius: 10,
                      background: "#fff",
                      color: "#475569",
                      border: "1px solid #E2E8F0",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Maybe Later
                  </button>
                  <button
                    onClick={() => onConfirm(true)}
                    style={{
                      flex: 1,
                      padding: "11px 0",
                      borderRadius: 10,
                      background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                      color: "#fff",
                      border: "none",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <Icon name="calendar" size={14} /> Schedule Now
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      };

      Object.assign(window, { AcceptConfirmModal });

/* ─── block 9 ─── */

      // ScheduleModal — Assign & Schedule (navy) / Reschedule (orange) — same component
      const ScheduleModal = ({ request, mode, onClose, onConfirm }) => {
        if (!request) return null;
        const isReschedule = mode === "reschedule";

        const initDate = request.schedule
          ? request.schedule.split("|")[0].trim()
          : "";
        const initTime = request.schedule
          ? (request.schedule.split("|")[1] || "").trim()
          : "";

        const [doctor, setDoctor] = React.useState(request.doctor || "");
        const [date, setDate] = React.useState(isReschedule ? initDate : "");
        const [time, setTime] = React.useState(isReschedule ? initTime : "");
        const [docOpen, setDocOpen] = React.useState(false);

        const canConfirm = doctor && date && time;
        const headerGrad = isReschedule
          ? "linear-gradient(135deg,#C2410C,#F97316)"
          : "linear-gradient(135deg,#0F1A2E,#1E3A5F)";
        const buttonLabel = isReschedule
          ? "Confirm Reschedule"
          : "Confirm & Schedule";

        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15,23,42,0.45)",
              zIndex: 400,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              fontFamily: "'DM Sans', system-ui, sans-serif",
            }}
          >
            <div
              style={{
                width: 520,
                maxWidth: "100%",
                background: "#fff",
                borderRadius: 14,
                overflow: "hidden",
                boxShadow: "0 24px 60px rgba(15,23,42,0.25)",
                display: "flex",
                flexDirection: "column",
                maxHeight: "calc(100vh - 48px)",
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: "18px 24px",
                  background: headerGrad,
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
                  <Icon name="calendar" size={18} stroke={2.2} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>
                    {isReschedule
                      ? "Reschedule Consultation"
                      : "Assign & Schedule"}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.8, marginTop: 2 }}>
                    {isReschedule
                      ? "Update doctor, date or time. Patient will be notified."
                      : "Assign a doctor and lock in the consultation time."}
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
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>

              {/* Body */}
              <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    padding: 12,
                    background: "#F8FAFC",
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                    marginBottom: 18,
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg,#0F1A2E,#334155)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {request.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#0F172A",
                      }}
                    >
                      {request.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>
                      {request.age} yrs · {request.sex} · {request.id}
                    </div>
                  </div>
                  <StatusBadge status={request.status} />
                </div>

                {/* Doctor */}
                <div style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#64748B",
                      fontWeight: 600,
                      marginBottom: 5,
                      letterSpacing: "0.5px",
                    }}
                  >
                    ASSIGN DOCTOR
                  </div>
                  <div style={{ position: "relative" }}>
                    <div
                      onClick={() => setDocOpen((o) => !o)}
                      style={{
                        padding: "0 12px",
                        height: 40,
                        borderRadius: 8,
                        border: `1px solid ${docOpen ? "#3B82F6" : "#E2E8F0"}`,
                        background: "#fff",
                        fontSize: 13,
                        color: doctor ? "#0F172A" : "#64748B",
                        fontWeight: doctor ? 500 : 400,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Icon
                          name="stethoscope"
                          size={14}
                          style={{ color: docOpen ? "#3B82F6" : "#64748B" }}
                        />
                        {doctor || "Select a doctor…"}
                      </span>
                      <Icon
                        name="chevD"
                        size={13}
                        style={{
                          color: "#64748B",
                          transform: docOpen ? "rotate(180deg)" : "none",
                        }}
                      />
                    </div>
                    {docOpen && (
                      <div
                        style={{
                          position: "absolute",
                          top: 44,
                          left: 0,
                          right: 0,
                          background: "#fff",
                          borderRadius: 8,
                          border: "1px solid #E2E8F0",
                          boxShadow: "0 8px 24px rgba(15,23,42,0.18)",
                          zIndex: 10,
                          overflow: "hidden",
                        }}
                      >
                        {DOCTORS.map((d, i) => (
                          <div
                            key={i}
                            onClick={() => {
                              setDoctor(d);
                              setDocOpen(false);
                            }}
                            style={{
                              padding: "9px 12px",
                              fontSize: 13,
                              cursor: "pointer",
                              background:
                                doctor === d ? "#F0F9FF" : "transparent",
                              fontWeight: doctor === d ? 600 : 400,
                              color: "#0F172A",
                            }}
                            onMouseEnter={(e) => {
                              if (doctor !== d)
                                e.currentTarget.style.background = "#F8FAFC";
                            }}
                            onMouseLeave={(e) => {
                              if (doctor !== d)
                                e.currentTarget.style.background =
                                  "transparent";
                            }}
                          >
                            {d}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Date / Time */}
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#64748B",
                        fontWeight: 600,
                        marginBottom: 5,
                        letterSpacing: "0.5px",
                      }}
                    >
                      CONSULTATION DATE
                    </div>
                    <DatePicker
                      value={date}
                      onChange={setDate}
                      minDate={new Date(new Date().setHours(0, 0, 0, 0))}
                    />
                  </div>
                  <div>
                    <div
                      style={{
                        fontSize: 10,
                        color: "#64748B",
                        fontWeight: 600,
                        marginBottom: 5,
                        letterSpacing: "0.5px",
                      }}
                    >
                      CONSULTATION TIME
                    </div>
                    <TimePicker value={time} onChange={setTime} />
                  </div>
                </div>

                {!canConfirm && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: "8px 12px",
                      background: "#FEF3C7",
                      borderRadius: 8,
                      fontSize: 11,
                      color: "#92400E",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Icon name="xCircle" size={12} /> Complete all fields to
                    schedule.
                  </div>
                )}
              </div>

              {/* Footer */}
              <div
                style={{
                  padding: "14px 24px",
                  borderTop: "1px solid #F1F5F9",
                  background: "#FAFBFC",
                  display: "flex",
                  gap: 10,
                  justifyContent: "flex-end",
                }}
              >
                <button
                  onClick={onClose}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                    background: "#fff",
                    color: "#475569",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={() =>
                    canConfirm && onConfirm({ doctor, date, time })
                  }
                  disabled={!canConfirm}
                  style={{
                    padding: "10px 22px",
                    borderRadius: 10,
                    border: "none",
                    background: canConfirm ? headerGrad : "#E2E8F0",
                    color: canConfirm ? "#fff" : "#64748B",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: canConfirm ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="checkCircle" size={14} /> {buttonLabel}
                </button>
              </div>
            </div>
          </div>
        );
      };

      Object.assign(window, { ScheduleModal });

/* ─── block 10 ─── */

      // PatientProfileModal — search/create patient registry profile
      const PatientProfileModal = ({ request, onClose }) => {
        if (!request) return null;
        const [step, setStep] = React.useState("search"); // search → results → create → linked
        const [query, setQuery] = React.useState("");

        const mockResults = [
          {
            id: "PAT-2024-0118",
            name: "Maria S. Reyes",
            age: 34,
            sex: "Female",
            match: "Likely match",
          },
          {
            id: "PAT-2023-0712",
            name: "Maria Santos M.",
            age: 32,
            sex: "Female",
            match: "Possible",
          },
        ];

        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(15,23,42,0.45)",
              zIndex: 450,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 24,
              fontFamily: "'DM Sans', system-ui, sans-serif",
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
              }}
            >
              <div
                style={{
                  padding: "18px 24px",
                  background: "linear-gradient(135deg,#065F46,#10B981)",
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
                    background: "rgba(255,255,255,0.15)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="user" size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>
                    Link Patient Profile
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.85, marginTop: 2 }}>
                    Find or create an HIH patient record for this consultation.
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
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>

              <div style={{ padding: "20px 24px" }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: 10,
                    background: "#F0FDF4",
                    borderRadius: 10,
                    border: "1px solid #BBF7D0",
                    marginBottom: 18,
                  }}
                >
                  <Icon
                    name="checkCircle"
                    size={14}
                    style={{ color: "#10B981" }}
                  />
                  <div style={{ fontSize: 12, color: "#065F46" }}>
                    <strong>{request.name}</strong>'s consultation is scheduled.
                    Link a patient profile to attach the chart.
                  </div>
                </div>

                {step === "search" && (
                  <>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#64748B",
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                        marginBottom: 8,
                      }}
                    >
                      SEARCH PATIENT REGISTRY
                    </div>
                    <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
                      <div style={{ flex: 1, position: "relative" }}>
                        <Icon
                          name="search"
                          size={14}
                          style={{
                            position: "absolute",
                            left: 12,
                            top: 13,
                            color: "#64748B",
                          }}
                        />
                        <input
                          value={query}
                          onChange={(e) => setQuery(e.target.value)}
                          placeholder="Search by name, ID, or PhilHealth no.…"
                          style={{
                            width: "100%",
                            padding: "10px 12px 10px 34px",
                            borderRadius: 8,
                            border: "1px solid #E2E8F0",
                            fontSize: 13,
                            outline: "none",
                            fontFamily: "inherit",
                          }}
                        />
                      </div>
                      <button
                        onClick={() => setStep("results")}
                        style={{
                          padding: "10px 18px",
                          borderRadius: 8,
                          background: "#0F1A2E",
                          color: "#fff",
                          border: "none",
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Search
                      </button>
                    </div>
                    <div
                      style={{
                        textAlign: "center",
                        padding: "16px 0",
                        borderTop: "1px solid #F1F5F9",
                      }}
                    >
                      <div
                        style={{
                          fontSize: 12,
                          color: "#64748B",
                          marginBottom: 8,
                        }}
                      >
                        Or
                      </div>
                      <button
                        onClick={() => setStep("create")}
                        style={{
                          padding: "10px 18px",
                          borderRadius: 8,
                          background: "#fff",
                          color: "#0F1A2E",
                          border: "1px solid #E2E8F0",
                          fontSize: 13,
                          fontWeight: 600,
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Icon name="plus" size={13} /> Create New Patient
                        Profile
                      </button>
                    </div>
                  </>
                )}

                {step === "results" && (
                  <>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#64748B",
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                        marginBottom: 8,
                      }}
                    >
                      {mockResults.length} POSSIBLE MATCHES
                    </div>
                    {mockResults.map((r) => (
                      <div
                        key={r.id}
                        onClick={() => setStep("linked")}
                        style={{
                          padding: 12,
                          borderRadius: 10,
                          border: "1px solid #E2E8F0",
                          marginBottom: 8,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.borderColor = "#3B82F6")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.borderColor = "#E2E8F0")
                        }
                      >
                        <div
                          style={{
                            width: 38,
                            height: 38,
                            borderRadius: "50%",
                            background:
                              "linear-gradient(135deg,#0F1A2E,#334155)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            fontWeight: 700,
                            color: "#fff",
                          }}
                        >
                          {r.name
                            .split(" ")
                            .map((p) => p[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: "#0F172A",
                            }}
                          >
                            {r.name}
                          </div>
                          <div style={{ fontSize: 11, color: "#64748B" }}>
                            {r.id} · {r.age} yrs · {r.sex}
                          </div>
                        </div>
                        <div
                          style={{
                            padding: "3px 9px",
                            borderRadius: 14,
                            background:
                              r.match === "Likely match"
                                ? "#D1FAE5"
                                : "#F1F5F9",
                            color:
                              r.match === "Likely match"
                                ? "#065F46"
                                : "#475569",
                            fontSize: 10,
                            fontWeight: 600,
                          }}
                        >
                          {r.match}
                        </div>
                      </div>
                    ))}
                    <button
                      onClick={() => setStep("search")}
                      style={{
                        marginTop: 6,
                        fontSize: 12,
                        color: "#3B82F6",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      ← Back to search
                    </button>
                  </>
                )}

                {step === "create" && (
                  <>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#64748B",
                        textTransform: "uppercase",
                        letterSpacing: "0.6px",
                        marginBottom: 8,
                      }}
                    >
                      NEW PATIENT PROFILE
                    </div>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 10,
                      }}
                    >
                      {[
                        ["Full Name", request.name],
                        ["Age", request.age],
                        ["Sex", request.sex],
                        ["PhilHealth No.", "01-234567890-1"],
                      ].map(([l, v]) => (
                        <div key={l}>
                          <div
                            style={{
                              fontSize: 10,
                              color: "#64748B",
                              fontWeight: 600,
                              marginBottom: 4,
                              letterSpacing: "0.5px",
                            }}
                          >
                            {l.toUpperCase()}
                          </div>
                          <input
                            defaultValue={v}
                            style={{
                              width: "100%",
                              padding: "9px 11px",
                              border: "1px solid #E2E8F0",
                              borderRadius: 7,
                              fontSize: 12,
                              outline: "none",
                              fontFamily: "inherit",
                            }}
                          />
                        </div>
                      ))}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: 8,
                        marginTop: 14,
                        justifyContent: "space-between",
                      }}
                    >
                      <button
                        onClick={() => setStep("search")}
                        style={{
                          fontSize: 12,
                          color: "#3B82F6",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        ← Back to search
                      </button>
                      <button
                        onClick={() => setStep("linked")}
                        style={{
                          padding: "9px 16px",
                          borderRadius: 8,
                          background: "#10B981",
                          color: "#fff",
                          border: "none",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Create &amp; Link
                      </button>
                    </div>
                  </>
                )}

                {step === "linked" && (
                  <div style={{ textAlign: "center", padding: "18px 0" }}>
                    <div
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: "50%",
                        background: "#D1FAE5",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 12px",
                      }}
                    >
                      <Icon
                        name="checkCircle"
                        size={26}
                        style={{ color: "#10B981" }}
                        stroke={2.2}
                      />
                    </div>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#0F172A",
                        marginBottom: 4,
                      }}
                    >
                      Profile Linked
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "#64748B",
                        marginBottom: 18,
                      }}
                    >
                      Patient chart is ready for this consultation.
                    </div>
                    <button
                      onClick={onClose}
                      style={{
                        padding: "10px 28px",
                        borderRadius: 10,
                        background: "#0F1A2E",
                        color: "#fff",
                        border: "none",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Done
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      };

      Object.assign(window, { PatientProfileModal });

/* ─── block 11 ─── */

      // Detail Drawer — state-driven (New Request → Accepted → Pending → Scheduled)
      const { useState, useEffect, useReducer } = React;

      const DrawerSectionLabel = ({ icon, text }) => (
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            color: "#64748B",
            textTransform: "uppercase",
            letterSpacing: "1px",
            marginBottom: 10,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          <Icon name={icon} size={12} stroke={2} />
          <span>{text}</span>
        </div>
      );

      const useTweaks = () => {
        const [, force] = useReducer((x) => x + 1, 0);
        useEffect(() => {
          const h = () => force();
          window.addEventListener("__tweaks_changed", h);
          return () => window.removeEventListener("__tweaks_changed", h);
        }, []);
        return window.__TWEAKS || {};
      };

      const RequestDetailDrawer = ({
        request,
        onClose,
        onViewConsent,
        onUpdateStatus,
        onOpenChart,
      }) => {
        if (!request) return null;
        const tweaks = useTweaks();
        const isNewRequest = request.status === "New Request";
        const isAccepted = request.status === "Accepted";
        const isAwaitingConfirm = request.status === "Pending";
        const isScheduled = request.status === "Scheduled";

        const [showCancelConfirm, setShowCancelConfirm] = useState(false);

        // Inline assignment form (only used when status === Accepted)
        const [doctor, setDoctor] = useState(request.doctor || "");
        const [date, setDate] = useState(
          request.schedule ? request.schedule.split("|")[0].trim() : ""
        );
        const [time, setTime] = useState(
          request.schedule ? (request.schedule.split("|")[1] || "").trim() : ""
        );
        const [docOpen, setDocOpen] = useState(false);
        const canSchedule = doctor && date && time;

        const handleAssign = () => {
          if (!canSchedule) return;
          onUpdateStatus(request.id, "Pending", {
            doctor,
            schedule: `${date} | ${time}`,
          });
          onClose();
        };
        const handleCancel = () => {
          onUpdateStatus(request.id, "Declined");
          setShowCancelConfirm(false);
          onClose();
        };

        return (
          <div
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              width: 520,
              height: "100vh",
              background: "#fff",
              boxShadow: "-8px 0 30px rgba(0,0,0,0.12)",
              zIndex: 200,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: "16px 20px",
                borderBottom: "1px solid #E2E8F0",
                display: "flex",
                alignItems: "center",
                gap: 12,
                background: "#fff",
                flexShrink: 0,
              }}
            >
              <div
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                }}
              >
                {request.avatar}
              </div>
              <div style={{ flex: 1 }}>
                <div
                  style={{ fontSize: 15, fontWeight: 700, color: "#0F172A" }}
                >
                  {request.name}
                </div>
                <div style={{ fontSize: 11, color: "#64748B" }}>
                  {request.id} · {request.age} yrs · {request.sex}
                </div>
              </div>
              <StatusBadge status={request.status} size="lg" />
              <button
                onClick={onClose}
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
                <Icon name="x" size={15} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "20px" }}>
              {/* Patient info */}
              <DrawerSectionLabel
                icon="clipboard"
                text="PATIENT INFORMATION (FROM CONSENT FORM)"
              />
              <div
                style={{
                  background: "#F8FAFC",
                  borderRadius: 12,
                  padding: 16,
                  border: "1px solid #E2E8F0",
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px 20px",
                  }}
                >
                  {[
                    ["FULL NAME", request.name],
                    ["AGE / SEX", `${request.age} / ${request.sex}`],
                    ["BIRTHDAY", "Mar 15, 1992"],
                    ["PHILHEALTH NO.", "01-234567890-1"],
                    ["ADDRESS", "Brgy. San Isidro, Batangas City"],
                    ["CELLPHONE", "+63 917 123 4567"],
                    ["MESSENGER", "maria.santos.92"],
                    ["CONSENT TYPE", null],
                  ].map(([label, value], i) => (
                    <div key={i}>
                      <div
                        style={{
                          fontSize: 10,
                          color: "#64748B",
                          fontWeight: 600,
                          marginBottom: 3,
                          letterSpacing: "0.5px",
                        }}
                      >
                        {label}
                      </div>
                      {label === "CONSENT TYPE" ? (
                        <ConsentTag type={request.consentType} />
                      ) : (
                        <div
                          style={{
                            fontSize: 13,
                            color: "#0F172A",
                            fontWeight: 500,
                          }}
                        >
                          {value}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Reason */}
              <DrawerSectionLabel
                icon="clipboard"
                text="REASON FOR CONSULTATION"
              />
              <div
                style={{
                  background: "#FFFBEB",
                  borderRadius: 10,
                  padding: 14,
                  border: "1px solid #FEF3C7",
                  borderLeft: "3px solid #F59E0B",
                  fontSize: 13,
                  color: "#92400E",
                  fontWeight: 500,
                  lineHeight: 1.5,
                  marginBottom: 20,
                }}
              >
                {request.reason}
              </div>

              {/* Consent form */}
              <DrawerSectionLabel icon="file" text="SUBMITTED CONSENT FORM" />
              <div
                style={{
                  background: "#F8FAFC",
                  borderRadius: 12,
                  border: "1px solid #E2E8F0",
                  padding: "12px 16px",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 20,
                }}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: "#FEF2F2",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#DC2626",
                  }}
                >
                  <Icon name="filePdf" size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}
                  >
                    Teleconsultation Consent — {request.consentType}
                  </div>
                  <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                    Submitted {request.submitted}
                  </div>
                </div>
                <div
                  style={{
                    padding: "4px 10px",
                    borderRadius: 20,
                    background: "#D1FAE5",
                    border: "1px solid #A7F3D0",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#065F46",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Icon name="check" size={11} stroke={2.5} />{" "}
                  {tweaks.consentStatusLabel || "Signed"}
                </div>
                <button
                  onClick={onViewConsent}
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
                  <Icon name="eye" size={14} />
                </button>
              </div>

              {/* Assignment & Scheduling — varies by state */}
              {(isAccepted || isAwaitingConfirm || isScheduled) && (
                <>
                  <DrawerSectionLabel
                    icon="calendar"
                    text="ASSIGNMENT & SCHEDULING"
                  />

                  {isAccepted && (
                    <div
                      style={{
                        background: "#F8FAFC",
                        borderRadius: 12,
                        padding: 16,
                        border: "1px solid #E2E8F0",
                        marginBottom: 20,
                      }}
                    >
                      <div style={{ marginBottom: 12 }}>
                        <div
                          style={{
                            fontSize: 10,
                            color: "#64748B",
                            fontWeight: 600,
                            marginBottom: 5,
                            letterSpacing: "0.5px",
                          }}
                        >
                          ASSIGN DOCTOR
                        </div>
                        <div style={{ position: "relative" }}>
                          <div
                            onClick={() => setDocOpen((o) => !o)}
                            style={{
                              padding: "10px 12px",
                              borderRadius: 8,
                              border: "1px solid #E2E8F0",
                              background: "#fff",
                              fontSize: 13,
                              color: doctor ? "#0F172A" : "#64748B",
                              fontWeight: doctor ? 500 : 400,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              cursor: "pointer",
                            }}
                          >
                            {doctor || "Select a doctor…"}
                            <Icon
                              name="chevD"
                              size={14}
                              style={{ color: "#64748B" }}
                            />
                          </div>
                          {docOpen && (
                            <div
                              style={{
                                position: "absolute",
                                top: 44,
                                left: 0,
                                right: 0,
                                background: "#fff",
                                borderRadius: 8,
                                border: "1px solid #E2E8F0",
                                boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
                                zIndex: 10,
                                overflow: "hidden",
                              }}
                            >
                              {DOCTORS.map((d, i) => (
                                <div
                                  key={i}
                                  onClick={() => {
                                    setDoctor(d);
                                    setDocOpen(false);
                                  }}
                                  style={{
                                    padding: "9px 12px",
                                    fontSize: 13,
                                    cursor: "pointer",
                                    background:
                                      doctor === d ? "#F0F9FF" : "transparent",
                                    fontWeight: doctor === d ? 600 : 400,
                                    color: "#0F172A",
                                  }}
                                  onMouseEnter={(e) => {
                                    if (doctor !== d)
                                      e.currentTarget.style.background =
                                        "#F8FAFC";
                                  }}
                                  onMouseLeave={(e) => {
                                    if (doctor !== d)
                                      e.currentTarget.style.background =
                                        "transparent";
                                  }}
                                >
                                  {d}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div
                          style={{
                            fontSize: 10,
                            color: "#64748B",
                            fontWeight: 600,
                            marginBottom: 5,
                            letterSpacing: "0.5px",
                          }}
                        >
                          CONSULTATION DATE
                        </div>
                        <DatePicker
                          value={date}
                          onChange={setDate}
                          minDate={new Date(new Date().setHours(0, 0, 0, 0))}
                        />
                      </div>
                      <div>
                        <div
                          style={{
                            fontSize: 10,
                            color: "#64748B",
                            fontWeight: 600,
                            marginBottom: 5,
                            letterSpacing: "0.5px",
                          }}
                        >
                          CONSULTATION TIME
                        </div>
                        <TimePicker value={time} onChange={setTime} />
                      </div>
                    </div>
                  )}

                  {isAwaitingConfirm && (
                    <div
                      style={{
                        borderRadius: 12,
                        overflow: "hidden",
                        border: "1px solid #DDD6FE",
                        marginBottom: 20,
                      }}
                    >
                      <div style={{ background: "#F8FAFC", padding: 16 }}>
                        {[
                          ["ASSIGNED DOCTOR", request.doctor || "—"],
                          [
                            "CONSULTATION DATE",
                            request.schedule
                              ? request.schedule.split("|")[0].trim()
                              : "—",
                          ],
                          [
                            "CONSULTATION TIME",
                            request.schedule
                              ? (request.schedule.split("|")[1] || "").trim()
                              : "—",
                          ],
                        ].map(([label, value], i) => (
                          <div key={i} style={{ marginBottom: i < 2 ? 10 : 0 }}>
                            <div
                              style={{
                                fontSize: 10,
                                color: "#64748B",
                                fontWeight: 600,
                                marginBottom: 3,
                                letterSpacing: "0.5px",
                              }}
                            >
                              {label}
                            </div>
                            <div
                              style={{
                                padding: "8px 12px",
                                borderRadius: 8,
                                border: "1px solid #E2E8F0",
                                background: "#fff",
                                fontSize: 13,
                                color: "#0F172A",
                                fontWeight: 500,
                              }}
                            >
                              {value}
                            </div>
                          </div>
                        ))}
                      </div>
                      <div
                        style={{
                          padding: "12px 16px",
                          background: "#EDE9FE",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Icon
                          name="send"
                          size={14}
                          style={{ color: "#5B21B6" }}
                        />
                        <div
                          style={{
                            fontSize: 12,
                            color: "#5B21B6",
                            fontWeight: 500,
                          }}
                        >
                          Confirmation email sent — waiting for patient response
                        </div>
                      </div>
                    </div>
                  )}

                  {isScheduled && (
                    <div
                      style={{
                        borderRadius: 12,
                        overflow: "hidden",
                        border: "1px solid #A7F3D0",
                        marginBottom: 20,
                      }}
                    >
                      <div
                        style={{
                          padding: "16px 18px",
                          background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                          display: "flex",
                          alignItems: "center",
                          gap: 14,
                        }}
                      >
                        <div
                          style={{
                            width: 48,
                            height: 48,
                            borderRadius: 12,
                            background: "rgba(255,255,255,0.1)",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <div
                            style={{
                              fontSize: 16,
                              fontWeight: 800,
                              color: "#fff",
                              lineHeight: 1,
                            }}
                          >
                            {request.schedule
                              ? request.schedule
                                  .split("|")[0]
                                  .trim()
                                  .split(" ")[1]
                                  ?.replace(",", "")
                              : "—"}
                          </div>
                          <div
                            style={{
                              fontSize: 9,
                              fontWeight: 600,
                              color: "#60A5FA",
                              textTransform: "uppercase",
                            }}
                          >
                            {request.schedule
                              ? request.schedule
                                  .split("|")[0]
                                  .trim()
                                  .split(" ")[0]
                              : ""}
                          </div>
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 700,
                              color: "#fff",
                            }}
                          >
                            {request.schedule
                              ? (request.schedule.split("|")[1] || "").trim()
                              : "—"}
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: "#64748B",
                              marginTop: 2,
                            }}
                          >
                            {request.doctor}
                          </div>
                        </div>
                        <div
                          style={{
                            padding: "4px 10px",
                            borderRadius: 20,
                            background: "rgba(16,185,129,0.2)",
                            border: "1px solid rgba(16,185,129,0.3)",
                            fontSize: 10,
                            fontWeight: 600,
                            color: "#10B981",
                          }}
                        >
                          Confirmed
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Timeline */}
              {!isNewRequest && (
                <div>
                  <DrawerSectionLabel icon="history" text="ACTIVITY TIMELINE" />
                  <div style={{ position: "relative", paddingLeft: 24 }}>
                    <div
                      style={{
                        position: "absolute",
                        left: 7,
                        top: 4,
                        bottom: 4,
                        width: 2,
                        background: "#E2E8F0",
                      }}
                    />
                    {TIMELINE_EVENTS.map((e, i) => (
                      <div
                        key={i}
                        style={{
                          position: "relative",
                          marginBottom: 16,
                          paddingLeft: 12,
                        }}
                      >
                        <div
                          style={{
                            position: "absolute",
                            left: -20,
                            top: 2,
                            width: 16,
                            height: 16,
                            borderRadius: "50%",
                            background: i === 0 ? "#3B82F6" : "#E2E8F0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <div
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: i === 0 ? "#fff" : "#64748B",
                            }}
                          />
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 500,
                            color: "#0F172A",
                          }}
                        >
                          {e.event}
                        </div>
                        <div
                          style={{
                            fontSize: 10,
                            color: "#64748B",
                            marginTop: 2,
                          }}
                        >
                          {e.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer — varies by state */}
            {isNewRequest && (
              <div
                style={{
                  padding: "14px 20px",
                  borderTop: "1px solid #E2E8F0",
                  background: "#FAFBFC",
                  flexShrink: 0,
                  display: "flex",
                  gap: 10,
                }}
              >
                <button
                  onClick={() => onUpdateStatus(request.id, "Accepted")}
                  style={{
                    flex: 1,
                    padding: "11px 0",
                    borderRadius: 10,
                    background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                    color: "#fff",
                    border: "none",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="checkCircle" size={14} /> Accept
                </button>
                <button
                  onClick={() => setShowCancelConfirm(true)}
                  style={{
                    padding: "11px 20px",
                    borderRadius: 10,
                    background: "#fff",
                    color: "#DC2626",
                    border: "1px solid #FECACA",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="xCircle" size={14} /> Decline
                </button>
              </div>
            )}

            {isAccepted && (
              <div
                style={{
                  padding: "14px 20px",
                  borderTop: "1px solid #E2E8F0",
                  background: "#FAFBFC",
                  flexShrink: 0,
                }}
              >
                {!canSchedule && (
                  <div
                    style={{ fontSize: 11, color: "#F59E0B", marginBottom: 8 }}
                  >
                    ⚠ Assign a doctor, date, and time to proceed.
                  </div>
                )}
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    onClick={handleAssign}
                    disabled={!canSchedule}
                    style={{
                      flex: 1,
                      padding: "11px 0",
                      borderRadius: 10,
                      background: canSchedule
                        ? "linear-gradient(135deg,#0F1A2E,#1E3A5F)"
                        : "#E2E8F0",
                      color: canSchedule ? "#fff" : "#64748B",
                      border: "none",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: canSchedule ? "pointer" : "not-allowed",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                    }}
                  >
                    <Icon name="calendar" size={14} /> Assign &amp; Schedule
                  </button>
                  <button
                    onClick={() => setShowCancelConfirm(true)}
                    style={{
                      padding: "11px 20px",
                      borderRadius: 10,
                      background: "#fff",
                      color: "#DC2626",
                      border: "1px solid #FECACA",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Icon name="xCircle" size={14} /> Decline
                  </button>
                </div>
              </div>
            )}

            {isAwaitingConfirm && (
              <div
                style={{
                  padding: "14px 20px",
                  borderTop: "1px solid #E2E8F0",
                  background: "#FAFBFC",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    color: "#5B21B6",
                    marginBottom: 8,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Icon name="send" size={11} /> Waiting for patient to confirm
                  via email
                </div>
                <button
                  onClick={() => onUpdateStatus(request.id, "Scheduled")}
                  style={{
                    width: "100%",
                    padding: "11px 0",
                    borderRadius: 10,
                    background: "#5B21B6",
                    color: "#fff",
                    border: "none",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="checkCircle" size={14} /> Simulate Patient Confirm
                </button>
              </div>
            )}

            {isScheduled && (
              <div
                style={{
                  padding: "14px 20px",
                  borderTop: "1px solid #E2E8F0",
                  background: "#FAFBFC",
                  flexShrink: 0,
                  display: "flex",
                  gap: 10,
                }}
              >
                <button
                  onClick={onOpenChart}
                  style={{
                    flex: 1,
                    padding: "11px 0",
                    borderRadius: 10,
                    background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                    color: "#fff",
                    border: "none",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="video" size={14} /> Start Consultation
                </button>
                <button
                  onClick={() => setShowCancelConfirm(true)}
                  style={{
                    padding: "11px 20px",
                    borderRadius: 10,
                    background: "#fff",
                    color: "#DC2626",
                    border: "1px solid #FECACA",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="xCircle" size={14} /> Cancel
                </button>
              </div>
            )}

            {/* Cancel/Decline Confirmation Modal */}
            {showCancelConfirm &&
              (() => {
                const isDecline = isNewRequest || isAccepted;
                const title = isDecline
                  ? "Decline Request"
                  : "Cancel Consultation";
                const confirmLabel = isDecline ? "Yes, Decline" : "Yes, Cancel";
                const subInfo =
                  request.doctor && request.schedule
                    ? `${request.doctor} · ${request.schedule}`
                    : `${request.age} yrs · ${request.sex} · ${request.id}`;
                return (
                  <div
                    style={{
                      position: "fixed",
                      inset: 0,
                      background: "rgba(15,23,42,0.45)",
                      zIndex: 400,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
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
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <div
                          style={{
                            fontSize: 16,
                            fontWeight: 700,
                            color: "#fff",
                          }}
                        >
                          {title}
                        </div>
                        <button
                          onClick={() => setShowCancelConfirm(false)}
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            border: "none",
                            background: "rgba(255,255,255,0.15)",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                          }}
                        >
                          <Icon name="x" size={15} />
                        </button>
                      </div>
                      <div style={{ padding: "20px 24px" }}>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#64748B",
                            lineHeight: 1.6,
                            marginBottom: 16,
                          }}
                        >
                          Are you sure you want to{" "}
                          {isDecline ? "decline" : "cancel"}{" "}
                          <strong style={{ color: "#0F172A" }}>
                            {request.name}
                          </strong>
                          's teleconsultation? This action cannot be undone.
                        </div>
                        <div
                          style={{
                            padding: "10px 14px",
                            background: "#F8FAFC",
                            borderRadius: 10,
                            border: "1px solid #E2E8F0",
                            marginBottom: 16,
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          <div
                            style={{
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              background:
                                "linear-gradient(135deg,#0F1A2E,#334155)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 12,
                              fontWeight: 700,
                              color: "#fff",
                            }}
                          >
                            {request.avatar}
                          </div>
                          <div>
                            <div
                              style={{
                                fontSize: 13,
                                fontWeight: 600,
                                color: "#0F172A",
                              }}
                            >
                              {request.name}
                            </div>
                            <div style={{ fontSize: 11, color: "#64748B" }}>
                              {subInfo}
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            padding: "10px 14px",
                            background: "#FEF3C7",
                            borderRadius: 8,
                            border: "1px solid #FDE68A",
                            fontSize: 12,
                            color: "#92400E",
                          }}
                        >
                          The patient will be notified.
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "0 24px 20px",
                          display: "flex",
                          gap: 10,
                        }}
                      >
                        <button
                          onClick={() => setShowCancelConfirm(false)}
                          style={{
                            flex: 1,
                            padding: "11px 0",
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
                          onClick={handleCancel}
                          style={{
                            flex: 1,
                            padding: "11px 0",
                            borderRadius: 10,
                            background: "#DC2626",
                            color: "#fff",
                            border: "none",
                            fontSize: 13,
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            gap: 6,
                          }}
                        >
                          <Icon name="xCircle" size={14} /> {confirmLabel}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()}
          </div>
        );
      };

      Object.assign(window, { RequestDetailDrawer });

/* ─── block 12 ─── */

      // Consent Form Modal
      const ConsentFormModal = ({ request, onClose }) => {
        if (!request) return null;
        const filename =
          request.consentType === "Dental"
            ? "Consent-Dental.pdf"
            : request.consentType === "Nutrition"
            ? "Consent-Nutrition.pdf"
            : "Consent-Standard.pdf";

        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.6)",
              zIndex: 300,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 640,
                maxHeight: "92vh",
                background: "#fff",
                borderRadius: 16,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              {/* Header */}
              <div
                style={{
                  padding: "14px 20px",
                  borderBottom: "1px solid #E2E8F0",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "#F8FAFC",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: "#FEF2F2",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#DC2626",
                  }}
                >
                  <Icon name="filePdf" size={16} />
                </div>
                <div style={{ flex: 1 }}>
                  <div
                    style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}
                  >
                    {filename}
                  </div>
                  <div style={{ fontSize: 11, color: "#64748B" }}>
                    {request.name} · Submitted {request.submitted}
                  </div>
                </div>
                <div
                  style={{
                    padding: "4px 10px",
                    borderRadius: 6,
                    background: "#D1FAE5",
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#065F46",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Icon name="check" size={11} stroke={2.5} /> Signed &amp;
                  Submitted
                </div>
                <button
                  style={{
                    padding: "6px 12px",
                    borderRadius: 6,
                    background: "#fff",
                    color: "#64748B",
                    border: "1px solid #E2E8F0",
                    fontSize: 11,
                    fontWeight: 500,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Icon name="download" size={12} /> Download PDF
                </button>
                <button
                  onClick={onClose}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 6,
                    border: "1px solid #E2E8F0",
                    background: "#fff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748B",
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>

              {/* Body */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "24px",
                  background: "#F1F5F9",
                }}
              >
                <div
                  style={{
                    background: "#fff",
                    borderRadius: 12,
                    border: "1px solid #E2E8F0",
                    padding: "28px 36px",
                  }}
                >
                  <div
                    style={{
                      textAlign: "center",
                      paddingBottom: 16,
                      borderBottom: "2px solid #0F172A",
                    }}
                  >
                    <div style={{ fontSize: 11, color: "#64748B" }}>
                      Republic of the Philippines
                    </div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>
                      Province of Quezon
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 800,
                        color: "#0F172A",
                        letterSpacing: "1px",
                        marginTop: 8,
                      }}
                    >
                      PROVINCIAL HEALTH OFFICE
                    </div>
                    <div
                      style={{
                        marginTop: 10,
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#0F172A",
                      }}
                    >
                      Form 1
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        fontStyle: "italic",
                        color: "#475569",
                        marginTop: 3,
                      }}
                    >
                      Form para sa Pagpayag o Pagbibigay-pahintulot ng Pasyente
                      sa Teleconsultation
                    </div>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: "14px 24px",
                      marginTop: 20,
                    }}
                  >
                    {[
                      ["PANGALAN NG PASYENTE", request.name],
                      ["EDAD", request.age],
                      ["KASARIAN", request.sex],
                      ["KAARAWAN (MM/DD/YYYY)", "03/15/1992"],
                      ["NUMERO NG CELLPHONE", "+63 917 123 4567"],
                      ["TIRAHAN", "123 Sampaguita St."],
                      ["BARANGAY", "San Isidro"],
                      ["BAYAN", "Batangas City"],
                      ["MESSENGER NAME", "maria.santos.92"],
                      ["MEDICAL RECORD NO", "N/A"],
                    ].map(([l, v], i) => (
                      <div key={i}>
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#64748B",
                            letterSpacing: "0.5px",
                            marginBottom: 4,
                          }}
                        >
                          {l}
                        </div>
                        <div
                          style={{
                            fontSize: 13,
                            color: "#0F172A",
                            fontWeight: 500,
                            padding: "6px 0",
                            borderBottom: "1px solid #E2E8F0",
                          }}
                        >
                          {v}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div style={{ marginTop: 20 }}>
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#64748B",
                        letterSpacing: "0.5px",
                        marginBottom: 4,
                      }}
                    >
                      DAHILAN NG PAGKONSULTA
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "#92400E",
                        fontWeight: 500,
                        padding: "8px 12px",
                        background: "#FFFBEB",
                        borderRadius: 6,
                        border: "1px solid #FEF3C7",
                      }}
                    >
                      {request.reason}
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: "#475569",
                      lineHeight: 1.65,
                      marginTop: 18,
                      textAlign: "justify",
                    }}
                  >
                    Ang Teleconsultation ng Quezon – Health Navigation and
                    Referral Unit (HNRU) ay ang paggamit ng cellphone, tablet, o
                    iba pang gadget kung saan bilang pasyente, ako ay mabibigyan
                    ng kakayahan upang makipag-usap sa aking doktor. Sa paglahok
                    sa ganitong teleconsultation, tinatanggap at kinikilala ko
                    na may nabubuong isang kasunduang doktor-pasyente
                    (doctor-patient relationship) na ako mismo ang humiling.
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#0F172A",
                        marginBottom: 4,
                      }}
                    >
                      Mga katangian ng Teleconsultation:
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#475569",
                        lineHeight: 1.6,
                      }}
                    >
                      Ipinaliwanag sa akin ng HNRU na gagamit ng teknolohiya ng
                      video conferencing (Zoom, MS Teams, o Google Meet) o tawag
                      sa telepono/cellphone para isagawa ang teleconsultation.
                    </div>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#0F172A",
                        marginBottom: 4,
                      }}
                    >
                      Mga Posibleng Panganib:
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#475569",
                        lineHeight: 1.6,
                        textAlign: "justify",
                      }}
                    >
                      Nauunawaan ko ang mga posibleng panganib sa paggamit ng
                      teknolohiyang ito, kasama ang problemang teknikal,
                      pagka-istorbo, hindi magandang paghatid ng imahe, kawalan
                      ng access sa pisikal na kopya ng medical records, o hindi
                      pinahintulutang access na magiging dahilan ng breach ng
                      data privacy.
                    </div>
                  </div>

                  {/* Checkboxes */}
                  <div
                    style={{
                      marginTop: 18,
                      padding: 14,
                      background: "#F0FDF4",
                      borderRadius: 10,
                      border: "1px solid #BBF7D0",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#065F46",
                        letterSpacing: "0.5px",
                        marginBottom: 10,
                      }}
                    >
                      PATIENT ACKNOWLEDGMENTS — ALL CHECKED
                    </div>
                    {[
                      "Nabasa ko ang form na ito at lubusang nauunawaan ang sinasabi rito.",
                      "Nabigyan ako ng pagkakataong magtanong at nasagot ang aking mga tanong.",
                      "Natalakay namin ito ng HNRU at naiintindihan ko ang mga panganib at benepisyo.",
                      "Naunawaan ko ang mga kondisyon na nangangailangan ng personal na ER visit.",
                      "Ang paglalagay ng aking pangalan dito ay nangangahulugan ng aking pagsang-ayon.",
                    ].map((t, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: 8,
                          marginBottom: i < 4 ? 8 : 0,
                        }}
                      >
                        <div
                          style={{
                            width: 17,
                            height: 17,
                            borderRadius: 4,
                            background: "#16A34A",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            marginTop: 1,
                          }}
                        >
                          <Icon
                            name="check"
                            size={11}
                            stroke={3}
                            style={{ color: "#fff" }}
                          />
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#0F172A",
                            lineHeight: 1.5,
                          }}
                        >
                          {t}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Signature */}
                  <div
                    style={{
                      borderTop: "2px solid #0F172A",
                      paddingTop: 16,
                      marginTop: 18,
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: "#64748B",
                          letterSpacing: "0.5px",
                          marginBottom: 2,
                        }}
                      >
                        PANGALAN NG LUMAGDA
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          color: "#0F172A",
                          fontWeight: 600,
                        }}
                      >
                        {request.name}
                      </div>
                      <div style={{ marginTop: 8 }}>
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: "#64748B",
                            letterSpacing: "0.5px",
                            marginBottom: 4,
                          }}
                        >
                          PIRMA / LAGDA NG PASYENTE
                        </div>
                        <div
                          style={{
                            padding: "8px 18px",
                            background: "#F8FAFC",
                            borderRadius: 8,
                            border: "1px solid #E2E8F0",
                            display: "inline-block",
                          }}
                        >
                          <div
                            style={{
                              fontFamily:
                                '"Brush Script MT", "Segoe Script", cursive',
                              fontSize: 22,
                              color: "#1E40AF",
                            }}
                          >
                            {request.name}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: "#64748B",
                          letterSpacing: "0.5px",
                          marginBottom: 2,
                        }}
                      >
                        PETSA
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#0F172A",
                          fontWeight: 500,
                        }}
                      >
                        {request.submitted.split("|")[0].trim()}
                      </div>
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: "#64748B",
                          letterSpacing: "0.5px",
                          marginTop: 8,
                          marginBottom: 2,
                        }}
                      >
                        ORAS
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: "#0F172A",
                          fontWeight: 500,
                        }}
                      >
                        {(request.submitted.split("|")[1] || "").trim()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      };

      Object.assign(window, { ConsentFormModal });

/* ─── block 13 ─── */

      // Patient Chart Modal
      const PatientChartModal = ({ request, onClose, onComplete }) => {
        const patient = request || {
          name: "Pedro Garcia",
          age: 71,
          sex: "Male",
          id: "TM-2026-0036",
          avatar: "PG",
        };

        const [rx, setRx] = React.useState([
          { drug: "", dose: "", freq: "", dur: "" },
        ]);
        const addRow = () =>
          setRx((r) => [...r, { drug: "", dose: "", freq: "", dur: "" }]);
        const update = (i, k, v) =>
          setRx((r) =>
            r.map((row, idx) => (idx === i ? { ...row, [k]: v } : row))
          );
        const remove = (i) => setRx((r) => r.filter((_, idx) => idx !== i));

        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              zIndex: 300,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 700,
                maxHeight: "92vh",
                background: "#fff",
                borderRadius: 16,
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div
                style={{
                  padding: "16px 22px",
                  borderBottom: "1px solid #E2E8F0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: "#0F1A2E",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Icon name="video" size={18} style={{ color: "#60A5FA" }} />
                  <span
                    style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}
                  >
                    Telemedicine Patient Chart
                  </span>
                </div>
                <button
                  onClick={onClose}
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    border: "1px solid rgba(255,255,255,0.15)",
                    background: "transparent",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#64748B",
                  }}
                >
                  <Icon name="x" size={14} />
                </button>
              </div>

              <div style={{ padding: 22, overflowY: "auto", flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 20,
                    padding: 12,
                    background: "#F8FAFC",
                    borderRadius: 10,
                    border: "1px solid #E2E8F0",
                  }}
                >
                  <div
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 700,
                      color: "#fff",
                    }}
                  >
                    {patient.avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#0F172A",
                      }}
                    >
                      {patient.name}
                    </div>
                    <div style={{ fontSize: 11, color: "#64748B" }}>
                      {patient.age} yrs · {patient.sex} · {patient.id}
                    </div>
                  </div>
                  <StatusBadge status="In Progress" />
                </div>

                {[
                  "Chief Complaint",
                  "History of Present Illness",
                  "Past Medical History",
                  "Physical Examination Findings (Remote)",
                  "Assessment / Diagnosis",
                  "Plan / Management",
                ].map((label, i) => (
                  <div key={i} style={{ marginBottom: 14 }}>
                    <label
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#64748B",
                        letterSpacing: "0.5px",
                        marginBottom: 6,
                        display: "block",
                      }}
                    >
                      {label.toUpperCase()}
                    </label>
                    <textarea
                      placeholder={`Enter ${label.toLowerCase()}…`}
                      style={{
                        width: "100%",
                        padding: 10,
                        borderRadius: 8,
                        border: "1px solid #E2E8F0",
                        fontSize: 13,
                        resize: "vertical",
                        minHeight: i === 0 ? 44 : 60,
                        background: "#FAFBFC",
                        outline: "none",
                      }}
                    />
                  </div>
                ))}

                <div style={{ marginBottom: 14 }}>
                  <label
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: "#64748B",
                      letterSpacing: "0.5px",
                      marginBottom: 8,
                      display: "block",
                    }}
                  >
                    PRESCRIPTION
                  </label>
                  <div
                    style={{
                      borderRadius: 10,
                      border: "1px solid #E2E8F0",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr 1fr 1fr 32px",
                        background: "#F1F5F9",
                        padding: "8px 12px",
                        fontSize: 10,
                        fontWeight: 700,
                        color: "#64748B",
                        letterSpacing: "0.5px",
                      }}
                    >
                      <span>MEDICATION</span>
                      <span>DOSAGE</span>
                      <span>FREQUENCY</span>
                      <span>DURATION</span>
                      <span></span>
                    </div>
                    {rx.map((row, i) => (
                      <div
                        key={i}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "2fr 1fr 1fr 1fr 32px",
                          padding: "6px 12px",
                          gap: 6,
                          borderTop: "1px solid #F1F5F9",
                          alignItems: "center",
                        }}
                      >
                        <input
                          value={row.drug}
                          onChange={(e) => update(i, "drug", e.target.value)}
                          placeholder="Medication…"
                          style={{
                            padding: "7px 9px",
                            border: "1px solid #E2E8F0",
                            borderRadius: 6,
                            fontSize: 12,
                            background: "#fff",
                            outline: "none",
                          }}
                        />
                        <input
                          value={row.dose}
                          onChange={(e) => update(i, "dose", e.target.value)}
                          placeholder="e.g. 500mg"
                          style={{
                            padding: "7px 9px",
                            border: "1px solid #E2E8F0",
                            borderRadius: 6,
                            fontSize: 12,
                            background: "#fff",
                            outline: "none",
                          }}
                        />
                        <input
                          value={row.freq}
                          onChange={(e) => update(i, "freq", e.target.value)}
                          placeholder="3x/day"
                          style={{
                            padding: "7px 9px",
                            border: "1px solid #E2E8F0",
                            borderRadius: 6,
                            fontSize: 12,
                            background: "#fff",
                            outline: "none",
                          }}
                        />
                        <input
                          value={row.dur}
                          onChange={(e) => update(i, "dur", e.target.value)}
                          placeholder="7 days"
                          style={{
                            padding: "7px 9px",
                            border: "1px solid #E2E8F0",
                            borderRadius: 6,
                            fontSize: 12,
                            background: "#fff",
                            outline: "none",
                          }}
                        />
                        <button
                          onClick={() => remove(i)}
                          style={{
                            width: 28,
                            height: 28,
                            background: "transparent",
                            border: "none",
                            cursor: "pointer",
                            color: "#64748B",
                          }}
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    ))}
                    <div
                      style={{
                        padding: "8px 12px",
                        borderTop: "1px solid #F1F5F9",
                      }}
                    >
                      <button
                        onClick={addRow}
                        style={{
                          fontSize: 12,
                          color: "#3B82F6",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: 600,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                        }}
                      >
                        <Icon name="plus" size={12} stroke={2.5} /> Add Row
                      </button>
                    </div>
                  </div>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <label
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      color: "#64748B",
                      letterSpacing: "0.5px",
                      marginBottom: 6,
                      display: "block",
                    }}
                  >
                    FOLLOW-UP INSTRUCTIONS
                  </label>
                  <textarea
                    placeholder="Enter follow-up instructions…"
                    style={{
                      width: "100%",
                      padding: 10,
                      borderRadius: 8,
                      border: "1px solid #E2E8F0",
                      fontSize: 13,
                      resize: "vertical",
                      minHeight: 56,
                      background: "#FAFBFC",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div
                style={{
                  padding: "14px 22px",
                  borderTop: "1px solid #E2E8F0",
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: 10,
                }}
              >
                <button
                  onClick={onClose}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 8,
                    border: "1px solid #E2E8F0",
                    background: "#fff",
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    color: "#64748B",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={onComplete}
                  style={{
                    padding: "10px 22px",
                    borderRadius: 8,
                    background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                    color: "#fff",
                    border: "none",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Icon name="checkCircle" size={14} /> Save &amp; Complete
                  Consultation
                </button>
              </div>
            </div>
          </div>
        );
      };

      Object.assign(window, { PatientChartModal });
