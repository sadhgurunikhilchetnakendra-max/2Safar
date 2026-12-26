import type { BudgetBreakdown, Language, TripPlan, TripRequest } from '../types.js';
import type { TripMoodId } from './themeMood.js';
import { MOOD_META, makeTripCode } from './themeMood.js';
import { formatINR } from './format.js';
import { shortPlace } from './links.js';
import { getInteractiveStrings } from '../i18n/interactiveStrings.js';

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 4 && ctx.measureText(`${clipped}…`).width > maxWidth) {
    clipped = clipped.slice(0, -1);
  }
  return `${clipped}…`;
}

export function renderPostcardCanvas(
  canvas: HTMLCanvasElement,
  params: {
    request: TripRequest;
    plan: TripPlan;
    budget: BudgetBreakdown;
    language: Language;
    mood: TripMoodId;
    styleLabel: string;
  },
): void {
  const { request, plan, budget, language, mood, styleLabel } = params;
  const strings = getInteractiveStrings(language).postcard;
  const moodColors = MOOD_META[mood];
  const width = 1080;
  const height = 1350;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const fontStack = '"Noto Sans Devanagari", "Plus Jakarta Sans", "Inter", system-ui, sans-serif';

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, moodColors.postcardTop);
  grad.addColorStop(1, moodColors.postcardBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative arcs
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(width * 0.9, height * 0.08, 320, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width * 0.1, height * 0.95, 280, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Main postcard white ticket body
  const cardX = 76;
  const cardY = 86;
  const cardW = width - cardX * 2;
  const cardH = height - cardY * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.28)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 20;
  roundRect(ctx, cardX, cardY, cardW, cardH, 48);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();

  // Top tinted band
  ctx.save();
  roundRect(ctx, cardX, cardY, cardW, 430, 48);
  ctx.clip();
  const topGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + 430);
  topGrad.addColorStop(0, moodColors.postcardTop);
  topGrad.addColorStop(1, moodColors.bright);
  ctx.fillStyle = topGrad;
  ctx.fillRect(cardX, cardY, cardW, 430);
  ctx.restore();

  // Bottom sharp edge fill inside header band
  ctx.fillStyle = moodColors.postcardTop;
  ctx.save();
  const flatGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + 430);
  flatGrad.addColorStop(0, moodColors.postcardTop);
  flatGrad.addColorStop(1, moodColors.bright);
  ctx.fillStyle = flatGrad;
  ctx.fillRect(cardX, cardY + 370, cardW, 60);
  ctx.restore();

  // Brand + Trip Code
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `700 28px ${fontStack}`;
  ctx.fillText('SafarEasy', cardX + 54, cardY + 76);

  const code = makeTripCode(request);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.font = `600 24px monospace`;
  ctx.fillText(code, cardX + cardW - 54, cardY + 76);
  ctx.textAlign = 'left';

  // Mood badge
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  roundRect(ctx, cardX + 54, cardY + 108, 320, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText(getInteractiveStrings(language).moods[mood], cardX + 78, cardY + 139);

  // Route headline
  const fromShort = shortPlace(request.from);
  const toShort = shortPlace(request.to);
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 58px ${fontStack}`;
  ctx.fillText(wrapText(ctx, fromShort, cardW - 108), cardX + 54, cardY + 232);

  // Route connector line
  ctx.save();
  ctx.strokeStyle = moodColors.accent;
  ctx.lineWidth = 6;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  ctx.moveTo(cardX + 58, cardY + 268);
  ctx.lineTo(cardX + 340, cardY + 268);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(`~${plan.distanceKm} km`, cardX + 362, cardY + 277);

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 66px ${fontStack}`;
  ctx.fillText(wrapText(ctx, toShort, cardW - 108), cardX + 54, cardY + 356);

  // Ticket meta pills
  const pillY = cardY + 382;
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText(
    `${budget.totalDays} ${strings.daysSuffix}   •   ${request.travelers} ${strings.travelersSuffix}   •   ${styleLabel}`,
    cardX + 54,
    pillY + 26,
  );

  // Perforation cutouts & dashed line
  const perfY = cardY + 430;
  ctx.save();
  ctx.strokeStyle = 'rgba(15,76,92,0.18)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 14]);
  ctx.beginPath();
  ctx.moveTo(cardX + 44, perfY);
  ctx.lineTo(cardX + cardW - 44, perfY);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = moodColors.postcardTop;
  ctx.beginPath();
  ctx.arc(cardX, perfY, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = moodColors.postcardBottom;
  ctx.beginPath();
  ctx.arc(cardX + cardW, perfY, 26, 0, Math.PI * 2);
  ctx.fill();

  // Budget hero box
  const boxY = perfY + 56;
  ctx.fillStyle = moodColors.surfaceTint;
  roundRect(ctx, cardX + 52, boxY, cardW - 104, 196, 30);
  ctx.fill();
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#54707a';
  ctx.font = `700 26px ${fontStack}`;
  ctx.fillText(strings.perPerson, cardX + 86, boxY + 58);

  ctx.fillStyle = moodColors.deep;
  ctx.font = `800 84px ${fontStack}`;
  ctx.fillText(formatINR(budget.totalPerPerson), cardX + 86, boxY + 148);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#54707a';
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText(strings.groupTotal, cardX + cardW - 86, boxY + 98);
  ctx.fillStyle = '#102a33';
  ctx.font = `800 42px ${fontStack}`;
  ctx.fillText(formatINR(budget.groupTotal), cardX + cardW - 86, boxY + 148);
  ctx.textAlign = 'left';

  // Top 3 stops
  const stopsY = boxY + 256;
  ctx.fillStyle = moodColors.primary;
  ctx.font = `800 30px ${fontStack}`;
  ctx.fillText(strings.topStopsHeading, cardX + 54, stopsY);

  const topStops = plan.itinerary
    .flatMap((d) => d.stops.map((s) => ({ day: d.day, name: s.name, why: s.why })))
    .slice(0, 3);

  topStops.forEach((stop, index) => {
    const sy = stopsY + 34 + index * 102;
    ctx.fillStyle = moodColors.accent;
    ctx.beginPath();
    ctx.arc(cardX + 74, sy + 28, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 22px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(index + 1), cardX + 74, sy + 36);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#102a33';
    ctx.font = `700 30px ${fontStack}`;
    ctx.fillText(wrapText(ctx, stop.name, cardW - 180), cardX + 116, sy + 26);

    ctx.fillStyle = '#54707a';
    ctx.font = `500 23px ${fontStack}`;
    ctx.fillText(wrapText(ctx, stop.why, cardW - 180), cardX + 116, sy + 60);
  });

  // Footer stamp
  const footerY = cardY + cardH - 56;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 54, footerY - 38);
  ctx.lineTo(cardX + cardW - 54, footerY - 38);
  ctx.stroke();

  ctx.fillStyle = '#54707a';
  ctx.font = `600 24px ${fontStack}`;
  ctx.fillText(strings.approxStamp, cardX + 54, footerY);

  ctx.textAlign = 'right';
  ctx.fillStyle = moodColors.primary;
  ctx.font = `700 24px ${fontStack}`;
  ctx.fillText('safareasy.app', cardX + cardW - 54, footerY);
  ctx.textAlign = 'left';
}
