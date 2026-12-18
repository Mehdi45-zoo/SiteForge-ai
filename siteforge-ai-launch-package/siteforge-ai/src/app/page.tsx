
"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUp,
  Sparkles,
  Layers3,
  Globe,
  LayoutTemplate,
  Monitor,
  Check,
  Menu,
  X
} from "lucide-react";

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const categories = [
    "Business website",
    "Portfolio",
    "Restaurant",
    "Landing page"
  ];

  const plans = [
    {
      name: "Free",
      price: "0",
      description: "Explore your creativity.",
      features: [
        "Website builder access",
        "Live website preview",
        "SiteForge branding"
      ]
    },
    {
      name: "Starter",
      price: "19.99",
      description: "Bring your business online.",
      features: [
        "Premium templates",
        "Monthly AI credits",
        "Custom domain",
        "Remove SiteForge branding"
      ]
    },
    {
      name: "Professional",
      price: "39.99",
      description: "More freedom to create.",
      features: [
        "Everything in Starter",
        "Additional AI credits",
        "Multiple websites",
        "Advanced customization"
      ]
    },
    {
      name: "Agency",
      price: "79.99",
      description: "Designed for growing teams.",
      features: [
        "Everything in Professional",
        "Higher AI limits",
        "Client management",
        "White-label websites"
      ]
    }
  ];

  return (
    <main className="forge-home">
      <nav className="forge-nav">
        <Link href="/" className="forge-logo">
          <Layers3 size={27} />
          siteforge<span>.</span>
        </Link>

        <div className="forge-nav-links">
          <a href="#explore">Explore</a>
          <a href="#how">How it works</a>
          <a href="#pricing">Pricing</a>
        </div>

        <div className="forge-nav-actions">
          <Link href="/login">Sign in</Link>
          <Link href="/signup" className="forge-white-btn">
            Get started <ArrowRight size={15} />
          </Link>
        </div>

        <button
          className="forge-menu-button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </nav>

      {menuOpen && (
        <div className="forge-mobile-menu">
          <a href="#explore" onClick={() => setMenuOpen(false)}>
            Explore
          </a>
          <a href="#pricing" onClick={() => setMenuOpen(false)}>
            Pricing
          </a>
          <Link href="/login">Sign in</Link>
          <Link href="/signup">Get started</Link>
        </div>
      )}

      <section className="forge-hero">
        <div className="forge-glow" />

        <div className="forge-orb">
          <Sparkles size={44} strokeWidth={1.4} />
        </div>

        <div className="forge-eyebrow">
          THE FUTURE OF WEBSITE CREATION
        </div>

        <h1>
          Your imagination.
          <br />
          <span>Now online.</span>
        </h1>

        <p className="forge-hero-description">
          Describe your vision. Create a beautiful website.
          <br />
          No coding. No complexity. Just possibilities.
        </p>

        <div className="forge-prompt">
          <textarea
            aria-label="Describe your website"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Build me a beautiful website for my business..."
          />

          <div className="forge-prompt-footer">
            <span className="forge-assistant-label">
              <Sparkles size={15} />
              Forge Studio
            </span>

            <Link
              href={
                "/signup?prompt=" +
                encodeURIComponent(prompt)
              }
              className="forge-primary-btn"
            >
              Create website <ArrowUp size={17} />
            </Link>
          </div>
        </div>

        <div className="forge-categories">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() =>
                setPrompt(
                  `Create a modern and professional ${category.toLowerCase()} for me.`
                )
              }
            >
              {category}
            </button>
          ))}
        </div>

        <p className="forge-small-text">
          Explore the builder for free.
          No credit card required.
        </p>
      </section>

      <section id="explore" className="forge-section">
        <div className="forge-eyebrow">
          ENDLESS POSSIBILITIES
        </div>

        <h2>Made for your next big idea.</h2>

        <p className="forge-section-description">
          Explore different creative directions for your website.
        </p>

        <div className="forge-showcase">

          <article className="forge-template">
            <div className="forge-template-preview architecture">
              <span>FORM & SPACE</span>
              <div className="architecture-art" />
              <h3>Spaces that inspire.</h3>
              <small>ARCHITECTURE & DESIGN</small>
            </div>
            <div className="forge-template-info">
              <div>
                <strong>Architecture</strong>
                <p>Minimal. Refined. Timeless.</p>
              </div>
              <ArrowRight size={18} />
            </div>
          </article>

          <article className="forge-template">
            <div className="forge-template-preview fashion">
              <span>MAISON.</span>
              <div className="fashion-art" />
              <h3>Beyond ordinary.</h3>
              <small>THE MODERN COLLECTION</small>
            </div>
            <div className="forge-template-info">
              <div>
                <strong>Fashion</strong>
                <p>Editorial and sophisticated.</p>
              </div>
              <ArrowRight size={18} />
            </div>
          </article>

          <article className="forge-template">
            <div className="forge-template-preview restaurant">
              <span>THE TABLE</span>
              <div className="restaurant-art" />
              <h3>Made to be savored.</h3>
              <small>AN EXCEPTIONAL EXPERIENCE</small>
            </div>
            <div className="forge-template-info">
              <div>
                <strong>Restaurant</strong>
                <p>Warm, elegant and inviting.</p>
              </div>
              <ArrowRight size={18} />
            </div>
          </article>

        </div>

        <p className="forge-small-text">
          Illustrative design concepts.
          Premium templates are in development.
        </p>
      </section>

      <section id="how" className="forge-section">
        <div className="forge-eyebrow">
          BUILT AROUND YOU
        </div>

        <h2>Creativity without complexity.</h2>

        <div className="forge-features">
          <article>
            <div className="forge-feature-icon">
              <Sparkles />
            </div>
            <h3>Describe your vision</h3>
            <p>
              Tell SiteForge about your business,
              your ideas and your preferred design.
            </p>
          </article>

          <article>
            <div className="forge-feature-icon">
              <LayoutTemplate />
            </div>
            <h3>Create and customize</h3>
            <p>
              Explore your website draft and refine
              its appearance in your creative workspace.
            </p>
          </article>

          <article>
            <div className="forge-feature-icon">
              <Monitor />
            </div>
            <h3>Preview your creation</h3>
            <p>
              See how your website looks on desktop
              and mobile before sharing your vision.
            </p>
          </article>
        </div>
      </section>

      <section id="pricing" className="forge-section">
        <div className="forge-eyebrow">
          SIMPLE, FLEXIBLE PRICING
        </div>

        <h2>Start free. Create more.</h2>

        <p className="forge-section-description">
          Proposed plans for every stage of your journey.
        </p>

        <div className="forge-pricing">
          {plans.map((plan) => (
            <article
              key={plan.name}
              className={
                "forge-plan " +
                (plan.name === "Professional"
                  ? "forge-plan-featured"
                  : "")
              }
            >
              <h3>{plan.name}</h3>
              <p>{plan.description}</p>

              <div className="forge-price">
                ${plan.price}
                <small>/mo</small>
              </div>

              <div className="forge-plan-features">
                {plan.features.map((feature) => (
                  <div key={feature}>
                    <Check size={15} />
                    {feature}
                  </div>
                ))}
              </div>

              <Link href="/signup" className="forge-plan-button">
                Explore builder
                <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>

        <p className="forge-small-text">
          Proposed pricing in CAD.
          Paid subscriptions and premium features
          are not available yet.
        </p>
      </section>

      <section className="forge-final">
        <Globe size={36} strokeWidth={1.4} />
        <h2>Every great website starts with an idea.</h2>
        <p>Make yours a reality.</p>

        <Link href="/signup" className="forge-primary-btn">
          Start creating <ArrowRight size={18} />
        </Link>
      </section>

      <footer className="forge-footer">
        <Link href="/" className="forge-logo">
          <Layers3 size={22} />
          siteforge<span>.</span>
        </Link>

        <span>
          © {new Date().getFullYear()} SiteForge AI
        </span>

        <Link href="/login">Sign in</Link>
      </footer>

      <style>{`
        .forge-home {
          background: #09090b;
          color: #fafafa;
          min-height: 100vh;
          font-family: "DM Sans", Arial, sans-serif;
          overflow: hidden;
          color-scheme: dark;
        }

        .forge-home h1,
        .forge-home h2,
        .forge-home h3 {
          font-family: "Manrope", Arial, sans-serif;
        }

        .forge-home a {
          text-decoration: none;
        }

        .forge-nav {
          max-width: 1320px;
          margin: auto;
          height: 88px;
          padding: 0 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid #ffffff0b;
        }

        .forge-logo {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          font-size: 25px;
          font-weight: 800;
          letter-spacing: -1.5px;
          color: #fafafa;
        }

        .forge-logo svg,
        .forge-logo span {
          color: #a78bfa;
        }

        .forge-nav-links,
        .forge-nav-actions {
          display: flex;
          align-items: center;
          gap: 30px;
          font-size: 13px;
          color: #a1a1aa;
        }

        .forge-nav a:hover {
          color: white;
        }

        .forge-white-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 18px;
          background: #fafafa;
          color: #09090b !important;
          border-radius: 9px;
          font-weight: 700;
        }

        .forge-hero {
          position: relative;
          isolation: isolate;
          text-align: center;
          padding: 90px 24px 100px;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .forge-glow {
          position: absolute;
          z-index: -1;
          width: 900px;
          max-width: 150vw;
          height: 550px;
          top: -180px;
          left: 50%;
          transform: translateX(-50%);
          background: radial-gradient(
            ellipse,
            #6d28d935 0%,
            #4c1d9515 35%,
            transparent 70%
          );
          pointer-events: none;
        }

        .forge-orb {
          width: 82px;
          height: 82px;
          display: grid;
          place-items: center;
          border-radius: 25px;
          color: #ddd6fe;
          background: linear-gradient(
            145deg,
            #8b5cf635,
            #18181b
          );
          border: 1px solid #a78bfa45;
          box-shadow: 0 0 65px #7c3aed35;
          margin-bottom: 30px;
          animation: forge-float 5s ease-in-out infinite;
        }

        .forge-eyebrow {
          color: #a78bfa;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 20px;
        }

        .forge-hero h1 {
          font-size: clamp(48px, 7vw, 90px);
          line-height: 1.08;
          letter-spacing: -.065em;
          margin: 0;
          font-weight: 800;
        }

        .forge-hero h1 span {
          background: linear-gradient(
            100deg,
            #c4b5fd,
            #8b5cf6,
            #ddd6fe
          );
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .forge-hero-description {
          color: #a1a1aa;
          font-size: 17px;
          line-height: 1.8;
          margin: 24px 0 34px;
        }

        .forge-prompt {
          width: 100%;
          max-width: 740px;
          background: #18181b;
          border: 1px solid #3f3f46;
          border-radius: 22px;
          padding: 20px;
          box-shadow: 0 20px 80px #00000065;
          transition: border-color .2s, box-shadow .2s;
        }

        .forge-prompt:focus-within {
          border-color: #8b5cf6;
          box-shadow: 0 0 35px #7c3aed20;
        }

        .forge-prompt textarea {
          width: 100%;
          min-height: 110px;
          resize: vertical;
          background: transparent;
          border: 0;
          outline: none;
          color: #fafafa;
          font-size: 16px;
          line-height: 1.6;
        }

        .forge-prompt textarea::placeholder {
          color: #a1a1aa;
        }

        .forge-prompt-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }

        .forge-assistant-label {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #a1a1aa;
          font-size: 12px;
        }

        .forge-assistant-label svg {
          color: #a78bfa;
        }

        .forge-primary-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 22px;
          border-radius: 11px;
          background: linear-gradient(
            135deg,
            #7c3aed,
            #6d28d9
          );
          color: white;
          font-size: 13px;
          font-weight: 700;
          transition: transform .2s, box-shadow .2s;
        }

        .forge-primary-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px #7c3aed50;
        }

        .forge-categories {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 9px;
          margin-top: 22px;
        }

        .forge-categories button {
          border: 1px solid #303036;
          background: #18181b80;
          color: #a1a1aa;
          border-radius: 99px;
          padding: 9px 15px;
          font-size: 12px;
          cursor: pointer;
          transition: all .2s;
        }

        .forge-categories button:hover {
          color: #ddd6fe;
          border-color: #8b5cf6;
          background: #7c3aed15;
        }

        .forge-small-text {
          font-size: 12px;
          color: #a1a1aa;
          margin-top: 25px;
          line-height: 1.7;
        }

        .forge-section {
          max-width: 1240px;
          margin: auto;
          padding: 85px 30px;
          border-top: 1px solid #ffffff0d;
        }

        .forge-section h2,
        .forge-final h2 {
          font-size: clamp(30px, 4vw, 48px);
          letter-spacing: -.045em;
          margin: 0 0 15px;
        }

        .forge-section-description {
          color: #a1a1aa;
          font-size: 15px;
          line-height: 1.7;
        }

        .forge-showcase,
        .forge-features {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          margin-top: 35px;
        }

        .forge-template {
          background: #18181b;
          border: 1px solid #27272a;
          border-radius: 18px;
          padding: 10px;
          overflow: hidden;
          transition: transform .25s, border-color .25s;
        }

        .forge-template:hover {
          transform: translateY(-5px);
          border-color: #7c3aed;
        }

        .forge-template-preview {
          min-height: 260px;
          border-radius: 12px;
          padding: 24px;
          position: relative;
          overflow: hidden;
          isolation: isolate;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .forge-template-preview span,
        .forge-template-preview small {
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 700;
        }

        .forge-template-preview h3 {
          font-size: 31px;
          line-height: 1.1;
          margin: auto 0 12px;
          max-width: 220px;
        }

        .architecture {
          background: #d8d0c3;
          color: #29251f;
        }

        .architecture-art {
          position: absolute;
          z-index: -1;
          width: 60%;
          height: 80%;
          right: -10%;
          top: 10%;
          background: linear-gradient(
            120deg,
            #b2a493,
            #e8e1d5
          );
          transform: skewY(-18deg);
          border-left: 20px solid #928573;
        }

        .fashion {
          background: #b7a9a1;
          color: #211b19;
        }

        .fashion-art {
          position: absolute;
          z-index: -1;
          width: 65%;
          height: 90%;
          top: 12%;
          right: -5%;
          background: linear-gradient(
            135deg,
            #e7dcd5,
            #80716a
          );
          border-radius: 100px 100px 0 0;
        }

        .restaurant {
          background: #29221c;
          color: #e9d6b8;
        }

        .restaurant-art {
          position: absolute;
          z-index: -1;
          width: 200px;
          height: 200px;
          border: 25px solid #554638;
          background: radial-gradient(
            circle,
            #ad8250,
            #574333
          );
          border-radius: 50%;
          top: 5%;
          right: -30px;
          opacity: .65;
        }

        .forge-template-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px 10px 8px;
        }

        .forge-template-info p {
          color: #a1a1aa;
          font-size: 12px;
          margin: 6px 0;
        }

        .forge-template-info svg {
          color: #a78bfa;
        }

        .forge-features article {
          padding: 28px;
          background: #111113;
          border: 1px solid #27272a;
          border-radius: 18px;
        }

        .forge-feature-icon {
          color: #a78bfa;
          background: #7c3aed18;
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: grid;
          place-items: center;
        }

        .forge-features h3 {
          font-size: 21px;
          margin: 22px 0 12px;
        }

        .forge-features p {
          font-size: 14px;
          color: #a1a1aa;
          line-height: 1.8;
        }

        .forge-pricing {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-top: 40px;
        }

        .forge-plan {
          background: #111113;
          border: 1px solid #303036;
          border-radius: 18px;
          padding: 25px;
          display: flex;
          flex-direction: column;
        }

        .forge-plan-featured {
          border-color: #8b5cf6;
          background: linear-gradient(
            160deg,
            #201532,
            #111113 60%
          );
        }

        .forge-plan h3 {
          font-size: 19px;
          margin: 0;
        }

        .forge-plan p {
          color: #a1a1aa;
          font-size: 12px;
          line-height: 1.6;
        }

        .forge-price {
          font-size: 35px;
          font-weight: 800;
          letter-spacing: -2px;
          margin: 20px 0;
        }

        .forge-price small {
          font-size: 12px;
          font-weight: 400;
          letter-spacing: 0;
          color: #a1a1aa;
        }

        .forge-plan-features {
          display: flex;
          flex-direction: column;
          gap: 15px;
          margin: 15px 0 28px;
          flex: 1;
        }

        .forge-plan-features div {
          display: flex;
          gap: 8px;
          align-items: center;
          font-size: 12px;
          color: #d4d4d8;
        }

        .forge-plan-features svg {
          color: #a78bfa;
          flex-shrink: 0;
        }

        .forge-plan-button {
          border: 1px solid #3f3f46;
          border-radius: 9px;
          padding: 13px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 700;
          transition: background .2s;
        }

        .forge-plan-button:hover {
          background: #27272a;
        }

        .forge-plan-featured .forge-plan-button {
          background: #7c3aed;
          border-color: #7c3aed;
        }

        .forge-final {
          text-align: center;
          padding: 100px 24px;
          background: radial-gradient(
            ellipse at bottom,
            #4c1d9528,
            transparent 70%
          );
          border-top: 1px solid #ffffff0d;
        }

        .forge-final > svg {
          color: #a78bfa;
          margin-bottom: 25px;
        }

        .forge-final p {
          color: #a1a1aa;
          margin-bottom: 28px;
        }

        .forge-footer {
          max-width: 1240px;
          margin: auto;
          padding: 30px;
          border-top: 1px solid #27272a;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          color: #a1a1aa;
          font-size: 12px;
        }

        .forge-menu-button,
        .forge-mobile-menu {
          display: none;
        }

        .forge-home a:focus-visible,
        .forge-home button:focus-visible {
          outline: 2px solid #c4b5fd;
          outline-offset: 4px;
        }

        @keyframes forge-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }

        @media (max-width: 1000px) {
          .forge-pricing {
            grid-template-columns: repeat(2, 1fr);
          }

          .forge-nav-links {
            gap: 16px;
          }
        }

        @media (max-width: 760px) {
          .forge-nav {
            height: 72px;
            padding: 0 20px;
          }

          .forge-nav-links,
          .forge-nav-actions {
            display: none;
          }

          .forge-menu-button {
            display: block;
            border: 0;
            background: transparent;
            color: white;
            cursor: pointer;
          }

          .forge-mobile-menu {
            display: flex;
            flex-direction: column;
            gap: 20px;
            padding: 25px;
            background: #18181b;
          }

          .forge-hero {
            padding: 65px 18px 75px;
          }

          .forge-hero-description {
            font-size: 15px;
          }

          .forge-showcase,
          .forge-features,
          .forge-pricing {
            grid-template-columns: 1fr;
          }

          .forge-section {
            padding: 60px 20px;
          }

          .forge-prompt {
            padding: 15px;
          }

          .forge-primary-btn {
            padding: 12px 15px;
          }

          .forge-footer {
            flex-wrap: wrap;
            justify-content: center;
            text-align: center;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .forge-home *,
          .forge-home *::before,
          .forge-home *::after {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </main>
  );
}
