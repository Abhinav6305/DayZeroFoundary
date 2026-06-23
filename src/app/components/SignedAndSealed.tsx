import { motion, useReducedMotion } from "motion/react";
import { GuillocheBackground } from "./GuillocheBackground";
import { FileSignature, Users, LockKeyhole } from "lucide-react";

const GUARANTEES = [
  {
    icon: FileSignature,
    title: "Signed before a word is said.",
    body: "A legally binding Non-Disclosure Agreement (NDA) is executed before any detail of the idea is submitted. You do not commit to anything; we do.",
  },
  {
    icon: Users,
    title: "Seen only by the build team.",
    body: "No manager, no partner, no investor — only the engineers assigned to your project have access. The circle is small and documented.",
  },
  {
    icon: LockKeyhole,
    title: "Never reused, sold, or disclosed.",
    body: "Nothing about the idea, or about you, is ever disclosed to anyone — including your employer. You retain one hundred percent of the intellectual property.",
  },
];

export function SignedAndSealed() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="sealed"
      style={{
        background: "#131929",
        padding: "7rem 2rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <GuillocheBackground color="#F4EFE4" opacity={0.035} />

      <div
        style={{
          maxWidth: "1280px",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "5rem",
          alignItems: "center",
          position: "relative",
          zIndex: 1,
        }}
        className="sealed-grid"
      >
        {/* Left — headline */}
        <motion.div
          initial={prefersReduced ? {} : { opacity: 0, x: -24 }}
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
            Signed &amp; Sealed · Section II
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
            We sign before you say{" "}
            <em style={{ color: "#C9A24A", fontStyle: "italic" }}>a word.</em>
          </h2>
          <p
            style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: "1rem",
              fontWeight: 300,
              lineHeight: 1.75,
              color: "rgba(244,239,228,0.65)",
              maxWidth: "440px",
            }}
          >
            Disclosing an unbuilt idea carries real risk. We have structured the
            engagement so that the only party with any obligation, before you share
            anything, is us.
          </p>

          {/* Notary seal visual */}
          <motion.div
            initial={prefersReduced ? {} : { opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: "easeOut", delay: 0.2 }}
            style={{
              marginTop: "2.5rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "1rem",
              padding: "1rem 1.5rem",
              border: "1px solid rgba(168,130,44,0.35)",
              background: "rgba(168,130,44,0.06)",
            }}
          >
            <NotarySeal />
            <div>
              <div
                style={{
                  fontFamily: "'Playfair Display', serif",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  color: "#F4EFE4",
                  marginBottom: "0.15rem",
                }}
              >
                Non-Disclosure Agreement (NDA)
              </div>
              <div
                style={{
                  fontFamily: "'DM Sans', sans-serif",
                  fontSize: "0.65rem",
                  fontWeight: 300,
                  color: "rgba(244,239,228,0.55)",
                  letterSpacing: "0.08em",
                }}
              >
                Filed on record · Reference {new Date().getFullYear()}-DZF
              </div>
            </div>
          </motion.div>
        </motion.div>

        {/* Right — guarantees */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {GUARANTEES.map((g, i) => (
            <motion.div
              key={g.num}
              initial={prefersReduced ? {} : { opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.55, ease: "easeOut", delay: i * 0.1 }}
              style={{
                display: "flex",
                gap: "1.5rem",
                paddingBottom: "2rem",
                borderBottom:
                  i < GUARANTEES.length - 1
                    ? "1px solid rgba(244,239,228,0.08)"
                    : "none",
              }}
            >
              <div
                style={{
                  color: "#A8822C",
                  flexShrink: 0,
                  width: "2rem",
                  paddingTop: "0.1rem",
                }}
              >
                <g.icon size={22} strokeWidth={1.5} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "'Playfair Display', serif",
                    fontSize: "1.05rem",
                    fontWeight: 600,
                    color: "#F4EFE4",
                    marginBottom: "0.5rem",
                    lineHeight: 1.3,
                  }}
                >
                  {g.title}
                </div>
                <div
                  style={{
                    fontFamily: "'DM Sans', sans-serif",
                    fontSize: "0.9rem",
                    fontWeight: 300,
                    lineHeight: 1.7,
                    color: "rgba(244,239,228,0.6)",
                  }}
                >
                  {g.body}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .sealed-grid { grid-template-columns: 1fr !important; gap: 3rem !important; }
        }
      `}</style>
    </section>
  );
}

function NotarySeal() {
  const prefersReduced = useReducedMotion();
  return (
    <motion.svg
      width="52"
      height="52"
      viewBox="0 0 52 52"
      fill="none"
      initial={prefersReduced ? {} : { rotate: -45, scale: 0.8, opacity: 0 }}
      whileInView={{ rotate: 0, scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
    >
      <circle cx="26" cy="26" r="24" stroke="#A8822C" strokeWidth="1.5" />
      <circle cx="26" cy="26" r="18" stroke="#A8822C" strokeWidth="0.5" strokeDasharray="2 2" />
      <text x="26" y="23" textAnchor="middle" fill="#A8822C"
        style={{ fontFamily: "'DM Sans', sans-serif", fontSize: "5px", fontWeight: 600, letterSpacing: "0.25em" }}>
        NDA SIGNED
      </text>
      <text x="26" y="33" textAnchor="middle" fill="#C9A24A"
        style={{ fontFamily: "'Playfair Display', serif", fontSize: "10px", fontWeight: 700 }}>
        DZF
      </text>
    </motion.svg>
  );
}
