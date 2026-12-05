export interface FlexCardParams {
  athleteName: string;
  moduleTitle: string;
  category: string;
  level: string;
  durationMins: number;
  calories: number;
  drillsCompleted: number;
  totalDrills: number;
  aiReps: number;
  prHighlight?: string | null;
}

export function downloadWorkoutFlexCard(params: FlexCardParams): void {
  if (typeof window === "undefined") return;

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background gradient (Deep Navy)
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#071A34");
  bg.addColorStop(0.55, "#0D2951");
  bg.addColorStop(1, "#071A34");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric dot grid
  ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
  for (let x = 40; x < width; x += 36) {
    for (let y = 40; y < height; y += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Top Coral Accent Stripe
  ctx.fillStyle = "#FE9C5F";
  ctx.fillRect(0, 0, width, 14);

  // Diagonal Corner Accent
  ctx.fillStyle = "rgba(254, 156, 95, 0.14)";
  ctx.beginPath();
  ctx.moveTo(width - 360, 0);
  ctx.lineTo(width, 0);
  ctx.lineTo(width, 360);
  ctx.closePath();
  ctx.fill();

  // Brand Header
  ctx.fillStyle = "#FE9C5F";
  ctx.font = "900 34px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillText("STRIVEXIS", 80, 120);

  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.font = "700 22px monospace";
  ctx.fillText("HUMAN PERFORMANCE TELEMETRY", 80, 158);

  // Date & Athlete Pill
  const dateStr = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  ctx.fillStyle = "rgba(255,255,255,0.1)";
  roundRect(ctx, 80, 210, width - 160, 74, 20);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 26px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillText(params.athleteName.toUpperCase(), 115, 256);
  ctx.fillStyle = "#FE9C5F";
  ctx.font = "700 22px monospace";
  ctx.textAlign = "right";
  ctx.fillText(dateStr.toUpperCase(), width - 115, 256);
  ctx.textAlign = "left";

  // Category & Level Label
  ctx.fillStyle = "#FE9C5F";
  ctx.font = "800 26px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  ctx.fillText(`${params.category.toUpperCase()}  •  ${params.level.toUpperCase()}`, 80, 385);

  // Workout Title (wrapped cleanly)
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 68px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
  const nextY = drawWrappedText(ctx, params.moduleTitle.toUpperCase(), 80, 468, width - 160, 80);

  // Coral Divider Rule
  ctx.fillStyle = "#FE9C5F";
  ctx.fillRect(80, nextY + 12, 140, 8);

  // 2x2 Stats Cards
  const cardTop = nextY + 75;
  const cardW = (width - 190) / 2;
  const cardH = 220;
  const stats = [
    { label: "ESTIMATED BURN", value: `${params.calories}`, unit: "KCAL", accent: true },
    { label: "SESSION DURATION", value: `${params.durationMins}`, unit: "MINUTES", accent: false },
    {
      label: params.aiReps > 0 ? "AI CAMERA REPS" : "DRILLS COMPLETED",
      value: params.aiReps > 0 ? `${params.aiReps}` : `${params.drillsCompleted}/${params.totalDrills}`,
      unit: params.aiReps > 0 ? "REPS TRACKED" : "MOVEMENTS",
      accent: false,
    },
    { label: "COMPLETION", value: "100%", unit: "VERIFIED", accent: true },
  ];

  stats.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 80 + col * (cardW + 30);
    const y = cardTop + row * (cardH + 28);

    ctx.fillStyle = "rgba(255,255,255,0.06)";
    roundRect(ctx, x, y, cardW, cardH, 28);
    ctx.fill();
    ctx.strokeStyle = st.accent ? "rgba(254, 156, 95, 0.5)" : "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, cardW, cardH, 28);
    ctx.stroke();

    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "800 20px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText(st.label, x + 32, y + 52);

    ctx.fillStyle = st.accent ? "#FE9C5F" : "#FFFFFF";
    ctx.font = "900 74px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText(st.value, x + 32, y + 142);

    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "700 20px monospace";
    ctx.fillText(st.unit, x + 32, y + 186);
  });

  // Optional PR Banner
  if (params.prHighlight) {
    const prY = cardTop + 2 * (cardH + 28) + 12;
    ctx.fillStyle = "#FE9C5F";
    roundRect(ctx, 80, prY, width - 160, 72, 20);
    ctx.fill();
    ctx.fillStyle = "#071A34";
    ctx.font = "900 28px -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif";
    ctx.fillText(`★  ${params.prHighlight.toUpperCase()}`, 115, prY + 46);
  }

  // Footer
  ctx.fillStyle = "rgba(255,255,255,0.4)";
  ctx.font = "700 22px monospace";
  ctx.fillText("PRECISION TRAINING  •  SCIENTIFIC CADENCE", 80, height - 70);

  // Trigger Download
  const slugSafe = params.moduleTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const link = document.createElement("a");
  link.download = `strivexis-${slugSafe}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let curY = y;

  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line.trim(), x, curY);
      line = words[n] + " ";
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, curY);
  return curY;
}
