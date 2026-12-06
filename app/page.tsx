"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent } from "react";

const weddingDate = new Date(2027, 0, 25, 0, 0, 0);

const weddingVenues = [
  {
    nameLines: ["Balaji Residency", "Community Hall, Block 2"],
    address: "113, Benaras Rd, Salkia, Howrah, West Bengal 711106",
    mapUrl: "https://maps.app.goo.gl/ASoWxagDj5Nxs8bg8",
  },
  {
    nameLines: ["Bika Banquet", "Forum Rangoli Mall"],
    address:
      "Forum Rangoli, 212, Girish Ghosh Rd, Belur Math, Belur, Howrah, West Bengal 711202",
    mapUrl: "https://maps.app.goo.gl/E954iA2GbuCrfH298",
  },
];

const celebrationConfettiColors = [
  "#c53d32",
  "#d6a64f",
  "#e58d70",
  "#6d9b73",
  "#f1c96a",
  "#ad6c9c",
];

type ConfettiStyle = CSSProperties & {
  "--burst-x": string;
  "--burst-y": string;
  "--fall-y": string;
  "--burst-rotation": string;
};

const celebrationConfetti = Array.from({ length: 100 }, (_, index) => {
  const directionIndex = index % 50;
  const wave = Math.floor(index / 50);
  const linePosition = (directionIndex / 49) * 2 - 1;
  const waveOffset = wave === 0 ? 0 : linePosition * 1.5;
  const lift = 8 + (directionIndex % 5) * 1.3;
  const fall = 38 + (directionIndex % 5) * 3;
  const spin =
    (directionIndex % 2 === 0 ? 1 : -1) * (180 + (directionIndex % 5) * 55);

  return {
    style: {
      "--burst-x": `${(linePosition * 50 + waveOffset).toFixed(2)}vw`,
      "--burst-y": `-${lift.toFixed(1)}vh`,
      "--fall-y": `${fall.toFixed(1)}vh`,
      "--burst-rotation": `${spin + wave * 25}deg`,
      backgroundColor:
        celebrationConfettiColors[index % celebrationConfettiColors.length],
      borderRadius: index % 3 === 0 ? "50%" : "2px",
    } satisfies ConfettiStyle,
  };
});

type WeddingEvent = {
  date: string;
  name: string;
  venue: string;
  time?: string;
  icon: string;
};

const weddingEvents: WeddingEvent[] = [
  {
    date: "23 Jan, 2027",
    name: "Mehendi",
    venue: "Balaji Residency",
    icon: "❋",
  },
  {
    date: "24 Jan, 2027",
    name: "Maayra",
    venue: "BIKA Banquet",
    time: "11:30 AM",
    icon: "✿",
  },
  {
    date: "24 Jan, 2027",
    name: "Sangeet",
    venue: "BIKA Banquet",
    time: "6:00 PM",
    icon: "♫",
  },
  {
    date: "25 Jan, 2027",
    name: "Phuloon ki Holi",
    venue: "BIKA Banquet",
    time: "9:00 AM",
    icon: "✿",
  },
  {
    date: "25 Jan, 2027",
    name: "Varmala",
    venue: "BIKA Banquet Hall A3",
    time: "6:30 PM",
    icon: "♥",
  },
];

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
          className="mt-2 text-[1.3rem] font-bold text-[#610000]"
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
      className="countdown-grid mt-5 grid grid-cols-4 gap-2 sm:gap-2"
      aria-live="off"
    >
      {(["days", "hours", "minutes", "seconds"] as const).map((unit) => (
        <div className="countdown-cell" key={unit}>
          <span className="block font-serif text-xl sm:text-2xl">
            {String(countdown[unit]).padStart(2, "0")}
          </span>
          <span className="mt-1 block text-[9px] uppercase tracking-[0.18em] text-[#927967]">
            {unit}
          </span>
        </div>
      ))}
    </div>
  );
}

function WeddingEventList({ events }: { events: WeddingEvent[] }) {
  const eventsByDate = events.reduce((groups, event) => {
    const dateEvents = groups.get(event.date);
    if (dateEvents) {
      dateEvents.push(event);
    } else {
      groups.set(event.date, [event]);
    }
    return groups;
  }, new Map<string, WeddingEvent[]>());

  return (
    <div className="event-timeline">
      {[...eventsByDate].map(([date, dateEvents]) => (
        <div className="event-date-group" key={date}>
          <h3 className="event-date-heading scroll-reveal">{date}</h3>
          <div className="event-list">
            {dateEvents.map((event) => (
              <article
                className="event-item"
                key={`${event.date}-${event.name}`}
              >
                <span className="event-marker" aria-hidden="true">
                  {event.icon}
                </span>
                <div className="event-copy">
                  <h4 className="font-script text-3xl text-[#60463f] scroll-reveal">
                    {event.name}
                  </h4>
                  <div className="event-media-row mt-1">
                    <div className="event-illustration relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-lg border border-[#c89543]/60 shadow-sm sm:w-28">
                      <Image
                        src={
                          event.name === "Mehendi"
                            ? "/assets/mehendi.png"
                            : "/assets/placeholder.png"
                        }
                        alt={
                          event.name === "Mehendi"
                            ? "Mehendi celebration"
                            : `${event.name} event placeholder`
                        }
                        fill
                        sizes="(max-width: 640px) 96px, 112px"
                        className="object-cover"
                      />
                    </div>
                    <div className="event-details">
                      <p className="event-detail text-xs scroll-reveal">
                        <svg
                          aria-hidden="true"
                          className="event-detail-icon"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          viewBox="0 0 24 24"
                        >
                          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                        <span>
                          <span className="sr-only">Venue: </span>
                          {event.venue}
                        </span>
                      </p>
                      {event.time && (
                        <p className="event-detail text-xs scroll-reveal">
                          <svg
                            aria-hidden="true"
                            className="event-detail-icon"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            viewBox="0 0 24 24"
                          >
                            <circle cx="12" cy="12" r="9" />
                            <path d="M12 7v5l3 2" />
                          </svg>
                          <span>
                            <span className="sr-only">Time: </span>
                            {event.time}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLandingImageLoaded, setIsLandingImageLoaded] = useState(false);
  const [curtainsVisible, setCurtainsVisible] = useState(false);
  const [curtainsOpened, setCurtainsOpened] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);

  useEffect(() => {
    if (
      !isOpen ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    const invitation =
      document.querySelector<HTMLElement>(".invitation-scroll");
    if (!invitation) return;

    const targets = invitation.querySelectorAll<HTMLElement>(".scroll-reveal");
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.15 },
    );

    invitation.classList.add("scroll-reveal-ready");
    targets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      invitation.classList.remove("scroll-reveal-ready");
    };
  }, [isOpen]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    let isAttemptingPlayback = false;
    let hasStartedPlayback = false;

    function removePlaybackListeners() {
      window.removeEventListener("pointerdown", tryPlayAudio);
      window.removeEventListener("keydown", tryPlayAudio);
    }

    function tryPlayAudio() {
      if (!audio || isAttemptingPlayback || hasStartedPlayback) return;
      isAttemptingPlayback = true;

      void audio
        .play()
        .then(() => {
          hasStartedPlayback = true;
          removePlaybackListeners();
        })
        .catch((error: unknown) => {
          isAttemptingPlayback = false;
          if (
            error instanceof DOMException &&
            error.name === "NotAllowedError"
          ) {
            return;
          }
          console.error("Failed to play wedding audio:", error);
        });
    }

    window.addEventListener("pointerdown", tryPlayAudio);
    window.addEventListener("keydown", tryPlayAudio);
    tryPlayAudio();

    return removePlaybackListeners;
  }, []);

  useEffect(() => {
    const image = new window.Image();
    image.onload = () => setIsLandingImageLoaded(true);
    image.onerror = () =>
      console.error("Failed to load landing background image:", image.src);
    image.src = "/assets/Designer.png";

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, []);

  function openInvitation() {
    const audio = audioRef.current;
    if (audio?.paused) {
      audio.currentTime = 0;
      void audio.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") {
          return;
        }
        console.error("Failed to play wedding audio:", error);
      });
    }

    setIsOpen(true);
    setCurtainsVisible(true);
    window.setTimeout(() => setCurtainsOpened(true), 120);
  }

  return (
    <main
      aria-busy={!isOpen && !isLandingImageLoaded}
      className={`invitation-page relative min-h-dvh w-full text-[#493a36] ${
        isOpen ? "" : "landing-page"
      } ${!isOpen && !isLandingImageLoaded ? "landing-loading" : ""}`}
    >
      {/* <audio
        ref={audioRef}
        src="/assets/dinShagnaDaSong.mp3"
        autoPlay
        loop
        preload="auto"
        className="hidden"
        aria-hidden="true"
      /> */}
      {isOpen && (
        <>
          <div
            className="invitation-glow absolute inset-0"
            aria-hidden="true"
          />
          <div className="floral-orb floral-orb-one" aria-hidden="true" />
          <div className="floral-orb floral-orb-two" aria-hidden="true" />
        </>
      )}

      {isOpen ? (
        <>
          <div className="invitation-scroll relative z-10 w-full pb-0 pt-0">
            <section
              className="story-section intro-section text-center"
              id="couple"
            >
              <h1 className="intro-sequence-header font-script text-3xl italic text-[#80690a]  mb-4">
                We&apos;re getting married!
              </h1>
              <figure className="intro-sequence-photo mb-5 rounded-2xl border-2 border-[#b58b70] bg-[#fff5e7] shadow-lg">
                <div className="relative h-[35vh] w-[60vw] overflow-hidden rounded-xl">
                  <Image
                    src="/assets/frontpageImg.jpeg"
                    alt="Shivani and Piyush"
                    fill
                    sizes="60vw"
                    className="object-cover opacity-90"
                  />
                </div>
              </figure>
              <h1 className="intro-sequence-shivani font-script text-[clamp(2rem,12vw,5rem)] leading-[0.9] text-[#60463f] mt-4">
                Shivani
              </h1>
              <div className="intro-sequence-shivani-family mt-2 text-md italic leading-6 text-[#8a7163]">
                <p>
                  <span>Daughter</span>
                  <span>&nbsp;of Subhash Gupta &amp; Kavita Gupta</span>
                </p>
              </div>
              <p className="intro-sequence-ampersand my-1 font-script text-3xl italic text-[#ad8167]">
                &amp;
              </p>
              <h2 className="intro-sequence-piyush font-script text-[clamp(2rem,10vw,5rem)] leading-[0.9] text-[#60463f]">
                Piyush
              </h2>
              <div className="intro-sequence-piyush-family mt-2 text-md italic leading-6 text-[#8a7163]">
                <p>
                  <span>Son</span>
                  <span>&nbsp;of Parmanand Sarawagi &amp; Sunita Sarawagi</span>
                </p>
              </div>
            </section>

            <section
              className="story-section invitation-date-section text-center"
              id="welcome"
            >
              <div className="invitation-date-layout">
                <div className="invitation-message">
                  <p className="section-kicker scroll-reveal">
                    With joyful hearts
                  </p>
                  <h2 className="section-title scroll-reveal font-script">
                    You&apos;re Invited
                  </h2>
                  <p className="invitation-copy scroll-reveal">
                    The best part of our story is the people who share it with
                    us. Please join our families as we celebrate a day filled
                    with love, laughter, and the beginning of forever.
                  </p>
                </div>

                <div
                  className={`date-section flex flex-col items-center mt-8${
                    dateRevealed ? "date-revealed" : ""
                  }`}
                  id="date"
                >
                  <h2 className="section-title scroll-reveal">
                    Scratch to Reveal Date
                  </h2>
                  <div className="date-scratch-slot">
                    <ScratchDate
                      revealed={dateRevealed}
                      onReveal={() => setDateRevealed(true)}
                    />
                    {dateRevealed && (
                      <div
                        className="scratch-confetti-burst"
                        aria-hidden="true"
                      >
                        {celebrationConfetti.map((piece, index) => (
                          <span
                            className="scratch-confetti-piece"
                            key={index}
                            style={piece.style}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  {dateRevealed && (
                    <div className="date-reveal-details">
                      <WeddingCountdown />
                      <div className="date-calendar mx-auto mt-2 w-44 self-center">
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
                            {["M", "T", "W", "T", "F", "S", "S"].map(
                              (day, index) => (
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
                              ),
                            )}
                            {Array.from({ length: 35 }, (_, index) => {
                              const date = index - 3;
                              if (date < 1 || date > 31) return null;

                              const column = index % 7;
                              const row = Math.floor(index / 7);
                              const x = 22 + column * 19.3;
                              const y = 58 + row * 9.5;

                              return date === 25 ? (
                                <g key={date}>
                                  <circle
                                    cx={x}
                                    cy={y - 2}
                                    r="6.5"
                                    fill="#a83232"
                                  />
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
                        >
                          <svg
                            aria-hidden="true"
                            className="size-4 shrink-0"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
                          </svg>
                          Add to Calendar
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/*
            <section className="story-section text-center" id="countdown">
              <p className="section-kicker">The days are getting closer</p>
              <h2 className="section-title">Counting down to forever</h2>
              <WeddingCountdown />
            </section>
            */}

            <section className="story-section" id="events">
              <div className="event-section-heading w-full text-center">
                <h2 className="section-title scroll-reveal">Events Timeline</h2>
              </div>
              <WeddingEventList events={weddingEvents.slice(0, 3)} />
            </section>

            <section className="story-section" id="events-wedding-day">
              <div className="event-section-heading w-full text-center">
                <h2 className="section-title scroll-reveal">Wedding Day</h2>
              </div>
              <WeddingEventList events={weddingEvents.slice(3)} />
            </section>

            <section className="story-section text-center" id="venue">
              <div className="event-section-heading w-full text-center">
                <p className="section-kicker scroll-reveal">
                  Find your way to us
                </p>
                <h2 className="section-title mb-2 scroll-reveal">Venue</h2>
              </div>
              <div className="venue-list mx-auto grid w-full max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
                {weddingVenues.map((venue) => (
                  <article
                    className="venue-card flex flex-col p-5 text-left sm:p-6"
                    key={venue.nameLines[0]}
                  >
                    <div>
                      <h3 className="venue-name font-script text-xl text-[#60463f] scroll-reveal">
                        {venue.nameLines.map((line) => (
                          <span key={line}>{line}</span>
                        ))}
                      </h3>
                      <address className="venue-address scroll-reveal">
                        {venue.address}
                      </address>
                    </div>
                    <a
                      className="venue-map-link"
                      href={venue.mapUrl}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View ${venue.nameLines.join(" ")} on Google Maps (opens in a new tab)`}
                    >
                      <span className="venue-map-link-label">
                        <Image
                          src="/assets/gmapLogo.png"
                          alt=""
                          aria-hidden="true"
                          width={20}
                          height={20}
                          className="size-5 shrink-0 object-contain"
                        />
                        <span>View location on map</span>
                      </span>
                      <span aria-hidden="true" className="venue-map-arrow">
                        →
                      </span>
                    </a>
                  </article>
                ))}
              </div>
            </section>

            {/*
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
                  className="rsvp-form mx-auto mt-7 grid max-w-md grid-cols-2 gap-2 text-left"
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
                  <label className="form-label col-span-2">
                    A note for the couple{" "}
                    <span className="font-normal text-[#9a816d]">
                      (optional)
                    </span>
                    <textarea
                      className="form-control min-h-[3.5rem] resize-none"
                      name="message"
                      placeholder="Share a note or dietary request"
                    />
                  </label>
                  <button
                    className="save-date-button col-span-2 w-full rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9ef]"
                    type="submit"
                  >
                    Send RSVP
                  </button>
                  <p className="col-span-2 text-center text-[11px] text-[#9a816d]">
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
            */}
          </div>
        </>
      ) : isLandingImageLoaded ? (
        <div className="landing-controls  ">
          <button
            type="button"
            onClick={openInvitation}
            aria-label="Tap to open the full wedding invitation"
            className="landing-open-button"
          >
            <span>Tap to</span>
            <span>Open</span>
          </button>
        </div>
      ) : null}
    </main>
  );
}
