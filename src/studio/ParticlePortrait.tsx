import { useEffect, useRef } from "react";
import { config } from "../config";

const tau = Math.PI * 2;
function smooth(n: number) {
  const x = Math.min(1, Math.max(0, n));
  return x * x * (3 - 2 * x);
}

// Use the alpha channel of the same cutout that is shown at full resolution.
function sample(img: HTMLImageElement, compact: boolean) {
  const source = document.createElement("canvas");
  const w = (source.width = compact ? 68 : 98),
    h = (source.height = Math.round(w * 1.25));
  const ctx = source.getContext("2d");
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const dots = [];
  let seed = 735;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 128) continue;
      const a = random() * tau,
        z = random() * 2 - 1;
      const shell = Math.sqrt(1 - z * z);
      const ring = random();
      const r =
        ring < 0.6
          ? 0.3 * shell
          : ring < 0.86
            ? 0.37 + random() * 0.006
            : 0.444 + random() * 0.008;
      const angle = random() * tau,
        distance = 0.28 + random() * 0.35;
      dots.push({
        x: (x + 0.5) / w - 0.5,
        y: ((y + 0.5) / h - 0.5) * 1.25,
        startX: Math.cos(angle) * distance,
        startY: Math.sin(angle) * distance,
        endX: r * Math.cos(a),
        endY: r * Math.sin(a),
        delay: random(),
        light: data[i] / 255,
        bright: random(),
        spin: random() - 0.5,
      });
    }
  return dots;
}

function reticle(ctx: CanvasRenderingContext2D, alpha: number) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 0.38);
  glow.addColorStop(0, "#edffff");
  glow.addColorStop(0.065, "#92faff");
  glow.addColorStop(0.23, "#258fcc87");
  glow.addColorStop(1, "#2b60ff00");
  ctx.fillStyle = glow;
  ctx.fillRect(-0.4, -0.4, 0.8, 0.8);
  for (let i = 0; i < 120; i++) {
    const a = (i * tau) / 120;
    ctx.strokeStyle = i % 10 ? "#93ebff77" : "#ffbd94";
    ctx.lineWidth = i % 10 ? 0.0014 : 0.004;
    ctx.beginPath();
    ctx.moveTo(0.46 * Math.cos(a), 0.46 * Math.sin(a));
    const r = i % 10 ? 0.47 : 0.488;
    ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    ctx.stroke();
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6 + 0.09;
    for (const radius of [0.096, 0.15, 0.32, 0.407]) {
      ctx.strokeStyle = radius === 0.407 ? "#ffc49f" : "#adf5ff9c";
      ctx.lineWidth = radius === 0.407 ? 0.007 : 0.002;
      ctx.beginPath();
      ctx.arc(0, 0, radius, a, a + 0.79);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function ParticlePortrait({ still }: { still: boolean }) {
  const photo = useRef<HTMLImageElement>(null),
    surface = useRef<HTMLCanvasElement>(null),
    track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const img = photo.current!,
      canvas = surface.current!,
      container = track.current!;
    if (still) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      visible = false,
      destroyed = false;
    let dots: ReturnType<typeof sample> = [];
    const compact = matchMedia("(pointer: coarse)").matches;
    function paint() {
      if (!ctx || !dots.length || !visible || document.hidden) return;
      const width = canvas.clientWidth;
      const size = Math.min(
        900,
        Math.round(width * Math.min(devicePixelRatio, 2)),
      );
      if (!size) return;
      if (canvas.width !== size || canvas.height !== Math.round(size * 1.25)) {
        canvas.width = size;
        canvas.height = Math.round(size * 1.25);
      }
      ctx.setTransform(size, 0, 0, size, size / 2, canvas.height / 2);
      ctx.clearRect(-0.51, -0.64, 1.02, 1.28);
      const top = container.getBoundingClientRect().top;
      const arrive = smooth(
        (innerHeight * 0.98 - top) / Math.max(80, innerHeight * 0.98 - 185),
      );
      const depart = smooth((15 - top) / Math.max(160, innerHeight * 0.31));
      const reveal = smooth((arrive - 0.4) / 0.6) * (1 - smooth(depart / 0.64));
      img.style.setProperty("--edge", reveal * 100 + "%");
      img.style.clipPath = "inset(0 0 " + 100 * (1 - reveal) + "% 0)";
      if (reveal === 1) return;
      const core = smooth((depart - 0.48) / 0.52);
      reticle(ctx, core);
      ctx.globalCompositeOperation = "lighter";
      for (const dot of dots) {
        const row = dot.y / 1.25 + 0.5;
        const near = smooth((arrive - 0.14 * dot.delay) / 0.5);
        const away = smooth(
          (depart - 0.17 * dot.delay - 0.24 * (1 - row)) / 0.59,
        );
        const dx =
          dot.x + (dot.startX - dot.x) * (1 - near) + (dot.endX - dot.x) * away;
        const dy =
          dot.y + (dot.startY - dot.y) * (1 - near) + (dot.endY - dot.y) * away;
        const angle = dot.spin * ((1 - near) * 1.7 + away * (1 - away) * 6);
        const x = dx * Math.cos(angle) - dy * Math.sin(angle),
          y = dy * Math.cos(angle) + dx * Math.sin(angle);
        const opacity = smooth((row - reveal + 0.16) / 0.16);
        if (!opacity) continue;
        const radius = (compact ? 0.0046 : 0.0032) * (1 + dot.bright);
        ctx.globalAlpha =
          opacity * (0.24 + 0.45 * dot.bright + 0.26 * dot.light);
        ctx.fillStyle =
          dot.bright > 0.91
            ? "#ffd4ae"
            : dot.bright > 0.6
              ? "#d6fbff"
              : "#54baff";
        ctx.fillRect(x - radius / 2, y - radius / 2, radius, radius);
        if (dot.bright > 0.87) {
          ctx.globalAlpha *= 0.13;
          ctx.fillRect(
            x - radius * 1.6,
            y - radius * 1.6,
            radius * 3.2,
            radius * 3.2,
          );
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
    function request() {
      if (frame || !visible) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) return;
        if (!dots.length)
          img
            .decode()
            .then(() => {
              if (destroyed) return;
              dots = sample(img, compact);
              request();
            })
            .catch(() => {
              /* The ordinary image remains available without sampling. */
            });
        else request();
      },
      { rootMargin: "200px" },
    );
    observer.observe(container);
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    document.addEventListener("visibilitychange", request);
    return () => {
      destroyed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      document.removeEventListener("visibilitychange", request);
      img.style.clipPath = "";
      img.style.removeProperty("--edge");
      canvas.width = 0;
    };
  }, [still]);
  return (
    <div ref={track} className={"portrait-track" + (still ? " static" : "")}>
      <div className="portrait">
        <img
          ref={photo}
          src="/portrait.webp"
          alt={config.developer.fullName}
          loading="lazy"
          width="840"
          height="1050"
        />
        <canvas ref={surface} aria-hidden="true" />
      </div>
    </div>
  );
}
