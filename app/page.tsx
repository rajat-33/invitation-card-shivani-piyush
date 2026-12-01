"use client";

import Image from "next/image";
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

function ScratchDate({
  revealed,
  onReveal,
}: {
  revealed: boolean;
  onReveal: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const movesRef = useRef(0);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;

    function paintFoil(
      target: HTMLCanvasElement,
      drawingContext: CanvasRenderingContext2D,
    ) {
      const bounds = target.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;

      const ratio = window.devicePixelRatio || 1;
      target.width = Math.round(bounds.width * ratio);
      target.height = Math.round(bounds.height * ratio);
      drawingContext.setTransform(ratio, 0, 0, ratio, 0, 0);

      const foil = drawingContext.createLinearGradient(
        0,
        0,
        bounds.width,
        bounds.height,
      );
      foil.addColorStop(0, "#f87171");
      foil.addColorStop(0.18, "#dc2626");
      foil.addColorStop(0.38, "#ef4444");
      foil.addColorStop(0.62, "#b91c1c");
      foil.addColorStop(0.82, "#ef4444");
      foil.addColorStop(1, "#dc2626");
      drawingContext.fillStyle = foil;
      drawingContext.fillRect(0, 0, bounds.width, bounds.height);

      drawingContext.strokeStyle = "rgba(255, 250, 239, .17)";
      drawingContext.lineWidth = 1;
      for (let stripeX = 0; stripeX < bounds.width; stripeX += 6) {
        drawingContext.beginPath();
        drawingContext.moveTo(stripeX, 0);
        drawingContext.lineTo(stripeX, bounds.height);
        drawingContext.stroke();
      }

      for (let sparkle = 0; sparkle < 52; sparkle += 1) {
        const x = (((sparkle * 73) % 997) / 997) * bounds.width;
        const y = (((sparkle * 137) % 991) / 991) * bounds.height;
        const radius = sparkle % 5 === 0 ? 1.5 : 0.7;
        drawingContext.beginPath();
        drawingContext.arc(x, y, radius, 0, Math.PI * 2);
        drawingContext.fillStyle =
          sparkle % 2 === 0
            ? "rgba(255, 252, 238, .52)"
            : "rgba(104, 82, 53, .18)";
        drawingContext.fill();
      }

      drawingContext.strokeStyle = "rgba(255, 250, 239, .64)";
      drawingContext.lineWidth = 1;
      drawingContext.strokeRect(9, 9, bounds.width - 18, bounds.height - 18);
      drawingContext.fillStyle = "rgba(255, 250, 239, .94)";
      drawingContext.font = "600 12px Arial";
      drawingContext.textAlign = "center";
      drawingContext.shadowColor = "rgba(79, 59, 36, .35)";
      drawingContext.shadowBlur = 3;
      drawingContext.fillText(
        "✧  SCRATCH TO REVEAL  ✧",
        bounds.width / 2,
        bounds.height / 2 - 2,
      );
      drawingContext.font = "12px Arial";
      drawingContext.fillStyle = "rgba(255, 250, 239, .78)";
      drawingContext.globalCompositeOperation = "destination-out";
    }

    paintFoil(canvas, context);
    const resizeObserver = new ResizeObserver(() => paintFoil(canvas, context));
    resizeObserver.observe(canvas);
    return () => resizeObserver.disconnect();
  }, []);

  function scratch(event: PointerEvent<HTMLCanvasElement>) {
    if (revealed || !isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const bounds = canvas.getBoundingClientRect();
    const point = {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };

    context.beginPath();
    context.lineWidth = 24;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.moveTo(
      lastPointRef.current?.x ?? point.x,
      lastPointRef.current?.y ?? point.y,
    );
    context.lineTo(point.x, point.y);
    context.stroke();
    lastPointRef.current = point;

    movesRef.current += 1;
    if (movesRef.current % 7 !== 0) return;
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let transparent = 0;
    for (let alpha = 3; alpha < pixels.length; alpha += 4) {
      if (pixels[alpha] < 80) transparent += 1;
    }
    if (transparent / (pixels.length / 4) > 0.42) onReveal();
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div
        className={`scratch-card relative mx-auto flex min-h-[126px] flex-col items-center justify-center overflow-hidden rounded-2xl bg-[#FFE3E3] px-5 text-center shadow-inner ${
          revealed ? "is-revealed border-0" : "border border-[#c7ad8b]"
        }`}
      >
        <p
          className="mt-2 text-2xl font-bold text-[#610000]"
          style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
        >
          25 January 2027
        </p>
        {!revealed && (
          <canvas
            ref={canvasRef}
            aria-label="Scratch this surface to reveal the wedding date"
            className="scratch-foil absolute inset-0 h-full w-full touch-none"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              isDrawingRef.current = true;
              lastPointRef.current = null;
              scratch(event);
            }}
            onPointerMove={scratch}
            onPointerUp={() => {
              isDrawingRef.current = false;
              lastPointRef.current = null;
            }}
            onPointerCancel={() => {
              isDrawingRef.current = false;
              lastPointRef.current = null;
            }}
          />
        )}
      </div>
      {!revealed && (
        <button
          className="scratch-fallback mt-3 text-sm underline underline-offset-4"
          type="button"
          onClick={onReveal}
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
  const [dateRevealed, setDateRevealed] = useState(false);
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
    <main
      className={`invitation-page relative min-h-dvh w-full text-[#493a36] ${
        isOpen ? "" : "landing-page"
      }`}
    >
      <div className="invitation-glow absolute inset-0" aria-hidden="true" />
      <div className="floral-orb floral-orb-one" aria-hidden="true" />
      <div className="floral-orb floral-orb-two" aria-hidden="true" />

      {isOpen ? (
        <>
          <div className="invitation-scroll relative z-10 w-full pb-0 pt-0">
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

            <section
              className="story-section date-section text-center"
              id="date"
            >
              <p className="section-kicker">Mark the Date</p>
              <h2 className="section-title">Scratch to reveal</h2>
              <ScratchDate
                revealed={dateRevealed}
                onReveal={() => setDateRevealed(true)}
              />
              <div
                aria-hidden={!dateRevealed}
                className={`mx-auto mt-2 w-52 self-center transition-opacity duration-[3000ms] ease-in-out ${
                  dateRevealed ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                <div className="overflow-hidden rounded-2xl border border-[#e4c9ba] bg-[#fffaf6] shadow-[0_12px_30px_rgba(99,69,53,0.1)]">
                  <svg
                    className="block h-auto w-full"
                    viewBox="0 0 160 112"
                    role="img"
                    aria-label="January 2027 calendar with January 25 marked as the wedding day"
                    fontFamily="Georgia, 'Times New Roman', serif"
                  >
                    <rect
                      x="4"
                      y="4"
                      width="152"
                      height="104"
                      rx="12"
                      fill="#fffaf7"
                      stroke="#e8c9c0"
                    />
                    <text
                      x="80"
                      y="26"
                      fill="#610000"
                      fontSize="11"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      Jan, 2027
                    </text>
                    {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
                      <text
                        key={`weekday-${index}`}
                        x={22 + index * 19.3}
                        y="45"
                        fill="#a83232"
                        fontSize="7"
                        fontWeight="700"
                        textAnchor="middle"
                      >
                        {day}
                      </text>
                    ))}
                    {Array.from({ length: 35 }, (_, index) => {
                      const date = index - 3;
                      if (date < 1 || date > 31) return null;

                      const column = index % 7;
                      const row = Math.floor(index / 7);
                      const x = 22 + column * 19.3;
                      const y = 58 + row * 9.5;

                      return date === 25 ? (
                        <g key={date}>
                          <circle cx={x} cy={y - 2} r="6.5" fill="#a83232" />
                          <text
                            x={x}
                            y={y + 1}
                            fill="#fffaf7"
                            fontSize="7"
                            fontWeight="700"
                            textAnchor="middle"
                          >
                            {date}
                          </text>
                        </g>
                      ) : (
                        <text
                          key={date}
                          x={x}
                          y={y + 1}
                          fill="#493a36"
                          fontSize="7"
                          textAnchor="middle"
                        >
                          {date}
                        </text>
                      );
                    })}
                  </svg>
                </div>
                <a
                  className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-xl bg-[#4285F4] px-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#3367D6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3367D6]"
                  href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=Shivani%20%26%20Piyush%20Wedding&dates=20270125/20270126"
                  tabIndex={dateRevealed ? 0 : -1}
                >
                  <svg
                    aria-hidden="true"
                    className="size-4 shrink-0"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                  </svg>
                  Add to Google Calendar
                </a>
              </div>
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
              <footer className="pb-4 pt-3 text-center">
                <div className="story-flourish" aria-hidden="true">
                  ❦
                </div>
                <p className="font-script text-2xl italic text-[#80695a]">
                  With love, Shivani &amp; Piyush
                </p>
                <p className="mt-2 text-2xl uppercase tracking-[0.5em] text-[#9a816d]">
                  25 January 2027
                </p>
              </footer>
            </section>
          </div>
        </>
      ) : (
        <div className="relative z-10 flex min-h-dvh w-full flex-col items-center px-6 text-center">
          <div className="cover-card relative flex min-h-dvh w-full max-w-sm flex-col items-center px-8 pt-[max(6rem,9vh)] pb-6">
            <span className="flex flex-col items-center">
              <span className="cover-ganesha-frame relative flex size-24 items-center justify-center overflow-hidden rounded-full p-2">
                <Image
                  src="/assets/ganesh.png"
                  alt="Lord Ganesha"
                  width={128}
                  height={128}
                  priority
                  className="size-full object-contain mix-blend-multiply"
                />
              </span>
              <span className="mt-2 text-sm font-semibold tracking-[0.12em] text-[#8b261f]">
                ॥ श्री गणेशाय नमः ॥
              </span>
            </span>
            <Image
              src="/assets/couple_photo.png"
              alt="Shivani and Piyush"
              width={112}
              height={128}
              sizes="112px"
              className="mt-4 h-80 w-60 rounded-xl border border-[#c89543] object-cover opacity-80 shadow-sm"
            />
            <span className="mt-3 flex flex-1 flex-col items-center">
              <span className="font-script text-3xl leading-none text-[#70231e]">
                Shivani &amp; Piyush
              </span>
              <span className="my-1 h-px w-20 bg-[#c89543]" />
              <span className="mt-5 text-xl uppercase tracking-[0.3em] text-[#895b38]">
                25 January 2027
              </span>
              <button
                type="button"
                onClick={openInvitation}
                className="cover-open-button group mt-5 inline-flex items-center gap-2 rounded-full border border-[#d6aa59] bg-[#8b261f] px-8 py-3.5 text-sm font-semibold tracking-[0.12em] text-[#fff7e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c89543]"
              >
                Tap to Open
              </button>
            </span>
          </div>
        </div>
      )}
    </main>
  );
}
