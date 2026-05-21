/* ═══════════════════════════════════════════════════════════════════════
   01-core.jsx — Design tokens, Icons, Status badges, Sidebar
   Source: babel block(s) [0, 1, 2, 3, 4]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 0 ─── */

      // Design tokens
      const T = {
        navy: "#0F172A",
        navy2: "#1E293B",
        pageBg: "#F1F5F9",
        border: "#E2E8F0",
        borderL: "#F1F5F9",
        text: "#0F172A",
        text2: "#475569",
        muted: "#94A3B8",
        blue: "#3B82F6",
        amber: "#F59E0B",
        orange: "#F97316",
        green: "#10B981",
        red: "#EF4444",
        font: "'DM Sans', system-ui, sans-serif",
      };
      Object.assign(window, { T });

/* ─── block 1 ─── */

      // Minimal inline SVG icons — stroke-based, 1.75 stroke, feather-ish style
      const Ic = {
        // generic wrapper
        _svg: (d, { size = 16, stroke = 1.75, fill = "none" } = {}) => (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={fill}
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {d}
          </svg>
        ),
      };

      const Icon = ({ name, size = 16, stroke = 1.75, style = {} }) => {
        const paths = {
          home: (
            <>
              <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z" />
            </>
          ),
          database: (
            <>
              <ellipse cx="12" cy="5" rx="8" ry="3" />
              <path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
              <path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
            </>
          ),
          users: (
            <>
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </>
          ),
          grid: (
            <>
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </>
          ),
          userCircle: (
            <>
              <circle cx="12" cy="12" r="9" />
              <circle cx="12" cy="10" r="3" />
              <path d="M6 19c1.5-3 4-4 6-4s4.5 1 6 4" />
            </>
          ),
          clipboard: (
            <>
              <rect x="6" y="4" width="12" height="17" rx="2" />
              <path d="M9 4h6v3H9z" fill="currentColor" stroke="none" />
              <path d="M9 11h6M9 15h4" />
            </>
          ),
          folder: (
            <>
              <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
            </>
          ),
          video: (
            <>
              <rect x="3" y="6" width="13" height="12" rx="2" />
              <path d="M16 10l5-3v10l-5-3z" />
            </>
          ),
          book: (
            <>
              <path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4V4z" />
              <path d="M18 20H8a4 4 0 0 0-4 4" />
            </>
          ),
          edit: (
            <>
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" />
            </>
          ),
          barChart: (
            <>
              <path d="M3 3v18h18" />
              <rect x="7" y="12" width="3" height="6" />
              <rect x="12" y="7" width="3" height="11" />
              <rect x="17" y="10" width="3" height="8" />
            </>
          ),
          settings: (
            <>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.36.14.68.36.94.64.26.28.47.62.57 1z" />
            </>
          ),
          search: (
            <>
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </>
          ),
          plus: (
            <>
              <path d="M12 5v14M5 12h14" />
            </>
          ),
          chevL: (
            <>
              <path d="m15 18-6-6 6-6" />
            </>
          ),
          chevR: (
            <>
              <path d="m9 18 6-6-6-6" />
            </>
          ),
          chevD: (
            <>
              <path d="m6 9 6 6 6-6" />
            </>
          ),
          calendar: (
            <>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 10h18" />
            </>
          ),
          clock: (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </>
          ),
          mapPin: (
            <>
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" />
              <circle cx="12" cy="10" r="3" />
            </>
          ),
          x: (
            <>
              <path d="M18 6 6 18M6 6l12 12" />
            </>
          ),
          more: (
            <>
              <circle
                cx="12"
                cy="5"
                r="1.2"
                fill="currentColor"
                stroke="none"
              />
              <circle
                cx="12"
                cy="12"
                r="1.2"
                fill="currentColor"
                stroke="none"
              />
              <circle
                cx="12"
                cy="19"
                r="1.2"
                fill="currentColor"
                stroke="none"
              />
            </>
          ),
          check: (
            <>
              <path d="M20 6 9 17l-5-5" />
            </>
          ),
          eye: (
            <>
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
              <circle cx="12" cy="12" r="3" />
            </>
          ),
          file: (
            <>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
            </>
          ),
          filePdf: (
            <>
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <path d="M14 2v6h6" />
              <path d="M8 15h1.5a1.5 1.5 0 1 1 0 3H8v-3zM8 15v5M13 15h2v5h-2zM13 17.5h1.5M17 15h3M17 15v5" />
            </>
          ),
          download: (
            <>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <path d="M7 10l5 5 5-5" />
              <path d="M12 15V3" />
            </>
          ),
          xCircle: (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="m15 9-6 6M9 9l6 6" />
            </>
          ),
          checkCircle: (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="m8 12 3 3 5-6" />
            </>
          ),
          stethoscope: (
            <>
              <path d="M6 3v5a4 4 0 0 0 8 0V3" />
              <path d="M10 12v3a5 5 0 0 0 10 0v-1" />
              <circle cx="20" cy="10" r="2" />
            </>
          ),
          pill: (
            <>
              <rect
                x="2"
                y="9"
                width="20"
                height="6"
                rx="3"
                transform="rotate(-45 12 12)"
              />
              <path d="M8.5 8.5l7 7" transform="rotate(-45 12 12)" />
            </>
          ),
          history: (
            <>
              <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
              <path d="M3 3v5h5" />
              <path d="M12 7v5l3 2" />
            </>
          ),
          send: (
            <>
              <path d="M22 2 11 13" />
              <path d="M22 2l-7 20-4-9-9-4 20-7z" />
            </>
          ),
          sparkle: (
            <>
              <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />
            </>
          ),
          trash: (
            <>
              <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M6 6l1 14a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-14" />
            </>
          ),
          rotate: (
            <>
              <path d="M23 4v6h-6" />
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
            </>
          ),
          mic: (
            <>
              <rect x="9" y="3" width="6" height="11" rx="3" />
              <path d="M5 11a7 7 0 0 0 14 0" />
              <path d="M12 18v3" />
            </>
          ),
          micOff: (
            <>
              <path d="M3 3l18 18" />
              <path d="M9 9v2a3 3 0 0 0 5.12 2.12" />
              <path d="M15 9.34V6a3 3 0 0 0-5.94-.6" />
              <path d="M19 11a7 7 0 0 1-.91 3.45" />
              <path d="M12 18v3" />
            </>
          ),
          videoOff: (
            <>
              <path d="M3 3l18 18" />
              <path d="M16 16v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2" />
              <path d="M22 8l-6 4 6 4V8z" />
            </>
          ),
          phoneOff: (
            <>
              <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12 12 0 0 0 3.78.61 2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A19 19 0 0 1 3 5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2 12 12 0 0 0 .61 3.78" />
              <path d="M22 2 2 22" />
            </>
          ),
          image: (
            <>
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <path d="m21 15-5-5L5 21" />
            </>
          ),
          user: (
            <>
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 4-7 8-7s8 3 8 7" />
            </>
          ),
          chevronLeft: (
            <>
              <path d="m15 18-6-6 6-6" />
            </>
          ),
          chevronRight: (
            <>
              <path d="m9 18 6-6-6-6" />
            </>
          ),
          chevronDown: (
            <>
              <path d="m6 9 6 6 6-6" />
            </>
          ),
          building: (
            <>
              <rect x="4" y="3" width="16" height="18" rx="2" />
              <path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3" />
            </>
          ),
          save: (
            <>
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <path d="M17 21v-8H7v8M7 3v5h8" />
            </>
          ),
          lock: (
            <>
              <rect x="4" y="11" width="16" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 8 0v4" />
            </>
          ),
          info: (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8h.01M11 12h1v5h1" />
            </>
          ),
          alertCircle: (
            <>
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v4M12 16h.01" />
            </>
          ),
          circle: (
            <>
              <circle cx="12" cy="12" r="9" />
            </>
          ),
        };
        return (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={style}
          >
            {paths[name]}
          </svg>
        );
      };

      Object.assign(window, { Icon });

/* ─── block 2 ─── */

      // Data + constants
      const STATUS_CONFIG = {
        "New Request": { bg: "#FEF3C7", text: "#92400E", border: "#FDE68A" },
        Accepted: { bg: "#DBEAFE", text: "#1E40AF", border: "#BFDBFE" },
        Declined: { bg: "#FEE2E2", text: "#991B1B", border: "#FECACA" },
        Pending: { bg: "#EDE9FE", text: "#5B21B6", border: "#DDD6FE" },
        Scheduled: { bg: "#FFEDD5", text: "#9A3412", border: "#FED7AA" },
        Completed: { bg: "#D1FAE5", text: "#065F46", border: "#A7F3D0" },
      };

      const CONSENT_TAG = {
        Standard: { bg: "#F0F9FF", text: "#0369A1", border: "#BAE6FD" },
        Dental: { bg: "#FFF7ED", text: "#C2410C", border: "#FED7AA" },
        Nutrition: { bg: "#F0FDF4", text: "#15803D", border: "#BBF7D0" },
      };

      const MOCK_REQUESTS = [
        {
          id: "TM-2026-0041",
          name: "Maria Santos",
          age: 34,
          sex: "Female",
          consentType: "Standard",
          reason: "Persistent headache and dizziness for 3 days",
          submitted: "Apr 17, 2026 | 9:15 AM",
          doctor: "Dr. Elena Cruz",
          schedule: "Apr 18, 2026 | 10:00 AM",
          status: "Pending",
          avatar: "MS",
        },
        {
          id: "TM-2026-0040",
          name: "Juan Dela Cruz",
          age: 58,
          sex: "Male",
          consentType: "Standard",
          reason: "Follow-up on hypertension medication",
          submitted: "Apr 17, 2026 | 8:42 AM",
          doctor: "Dr. Elena Cruz",
          schedule: "Apr 18, 2026 | 11:00 AM",
          status: "Pending",
          avatar: "JD",
        },
        {
          id: "TM-2026-0039",
          name: "Ana Reyes",
          age: 27,
          sex: "Female",
          consentType: "Dental",
          reason: "Toothache and swollen gums",
          submitted: "Apr 17, 2026 | 8:10 AM",
          doctor: null,
          schedule: null,
          status: "New Request",
          avatar: "AR",
        },
        {
          id: "TM-2026-0038",
          name: "Roberto Lim",
          age: 65,
          sex: "Male",
          consentType: "Nutrition",
          reason: "Dietary consultation for diabetes management",
          submitted: "Apr 16, 2026 | 3:30 PM",
          doctor: null,
          schedule: null,
          status: "New Request",
          avatar: "RL",
        },
        {
          id: "TM-2026-0037",
          name: "Carmen Villanueva",
          age: 42,
          sex: "Female",
          consentType: "Standard",
          reason: "Skin rash and itching on arms",
          submitted: "Apr 16, 2026 | 2:15 PM",
          doctor: null,
          schedule: null,
          status: "New Request",
          avatar: "CV",
        },
        {
          id: "TM-2026-0036",
          name: "Pedro Garcia",
          age: 71,
          sex: "Male",
          consentType: "Standard",
          reason: "Chest tightness and shortness of breath",
          submitted: "Apr 16, 2026 | 11:00 AM",
          doctor: "Dr. Ramon Aquino",
          schedule: "Apr 17, 2026 | 2:00 PM",
          status: "Scheduled",
          avatar: "PG",
        },
        {
          id: "TM-2026-0035",
          name: "Sofia Mendoza",
          age: 31,
          sex: "Female",
          consentType: "Standard",
          reason: "Recurring migraine episodes",
          submitted: "Apr 15, 2026 | 4:00 PM",
          doctor: "Dr. Elena Cruz",
          schedule: "Apr 16, 2026 | 9:00 AM",
          status: "Completed",
          avatar: "SM",
        },
        {
          id: "TM-2026-0034",
          name: "Ricardo Torres",
          age: 45,
          sex: "Male",
          consentType: "Dental",
          reason: "Severe tooth pain",
          submitted: "Apr 15, 2026 | 1:20 PM",
          doctor: null,
          schedule: null,
          status: "Declined",
          avatar: "RT",
        },
      ];

      const DOCTORS = [
        "Dr. Elena Cruz",
        "Dr. Ramon Aquino",
        "Dr. Patricia Lim",
        "Dr. Miguel Santos",
      ];

      const TIMELINE_EVENTS = [
        {
          time: "Apr 17, 2026 | 9:15 AM",
          event: "Consent form submitted by patient",
        },
        {
          time: "Apr 17, 2026 | 9:45 AM",
          event: "Request reviewed and accepted by Nurse Mark",
        },
        {
          time: "Apr 17, 2026 | 9:46 AM",
          event: "Assigned to Dr. Elena Cruz — Apr 18, 10:00 AM",
        },
        {
          time: "Apr 17, 2026 | 9:47 AM",
          event: "Confirmation email sent to patient",
        },
        {
          time: "Apr 17, 2026 | 9:47 AM",
          event: "Notification sent to Dr. Elena Cruz",
        },
      ];

      Object.assign(window, {
        STATUS_CONFIG,
        CONSENT_TAG,
        MOCK_REQUESTS,
        DOCTORS,
        TIMELINE_EVENTS,
      });

/* ─── block 3 ─── */

      // Shared small components
      const StatusBadge = ({ status, size = "sm" }) => {
        const c = STATUS_CONFIG[status] || STATUS_CONFIG.Pending;
        return (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              padding: size === "lg" ? "4px 12px" : "3px 10px",
              borderRadius: 20,
              fontSize: size === "lg" ? 12 : 11,
              fontWeight: 600,
              background: c.bg,
              color: c.text,
              border: `1px solid ${c.border}`,
              whiteSpace: "nowrap",
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: c.text,
                marginRight: 6,
                opacity: 0.8,
              }}
            />
            {status}
          </span>
        );
      };

      const ConsentTag = ({ type }) => {
        const c = CONSENT_TAG[type] || CONSENT_TAG.Standard;
        return (
          <span
            style={{
              display: "inline-flex",
              padding: "2px 8px",
              borderRadius: 5,
              fontSize: 10,
              fontWeight: 600,
              background: c.bg,
              color: c.text,
              border: `1px solid ${c.border}`,
            }}
          >
            {type}
          </span>
        );
      };

      Object.assign(window, { StatusBadge, ConsentTag });

/* ─── block 4 ─── */

      const Sidebar = ({ activeItem = "Telemedicine", onItemClick }) => {
        const [collapsed, setCollapsed] = React.useState(
          () => localStorage.getItem("bps.sidebarCollapsed") === "1"
        );
        const [hoverItem, setHoverItem] = React.useState(null);
        const [profileMenuOpen, setProfileMenuOpen] = React.useState(false);
        const profileRef = React.useRef(null);

        React.useEffect(() => {
          if (!profileMenuOpen) return;
          const onDocClick = (e) => {
            if (profileRef.current && !profileRef.current.contains(e.target))
              setProfileMenuOpen(false);
          };
          document.addEventListener("mousedown", onDocClick);
          return () => document.removeEventListener("mousedown", onDocClick);
        }, [profileMenuOpen]);

        const toggle = () => {
          const next = !collapsed;
          setCollapsed(next);
          localStorage.setItem("bps.sidebarCollapsed", next ? "1" : "0");
          window.dispatchEvent(
            new CustomEvent("sidebar-toggled", { detail: { collapsed: next } })
          );
        };

        const sections = [
          {
            label: "MAIN",
            items: [
              { name: "Home", icon: "home" },
              { name: "Data Manager", icon: "database" },
              { name: "User Management", icon: "users" },
            ],
          },
          {
            label: "PROFILING",
            items: [
              { name: "Dashboard", icon: "grid" },
              { name: "Patient Profile", icon: "userCircle" },
              { name: "Visits", icon: "stethoscope" },
              { name: "Referrals", icon: "folder" },
            ],
          },
          {
            label: "CONSULTATION",
            items: [{ name: "Telemedicine", icon: "video", isNew: true }],
          },
          {
            label: "FHSIS",
            items: [
              { name: "Reference Library", icon: "book" },
              { name: "Data Entries", icon: "edit" },
              { name: "Reports", icon: "barChart" },
              { name: "System Settings", icon: "settings" },
            ],
          },
        ];

        const W = collapsed ? 72 : 240;

        return (
          <div
            style={{
              width: W,
              position: "fixed",
              left: 0,
              top: 0,
              bottom: 0,
              zIndex: 100,
              background: "linear-gradient(180deg, #0F1A2E 0%, #162036 100%)",
              display: "flex",
              flexDirection: "column",
              borderRadius: "0 22px 22px 0",
              boxShadow: "4px 0 24px rgba(8,15,30,0.25)",
              transition: "width 220ms cubic-bezier(0.4, 0, 0.2, 1)",
              overflow: "hidden",
            }}
          >
            {/* Logo */}
            <div
              style={{
                padding: collapsed ? "16px 0 12px" : "18px 16px 12px",
                display: "flex",
                justifyContent: collapsed ? "center" : "flex-start",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: "linear-gradient(135deg,#3B82F6,#1D4ED8)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    flexShrink: 0,
                  }}
                >
                  ◐
                </div>
                {!collapsed && (
                  <div style={{ lineHeight: 1.15 }}>
                    <div
                      style={{
                        fontSize: 9,
                        fontWeight: 700,
                        color: "#60A5FA",
                        letterSpacing: "1.5px",
                      }}
                    >
                      BIZBOX
                    </div>
                    <div
                      style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}
                    >
                      Health Information
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#3B82F6",
                      }}
                    >
                      Hub
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Nav */}
            <div
              className="sb-scroll"
              style={{
                flex: 1,
                overflowY: "auto",
                overflowX: "visible",
                padding: "8px 0",
                scrollbarWidth: "none",
              }}
            >
              {sections.map((section) => (
                <div key={section.label} style={{ marginBottom: 4 }}>
                  {!collapsed ? (
                    <div
                      style={{
                        padding: "12px 20px 6px",
                        fontSize: 10,
                        fontWeight: 700,
                        color:
                          section.label === "CONSULTATION"
                            ? "#60A5FA"
                            : "#475569",
                        letterSpacing: "1.5px",
                      }}
                    >
                      {section.label}
                      {section.label === "CONSULTATION" && (
                        <span
                          style={{
                            marginLeft: 6,
                            fontSize: 8,
                            background: "#3B82F6",
                            color: "#fff",
                            padding: "1px 6px",
                            borderRadius: 10,
                            fontWeight: 700,
                          }}
                        >
                          NEW
                        </span>
                      )}
                    </div>
                  ) : (
                    <div
                      style={{
                        height: 1,
                        margin: "10px 18px 6px",
                        background: "rgba(255,255,255,0.06)",
                      }}
                    />
                  )}
                  {section.items.map((item) => {
                    const active = activeItem === item.name;
                    const hovered = hoverItem === item.name;
                    return (
                      <div
                        key={item.name}
                        onClick={() => onItemClick && onItemClick(item.name)}
                        onMouseEnter={() =>
                          collapsed && setHoverItem(item.name)
                        }
                        onMouseLeave={() => collapsed && setHoverItem(null)}
                        title={collapsed ? item.name : undefined}
                        style={{
                          position: "relative",
                          display: "flex",
                          alignItems: "center",
                          gap: collapsed ? 0 : 10,
                          padding: collapsed ? "10px 0" : "9px 17px",
                          margin: "1px 8px",
                          borderRadius: 8,
                          cursor: "pointer",
                          background: active
                            ? "rgba(59,130,246,0.15)"
                            : "transparent",
                          borderLeft:
                            !collapsed && active
                              ? "3px solid #3B82F6"
                              : "3px solid transparent",
                          color: active ? "#fff" : "#64748B",
                          fontSize: 13,
                          fontWeight: active ? 600 : 500,
                          justifyContent: collapsed ? "center" : "flex-start",
                          transition: "background 140ms ease, color 140ms ease",
                        }}
                      >
                        <Icon
                          name={item.icon}
                          size={collapsed ? 18 : 16}
                          stroke={active ? 2.2 : 1.8}
                          style={{ color: active ? "#60A5FA" : "#64748B" }}
                        />
                        {!collapsed && <span>{item.name}</span>}
                        {!collapsed && item.isNew && !active && (
                          <div
                            style={{
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: "#3B82F6",
                              marginLeft: "auto",
                            }}
                          />
                        )}
                        {collapsed && item.isNew && (
                          <div
                            style={{
                              position: "absolute",
                              top: 6,
                              right: 10,
                              width: 6,
                              height: 6,
                              borderRadius: "50%",
                              background: "#3B82F6",
                            }}
                          />
                        )}
                        {/* Tooltip when collapsed */}
                        {collapsed && hovered && (
                          <div
                            style={{
                              position: "absolute",
                              left: "calc(100% + 10px)",
                              top: "50%",
                              transform: "translateY(-50%)",
                              background: "#0F1A2E",
                              color: "#fff",
                              padding: "7px 12px",
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 600,
                              whiteSpace: "nowrap",
                              zIndex: 200,
                              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
                              border: "1px solid rgba(255,255,255,0.08)",
                              pointerEvents: "none",
                            }}
                          >
                            {item.name}
                            <div
                              style={{
                                position: "absolute",
                                left: -4,
                                top: "50%",
                                transform: "translateY(-50%) rotate(45deg)",
                                width: 8,
                                height: 8,
                                background: "#0F1A2E",
                                borderLeft: "1px solid rgba(255,255,255,0.08)",
                                borderBottom:
                                  "1px solid rgba(255,255,255,0.08)",
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* User chip — pinned to bottom */}
            <div
              ref={profileRef}
              style={{
                position: "relative",
                padding: collapsed ? "10px 0" : "10px 10px",
                margin: collapsed ? "0 8px 8px" : "0 8px 8px",
                borderTop: "1px solid rgba(255,255,255,0.06)",
                display: "flex",
                alignItems: "center",
                gap: 10,
                justifyContent: collapsed ? "center" : "flex-start",
              }}
            >
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#F59E0B,#D97706)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  flexShrink: 0,
                }}
              >
                MV
              </div>
              {!collapsed && (
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 10,
                      color: "#64748B",
                      letterSpacing: "0.8px",
                      fontWeight: 600,
                    }}
                  >
                    NURSE
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#fff",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    Mark Vincent
                  </div>
                </div>
              )}
              {!collapsed && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setProfileMenuOpen((o) => !o);
                  }}
                  title="More options"
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: 6,
                    border: "none",
                    background: profileMenuOpen
                      ? "rgba(255,255,255,0.10)"
                      : "transparent",
                    color: "#94A3B8",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "background 120ms, color 120ms",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(255,255,255,0.10)";
                    e.currentTarget.style.color = "#fff";
                  }}
                  onMouseLeave={(e) => {
                    if (!profileMenuOpen) {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "#94A3B8";
                    }
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <circle cx="5" cy="12" r="1.6" />
                    <circle cx="12" cy="12" r="1.6" />
                    <circle cx="19" cy="12" r="1.6" />
                  </svg>
                </button>
              )}
              {profileMenuOpen && (
                <div
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 6px)",
                    right: collapsed ? "50%" : 12,
                    transform: collapsed ? "translateX(50%)" : "none",
                    minWidth: 170,
                    background: "#fff",
                    borderRadius: 10,
                    boxShadow:
                      "0 10px 28px rgba(0,0,0,0.28), 0 2px 6px rgba(0,0,0,0.18)",
                    border: "1px solid rgba(15,26,46,0.08)",
                    padding: 6,
                    zIndex: 300,
                    overflow: "hidden",
                  }}
                >
                  <button
                    onClick={() => {
                      setProfileMenuOpen(false);
                      window.dispatchEvent(new CustomEvent("app-logout"));
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "9px 12px",
                      borderRadius: 6,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      fontSize: 13,
                      fontWeight: 500,
                      color: "#0F1A2E",
                      transition: "background 120ms",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#F1F5F9")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Log out
                  </button>
                  {/* caret */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: -5,
                      right: collapsed ? "50%" : 22,
                      transform: collapsed
                        ? "translateX(50%) rotate(45deg)"
                        : "rotate(45deg)",
                      width: 10,
                      height: 10,
                      background: "#fff",
                      borderRight: "1px solid rgba(15,26,46,0.08)",
                      borderBottom: "1px solid rgba(15,26,46,0.08)",
                    }}
                  />
                </div>
              )}
            </div>

            {/* Collapse toggle — bottom of nav, above profile */}
            <div
              style={{
                padding: collapsed ? "8px 0 10px" : "8px 12px 10px",
                display: "flex",
                justifyContent: collapsed ? "center" : "flex-end",
              }}
            >
              <button
                onClick={toggle}
                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.10)",
                  color: "#94A3B8",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "background 140ms, color 140ms",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.14)";
                  e.currentTarget.style.color = "#fff";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.06)";
                  e.currentTarget.style.color = "#94A3B8";
                }}
              >
                <Icon
                  name={collapsed ? "chevronRight" : "chevronLeft"}
                  size={12}
                  stroke={2.6}
                />
              </button>
            </div>
          </div>
        );
      };

      // Hook for pages: gives current width & subscribes to changes
      window.useSidebarWidth = () => {
        const base = () =>
          (localStorage.getItem("bps.sidebarCollapsed") === "1" ? 72 : 240) +
          14;
        const [w, setW] = React.useState(base);
        React.useEffect(() => {
          const handler = (e) => setW((e.detail.collapsed ? 72 : 240) + 14);
          window.addEventListener("sidebar-toggled", handler);
          return () => window.removeEventListener("sidebar-toggled", handler);
        }, []);
        return w;
      };

      Object.assign(window, { Sidebar });
