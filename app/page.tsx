"use client";

import confetti from "canvas-confetti";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type {
  FormEvent as ReactFormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent,
  FormEvent,
} from "react";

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

const celebrationConfettiColors = ["#c53d32", "#e58d70", "#6d9b73", "#ad6c9c"];
const couplePhotoCount = 3;

type WeddingEvent = {
  date: string;
  name: string;
  venue: string;
  note: string;
  time?: string;
  imgLink: string;
};

const weddingEvents: WeddingEvent[] = [
  {
    date: "23 Jan, 2027",
    name: "Mehendi",
    venue: "Balaji Residency",
    time: "",
    note: "A joyful afternoon of henna, music, and family blessings.",
    imgLink: "/assets/mehendi.jpeg",
  },
  {
    date: "24 Jan, 2027",
    name: "Mayra",
    venue: "BIKA Banquet",
    time: "11:30 AM",
    note: "A heartfelt gathering filled with blessings and warm wishes.",
    imgLink: "/assets/mayra.jpeg",
  },
  {
    date: "24 Jan, 2027",
    name: "Tilak",
    venue: "BIKA Banquet",
    time: "5:00 PM",
    note: "With a sacred tilak on the forehead, two families become one.",
    imgLink: "/assets/tilak.png",
  },
  {
    date: "24 Jan, 2027",
    name: "Sangeet",
    venue: "BIKA Banquet",
    time: "6:00 PM",
    note: "An evening of music, dancing, and unforgettable memories.",
    imgLink: "/assets/sangee.jpeg",
  },
  {
    date: "25 Jan, 2027",
    name: "Phuloon ki Holi",
    venue: "BIKA Banquet",
    time: "9:00 AM",
    note: "Celebrate with flowers, colors, and joyful traditions.",
    imgLink: "/assets/haldi.jpeg",
  },
  {
    date: "25 Jan, 2027",
    name: "Varmala",
    venue: "BIKA Banquet Hall A3",
    time: "6:30 PM",
    note: "Join us for the moment we begin our forever together.",
    imgLink: "/assets/varmala.jpeg",
  },
];

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

type CouplePhotoDrag = {
  photoIndex: number;
  pointerId: number;
  startX: number;
  startY: number;
  left: number;
  top: number;
  width: number;
  height: number;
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
      drawingContext.fillStyle = "#dc2626";
      drawingContext.fillRect(0, 0, bounds.width, bounds.height);
      drawingContext.fillStyle = "#fff";
      drawingContext.font = "600 14px Arial, sans-serif";
      drawingContext.textAlign = "center";
      drawingContext.textBaseline = "middle";
      drawingContext.fillText(
        "Scratch here",
        bounds.width / 2,
        bounds.height / 2,
      );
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
    if (transparent / (pixels.length / 4) > 0.48) onReveal();
  }

  return (
    <div className="mx-auto w-full max-w-sm">
      <div
        className={`scratch-card relative mx-auto flex min-h-[126px] flex-col items-center justify-center overflow-hidden rounded-2xl border-0 bg-[#ffc2b4] px-5 text-center ${
          revealed ? "is-revealed" : ""
        }`}
      >
        <p
          className="mt-2 text-[1.3rem] font-bold text-[#610000]"
          style={{ fontFamily: "var(--font-geist-sans), sans-serif" }}
        >
          25.01.2027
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
  return (
    <div className="event-timeline">
      {events.map((event) => (
        <article className="event-item" key={`${event.date}-${event.name}`}>
          <h3 className="event-date-heading scroll-reveal">{event.date}</h3>
          <div className="event-copy">
            <h4 className="font-script text-5xl text-[#60463f] scroll-reveal">
              {event.name}
            </h4>
            <div className="event-media-row mt-1">
              <div className="event-illustration relative h-[50vh] w-[70vw] shrink-0 overflow-hidden rounded-lg border border-[#c89543]/60 shadow-sm">
                <Image
                  src={event.imgLink}
                  alt={
                    event.name === "Mehendi"
                      ? "Mehendi celebration"
                      : `${event.name} event placeholder`
                  }
                  fill
                  sizes="70vw"
                  className="object-cover"
                />
              </div>
              <p className="event-note">{event.note}</p>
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
                  <p className="event-detail event-time text-xs scroll-reveal">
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
  );
}

function SectionDivider() {
  return (
    <div className="section-divider" aria-hidden="true">
      <Image
        src="/assets/sectionDivider.png"
        alt=""
        width={1192}
        height={162}
        sizes="80vw"
        className="section-divider-image"
      />
    </div>
  );
}

export default function Home() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const landingVideoRef = useRef<HTMLVideoElement>(null);
  const couplePhotoSectionRef = useRef<HTMLElement>(null);
  const couplePhotoFrameRef = useRef<HTMLDivElement>(null);
  const couplePhotoStackRef = useRef<HTMLDivElement>(null);
  const couplePhotoDragRef = useRef<CouplePhotoDrag | null>(null);
  const couplePhotoDragGhostRef = useRef<HTMLDivElement>(null);
  const couplePhotoDropTargetRef = useRef<HTMLElement | null>(null);
  const couplePhotoTransitionTimeoutRef = useRef<number | undefined>(undefined);
  const activePhotoIndexRef = useRef(0);
  const couplePhotoPinnedRef = useRef(false);
  const photoTransitioningRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isLandingVideoLoaded, setIsLandingVideoLoaded] = useState(false);
  const [hasLandingVideoStarted, setHasLandingVideoStarted] = useState(false);
  const [curtainsVisible, setCurtainsVisible] = useState(false);
  const [curtainsOpened, setCurtainsOpened] = useState(false);
  const [dateRevealed, setDateRevealed] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [couplePhotoDrag, setCouplePhotoDrag] =
    useState<CouplePhotoDrag | null>(null);
  const [rsvpSent, setRsvpSent] = useState(false);

  const [name, setName] = useState("");
  const [numberOfPeople, setNumberOfPeople] = useState("undecided");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isDance, setIsDance] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  interface RsvpRequest {
    name: string;
    numberOfPeople: string;
    phoneNumber: string;
    isDance: boolean | null;
  }

  const handleRsvpSubmit: React.ComponentProps<"form">["onSubmit"] = async (
    e,
  ) => {
    setIsLoading(true);
    e?.preventDefault();
    const requestBody: RsvpRequest = {
      name: name,
      numberOfPeople: numberOfPeople,
      phoneNumber: phoneNumber,
      isDance: isDance,
    };

    try {
      const response = await fetch(
        "https://greedily-passing-devotedly.ngrok-free.dev/api/sendMail",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        },
      );

      const result = await response.text();

      if (!response.ok) {
        throw new Error(result || "Something went wrong");
      }

      console.log("Success:", result);
      setRsvpSent(true);
    } catch (error) {
      console.error("API Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;

    const section = couplePhotoSectionRef.current;
    if (!section) return;

    let lastScrollY = window.scrollY;

    const sectionIsActive = () => {
      const bounds = section.getBoundingClientRect();
      return bounds.bottom > 0 && bounds.top < window.innerHeight;
    };

    const scrollIsLocked = () =>
      activePhotoIndexRef.current < couplePhotoCount - 1 ||
      photoTransitioningRef.current ||
      couplePhotoDragRef.current !== null;

    const handlePageScroll = () => {
      const currentScrollY = window.scrollY;
      const movingDown = currentScrollY > lastScrollY;
      lastScrollY = currentScrollY;

      const bounds = section.getBoundingClientRect();
      const sectionIsVisible =
        bounds.bottom > 0 && bounds.top < window.innerHeight;

      if (!scrollIsLocked()) {
        if (!sectionIsVisible) couplePhotoPinnedRef.current = false;
        return;
      }

      if (!couplePhotoPinnedRef.current) {
        if (sectionIsVisible || (movingDown && bounds.bottom <= 0)) {
          couplePhotoPinnedRef.current = true;
          window.scrollTo(window.scrollX, currentScrollY + bounds.top);
        }
        return;
      }

      if (Math.abs(bounds.top) > 1) {
        window.scrollTo(window.scrollX, currentScrollY + bounds.top);
      }
    };

    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY || !sectionIsActive()) return;
      if (scrollIsLocked()) event.preventDefault();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.matches("input, textarea, select, button, a"))
      ) {
        return;
      }

      const isScrollingDown = ["ArrowDown", "PageDown", " ", "End"].includes(
        event.key,
      );
      const isScrollingUp = ["ArrowUp", "PageUp", "Home"].includes(event.key);
      if (!isScrollingDown && !isScrollingUp) return;
      if (!sectionIsActive()) return;
      if (scrollIsLocked()) event.preventDefault();
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (
        !couplePhotoDragRef.current &&
        sectionIsActive() &&
        scrollIsLocked()
      ) {
        event.preventDefault();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("scroll", handlePageScroll, { passive: true });
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    handlePageScroll();

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("scroll", handlePageScroll);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("touchmove", handleTouchMove);
      if (couplePhotoTransitionTimeoutRef.current !== undefined) {
        window.clearTimeout(couplePhotoTransitionTimeoutRef.current);
        couplePhotoTransitionTimeoutRef.current = undefined;
      }
      photoTransitioningRef.current = false;
      couplePhotoPinnedRef.current = false;
    };
  }, [isOpen]);

  const clearPhotoDropTarget = () => {
    couplePhotoDropTargetRef.current?.classList.remove("is-drop-target");
    couplePhotoDropTargetRef.current = null;
  };

  const placePhoto = (photoIndex: number) => {
    if (
      photoIndex !== activePhotoIndexRef.current + 1 ||
      photoIndex >= couplePhotoCount
    ) {
      return;
    }

    activePhotoIndexRef.current = photoIndex;
    couplePhotoPinnedRef.current = true;
    setActivePhotoIndex(photoIndex);
    const sectionTop =
      couplePhotoSectionRef.current?.getBoundingClientRect().top;
    if (sectionTop !== undefined && Math.abs(sectionTop) > 1) {
      window.scrollTo(window.scrollX, window.scrollY + sectionTop);
    }

    const duration = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? 0
      : 650;
    photoTransitioningRef.current = duration > 0;
    if (couplePhotoTransitionTimeoutRef.current !== undefined) {
      window.clearTimeout(couplePhotoTransitionTimeoutRef.current);
    }
    if (duration > 0) {
      couplePhotoTransitionTimeoutRef.current = window.setTimeout(() => {
        photoTransitioningRef.current = false;
        couplePhotoTransitionTimeoutRef.current = undefined;
      }, duration + 50);
    }
  };

  const startPhotoDrag = (
    event: PointerEvent<HTMLDivElement>,
    photoIndex: number,
  ) => {
    if (
      photoIndex !== activePhotoIndexRef.current + 1 ||
      photoTransitioningRef.current
    ) {
      return;
    }
    const frame = couplePhotoFrameRef.current;
    if (!frame) return;

    event.preventDefault();
    event.currentTarget.focus();
    const bounds = frame.getBoundingClientRect();
    const drag: CouplePhotoDrag = {
      photoIndex,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      left: event.clientX - bounds.width / 2,
      top: event.clientY - bounds.height / 2,
      width: bounds.width,
      height: bounds.height,
    };
    couplePhotoDragRef.current = drag;
    setCouplePhotoDrag(drag);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePhotoDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = couplePhotoDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const left = event.clientX - drag.width / 2;
    const top = event.clientY - drag.height / 2;
    if (couplePhotoDragGhostRef.current) {
      couplePhotoDragGhostRef.current.style.left = `${left}px`;
      couplePhotoDragGhostRef.current.style.top = `${top}px`;
    }

    const element = document.elementFromPoint(event.clientX, event.clientY);
    const target = element?.closest("[data-couple-photo-drop]");
    if (
      target instanceof HTMLElement &&
      target !== couplePhotoDropTargetRef.current
    ) {
      clearPhotoDropTarget();
      target.classList.add("is-drop-target");
      couplePhotoDropTargetRef.current = target;
    } else if (!target) {
      clearPhotoDropTarget();
    }
  };

  const finishPhotoDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = couplePhotoDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const stackBounds = couplePhotoStackRef.current?.getBoundingClientRect();
    const draggedDistance = Math.hypot(
      event.clientX - drag.startX,
      event.clientY - drag.startY,
    );
    const releasedOutsideStack =
      stackBounds !== undefined &&
      (event.clientX < stackBounds.left ||
        event.clientX > stackBounds.right ||
        event.clientY < stackBounds.top ||
        event.clientY > stackBounds.bottom);

    if (draggedDistance >= 24 && releasedOutsideStack) {
      placePhoto(drag.photoIndex);
    }

    couplePhotoDragRef.current = null;
    setCouplePhotoDrag(null);
    clearPhotoDropTarget();
  };

  const cancelPhotoDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (couplePhotoDragRef.current?.pointerId !== event.pointerId) return;
    couplePhotoDragRef.current = null;
    setCouplePhotoDrag(null);
    clearPhotoDropTarget();
  };

  const handlePhotoKeyDown = (
    event: ReactKeyboardEvent<HTMLDivElement>,
    photoIndex: number,
  ) => {
    if (
      photoIndex !== activePhotoIndexRef.current + 1 ||
      (event.key !== "Enter" && event.key !== " ")
    ) {
      return;
    }
    event.preventDefault();
    placePhoto(photoIndex);
  };

  useEffect(() => {
    if (
      !dateRevealed ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const burstCount = 8;
    const dropConfetti = () => {
      for (let index = 0; index < burstCount; index += 1) {
        const color =
          celebrationConfettiColors[
            Math.floor(Math.random() * celebrationConfettiColors.length)
          ];

        confetti({
          angle: 270,
          spread: 50,
          particleCount: 1,
          startVelocity: 2.5 + Math.random() * 1.5,
          decay: 0.99,
          gravity: 0.1,
          drift: (Math.random() - 0.5) * 0.6,
          ticks: 300,
          origin: { x: (index + 0.5) / burstCount, y: 0 },
          colors: [color],
          shapes: ["square", "circle"],
          scalar: 0.8 + Math.random() * 0.6,
          zIndex: 5,
          disableForReducedMotion: true,
        });
      }
    };

    let intervalId: number | undefined;
    let hasFiredPartyPoppers = false;

    const firePartyPoppers = () => {
      if (hasFiredPartyPoppers) return;
      hasFiredPartyPoppers = true;

      confetti({
        angle: 315,
        spread: 100,
        particleCount: 200,
        startVelocity: 16,
        decay: 0.94,
        gravity: 0.8,
        ticks: 260,
        origin: { x: 0, y: 0.1 },
        colors: celebrationConfettiColors,
        shapes: ["square", "circle"],
        scalar: 0.9 + Math.random() * 0.4,
        zIndex: 5,
        disableForReducedMotion: true,
      });

      confetti({
        angle: 225,
        spread: 100,
        particleCount: 200,
        startVelocity: 16,
        decay: 0.94,
        gravity: 0.8,
        ticks: 260,
        origin: { x: 1, y: 0.1 },
        colors: celebrationConfettiColors,
        shapes: ["square", "circle"],
        scalar: 0.9 + Math.random() * 0.4,
        zIndex: 5,
        disableForReducedMotion: true,
      });
    };

    const startConfetti = () => {
      if (intervalId !== undefined) return;
      firePartyPoppers();
      dropConfetti();
      intervalId = window.setInterval(dropConfetti, 800);
    };

    startConfetti();

    return () => {
      if (intervalId !== undefined) window.clearInterval(intervalId);
      confetti.reset();
    };
  }, [dateRevealed]);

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

  function startLandingVideo() {
    const video = landingVideoRef.current;
    const audio = audioRef.current;

    if (!video || !isLandingVideoLoaded || hasLandingVideoStarted) {
      return;
    }

    // Call play() for both media elements synchronously within this tap/click.
    // This is important because browsers require a user gesture for audio playback.
    setHasLandingVideoStarted(true);

    const videoPlayback = video.play();
    const audioPlayback = audio?.play();

    void videoPlayback.catch((error: unknown) => {
      setHasLandingVideoStarted(false);
      audio?.pause();
      console.error("Failed to play landing video:", error);
    });

    if (audioPlayback) {
      void audioPlayback.catch((error: unknown) => {
        console.error(
          "Failed to play wedding audio. Check that /assets/jashn_e_bahara_instr.mp3 exists and is a valid audio file:",
          error,
        );
      });
    }
  }

  function openInvitation() {
    // This runs only when the landing video has finished playing.
    setIsOpen(true);
    setCurtainsVisible(true);
    window.setTimeout(() => setCurtainsOpened(true), 120);
  }

  return (
    <main
      aria-busy={!isOpen && !isLandingVideoLoaded}
      className={`invitation-page relative min-h-dvh w-full text-[#493a36] ${
        isOpen ? "" : "landing-page"
      } ${!isOpen && !isLandingVideoLoaded ? "landing-loading" : ""}`}
    >
      {!isOpen && (
        <video
          ref={landingVideoRef}
          className={`landing-video ${isLandingVideoLoaded ? "is-loaded" : ""}`}
          src="/assets/openingVideo.mp4"
          muted
          playsInline
          preload="auto"
          aria-hidden="true"
          onLoadedData={() => setIsLandingVideoLoaded(true)}
          onCanPlay={() => setIsLandingVideoLoaded(true)}
          onPlay={() => setHasLandingVideoStarted(true)}
          onEnded={openInvitation}
          onError={(event) => {
            console.error(
              "Failed to load landing video:",
              event.currentTarget.currentSrc || event.currentTarget.src,
            );
          }}
        />
      )}
      <audio
        ref={audioRef}
        src="/assets/jashn_e_bahara_instr.mp3"
        loop
        preload="auto"
        className="hidden"
        aria-hidden="true"
      />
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
              className="story-section intro-section section-divider-before text-center"
              id="couple"
            >
              <h1 className="intro-sequence-header section-display-heading font-script text-3xl font-[300] italic text-[#70251f] mb-4">
                We&apos;re getting married!
              </h1>
              <figure className="intro-sequence-photo mb-5">
                <div className="relative h-[30vh] w-[65vw] overflow-hidden">
                  <Image
                    src="/assets/coupleLogo.png"
                    alt="Shivani and Piyush"
                    fill
                    sizes="70vw"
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
                  <span>&nbsp;of Subhash &amp; Kavita Gupta</span>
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
                  <span>&nbsp;of Parmanand &amp; Sunita Sarawagi</span>
                </p>
              </div>
            </section>

            <SectionDivider />

            <section
              className="story-section invitation-date-section section-divider-before section-divider-after text-center"
              id="welcome"
            >
              <div className="invitation-date-layout">
                <div className="invitation-message">
                  <p className="section-kicker scroll-reveal">
                    With joyful hearts
                  </p>
                  <h2 className="section-title section-display-heading scroll-reveal font-script text-5xl font-[300] text-[#70251f]">
                    You&apos;re Invited
                  </h2>
                  <p className="invitation-copy scroll-reveal">
                    With immense joy, the Gupta Family cordially invites you to
                    join us in celebrating this beautiful occasion. Your
                    presence and blessings will make our celebration even more
                    special! ❤️
                  </p>
                </div>

                <div
                  className={`date-section flex flex-col items-center mt-16 ${
                    dateRevealed ? "date-revealed" : ""
                  }`}
                  id="date"
                >
                  <h2 className="section-title section-display-heading scroll-reveal font-script text-2xl text-[#70251f]">
                    Save the Date
                  </h2>
                  <div className="date-scratch-slot">
                    <ScratchDate
                      revealed={dateRevealed}
                      onReveal={() => setDateRevealed(true)}
                    />
                  </div>
                  {dateRevealed && (
                    <div className="date-reveal-details">
                      <p className="max-w-xs text-center text-md italic leading-6 text-[#8a7163]">
                        Counting down moments until the celebration begins...
                      </p>
                      <WeddingCountdown />
                      <a
                        className="mt-2 flex h-8 w-[70vw] items-center justify-center gap-1.5 rounded-xl bg-[#4285F4] px-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#3367D6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3367D6]"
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
                  )}
                </div>
              </div>
            </section>

            <SectionDivider />

            <section
              className="story-section section-divider-before section-divider-after text-center"
              id="venue"
            >
              <div className="event-section-heading w-full text-center">
                <p className="section-kicker scroll-reveal">
                  Find your way to us
                </p>
                <h2 className="section-title section-display-heading mb-2 scroll-reveal font-[300] text-5xl text-[#70251f]">
                  Venue
                </h2>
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

            <SectionDivider />

            <section
              className="story-section section-divider-before section-divider-after"
              id="events"
            >
              <div className="event-section-heading w-full text-center">
                <h2 className="section-title section-display-heading scroll-reveal font-[300] text-5xl text-[#70251f]">
                  Events Timeline
                </h2>
              </div>
              <WeddingEventList events={weddingEvents.slice(0, 4)} />
            </section>

            <SectionDivider />

            <section
              className="story-section section-divider-before section-divider-after"
              id="events-wedding-day"
            >
              <div className="event-section-heading w-full text-center">
                <h2 className="section-title section-display-heading scroll-reveal font-[300] text-5xl text-[#70251f]">
                  Wedding Day
                </h2>
              </div>
              <WeddingEventList events={weddingEvents.slice(4)} />
            </section>

            <SectionDivider />

            <section
              className="rsvp-section section-divider-after text-center"
              id="rsvp"
            >
              <p className="section-kicker">Your presence is our present</p>

              <h2 className="section-title section-display-heading font-script text-4xl text-[#70251f]">
                Kindly RSVP
              </h2>

              <p className="mt-3 text-sm text-[#8a7163]">
                Please share your details and join the Sangeet celebrations.
              </p>

              {rsvpSent ? (
                <div className="rsvp-confirmation mx-auto p-4" role="status">
                  <p className="font-script text-2xl text-[#60463f]">
                    Thank you for responding!
                  </p>
                  <p className="mt-2 text-xs text-[#80695a]">
                    Your RSVP has been submitted successfully.
                  </p>
                  <button
                    type="button"
                    className="mt-3 text-xs underline"
                    onClick={() => setRsvpSent(false)}
                  >
                    Edit response
                  </button>
                </div>
              ) : (
                <form
                  className="rsvp-form mx-auto grid w-full max-w-md grid-cols-2 gap-2 text-left"
                  onSubmit={handleRsvpSubmit}
                >
                  <label className="form-label col-span-2">
                    Your name
                    <input
                      className="form-control"
                      name="name"
                      autoComplete="name"
                      required
                      placeholder="Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </label>

                  <label className="form-label">
                    Number of guests
                    <select
                      className="form-control"
                      name="numberOfPeople"
                      value={numberOfPeople}
                      onChange={(e) => setNumberOfPeople(e.target.value)}
                      required
                    >
                      <option value="undecided">Not decided</option>
                      {Array.from({ length: 6 }, (_, index) => {
                        const count = index + 1;
                        return (
                          <option key={count} value={count}>
                            {count}
                          </option>
                        );
                      })}
                    </select>
                  </label>

                  <label className="form-label">
                    Phone number
                    <input
                      className="form-control"
                      name="phoneNumber"
                      type="tel"
                      autoComplete="tel"
                      inputMode="tel"
                      required
                      placeholder="Phone number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </label>

                  <label className="form-label col-span-2">
                    Would you like to dance at the Sangeet?
                    <select
                      className="form-control"
                      name="isDance"
                      value={isDance === null ? "" : String(isDance)}
                      onChange={(e) =>
                        setIsDance(
                          e.target.value === ""
                            ? null
                            : e.target.value === "true",
                        )
                      }
                      required
                    >
                      <option value="" disabled>
                        Choose an option
                      </option>
                      <option value="true">Yes, I'd love to!</option>
                      <option value="false">No, thank you</option>
                    </select>
                  </label>

                  <button
                    className="save-date-button col-span-2 w-full rounded-full px-6 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#fff9ef] disabled:cursor-not-allowed disabled:opacity-70"
                    type="submit"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="h-3 w-3 animate-spin rounded-full border-2 border-[#fff9ef] border-t-transparent" />
                        Sending...
                      </span>
                    ) : (
                      "Send RSVP"
                    )}
                  </button>

                  <p className="col-span-2 text-center text-[11px] text-[#9a816d]">
                    Please confirm your details before submitting.
                  </p>
                </form>
              )}
            </section>
          </div>
        </>
      ) : isLandingVideoLoaded && !hasLandingVideoStarted ? (
        <div className="landing-controls">
          <button
            type="button"
            onClick={startLandingVideo}
            aria-label="Tap anywhere on the screen to play the wedding invitation video and music"
            className="landing-open-button"
          />
        </div>
      ) : null}
    </main>
  );
}
