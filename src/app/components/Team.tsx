import { motion, useReducedMotion } from "motion/react";
import { GuillocheBackground } from "./GuillocheBackground";

const ATTRIBUTES = [
  {
    label: "Employed by you",
    desc: "For the duration of the build, we operate as your own team — not as a vendor, not as a consulting firm. The idea's success is ours to care about.",
  },
  {
    label: "No agency structure",
    desc: "There is no account manager between you and the engineers. You speak directly to the people building the product.",
  },
  {
    label: "No competing interests",
    desc: "We do not hold equity, we do not advise other founders, and we do not work on your competitors. Your engagement is exclusive to you.",
  },
  {
    label: "Verified by veterans",
    desc: "Senior engineers and product leaders — people who have built and shipped real products at scale — sit on every certification review.",
  },
];

export function Team() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      style={{
        background: "#0D1220",
        padding: "7rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <GuillocheBackground color="#F4EFE4" opacity={0.03} />

      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "5fr 7fr",
          gap: "5rem",
          alignItems: "start",
          position: "relative",
          zIndex: 1,
        }}
        className="team-grid"
      >
        {/* Left */}
        <motion.div
          initial={prefersReduced ? {} : { opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <div
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "0.6rem",
              fontWeight: 400,
              letterSpacing: "0.3em",
              textTransform: "uppercase",
              color: "#A8822C",
              marginBottom: "1.5rem",
            }}
          >
            The Build Team · Section VI
          </div>
          <h2
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "clamp(2rem, 3vw, 2.8rem)",
              fontWeight: 600,
              lineHeight: 1.15,
              color: "#F4EFE4",
              marginBottom: "1.5rem",
            }}
          >
            We are your employees{" "}
            <em style={{ color: "#C9A24A", fontStyle: "italic" }}>here.</em>
          </h2>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "1rem",
              fontWeight: 300,
              lineHeight: 1.75,
              color: "rgba(244,239,228,0.6)",
              marginBottom: "2rem",
            }}
          >
            The framing matters. A vendor sells you hours. An employee works toward
            your outcome. We operate as the latter — on-call, discreet, and accountable
            to your success rather than to a statement of work.
          </p>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "1rem",
              fontWeight: 300,
              lineHeight: 1.75,
              color: "rgba(244,239,228,0.6)",
            }}
          >
            This is the only arrangement under which we work. There are no other
            clients in the room when your project is on the table.
          </p>

          {/* Sig block */}
          <motion.div
            initial={prefersReduced ? {} : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.35 }}
            style={{
              marginTop: "2.5rem",
              paddingTop: "1.5rem",
              borderTop: "1px solid rgba(244,239,228,0.1)",
            }}
          >
            <div
              style={{
                fontFamily: "'Pinyon Script', cursive",
                fontSize: "1.8rem",
                color: "#F4EFE4",
                lineHeight: 1.1,
                marginBottom: "0.4rem",
              }}
            >
              Veixon Industries
            </div>
            <div
              style={{
                fontFamily: "'DM Sans', sans-serif",
                fontSize: "0.6rem",
                fontWeight: 400,
                letterSpacing: "0.2em",
                textTransform: "uppercase",
                color: "rgba(244,239,228,0.4)",
              }}
            >
              Founding Director · DayZeroFoundry
            </div>
          </motion.div>
        </motion.div>

        {/* Right — attributes */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0" }}>
          {ATTRIBUTES.map((a, i) => (
            <motion.div
              key={a.label}
              initial={prefersReduced ? {} : { opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease: "easeOut", delay: i * 0.1 }}
              style={{
                padding: "1.75rem 0",
                borderBottom: "1px solid rgba(244,239,228,0.07)",
                display: "flex",
                gap: "1.5rem",
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  border: "1px solid rgba(168,130,44,0.5)",
                  flexShrink: 0,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginTop: "2px",
                }}
              >
                <span
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    color: "#A8822C",
                  }}
                >
                  {["I", "II", "III", "IV"][i]}
                </span>
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "#F4EFE4",
                    marginBottom: "0.5rem",
                  }}
                >
                  {a.label}
                </div>
                <div
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.88rem",
                    fontWeight: 300,
                    lineHeight: 1.7,
                    color: "rgba(244,239,228,0.55)",
                  }}
                >
                  {a.desc}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .team-grid { grid-template-columns: 1fr !important; gap: 3rem !important; }
        }
      `}</style>
    </section>
  );
}
