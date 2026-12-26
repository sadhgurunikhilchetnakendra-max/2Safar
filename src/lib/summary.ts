import type { BudgetBreakdown, BudgetInputs, BudgetStatus, TripPlan, TripRequest } from '../types';
import { formatINR } from './format';
import { FOOD_TIERS, LOCAL_TIERS, MODE_META, averageRoomRate, routeOneWayPerPerson } from './trip';

export function buildWhatsAppSummary(
  request: TripRequest,
  plan: TripPlan,
  inputs: BudgetInputs,
  budget: BudgetBreakdown,
  status: BudgetStatus,
): string {
  const route = plan.howToReach[inputs.selectedReachIndex] ?? plan.howToReach[0];
  const tier = plan.stayTiers[inputs.selectedTierIndex] ?? plan.stayTiers[0];
  const food = FOOD_TIERS[inputs.foodTier] ?? FOOD_TIERS[2];
  const local = LOCAL_TIERS[inputs.localTier] ?? LOCAL_TIERS[2];
  const lines: string[] = [];

  lines.push('*SafarEasy trip plan* (approximate)');
  lines.push(`📍 ${request.from} → ${request.to}`);
  lines.push(
    `🗓 ${budget.totalDays} days (${budget.baseDays} base${budget.extensionDays ? ` + ${budget.extensionDays} nearby` : ''}) · ${request.travelers} traveler${request.travelers === 1 ? '' : 's'} · ${inputs.selectedBudgetStyle} style`,
  );
  lines.push('');

  if (inputs.ownVehicle) {
    lines.push(
      `🚗 Own vehicle: ${budget.ownVehicleRoundTripKm} km round trip · fuel ${formatINR(budget.ownVehicleFuelCost)} + tolls/parking split → ${formatINR(budget.transportPerPerson)}/person`,
    );
  } else if (route) {
    const items = route.costItems.length
      ? ` (${route.costItems.map((item) => `${item.label} ${formatINR(item.amount)}`).join(' + ')})`
      : '';
    lines.push(
      `🚌 Transport: ${MODE_META[route.mode].label} — ${formatINR(routeOneWayPerPerson(route))} one-way${items} × 2 = ${formatINR(budget.transportPerPerson)}/person round trip`,
    );
  }

  if (inputs.noStay || !tier) {
    lines.push('🏨 Stay: No stay selected');
  } else {
    lines.push(
      `🏨 Stay: ${tier.name} — ${formatINR(averageRoomRate(tier))}/room/night × ${budget.rooms} room(s) ÷ ${request.travelers} × ${budget.nights} night(s) = ${formatINR(budget.stayPerPerson)}/person`,
    );
  }

  lines.push(
    `🍲 Food: ${formatINR(budget.foodPerPerson)}/person (${food.label}, ${budget.styleMultiplier}× style, ${food.multiplier}× tier)`,
  );
  lines.push(
    `🛺 Local travel: ${formatINR(budget.localPerPerson)}/person (${local.label}, ${local.multiplier}× tier)`,
  );
  lines.push(`🎟 Entries & activities: ${formatINR(budget.entriesPerPerson)}/person`);
  lines.push(`🛟 Emergency buffer (${inputs.bufferPercent}%): ${formatINR(budget.bufferPerPerson)}/person`);

  for (const extension of budget.extensions) {
    lines.push(
      `➕ +1 day: ${extension.name} — ${formatINR(extension.perPerson)}/person (stay ${formatINR(extension.items.stayPerPerson)} + food ${formatINR(extension.items.foodPerPerson)} + local ${formatINR(extension.items.localTransportPerPerson)} + entry ${formatINR(extension.items.entryPerPerson)})`,
    );
  }

  lines.push('');
  lines.push(`💰 *Per person: ${formatINR(budget.totalPerPerson)}*`);
  lines.push(`👥 *Group total (${request.travelers}): ${formatINR(budget.groupTotal)}*`);
  lines.push(
    `🎯 Target: ${formatINR(request.budgetPerPerson)}/person — ${status.label}${status.difference > 0 ? ` by ${formatINR(status.difference)}` : status.difference < 0 ? ` (${formatINR(Math.abs(status.difference))} spare)` : ''}`,
  );
  lines.push('');
  lines.push('All fares, timings and tariffs are approximate ₹ estimates. Verify live details on IRCTC, RedBus, Google Maps or official sites before booking.');
  return lines.join('\n');
}
