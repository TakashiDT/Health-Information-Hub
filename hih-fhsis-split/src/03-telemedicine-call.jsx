/* ═══════════════════════════════════════════════════════════════════════
   03-telemedicine-call.jsx — VideoPanel + Consultation page
   Source: babel block(s) [14, 15]
   ═══════════════════════════════════════════════════════════════════════ */

/* ─── block 14 ─── */

      // VideoPanel — fixed-width 360px column with REAL getUserMedia
      const VideoPanel = ({ patient, doctor, onEndCall }) => {
        const videoRef = React.useRef(null);
        const streamRef = React.useRef(null);
        const [cameraOn, setCameraOn] = React.useState(true);
        const [micOn, setMicOn] = React.useState(true);
        const [cameraError, setCameraError] = React.useState(null);
        const [elapsed, setElapsed] = React.useState(0);

        // Acquire camera/mic on mount, release on unmount
        React.useEffect(() => {
          let cancelled = false;
          (async () => {
            try {
              const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true,
              });
              if (cancelled) {
                stream.getTracks().forEach((t) => t.stop());
                return;
              }
              streamRef.current = stream;
              if (videoRef.current) {
                videoRef.current.srcObject = stream;
              }
            } catch (err) {
              if (!cancelled)
                setCameraError(err.message || "Camera unavailable");
            }
          })();
          return () => {
            cancelled = true;
            if (streamRef.current) {
              streamRef.current.getTracks().forEach((t) => t.stop());
              streamRef.current = null;
            }
          };
        }, []);

        // Elapsed timer
        React.useEffect(() => {
          const id = setInterval(() => setElapsed((e) => e + 1), 1000);
          return () => clearInterval(id);
        }, []);

        const fmt = (s) =>
          `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(
            s % 60
          ).padStart(2, "0")}`;

        const toggleCamera = () => {
          if (!streamRef.current) return;
          streamRef.current.getVideoTracks().forEach((t) => {
            t.enabled = !t.enabled;
          });
          setCameraOn((c) => !c);
        };
        const toggleMic = () => {
          if (!streamRef.current) return;
          streamRef.current.getAudioTracks().forEach((t) => {
            t.enabled = !t.enabled;
          });
          setMicOn((m) => !m);
        };

        const ctrlBtn = (active, onClick, iconOn, iconOff) => (
          <button
            onClick={onClick}
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              border: "none",
              background: active ? "rgba(255,255,255,0.12)" : "#EF4444",
              color: "#fff",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Icon name={active ? iconOn : iconOff} size={17} />
          </button>
        );

        return (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              background: "#0F1A2E",
              height: "100%",
              overflow: "hidden",
            }}
          >
            {/* Patient (top) — calc height per spec */}
            <div
              style={{
                height: "calc(55% - 30px)",
                position: "relative",
                background: "#111827",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {/* Elapsed pill */}
              <div
                style={{
                  position: "absolute",
                  top: 10,
                  left: 10,
                  padding: "4px 10px",
                  borderRadius: 14,
                  background: "rgba(239,68,68,0.9)",
                  color: "#fff",
                  fontSize: 11,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  zIndex: 2,
                }}
              >
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#fff",
                    animation: "pulse 1s infinite",
                  }}
                />{" "}
                {fmt(elapsed)}
              </div>
              {/* Patient placeholder */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#94A3B8",
                  fontSize: 12,
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg,#1E293B,#334155)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#fff",
                  }}
                >
                  {patient.avatar}
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ color: "#fff", fontSize: 13, fontWeight: 600 }}>
                    {patient.name}
                  </div>
                  <div style={{ fontSize: 11, color: "#94A3B8", marginTop: 3 }}>
                    Waiting for patient to join…
                  </div>
                </div>
              </div>
            </div>

            {/* Doctor (middle) */}
            <div
              style={{
                height: "calc(45% - 30px)",
                position: "relative",
                background: "#1E293B",
                flexShrink: 0,
              }}
            >
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: cameraOn && !cameraError ? "block" : "none",
                }}
              />
              {(!cameraOn || cameraError) && (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#94A3B8",
                    gap: 8,
                  }}
                >
                  <Icon name="videoOff" size={26} />
                  <div style={{ fontSize: 11 }}>
                    {cameraError ? "Camera not available" : "Camera off"}
                  </div>
                </div>
              )}
              <div
                style={{
                  position: "absolute",
                  bottom: 8,
                  left: 10,
                  padding: "3px 8px",
                  borderRadius: 6,
                  background: "rgba(0,0,0,0.5)",
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 600,
                }}
              >
                You · {doctor || "Doctor"}
              </div>
            </div>

            {/* Controls bar */}
            <div
              style={{
                height: 60,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 10,
                background: "#0F1A2E",
                borderTop: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {ctrlBtn(micOn, toggleMic, "mic", "micOff")}
              {ctrlBtn(cameraOn, toggleCamera, "video", "videoOff")}
              <button
                onClick={onEndCall}
                style={{
                  width: 42,
                  height: 42,
                  borderRadius: "50%",
                  border: "none",
                  background: "#EF4444",
                  color: "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="phoneOff" size={17} />
              </button>
            </div>
          </div>
        );
      };

      Object.assign(window, { VideoPanel });

/* ─── block 15 ─── */

      // ConsultationPage — full-viewport teleconsultation: VideoPanel + Patient Chart
      const FormSection = ({ title, defaultOpen, children }) => {
        const [open, setOpen] = React.useState(!!defaultOpen);
        return (
          <div
            style={{
              background: "#fff",
              border: "1px solid #E2E8F0",
              borderRadius: 12,
              marginBottom: 12,
              overflow: "hidden",
            }}
          >
            <div
              onClick={() => setOpen((o) => !o)}
              style={{
                padding: "14px 18px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: open ? "#F8FAFC" : "#fff",
                borderBottom: open ? "1px solid #E2E8F0" : "none",
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 700, color: "#0F172A" }}>
                {title}
              </div>
              <Icon
                name="chevD"
                size={14}
                style={{
                  color: "#64748B",
                  transform: open ? "rotate(180deg)" : "none",
                  transition: "transform 0.15s",
                }}
              />
            </div>
            {open && <div style={{ padding: 18 }}>{children}</div>}
          </div>
        );
      };

      const Field = ({ label, required, children }) => (
        <div style={{ marginBottom: 12 }}>
          <div
            style={{
              fontSize: 10,
              color: "#64748B",
              fontWeight: 700,
              letterSpacing: "0.5px",
              marginBottom: 5,
              textTransform: "uppercase",
            }}
          >
            {label}
            {required && <span style={{ color: "#EF4444" }}> *</span>}
          </div>
          {children}
        </div>
      );

      const TextArea = ({ placeholder, rows = 2 }) => (
        <textarea
          placeholder={placeholder}
          rows={rows}
          style={{
            width: "100%",
            padding: "9px 11px",
            border: "1px solid #E2E8F0",
            borderRadius: 7,
            fontSize: 12,
            fontFamily: "inherit",
            resize: "vertical",
            outline: "none",
            background: "#FAFBFC",
          }}
        />
      );

      const TextInput = ({ placeholder, type = "text" }) => (
        <input
          type={type}
          placeholder={placeholder}
          style={{
            width: "100%",
            padding: "9px 11px",
            border: "1px solid #E2E8F0",
            borderRadius: 7,
            fontSize: 12,
            fontFamily: "inherit",
            outline: "none",
            background: "#FAFBFC",
          }}
        />
      );

      const CheckRemarkField = ({ label }) => {
        const [checked, setChecked] = React.useState(false);
        return (
          <div style={{ marginBottom: 8 }}>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 12,
                color: "#0F172A",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
              />
              {label}
            </label>
            {checked && (
              <div style={{ marginTop: 6 }}>
                <TextArea placeholder={`Remarks for ${label.toLowerCase()}…`} />
              </div>
            )}
          </div>
        );
      };

      const ConsultationPage = ({ request, onBack, onComplete }) => {
        const [videoCollapsed, setVideoCollapsed] = React.useState(false);

        return (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "#F1F5F9",
              display: "flex",
              flexDirection: "column",
              fontFamily: "'DM Sans', system-ui, sans-serif",
              zIndex: 100,
            }}
          >
            {/* Top bar */}
            <div
              style={{
                height: 52,
                background: "#0F1A2E",
                display: "flex",
                alignItems: "center",
                padding: "0 18px",
                gap: 12,
                color: "#fff",
                flexShrink: 0,
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <button
                onClick={onBack}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "transparent",
                  color: "#fff",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon name="chevronLeft" size={15} />
              </button>
              <Icon name="video" size={16} style={{ color: "#60A5FA" }} />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 13,
                  fontWeight: 600,
                }}
              >
                <span>Teleconsultation</span>
                <span style={{ color: "rgba(255,255,255,0.65)" }}>·</span>
                <span style={{ color: "#CBD5E1" }}>{request.id}</span>
                <span style={{ color: "rgba(255,255,255,0.65)" }}>·</span>
                <span>{request.name}</span>
                {request.doctor && (
                  <>
                    <span style={{ color: "rgba(255,255,255,0.65)" }}>·</span>
                    <span style={{ color: "#CBD5E1" }}>{request.doctor}</span>
                  </>
                )}
              </div>
              <div style={{ flex: 1 }} />
              <button
                onClick={() => setVideoCollapsed((v) => !v)}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "transparent",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Icon name={videoCollapsed ? "video" : "videoOff"} size={13} />
                {videoCollapsed ? "Show Video" : "Hide Video"}
              </button>
              <button
                onClick={onBack}
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border: "1px solid rgba(255,255,255,0.15)",
                  background: "transparent",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={onComplete}
                style={{
                  padding: "7px 16px",
                  borderRadius: 8,
                  border: "none",
                  background: "#10B981",
                  color: "#fff",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Icon name="checkCircle" size={13} /> Save &amp; Complete
              </button>
            </div>

            {/* Body — video left, chart right */}
            <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
              {!videoCollapsed && (
                <div style={{ width: 360, flexShrink: 0, height: "100%" }}>
                  <VideoPanel
                    patient={request}
                    doctor={request.doctor}
                    onEndCall={onBack}
                  />
                </div>
              )}

              <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px" }}>
                {/* Patient header */}
                <div
                  style={{
                    background: "#fff",
                    border: "1px solid #E2E8F0",
                    borderRadius: 12,
                    padding: 14,
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 14,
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
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 15,
                        fontWeight: 700,
                        color: "#0F172A",
                      }}
                    >
                      {request.name}
                    </div>
                    <div
                      style={{ fontSize: 11, color: "#64748B", marginTop: 2 }}
                    >
                      {request.age} yrs · {request.sex} · {request.id} ·{" "}
                      {request.doctor || "Unassigned"}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "4px 12px",
                      borderRadius: 20,
                      background: "#FEF3C7",
                      color: "#92400E",
                      fontSize: 11,
                      fontWeight: 600,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "#F59E0B",
                      }}
                    />{" "}
                    In Progress
                  </div>
                </div>

                <FormSection title="Clinical Assessment" defaultOpen>
                  <Field label="Chief Complaint" required>
                    <TextArea placeholder="Reason for visit…" />
                  </Field>
                  <Field label="History of Present Illness">
                    <TextArea
                      placeholder="Onset, duration, character…"
                      rows={3}
                    />
                  </Field>
                </FormSection>

                <FormSection title="Past Medical History">
                  {[
                    "Hypertension",
                    "Diabetes",
                    "Asthma",
                    "Heart Disease",
                    "Tuberculosis",
                    "Allergies",
                  ].map((c) => (
                    <CheckRemarkField key={c} label={c} />
                  ))}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginTop: 6,
                    }}
                  >
                    <input type="checkbox" />
                    <div
                      style={{
                        flex: 1,
                        display: "grid",
                        gridTemplateColumns: "2fr 1fr",
                        gap: 8,
                      }}
                    >
                      <input
                        placeholder="Operation / surgery details…"
                        style={{
                          padding: "8px 10px",
                          border: "1px solid #E2E8F0",
                          borderRadius: 7,
                          fontSize: 12,
                          fontFamily: "inherit",
                          outline: "none",
                        }}
                      />
                      <input
                        type="date"
                        style={{
                          padding: "8px 10px",
                          border: "1px solid #E2E8F0",
                          borderRadius: 7,
                          fontSize: 12,
                          fontFamily: "inherit",
                          outline: "none",
                        }}
                      />
                    </div>
                  </div>
                </FormSection>

                <FormSection title="Family Medical History">
                  {[
                    "Hypertension",
                    "Diabetes",
                    "Cancer",
                    "Stroke",
                    "Mental Illness",
                  ].map((c) => (
                    <CheckRemarkField key={c} label={c} />
                  ))}
                </FormSection>

                {request.sex === "Female" && (
                  <FormSection title="OB-GYN History">
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: 10,
                      }}
                    >
                      <Field label="LMP">
                        <TextInput type="date" />
                      </Field>
                      <Field label="Gravidity / Parity">
                        <TextInput placeholder="G_ P_" />
                      </Field>
                    </div>
                  </FormSection>
                )}

                <FormSection title="Sexual History">
                  <Field label="Notes">
                    <TextArea placeholder="Confidential remarks…" />
                  </Field>
                </FormSection>

                <FormSection title="Personal & Social History">
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                    }}
                  >
                    {[
                      "Smoking",
                      "Alcohol",
                      "Exercise",
                      "Diet",
                      "Occupation",
                      "Sleep",
                    ].map((l) => (
                      <Field key={l} label={l}>
                        <TextInput placeholder={l} />
                      </Field>
                    ))}
                  </div>
                </FormSection>

                <FormSection title="Review of Systems">
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 8,
                    }}
                  >
                    {[
                      "General",
                      "HEENT",
                      "Cardiovascular",
                      "Respiratory",
                      "GI",
                      "GU",
                      "Musculoskeletal",
                      "Neurologic",
                      "Skin",
                      "Psych",
                    ].map((l) => (
                      <CheckRemarkField key={l} label={l} />
                    ))}
                  </div>
                </FormSection>

                <FormSection title="Vital Signs">
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: 10,
                    }}
                  >
                    {[
                      ["BP", "mmHg"],
                      ["HR", "bpm"],
                      ["RR", "/min"],
                      ["Temp", "°C"],
                      ["SpO₂", "%"],
                      ["Weight", "kg"],
                      ["Height", "cm"],
                      ["BMI", ""],
                    ].map(([l, u]) => (
                      <Field key={l} label={`${l}${u ? ` (${u})` : ""}`}>
                        <TextInput placeholder={l} />
                      </Field>
                    ))}
                  </div>
                </FormSection>

                <FormSection title="Physical Examination">
                  {[
                    "General Survey",
                    "Skin",
                    "HEENT",
                    "Chest/Lungs",
                    "Heart",
                    "Abdomen",
                    "Extremities",
                    "Neuro",
                  ].map((l) => (
                    <Field key={l} label={l}>
                      <TextArea placeholder={`${l} findings…`} />
                    </Field>
                  ))}
                </FormSection>

                <FormSection title="PE Images">
                  <div
                    style={{
                      padding: "24px 16px",
                      textAlign: "center",
                      border: "2px dashed #94A3B8",
                      borderRadius: 10,
                      color: "#64748B",
                      fontSize: 12,
                    }}
                  >
                    <Icon
                      name="image"
                      size={22}
                      style={{
                        display: "block",
                        margin: "0 auto 6px",
                        color: "#64748B",
                      }}
                    />
                    Drag images here or click to upload
                  </div>
                </FormSection>

                <FormSection title="Lab / Imaging">
                  <Field label="Results / Notes">
                    <TextArea
                      placeholder="Lab values, imaging findings…"
                      rows={3}
                    />
                  </Field>
                </FormSection>

                <FormSection title="Assessment & Plan" defaultOpen>
                  <Field label="Assessment / Diagnosis" required>
                    <TextArea placeholder="Working diagnosis…" rows={2} />
                  </Field>
                  <Field label="Plan / Management" required>
                    <TextArea
                      placeholder="Medications, follow-up, advice…"
                      rows={3}
                    />
                  </Field>
                </FormSection>

                <div style={{ height: 24 }} />
              </div>
            </div>

            <style>{`
        @keyframes pulse { 0%,100% { opacity:1 } 50% { opacity:0.4 } }
      `}</style>
          </div>
        );
      };

      Object.assign(window, { ConsultationPage });
