"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent, PointerEvent } from "react";

const weddingDate = new Date(2027, 0, 25, 0, 0, 0);
const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=Wedding+venue+to+be+announced";

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

function ScratchDate() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const movesRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const bounds = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = bounds.width * ratio;
    canvas.height = bounds.height * ratio;
    context.scale(ratio, ratio);
    const foil = context.createLinearGradient(
      0,
      0,
      bounds.width,
      bounds.height,
    );
    foil.addColorStop(0, "#eee5d5");
    foil.addColorStop(0.18, "#c8b695");
    foil.addColorStop(0.38, "#e7dbc5");
    foil.addColorStop(0.62, "#b7a27f");
    foil.addColorStop(0.82, "#e8ddc9");
    foil.addColorStop(1, "#c5b18f");
    context.fillStyle = foil;
    context.fillRect(0, 0, bounds.width, bounds.height);

    context.strokeStyle = "rgba(255, 250, 239, .17)";
    context.lineWidth = 1;
    for (let stripeX = 0; stripeX < bounds.width; stripeX += 6) {
      context.beginPath();
      context.moveTo(stripeX, 0);
      context.lineTo(stripeX, bounds.height);
      context.stroke();
    }

    for (let sparkle = 0; sparkle < 52; sparkle += 1) {
      const x = (((sparkle * 73) % 997) / 997) * bounds.width;
      const y = (((sparkle * 137) % 991) / 991) * bounds.height;
      const radius = sparkle % 5 === 0 ? 1.5 : 0.7;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fillStyle =
        sparkle % 2 === 0
          ? "rgba(255, 252, 238, .52)"
          : "rgba(104, 82, 53, .18)";
      context.fill();
    }

    context.strokeStyle = "rgba(255, 250, 239, .64)";
    context.lineWidth = 1;
    context.strokeRect(9, 9, bounds.width - 18, bounds.height - 18);
    context.fillStyle = "rgba(255, 250, 239, .94)";
    context.font = "600 10px Arial";
    context.textAlign = "center";
    context.shadowColor = "rgba(79, 59, 36, .35)";
    context.shadowBlur = 3;
    context.fillText(
      "✧  SCRATCH TO REVEAL  ✧",
      bounds.width / 2,
      bounds.height / 2 - 2,
    );
    context.font = "9px Arial";
    context.fillStyle = "rgba(255, 250, 239, .78)";
    context.fillText(
      "rub gently to uncover",
      bounds.width / 2,
      bounds.height / 2 + 15,
    );
    context.globalCompositeOperation = "destination-out";
  }, []);

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    if (revealed || (event.buttons !== 1 && event.type === "pointermove"))
      return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    context.beginPath();
    context.arc(
      (event.clientX - bounds.left) * ratio,
      (event.clientY - bounds.top) * ratio,
      9 * ratio,
      0,
      Math.PI * 2,
    );
    context.fill();

    movesRef.current += 1;
    if (movesRef.current % 7 !== 0) return;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let alpha = 3; alpha < pixels.length; alpha += 4) {
      if (pixels[alpha] < 80) transparent += 1;
    }
    if (transparent / (pixels.length / 4) > 0.42) setRevealed(true);
  }

  return (
    <div className="mx-auto mt-7 w-full max-w-sm">
      <div className="scratch-card relative flex min-h-[126px] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#c7ad8b] bg-[#fff8ef] px-5 py-4 text-center shadow-inner">
        <p className="text-[10px] uppercase tracking-[0.3em] text-[#8e7563]">
          The wedding date
        </p>
        <p className="mt-2 font-script text-3xl text-[#5d473e]">
          25 January 2027
        </p>
        {!revealed && (
          <canvas
            ref={canvasRef}
            aria-label="Scratch this surface to reveal the wedding date"
            className="scratch-foil absolute inset-0 h-full w-full touch-none"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              scratch(event);
            }}
            onPointerMove={scratch}
          />
        )}
      </div>
      {!revealed && (
        <button
          className="scratch-fallback mt-3 text-xs underline underline-offset-4"
          type="button"
          onClick={() => setRevealed(true)}
        >
          Tap to reveal instead
        </button>
      )}
    </div>
  );
}

function WeddingCountdown() {
  const [countdown, setCountdown] = useState<Countdown>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const updateCountdown = () => {
      const remaining = Math.max(0, weddingDate.getTime() - Date.now());
      setCountdown({
        days: Math.floor(remaining / 86_400_000),
        hours: Math.floor((remaining / 3_600_000) % 24),
        minutes: Math.floor((remaining / 60_000) % 60),
        seconds: Math.floor((remaining / 1_000) % 60),
      });
    };
    updateCountdown();
    const interval = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      className="countdown-grid mt-7 grid grid-cols-4 gap-2 sm:gap-4"
      aria-live="off"
    >
      {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
        <div className="countdown-cell" key={unit}>
          <span className="block font-serif text-2xl sm:text-3xl">
            {String(countdown[unit]).padStart(2, "0")}
          </span>
          <span className="mt-2 block text-[9px] uppercase tracking-[0.18em] text-[#927967]">
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [curtainsVisible, setCurtainsVisible] = useState(false);
  const [curtainsOpened, setCurtainsOpened] = useState(false);
  const [rsvpSent, setRsvpSent] = useState(false);

  function openInvitation() {
    setIsOpen(true);
    setCurtainsVisible(true);
    window.setTimeout(() => setCurtainsOpened(true), 120);
  }

  function submitRsvp(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRsvpSent(true);
  }

  return (
    <main className="invitation-page relative min-h-dvh w-full text-[#493a36]">
      <div className="invitation-glow absolute inset-0" aria-hidden="true" />
      <div className="floral-orb floral-orb-one" aria-hidden="true" />
      <div className="floral-orb floral-orb-two" aria-hidden="true" />

      {isOpen ? (
        <>
          <div className="invitation-scroll relative z-10 w-full pb-20 pt-12">
            <section
              className="story-section intro-section text-center"
              id="couple"
            >
              <p className="section-kicker">A new chapter begins</p>
              <div className="story-flourish" aria-hidden="true">
                ♥
              </div>
              <p className="font-script text-2xl italic text-[#80695a]">
                We&apos;re getting married
              </p>
              <div
                className="my-5 flex items-center justify-center gap-4 text-[#b58b70]"
                aria-hidden="true"
              >
                <span className="h-px w-12 bg-[#c6aa8d]" />♥
                <span className="h-px w-12 bg-[#c6aa8d]" />
              </div>
              <h1 className="font-script text-[clamp(3.6rem,15vw,6rem)] leading-[0.9] text-[#60463f]">
                Shivani
              </h1>
              <div className="mt-4 text-sm italic leading-6 text-[#8a7163]">
                <p>Daughter of a loving family</p>
                <p>Profession to be announced</p>
              </div>
              <p className="my-4 font-script text-4xl italic text-[#ad8167]">
                &amp;
              </p>
              <h2 className="font-script text-[clamp(3.6rem,15vw,6rem)] leading-[0.9] text-[#60463f]">
                Piyush
              </h2>
              <div className="mt-4 text-sm italic leading-6 text-[#8a7163]">
                <p>Son of a loving family</p>
                <p>Profession to be announced</p>
              </div>
              <div className="story-garden mt-8" aria-hidden="true">
                ✿　❧　✿
              </div>
            </section>

            <section className="story-section text-center" id="welcome">
              <p className="section-kicker">With joyful hearts</p>
              <h2 className="section-title">A note for our loved ones</h2>
              <p className="mx-auto mt-5 max-w-lg font-serif text-lg leading-8 text-[#745c50]">
                The best part of our story is the people who share it with us.
                Please join our families as we celebrate a day filled with love,
                laughter, and the beginning of forever.
              </p>
              <p className="mt-6 font-script text-2xl italic text-[#987763]">
                We can&apos;t wait to celebrate with you.
              </p>
            </section>

            <section className="story-section text-center" id="date">
              <p className="section-kicker">A little surprise</p>
              <h2 className="section-title">Scratch to reveal</h2>
              <p className="mt-2 text-sm text-[#927967]">
                Rub the card gently to uncover our special day.
              </p>
              <ScratchDate />
              <a
                className="save-date-button mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9ef]"
                href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Shivani%20%26%20Piyush%20Wedding&dates=20270125/20270126"
              >
                <span aria-hidden="true">♡</span> Save the date
              </a>
            </section>

            <section className="story-section text-center" id="countdown">
              <p className="section-kicker">The days are getting closer</p>
              <h2 className="section-title">Counting down to forever</h2>
              <WeddingCountdown />
            </section>

            <section className="story-section" id="events">
              <div className="text-center">
                <p className="section-kicker">Three days of joy</p>
                <h2 className="section-title">Events timeline</h2>
              </div>
              <div className="event-list mt-8">
                {[
                  {
                    name: "Mehendi",
                    subtitle: "A little color, a lot of love",
                    icon: "❋",
                  },
                  {
                    name: "Haldi",
                    subtitle: "Sunshine, laughter & turmeric",
                    icon: "✿",
                  },
                  {
                    name: "Shaadi",
                    subtitle: "The day we say ‘I do’",
                    icon: "♥",
                  },
                ].map((item, index) => (
                  <article className="event-item" key={item.name}>
                    <span className="event-marker" aria-hidden="true">
                      {item.icon}
                    </span>
                    <div className="event-copy">
                      <span className="event-number">0{index + 1}</span>
                      <h3 className="font-script text-3xl text-[#60463f]">
                        {item.name}
                      </h3>
                      <p className="mt-1 text-sm text-[#876f60]">
                        {item.subtitle}
                      </p>
                      <p className="mt-3 text-xs uppercase tracking-[0.12em] text-[#9a816d]">
                        Date &amp; time to be announced
                      </p>
                      <p className="mt-1 text-xs text-[#9a816d]">
                        Dress code: to be announced
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="story-section text-center" id="venue">
              <p className="section-kicker">Find your way to us</p>
              <h2 className="section-title">The venue</h2>
              <div className="venue-card mx-auto mt-7 max-w-md px-6 py-8">
                <span className="text-3xl text-[#ad8167]" aria-hidden="true">
                  ⌖
                </span>
                <h3 className="mt-3 font-script text-3xl text-[#60463f]">
                  Venue to be announced
                </h3>
                <p className="mt-2 text-sm text-[#8a7163]">
                  We&apos;ll share the address and directions as soon as
                  they&apos;re confirmed.
                </p>
                <a
                  className="map-link mt-5 inline-flex items-center gap-2 rounded-full border border-[#a98667]/50 px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#70594d]"
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open Google Maps <span aria-hidden="true">↗</span>
                </a>
              </div>
            </section>

            <section className="story-section text-center" id="rsvp">
              <p className="section-kicker">Your presence is our present</p>
              <h2 className="section-title">Kindly RSVP</h2>
              <p className="mt-3 text-sm text-[#8a7163]">
                Let us know if you can celebrate with us.
              </p>
              {rsvpSent ? (
                <div
                  className="rsvp-confirmation mx-auto mt-7 max-w-md rounded-2xl px-6 py-8"
                  role="status"
                >
                  <span className="text-3xl text-[#a77961]" aria-hidden="true">
                    ♥
                  </span>
                  <p className="mt-3 font-script text-2xl text-[#60463f]">
                    Thank you for your reply!
                  </p>
                  <p className="mt-2 text-sm text-[#80695a]">
                    This preview doesn&apos;t send RSVP responses to the couple
                    yet.
                  </p>
                  <button
                    type="button"
                    className="mt-4 text-xs underline"
                    onClick={() => setRsvpSent(false)}
                  >
                    Edit response
                  </button>
                </div>
              ) : (
                <form
                  className="rsvp-form mx-auto mt-7 max-w-md space-y-4 text-left"
                  onSubmit={submitRsvp}
                >
                  <label className="form-label">
                    Your name
                    <input
                      className="form-control"
                      name="name"
                      autoComplete="name"
                      required
                      placeholder="Name"
                    />
                  </label>
                  <label className="form-label">
                    Email address
                    <input
                      className="form-control"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                    />
                  </label>
                  <label className="form-label">
                    Will you attend?
                    <select
                      className="form-control"
                      name="attendance"
                      defaultValue="yes"
                    >
                      <option value="yes">Joyfully accepts</option>
                      <option value="no">Regretfully declines</option>
                    </select>
                  </label>
                  <label className="form-label">
                    Number of guests
                    <select
                      className="form-control"
                      name="guests"
                      defaultValue="1"
                    >
                      {[1, 2, 3, 4, 5, 6].map((count) => (
                        <option key={count} value={count}>
                          {count}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="form-label">
                    A note for the couple{" "}
                    <span className="font-normal text-[#9a816d]">
                      (optional)
                    </span>
                    <textarea
                      className="form-control min-h-24 resize-y"
                      name="message"
                      placeholder="Share a note or dietary request"
                    />
                  </label>
                  <button
                    className="save-date-button w-full rounded-full px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9ef]"
                    type="submit"
                  >
                    Send RSVP
                  </button>
                  <p className="text-center text-[11px] text-[#9a816d]">
                    RSVP preview only — responses are not transmitted or stored.
                  </p>
                </form>
              )}
            </section>

            <footer className="pb-4 pt-3 text-center">
              <div className="story-flourish" aria-hidden="true">
                ❦
              </div>
              <p className="font-script text-2xl italic text-[#80695a]">
                With love, Shivani &amp; Piyush
              </p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.28em] text-[#9a816d]">
                25 January 2027
              </p>
            </footer>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={openInvitation}
          className="relative z-10 flex min-h-dvh w-full flex-col items-center justify-center px-6 py-12 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-10px] focus-visible:outline-[#a77e5e]"
          aria-label="Tap to open Shivani and Piyush's wedding invitation"
        >
          <span className="mb-6 text-[10px] uppercase tracking-[0.42em] text-[#8f7767]">
            A celebration of love
          </span>
          <span className="cover-card relative flex w-full max-w-sm flex-col items-center px-8 py-14 sm:py-16">
            <span className="cover-emblem flex h-24 w-24 items-center justify-center rounded-full text-4xl text-[#aa8060]">
              ✦
            </span>
            <span className="mt-9 font-script text-[clamp(2.5rem,10vw,4rem)] leading-none text-[#60463f]">
              Shivani &amp; Piyush
            </span>
            <span className="my-6 h-px w-20 bg-[#b99a7c]" />
            <span className="font-script text-3xl italic text-[#8a6e5f]">
              Tap to Open
            </span>
            <span className="mt-5 text-[10px] uppercase tracking-[0.3em] text-[#967b69]">
              25 January 2027
            </span>
          </span>
          <span className="mt-8 text-[10px] uppercase tracking-[0.28em] text-[#8f7767]">
            An invitation made with love
          </span>
        </button>
      )}

      <div
        className={`curtain-stage ${curtainsVisible ? "curtains-visible" : ""} ${curtainsOpened ? "is-open" : ""}`}
        aria-hidden="true"
      >
        <div className="curtain-panel curtain-panel-left" />
        <div className="curtain-panel curtain-panel-right" />
      </div>
    </main>
  );
}
