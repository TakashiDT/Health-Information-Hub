/* ═══════════════════════════════════════════════════════════════════════
   04-user-management.jsx — User Management
   Source: babel block(s) [16, 17]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 16 ─── */

      // User Management modals: Add User, Edit User, Add User Group
      // Adapted from Figma /New-BPS/new-user-modal, /edit-user-modal, /new-user-groups-modal
      const { useState: useMState, useEffect: useMEffect } = React;

      // ─── Primitives ────────────────────────────────────────────────────

      const ModalBackdrop = ({ children, onClose }) => (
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
              padding: "24px",
            }}
          >
            <div style={{ pointerEvents: "auto" }}>{children}</div>
          </div>
          <style>{`
      @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
      @keyframes slideUp { from { opacity:0; transform: translateY(12px) scale(0.98) } to { opacity:1; transform: translateY(0) scale(1) } }
    `}</style>
        </>
      );

      const ModalShell = ({
        title,
        subtitle,
        width = 598,
        children,
        onClose,
        footer,
      }) => (
        <div
          style={{
            width,
            background: "#fff",
            borderRadius: 14,
            boxShadow:
              "0 24px 60px rgba(15,23,42,0.25), 0 2px 8px rgba(15,23,42,0.08)",
            display: "flex",
            flexDirection: "column",
            animation: "slideUp 220ms cubic-bezier(.2,.8,.2,1)",
            maxHeight: "calc(100vh - 48px)",
            overflow: "hidden",
            fontFamily: "'DM Sans', system-ui, sans-serif",
          }}
        >
          <div
            style={{
              padding: "22px 28px 18px",
              borderBottom: "1px solid #F1F5F9",
              display: "flex",
              alignItems: "flex-start",
              gap: 12,
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#0F172A",
                  letterSpacing: "-0.01em",
                }}
              >
                {title}
              </div>
              {subtitle && (
                <div style={{ fontSize: 12, color: "#64748B", marginTop: 4 }}>
                  {subtitle}
                </div>
              )}
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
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
          <div style={{ padding: "20px 28px", overflowY: "auto", flex: 1 }}>
            {children}
          </div>
          {footer && (
            <div
              style={{
                padding: "14px 28px 18px",
                borderTop: "1px solid #F1F5F9",
                display: "flex",
                gap: 10,
                justifyContent: "flex-end",
                background: "#FAFBFC",
              }}
            >
              {footer}
            </div>
          )}
        </div>
      );

      const SectionLabel = ({ children, style }) => (
        <div
          style={{
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "1px",
            color: "#64748B",
            textTransform: "uppercase",
            marginBottom: 12,
            ...style,
          }}
        >
          {children}
        </div>
      );

      const TextField = ({
        label,
        value,
        onChange,
        placeholder,
        type = "text",
        required,
        disabled,
        style,
      }) => {
        const [focused, setFocused] = useMState(false);
        const filled = value && value.length > 0;
        return (
          <div style={{ position: "relative", ...style }}>
            <input
              type={type}
              value={value || ""}
              disabled={disabled}
              onChange={(e) => onChange && onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={placeholder}
              style={{
                width: "100%",
                height: 44,
                padding: filled || focused ? "18px 14px 6px" : "0 14px",
                border: `1px solid ${
                  focused ? "#3B82F6" : filled ? "#CBD5E1" : "#E2E8F0"
                }`,
                borderRadius: 8,
                background: disabled ? "#F8FAFC" : "#fff",
                fontSize: 14,
                fontWeight: 500,
                color: "#0F172A",
                fontFamily: "inherit",
                outline: "none",
                transition: "all 160ms ease",
                boxShadow: focused ? "0 0 0 3px rgba(59,130,246,0.12)" : "none",
              }}
            />
            <label
              style={{
                position: "absolute",
                left: 14,
                pointerEvents: "none",
                top: filled || focused ? 6 : "50%",
                transform:
                  filled || focused ? "translateY(0)" : "translateY(-50%)",
                fontSize: filled || focused ? 10 : 13,
                fontWeight: filled || focused ? 600 : 500,
                letterSpacing: filled || focused ? "0.4px" : "0",
                textTransform: filled || focused ? "uppercase" : "none",
                color: focused ? "#3B82F6" : filled ? "#64748B" : "#64748B",
                transition: "all 160ms ease",
              }}
            >
              {label}
              {required && (
                <span style={{ color: "#EF4444", marginLeft: 2 }}>*</span>
              )}
            </label>
          </div>
        );
      };

      const Dropdown = ({
        label,
        value,
        onChange,
        options,
        placeholder,
        required,
      }) => {
        const [open, setOpen] = useMState(false);
        useMEffect(() => {
          if (!open) return;
          const h = () => setOpen(false);
          window.addEventListener("click", h);
          return () => window.removeEventListener("click", h);
        }, [open]);
        const selected = options.find((o) => o.value === value);
        const filled = !!selected;

        return (
          <div
            style={{ position: "relative" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              style={{
                width: "100%",
                height: 44,
                padding: filled ? "18px 36px 6px 14px" : "0 36px 0 14px",
                border: `1px solid ${
                  open ? "#3B82F6" : filled ? "#CBD5E1" : "#E2E8F0"
                }`,
                borderRadius: 8,
                background: "#fff",
                fontSize: 14,
                fontWeight: 500,
                color: filled ? "#0F172A" : "#64748B",
                fontFamily: "inherit",
                outline: "none",
                cursor: "pointer",
                textAlign: "left",
                boxShadow: open ? "0 0 0 3px rgba(59,130,246,0.12)" : "none",
                transition: "all 160ms ease",
              }}
            >
              {selected ? selected.label : placeholder || "\u00A0"}
            </button>
            <label
              style={{
                position: "absolute",
                left: 14,
                pointerEvents: "none",
                top: filled ? 6 : "50%",
                transform: filled ? "translateY(0)" : "translateY(-50%)",
                fontSize: filled ? 10 : 13,
                fontWeight: filled ? 600 : 500,
                letterSpacing: filled ? "0.4px" : "0",
                textTransform: filled ? "uppercase" : "none",
                color: open ? "#3B82F6" : filled ? "#64748B" : "#64748B",
                transition: "all 160ms ease",
              }}
            >
              {label}
              {required && (
                <span style={{ color: "#EF4444", marginLeft: 2 }}>*</span>
              )}
            </label>
            <div
              style={{
                position: "absolute",
                right: 14,
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
                color: "#64748B",
                transition: "transform 160ms ease",
                ...(open
                  ? { transform: "translateY(-50%) rotate(180deg)" }
                  : {}),
              }}
            >
              <Icon name="chevD" size={14} />
            </div>
            {open && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 4px)",
                  left: 0,
                  right: 0,
                  background: "#fff",
                  border: "1px solid #E2E8F0",
                  borderRadius: 10,
                  boxShadow: "0 8px 24px rgba(15,23,42,0.12)",
                  padding: 6,
                  zIndex: 10,
                  maxHeight: 220,
                  overflowY: "auto",
                }}
              >
                {options.map((opt) => (
                  <div
                    key={opt.value}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    style={{
                      padding: "9px 12px",
                      borderRadius: 6,
                      cursor: "pointer",
                      fontSize: 13,
                      color: "#0F172A",
                      background:
                        opt.value === value ? "#EFF6FF" : "transparent",
                      fontWeight: opt.value === value ? 600 : 500,
                    }}
                    onMouseEnter={(e) => {
                      if (opt.value !== value)
                        e.currentTarget.style.background = "#F8FAFC";
                    }}
                    onMouseLeave={(e) => {
                      if (opt.value !== value)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    {opt.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      };

      const PasswordField = ({ label, value, onChange }) => {
        const [show, setShow] = useMState(false);
        const [focused, setFocused] = useMState(false);
        const filled = value && value.length > 0;
        return (
          <div style={{ position: "relative" }}>
            <input
              type={show ? "text" : "password"}
              value={value || ""}
              onChange={(e) => onChange && onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              style={{
                width: "100%",
                height: 44,
                padding:
                  filled || focused ? "18px 40px 6px 14px" : "0 40px 0 14px",
                border: `1px solid ${
                  focused ? "#3B82F6" : filled ? "#CBD5E1" : "#E2E8F0"
                }`,
                borderRadius: 8,
                background: "#fff",
                fontSize: 14,
                fontWeight: 500,
                color: "#0F172A",
                fontFamily: "inherit",
                outline: "none",
                letterSpacing: show ? 0 : 2,
                boxShadow: focused ? "0 0 0 3px rgba(59,130,246,0.12)" : "none",
              }}
            />
            <label
              style={{
                position: "absolute",
                left: 14,
                pointerEvents: "none",
                top: filled || focused ? 6 : "50%",
                transform:
                  filled || focused ? "translateY(0)" : "translateY(-50%)",
                fontSize: filled || focused ? 10 : 13,
                fontWeight: filled || focused ? 600 : 500,
                letterSpacing: filled || focused ? "0.4px" : "0",
                textTransform: filled || focused ? "uppercase" : "none",
                color: focused ? "#3B82F6" : filled ? "#64748B" : "#64748B",
                transition: "all 160ms ease",
              }}
            >
              {label}
            </label>
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                width: 28,
                height: 28,
                border: "none",
                background: "transparent",
                cursor: "pointer",
                color: "#64748B",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: 6,
              }}
            >
              <Icon name="eye" size={15} />
            </button>
          </div>
        );
      };

      const BtnGhost = ({ children, onClick }) => (
        <button
          onClick={onClick}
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
          {children}
        </button>
      );

      const BtnPrimary = ({ children, onClick, disabled }) => (
        <button
          onClick={onClick}
          disabled={disabled}
          style={{
            padding: "10px 28px",
            borderRadius: 22,
            border: "none",
            background: disabled
              ? "#CBD5E1"
              : "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            cursor: disabled ? "not-allowed" : "pointer",
            fontFamily: "inherit",
            boxShadow: disabled ? "none" : "0 2px 8px rgba(15,26,46,0.25)",
            minWidth: 120,
          }}
        >
          {children}
        </button>
      );

      // ─── Shared option lists ───────────────────────────────────────────

      const USER_TYPE_OPTIONS = [
        { value: "Admin", label: "Admin" },
        { value: "Nurse", label: "Nurse" },
        { value: "Doctor", label: "Doctor" },
        { value: "BHW", label: "Barangay Health Worker" },
        { value: "Staff", label: "Staff" },
      ];

      const USER_GROUP_OPTIONS = [
        { value: "Barangay Sto. Nino", label: "Barangay Sto. Nino" },
        { value: "Barangay Poblacion", label: "Barangay Poblacion" },
        { value: "Barangay San Isidro", label: "Barangay San Isidro" },
        { value: "Rural Health Unit", label: "Rural Health Unit" },
      ];

      // ─── Add User Modal ────────────────────────────────────────────────

      const AddUserModal = ({ onClose, onSave }) => {
        const [f, setF] = useMState({
          lastName: "",
          firstName: "",
          middleName: "",
          suffix: "",
          email: "",
          userType: "",
          username: "",
          userGroup: "",
        });
        const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

        const canSave =
          f.lastName &&
          f.firstName &&
          f.email &&
          f.userType &&
          f.username &&
          f.userGroup;

        return (
          <ModalBackdrop onClose={onClose}>
            <ModalShell
              title="Add New User"
              subtitle="Add a new admin or user"
              width={598}
              onClose={onClose}
              footer={
                <>
                  <BtnGhost onClick={onClose}>Cancel</BtnGhost>
                  <BtnPrimary
                    disabled={!canSave}
                    onClick={() => onSave && onSave(f)}
                  >
                    Save
                  </BtnPrimary>
                </>
              }
            >
              <SectionLabel>Personal Information</SectionLabel>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginBottom: 22,
                }}
              >
                <TextField
                  label="Last Name"
                  required
                  value={f.lastName}
                  onChange={set("lastName")}
                />
                <TextField
                  label="First Name"
                  required
                  value={f.firstName}
                  onChange={set("firstName")}
                />
                <TextField
                  label="Middle Name"
                  value={f.middleName}
                  onChange={set("middleName")}
                />
                <TextField
                  label="Suffix"
                  value={f.suffix}
                  onChange={set("suffix")}
                />
              </div>

              <SectionLabel>Account Information</SectionLabel>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                }}
              >
                <TextField
                  label="Email Address"
                  required
                  value={f.email}
                  onChange={set("email")}
                  type="email"
                />
                <Dropdown
                  label="User Type"
                  required
                  value={f.userType}
                  onChange={set("userType")}
                  options={USER_TYPE_OPTIONS}
                  placeholder="Select role"
                />
                <TextField
                  label="Username"
                  required
                  value={f.username}
                  onChange={set("username")}
                />
                <Dropdown
                  label="User Group"
                  required
                  value={f.userGroup}
                  onChange={set("userGroup")}
                  options={USER_GROUP_OPTIONS}
                  placeholder="Select group"
                />
              </div>
            </ModalShell>
          </ModalBackdrop>
        );
      };

      // ─── Edit User Modal ───────────────────────────────────────────────

      const EditUserModal = ({ user, onClose, onSave, onResetPassword }) => {
        const [f, setF] = useMState({
          lastName: user.lastName || "",
          firstName: user.firstName || "",
          middleName: user.middleName || "",
          suffix: user.suffix || "",
          email: user.email || "",
          userType: user.userType || "",
          username: user.username || "",
          userGroup: user.userGroup || "",
          password: "••••••••",
        });
        const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

        const initials = (
          (user.firstName?.[0] || "") + (user.lastName?.[0] || "")
        ).toUpperCase();
        const fullName =
          [user.firstName, user.lastName].filter(Boolean).join(" ") || "User";

        return (
          <ModalBackdrop onClose={onClose}>
            <ModalShell
              title="Edit User"
              subtitle="Update user details and account credentials"
              width={620}
              onClose={onClose}
              footer={
                <>
                  <BtnGhost onClick={onClose}>Cancel</BtnGhost>
                  <BtnPrimary
                    onClick={() => onSave && onSave({ ...user, ...f })}
                  >
                    Save Changes
                  </BtnPrimary>
                </>
              }
            >
              {/* User card header */}
              <div
                style={{
                  background: "#F2F5FB",
                  border: "1px solid #E2E8F0",
                  borderRadius: 10,
                  padding: "12px 14px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  marginBottom: 24,
                }}
              >
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#F59E0B,#D97706)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#fff",
                    flexShrink: 0,
                  }}
                >
                  {initials || "U"}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: "#0F172A",
                      letterSpacing: "-0.005em",
                    }}
                  >
                    {fullName}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748B", marginTop: 2 }}>
                    {user.userType || "User"}{" "}
                    {user.userGroup && <>· {user.userGroup}</>}
                  </div>
                </div>
                <button
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    border: "none",
                    background: "linear-gradient(135deg,#FB7B5B,#F25E3D)",
                    color: "#fff",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 2px 6px rgba(242,94,61,0.3)",
                  }}
                  title="Change photo"
                >
                  <Icon name="edit" size={14} stroke={2.2} />
                </button>
              </div>

              <SectionLabel>Personal Information</SectionLabel>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 12,
                  marginBottom: 22,
                }}
              >
                <TextField
                  label="Last Name"
                  value={f.lastName}
                  onChange={set("lastName")}
                />
                <TextField
                  label="First Name"
                  value={f.firstName}
                  onChange={set("firstName")}
                />
                <TextField
                  label="Middle Name"
                  value={f.middleName}
                  onChange={set("middleName")}
                />
                <TextField
                  label="Suffix"
                  value={f.suffix}
                  onChange={set("suffix")}
                />
              </div>

              <SectionLabel>Account Information</SectionLabel>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 12,
                  marginBottom: 22,
                }}
              >
                <TextField
                  label="Email Address"
                  value={f.email}
                  onChange={set("email")}
                  type="email"
                />
                <Dropdown
                  label="User Type"
                  value={f.userType}
                  onChange={set("userType")}
                  options={USER_TYPE_OPTIONS}
                  placeholder="Select role"
                />
                <TextField
                  label="Username"
                  value={f.username}
                  onChange={set("username")}
                />
                <Dropdown
                  label="User Group"
                  value={f.userGroup}
                  onChange={set("userGroup")}
                  options={USER_GROUP_OPTIONS}
                  placeholder="Select group"
                />
              </div>

              <SectionLabel>Password</SectionLabel>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto",
                  gap: 12,
                  alignItems: "center",
                }}
              >
                <PasswordField
                  label="Current Password"
                  value={f.password}
                  onChange={set("password")}
                />
                <button
                  onClick={onResetPassword}
                  style={{
                    padding: "12px 20px",
                    height: 44,
                    borderRadius: 22,
                    border: "1px solid #E2E8F0",
                    background: "#fff",
                    color: "#0F172A",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "inherit",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    whiteSpace: "nowrap",
                  }}
                >
                  <Icon name="rotate" size={14} />
                  Reset to Default
                </button>
              </div>
            </ModalShell>
          </ModalBackdrop>
        );
      };

      // ─── Add User Group Modal ──────────────────────────────────────────

      const AddUserGroupModal = ({ onClose, onSave }) => {
        const [f, setF] = useMState({ code: "", name: "" });
        const canSave = f.code && f.name;
        return (
          <ModalBackdrop onClose={onClose}>
            <ModalShell
              title="Add New User Group"
              subtitle="Create a new group to organize users"
              width={560}
              onClose={onClose}
              footer={
                <>
                  <BtnGhost onClick={onClose}>Cancel</BtnGhost>
                  <BtnPrimary
                    disabled={!canSave}
                    onClick={() => onSave && onSave(f)}
                  >
                    Save
                  </BtnPrimary>
                </>
              }
            >
              <SectionLabel>General Information</SectionLabel>
              <div
                style={{ display: "flex", flexDirection: "column", gap: 12 }}
              >
                <TextField
                  label="Group Code"
                  required
                  value={f.code}
                  onChange={(v) =>
                    setF((p) => ({ ...p, code: v.toUpperCase() }))
                  }
                />
                <TextField
                  label="Group Name"
                  required
                  value={f.name}
                  onChange={(v) => setF((p) => ({ ...p, name: v }))}
                />
              </div>
              <div
                style={{
                  marginTop: 16,
                  padding: "12px 14px",
                  background: "#EFF6FF",
                  border: "1px solid #DBEAFE",
                  borderRadius: 8,
                  fontSize: 12,
                  color: "#1E40AF",
                  display: "flex",
                  gap: 10,
                }}
              >
                <Icon
                  name="sparkle"
                  size={14}
                  style={{ flexShrink: 0, marginTop: 1 }}
                />
                <span>
                  Groups let you bundle users by barangay, rural health unit, or
                  role cluster. Example code: <b>BRG-STN</b>.
                </span>
              </div>
            </ModalShell>
          </ModalBackdrop>
        );
      };

      Object.assign(window, { AddUserModal, EditUserModal, AddUserGroupModal });

/* ─── block 17 ─── */

      // User Management screen — Users + Groups tables
      const { useState: useUState, useMemo: useUMemo } = React;

      const MOCK_USERS = [
        {
          id: "u1",
          firstName: "Juan",
          lastName: "Dela Cruz",
          middleName: "Santos",
          suffix: "",
          email: "juan.delacruz@rhu.gov.ph",
          username: "jdelacruz",
          userType: "Nurse",
          userGroup: "Rural Health Unit",
          lastLogin: "Today · 08:12",
          status: "Active",
          color: "#F59E0B",
        },
        {
          id: "u2",
          firstName: "Maria",
          lastName: "Santos",
          middleName: "Reyes",
          suffix: "",
          email: "maria.santos@rhu.gov.ph",
          username: "msantos",
          userType: "Doctor",
          userGroup: "Rural Health Unit",
          lastLogin: "Today · 07:45",
          status: "Active",
          color: "#3B82F6",
        },
        {
          id: "u3",
          firstName: "Ana",
          lastName: "Reyes",
          middleName: "Cruz",
          suffix: "",
          email: "ana.reyes@barangay.gov.ph",
          username: "areyes",
          userType: "BHW",
          userGroup: "Barangay Sto. Nino",
          lastLogin: "Yesterday",
          status: "Active",
          color: "#10B981",
        },
        {
          id: "u4",
          firstName: "Pedro",
          lastName: "Bautista",
          middleName: "Lim",
          suffix: "Jr.",
          email: "pedro.bautista@rhu.gov.ph",
          username: "pbautista",
          userType: "Admin",
          userGroup: "Rural Health Unit",
          lastLogin: "2 days ago",
          status: "Active",
          color: "#8B5CF6",
        },
        {
          id: "u5",
          firstName: "Rosa",
          lastName: "Gonzales",
          middleName: "",
          suffix: "",
          email: "rosa.gonzales@barangay.gov.ph",
          username: "rgonzales",
          userType: "BHW",
          userGroup: "Barangay Poblacion",
          lastLogin: "1 week ago",
          status: "Inactive",
          color: "#EC4899",
        },
        {
          id: "u6",
          firstName: "Miguel",
          lastName: "Torres",
          middleName: "",
          suffix: "",
          email: "miguel.torres@rhu.gov.ph",
          username: "mtorres",
          userType: "Staff",
          userGroup: "Rural Health Unit",
          lastLogin: "Today · 09:02",
          status: "Active",
          color: "#F97316",
        },
      ];

      const MOCK_GROUPS = [
        { code: "RHU-001", name: "Rural Health Unit", members: 3 },
        { code: "BRG-STN", name: "Barangay Sto. Nino", members: 1 },
        { code: "BRG-POB", name: "Barangay Poblacion", members: 1 },
        { code: "BRG-SIS", name: "Barangay San Isidro", members: 0 },
      ];

      const TableHeader = ({ children, width, align = "left" }) => (
        <div
          style={{
            flex: width ? `0 0 ${width}px` : 1,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.8px",
            color: "#64748B",
            textTransform: "uppercase",
            textAlign: align,
          }}
        >
          {children}
        </div>
      );

      const Avatar = ({ user, size = 32 }) => {
        const initials = (
          (user.firstName?.[0] || "") + (user.lastName?.[0] || "")
        ).toUpperCase();
        return (
          <div
            style={{
              width: size,
              height: size,
              borderRadius: "50%",
              background: `linear-gradient(135deg, ${user.color}, ${user.color}BB)`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: size * 0.38,
              fontWeight: 700,
              color: "#fff",
              flexShrink: 0,
            }}
          >
            {initials || "U"}
          </div>
        );
      };

      const UserRow = ({ user, onEdit, onDelete }) => {
        const [menuOpen, setMenuOpen] = useUState(false);
        const [hover, setHover] = useUState(false);

        React.useEffect(() => {
          if (!menuOpen) return;
          const h = () => setMenuOpen(false);
          window.addEventListener("click", h);
          return () => window.removeEventListener("click", h);
        }, [menuOpen]);

        return (
          <div
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "14px 20px",
              background: hover ? "#FAFBFC" : "#fff",
              borderBottom: "1px solid #F1F5F9",
              transition: "background 120ms",
            }}
          >
            {/* Name + avatar */}
            <div
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                gap: 12,
                minWidth: 0,
              }}
            >
              <Avatar user={user} />
              <div style={{ minWidth: 0 }}>
                <div
                  style={{ fontSize: 13, fontWeight: 600, color: "#0F172A" }}
                >
                  {user.firstName}{" "}
                  {user.middleName && (
                    <span style={{ color: "#64748B", fontWeight: 500 }}>
                      {user.middleName[0]}.
                    </span>
                  )}{" "}
                  {user.lastName}
                  {user.suffix && <span>, {user.suffix}</span>}
                </div>
                <div style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}>
                  @{user.username}
                </div>
              </div>
            </div>
            {/* Email */}
            <div
              style={{
                flex: 1,
                fontSize: 12,
                color: "#475569",
                minWidth: 0,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user.email}
            </div>
            {/* User Type */}
            <div style={{ flex: "0 0 110px" }}>
              <span
                style={{
                  display: "inline-block",
                  padding: "3px 10px",
                  borderRadius: 12,
                  fontSize: 11,
                  fontWeight: 600,
                  background: "#EFF6FF",
                  color: "#1E40AF",
                  border: "1px solid #DBEAFE",
                }}
              >
                {user.userType}
              </span>
            </div>
            {/* Group */}
            <div style={{ flex: "0 0 180px", fontSize: 12, color: "#475569" }}>
              {user.userGroup}
            </div>
            {/* Last login */}
            <div style={{ flex: "0 0 140px", fontSize: 11, color: "#64748B" }}>
              {user.lastLogin}
            </div>
            {/* Status */}
            <div style={{ flex: "0 0 100px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "3px 10px",
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 600,
                  background: user.status === "Active" ? "#D1FAE5" : "#FEE2E2",
                  color: user.status === "Active" ? "#065F46" : "#991B1B",
                  border: `1px solid ${
                    user.status === "Active" ? "#A7F3D0" : "#FECACA"
                  }`,
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: "50%",
                    background:
                      user.status === "Active" ? "#10B981" : "#EF4444",
                    marginRight: 6,
                  }}
                />
                {user.status}
              </span>
            </div>
            {/* Actions */}
            <div
              style={{ flex: "0 0 40px", position: "relative" }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setMenuOpen((v) => !v)}
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 6,
                  border: "none",
                  background: menuOpen ? "#F1F5F9" : "transparent",
                  color: "#64748B",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="more" size={15} />
              </button>
              {menuOpen && (
                <div
                  style={{
                    position: "absolute",
                    top: 32,
                    right: 0,
                    minWidth: 160,
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderRadius: 10,
                    boxShadow: "0 8px 24px rgba(15,23,42,0.12)",
                    padding: 6,
                    zIndex: 20,
                  }}
                >
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onEdit(user);
                    }}
                    style={menuItemStyle}
                  >
                    <Icon name="edit" size={13} /> Edit User
                  </button>
                  <button
                    onClick={() => setMenuOpen(false)}
                    style={menuItemStyle}
                  >
                    <Icon name="rotate" size={13} /> Reset Password
                  </button>
                  <div
                    style={{
                      height: 1,
                      background: "#F1F5F9",
                      margin: "4px 0",
                    }}
                  />
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onDelete(user);
                    }}
                    style={{ ...menuItemStyle, color: "#DC2626" }}
                  >
                    <Icon name="trash" size={13} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      };

      const menuItemStyle = {
        width: "100%",
        padding: "8px 10px",
        borderRadius: 6,
        border: "none",
        background: "transparent",
        textAlign: "left",
        cursor: "pointer",
        fontSize: 12,
        color: "#0F172A",
        fontWeight: 500,
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontFamily: "inherit",
      };

      const GroupCard = ({ group, onEdit, onDelete }) => {
        const [hover, setHover] = useUState(false);
        return (
          <div
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
              padding: 16,
              background: "#fff",
              border: "1px solid #E2E8F0",
              borderRadius: 12,
              transition: "all 160ms",
              boxShadow: hover ? "0 4px 12px rgba(15,23,42,0.06)" : "none",
              transform: hover ? "translateY(-1px)" : "translateY(0)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <div
                style={{
                  padding: "3px 8px",
                  borderRadius: 4,
                  background: "#F1F5F9",
                  fontSize: 10,
                  fontWeight: 700,
                  color: "#475569",
                  letterSpacing: "0.5px",
                  fontFamily: "ui-monospace, monospace",
                }}
              >
                {group.code}
              </div>
              <button
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  border: "none",
                  background: "transparent",
                  color: "#64748B",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="more" size={14} />
              </button>
            </div>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                color: "#0F172A",
                marginBottom: 8,
              }}
            >
              {group.name}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: "#64748B",
              }}
            >
              <Icon name="users" size={12} />
              {group.members} {group.members === 1 ? "member" : "members"}
            </div>
          </div>
        );
      };

      const UserManagement = ({ onNavigate }) => {
        const [tab, setTab] = useUState("Users");
        const [users, setUsers] = useUState(MOCK_USERS);
        const [groups, setGroups] = useUState(MOCK_GROUPS);
        const [query, setQuery] = useUState("");
        const [filterType, setFilterType] = useUState("All");
        const [showAdd, setShowAdd] = useUState(false);
        const [showAddGroup, setShowAddGroup] = useUState(false);
        const [editing, setEditing] = useUState(null);
        const [toast, setToast] = useUState(null);

        const showToast = (msg, kind = "success") => {
          setToast({ msg, kind });
          setTimeout(() => setToast(null), 2200);
        };

        const filtered = useUMemo(() => {
          const q = query.trim().toLowerCase();
          return users.filter((u) => {
            if (filterType !== "All" && u.userType !== filterType) return false;
            if (!q) return true;
            return (
              u.firstName.toLowerCase().includes(q) ||
              u.lastName.toLowerCase().includes(q) ||
              u.email.toLowerCase().includes(q) ||
              u.username.toLowerCase().includes(q)
            );
          });
        }, [users, query, filterType]);

        const handleAddUser = (data) => {
          const palette = [
            "#F59E0B",
            "#3B82F6",
            "#10B981",
            "#8B5CF6",
            "#EC4899",
            "#F97316",
            "#06B6D4",
          ];
          setUsers((us) => [
            ...us,
            {
              id: "u" + (us.length + 1),
              ...data,
              lastLogin: "Never",
              status: "Active",
              color: palette[us.length % palette.length],
            },
          ]);
          setShowAdd(false);
          showToast(
            `${data.firstName} ${data.lastName} added as ${data.userType}`
          );
        };

        const handleSaveEdit = (updated) => {
          setUsers((us) => us.map((u) => (u.id === updated.id ? updated : u)));
          setEditing(null);
          showToast(`${updated.firstName} ${updated.lastName} updated`);
        };

        const handleDelete = (user) => {
          setUsers((us) => us.filter((u) => u.id !== user.id));
          showToast(`${user.firstName} ${user.lastName} removed`, "error");
        };

        const handleAddGroup = (data) => {
          setGroups((gs) => [...gs, { ...data, members: 0 }]);
          setShowAddGroup(false);
          showToast(`Group "${data.name}" created`);
        };

        const typeCounts = useUMemo(() => {
          const c = { All: users.length };
          for (const u of users) c[u.userType] = (c[u.userType] || 0) + 1;
          return c;
        }, [users]);

        return (
          <div
            style={{
              display: "flex",
              minHeight: "100vh",
              background: "linear-gradient(180deg, #0F1A2E 0%, #162036 100%)",
              fontFamily: "'DM Sans', system-ui, sans-serif",
            }}
          >
            <Sidebar activeItem="User Management" onItemClick={onNavigate} />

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
              {/* Top bar */}
              <div
                style={{
                  height: 60,
                  background: "#fff",
                  borderBottom: "1px solid #E2E8F0",
                  display: "flex",
                  alignItems: "center",
                  padding: "0 28px",
                  gap: 16,
                  position: "sticky",
                  top: 0,
                  zIndex: 40,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    maxWidth: 420,
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    background: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                    borderRadius: 8,
                    padding: "8px 12px",
                  }}
                >
                  <Icon name="search" size={15} style={{ color: "#64748B" }} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search users by name, email, or username…"
                    style={{
                      border: "none",
                      background: "transparent",
                      fontSize: 13,
                      flex: 1,
                      outline: "none",
                      color: "#0F172A",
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
                      <Icon name="x" size={13} />
                    </button>
                  )}
                </div>
                <div style={{ flex: 1 }} />
                <button
                  onClick={() =>
                    tab === "Users" ? setShowAdd(true) : setShowAddGroup(true)
                  }
                  style={{
                    padding: "8px 14px",
                    borderRadius: 8,
                    background: "linear-gradient(135deg,#0F1A2E,#1E3A5F)",
                    color: "#fff",
                    border: "none",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: "0 2px 6px rgba(15,26,46,0.2)",
                  }}
                >
                  <Icon name="plus" size={13} stroke={2.5} />
                  {tab === "Users" ? "Add User" : "Add Group"}
                </button>
              </div>

              {/* Content */}
              <div style={{ padding: "22px 28px", flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    justifyContent: "space-between",
                    marginBottom: 18,
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "#64748B",
                        fontWeight: 700,
                        letterSpacing: "1px",
                      }}
                    >
                      SETTINGS
                    </div>
                    <div
                      style={{
                        fontSize: 24,
                        fontWeight: 700,
                        color: "#0F172A",
                        marginTop: 4,
                      }}
                    >
                      User Management
                    </div>
                    <div
                      style={{ fontSize: 13, color: "#64748B", marginTop: 3 }}
                    >
                      Manage accounts, roles, and group assignments for your RHU
                      and barangay health workers
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <div
                      style={{
                        padding: "10px 16px",
                        background: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: 10,
                        minWidth: 96,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          color: "#64748B",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        TOTAL USERS
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: "#0F172A",
                          marginTop: 2,
                        }}
                      >
                        {users.length}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "10px 16px",
                        background: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: 10,
                        minWidth: 96,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          color: "#64748B",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        ACTIVE
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: "#10B981",
                          marginTop: 2,
                        }}
                      >
                        {users.filter((u) => u.status === "Active").length}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "10px 16px",
                        background: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: 10,
                        minWidth: 96,
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          color: "#64748B",
                          fontWeight: 600,
                          letterSpacing: "0.5px",
                        }}
                      >
                        GROUPS
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 700,
                          color: "#3B82F6",
                          marginTop: 2,
                        }}
                      >
                        {groups.length}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabs */}
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    background:
                      "linear-gradient(180deg, #0F1A2E 0%, #162036 100%)",
                    borderRadius: 999,
                    padding: 4,
                    gap: 0,
                    marginBottom: 18,
                    boxShadow: "0 1px 2px rgba(11,31,59,0.08)",
                  }}
                >
                  {[
                    { key: "Users", label: "Users" },
                    { key: "Groups", label: "User Groups" },
                  ].map((t) => {
                    const on = tab === t.key;
                    return (
                      <button
                        key={t.key}
                        onClick={() => setTab(t.key)}
                        style={{
                          minWidth: 92,
                          padding: "7px 16px",
                          border: "none",
                          cursor: "pointer",
                          background: on ? "#fff" : "transparent",
                          color: on ? "#0F1A2E" : "#fff",
                          fontSize: 12.5,
                          fontWeight: on ? 700 : 600,
                          fontFamily: "inherit",
                          borderRadius: 999,
                          transition: "background 140ms ease, color 140ms ease",
                        }}
                      >
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                {tab === "Users" ? (
                  <>
                    {/* Type filter chips */}
                    <div
                      style={{
                        display: "flex",
                        gap: 6,
                        marginBottom: 14,
                        flexWrap: "wrap",
                      }}
                    >
                      {["All", ...USER_TYPE_OPTIONS.map((o) => o.value)].map(
                        (t) => {
                          const on = filterType === t;
                          const count = typeCounts[t] || 0;
                          if (t !== "All" && count === 0) return null;
                          return (
                            <button
                              key={t}
                              onClick={() => setFilterType(t)}
                              style={{
                                padding: "6px 12px",
                                borderRadius: 20,
                                border: "none",
                                cursor: "pointer",
                                background: on ? "#0F172A" : "#fff",
                                color: on ? "#fff" : "#475569",
                                border: on
                                  ? "1px solid #0F172A"
                                  : "1px solid #E2E8F0",
                                fontSize: 12,
                                fontWeight: 600,
                                fontFamily: "inherit",
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                              }}
                            >
                              {t === "BHW"
                                ? "BHW"
                                : t === "All"
                                ? "All Users"
                                : t}
                              <span
                                style={{
                                  padding: "0 6px",
                                  borderRadius: 10,
                                  fontSize: 10,
                                  fontWeight: 700,
                                  background: on
                                    ? "rgba(255,255,255,0.2)"
                                    : "#F1F5F9",
                                  color: on ? "#fff" : "#475569",
                                }}
                              >
                                {count}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>

                    {/* Users table */}
                    <div
                      style={{
                        background: "#fff",
                        border: "1px solid #E2E8F0",
                        borderRadius: 12,
                        overflow: "hidden",
                      }}
                    >
                      {/* Header */}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 16,
                          padding: "12px 20px",
                          background: "#FAFBFC",
                          borderBottom: "1px solid #E2E8F0",
                        }}
                      >
                        <TableHeader>Name</TableHeader>
                        <TableHeader>Email</TableHeader>
                        <TableHeader width={110}>Role</TableHeader>
                        <TableHeader width={180}>Group</TableHeader>
                        <TableHeader width={140}>Last Login</TableHeader>
                        <TableHeader width={100}>Status</TableHeader>
                        <TableHeader width={40}>{""}</TableHeader>
                      </div>
                      {filtered.length === 0 ? (
                        <div
                          style={{
                            padding: 60,
                            textAlign: "center",
                            color: "#64748B",
                            fontSize: 13,
                          }}
                        >
                          No users match your filter.
                        </div>
                      ) : (
                        filtered.map((u) => (
                          <UserRow
                            key={u.id}
                            user={u}
                            onEdit={setEditing}
                            onDelete={handleDelete}
                          />
                        ))
                      )}
                    </div>
                  </>
                ) : (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(240px, 1fr))",
                      gap: 12,
                    }}
                  >
                    {groups.map((g) => (
                      <GroupCard key={g.code} group={g} />
                    ))}
                    {/* Add card */}
                    <button
                      onClick={() => setShowAddGroup(true)}
                      style={{
                        padding: 16,
                        background: "transparent",
                        border: "2px dashed #94A3B8",
                        borderRadius: 12,
                        cursor: "pointer",
                        color: "#64748B",
                        fontFamily: "inherit",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                        minHeight: 118,
                      }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 8,
                          background: "#F1F5F9",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon name="plus" size={16} stroke={2.2} />
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600 }}>
                        New Group
                      </div>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modals */}
            {showAdd && (
              <AddUserModal
                onClose={() => setShowAdd(false)}
                onSave={handleAddUser}
              />
            )}
            {editing && (
              <EditUserModal
                user={editing}
                onClose={() => setEditing(null)}
                onSave={handleSaveEdit}
                onResetPassword={() => showToast("Password reset to default")}
              />
            )}
            {showAddGroup && (
              <AddUserGroupModal
                onClose={() => setShowAddGroup(false)}
                onSave={handleAddGroup}
              />
            )}

            {/* Toast */}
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
                  zIndex: 500,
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

      Object.assign(window, { UserManagement });
