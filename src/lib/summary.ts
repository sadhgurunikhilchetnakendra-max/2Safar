import type { BudgetBreakdown, BudgetInputs, BudgetStatus, Language, TripPlan, TripRequest } from '../types';
import { getStrings } from '../i18n/translations';
import { formatINR } from './format';
import { FOOD_TIERS, LOCAL_TIERS, averageRoomRate, routeOneWayPerPerson } from './trip';

export function buildWhatsAppSummary(
  request: TripRequest,
  plan: TripPlan,
  inputs: BudgetInputs,
  budget: BudgetBreakdown,
  status: BudgetStatus,
  language?: Language,
): string {
  const lang = language ?? request.language ?? 'hi';
  const t = getStrings(lang);
  const route = plan.howToReach[inputs.selectedReachIndex] ?? plan.howToReach[0];
  const tier = plan.stayTiers[inputs.selectedTierIndex] ?? plan.stayTiers[0];
  const foodMeta = FOOD_TIERS[inputs.foodTier] ?? FOOD_TIERS[2];
  const localMeta = LOCAL_TIERS[inputs.localTier] ?? LOCAL_TIERS[2];
  const foodLabel = t.foodTiers[inputs.foodTier]?.label ?? foodMeta.label;
  const localLabel = t.localTiers[inputs.localTier]?.label ?? localMeta.label;
  const styleLabel = t.styles[inputs.selectedBudgetStyle] ?? inputs.selectedBudgetStyle;
  const statusLabel = t.status[status.label] ?? status.label;
  const lines: string[] = [];

  if (lang === 'hi') {
    lines.push('*SafarEasy यात्रा प्लान* (लगभग अनुमान)');
    lines.push(`📍 ${request.from} → ${request.to}`);
    lines.push(
      `🗓 ${budget.totalDays} दिन (${budget.baseDays} मुख्य${budget.extensionDays ? ` + ${budget.extensionDays} आसपास` : ''}) · ${request.travelers} यात्री · ${styleLabel} स्टाइल`,
    );
    lines.push('');
    if (inputs.ownVehicle) {
      lines.push(
        `🚗 अपनी गाड़ी: ${budget.ownVehicleRoundTripKm} किमी आना-जाना · ईंधन ${formatINR(budget.ownVehicleFuelCost)} + टोल/पार्किंग शेयर → ${formatINR(budget.transportPerPerson)}/व्यक्ति`,
      );
    } else if (route) {
      const items = route.costItems.length
        ? ` (${route.costItems.map((item) => `${item.label} ${formatINR(item.amount)}`).join(' + ')})`
        : '';
      lines.push(
        `🚌 ट्रांसपोर्ट: ${t.modes[route.mode]} — ${formatINR(routeOneWayPerPerson(route))} एक तरफ़ा${items} × 2 = ${formatINR(budget.transportPerPerson)}/व्यक्ति आना-जाना`,
      );
    }
    if (inputs.noStay || !tier) {
      lines.push('🏨 ठहरना: रुकना नहीं चुना गया');
    } else {
      const tierName = t.stayNames[tier.name] ?? tier.name;
      lines.push(
        `🏨 ठहरना: ${tierName} — ${formatINR(averageRoomRate(tier))}/रूम/रात × ${budget.rooms} रूम ÷ ${request.travelers} × ${budget.nights} रात = ${formatINR(budget.stayPerPerson)}/व्यक्ति`,
      );
    }
    lines.push(`🍲 खाना: ${formatINR(budget.foodPerPerson)}/व्यक्ति (${foodLabel}, ${budget.styleMultiplier}× स्टाइल, ${foodMeta.multiplier}× टियर)`);
    lines.push(`🛺 लोकल सफ़र: ${formatINR(budget.localPerPerson)}/व्यक्ति (${localLabel}, ${localMeta.multiplier}× टियर)`);
    lines.push(`🎟 एंट्री व गतिविधियाँ: ${formatINR(budget.entriesPerPerson)}/व्यक्ति`);
    lines.push(`🛟 इमरजेंसी बफ़र (${inputs.bufferPercent}%): ${formatINR(budget.bufferPerPerson)}/व्यक्ति`);
    for (const extension of budget.extensions) {
      lines.push(
        `➕ +1 दिन: ${extension.name} — ${formatINR(extension.perPerson)}/व्यक्ति (ठहरना ${formatINR(extension.items.stayPerPerson)} + खाना ${formatINR(extension.items.foodPerPerson)} + लोकल ${formatINR(extension.items.localTransportPerPerson)} + एंट्री ${formatINR(extension.items.entryPerPerson)})`,
      );
    }
    lines.push('');
    lines.push(`💰 *प्रति व्यक्ति: ${formatINR(budget.totalPerPerson)}*`);
    lines.push(`👥 *कुल ग्रुप (${request.travelers}): ${formatINR(budget.groupTotal)}*`);
    lines.push(
      `🎯 लक्ष्य: ${formatINR(request.budgetPerPerson)}/व्यक्ति — ${statusLabel}${status.difference > 0 ? ` (${formatINR(status.difference)} ज़्यादा)` : status.difference < 0 ? ` (${formatINR(Math.abs(status.difference))} बचत)` : ''}`,
    );
    lines.push('');
    lines.push('सभी किराए, समय और दरें लगभग ₹ अनुमान हैं। बुकिंग से पहले IRCTC, RedBus, Google Maps या आधिकारिक साइट पर लाइव विवरण जाँच लें।');
    return lines.join('\n');
  }

  if (lang === 'hinglish') {
    lines.push('*SafarEasy trip plan* (approx. estimate)');
    lines.push(`📍 ${request.from} → ${request.to}`);
    lines.push(
      `🗓 ${budget.totalDays} din (${budget.baseDays} base${budget.extensionDays ? ` + ${budget.extensionDays} nearby` : ''}) · ${request.travelers} log · ${styleLabel} style`,
    );
    lines.push('');
    if (inputs.ownVehicle) {
      lines.push(
        `🚗 Apni gaadi: ${budget.ownVehicleRoundTripKm} km round trip · fuel ${formatINR(budget.ownVehicleFuelCost)} + tolls/parking split → ${formatINR(budget.transportPerPerson)}/person`,
      );
    } else if (route) {
      const items = route.costItems.length
        ? ` (${route.costItems.map((item) => `${item.label} ${formatINR(item.amount)}`).join(' + ')})`
        : '';
      lines.push(
        `🚌 Transport: ${t.modes[route.mode]} — ${formatINR(routeOneWayPerPerson(route))} one-way${items} × 2 = ${formatINR(budget.transportPerPerson)}/person round trip`,
      );
    }
    if (inputs.noStay || !tier) {
      lines.push('🏨 Stay: No stay selected');
    } else {
      const tierName = t.stayNames[tier.name] ?? tier.name;
      lines.push(
        `🏨 Stay: ${tierName} — ${formatINR(averageRoomRate(tier))}/room/night × ${budget.rooms} room(s) ÷ ${request.travelers} × ${budget.nights} night(s) = ${formatINR(budget.stayPerPerson)}/person`,
      );
    }
    lines.push(`🍲 Food: ${formatINR(budget.foodPerPerson)}/person (${foodLabel}, ${budget.styleMultiplier}× style, ${foodMeta.multiplier}× tier)`);
    lines.push(`🛺 Local travel: ${formatINR(budget.localPerPerson)}/person (${localLabel}, ${localMeta.multiplier}× tier)`);
    lines.push(`🎟 Entries & activities: ${formatINR(budget.entriesPerPerson)}/person`);
    lines.push(`🛟 Emergency buffer (${inputs.bufferPercent}%): ${formatINR(budget.bufferPerPerson)}/person`);
    for (const extension of budget.extensions) {
      lines.push(
        `➕ +1 din: ${extension.name} — ${formatINR(extension.perPerson)}/person (stay ${formatINR(extension.items.stayPerPerson)} + food ${formatINR(extension.items.foodPerPerson)} + local ${formatINR(extension.items.localTransportPerPerson)} + entry ${formatINR(extension.items.entryPerPerson)})`,
      );
    }
    lines.push('');
    lines.push(`💰 *Per person: ${formatINR(budget.totalPerPerson)}*`);
    lines.push(`👥 *Group total (${request.travelers}): ${formatINR(budget.groupTotal)}*`);
    lines.push(
      `🎯 Target: ${formatINR(request.budgetPerPerson)}/person — ${statusLabel}${status.difference > 0 ? ` (${formatINR(status.difference)} zyada)` : status.difference < 0 ? ` (${formatINR(Math.abs(status.difference))} bach raha hai)` : ''}`,
    );
    lines.push('');
    lines.push('Saare fares, timings aur tariffs approx. ₹ estimates hain. Book karne se pehle IRCTC, RedBus, Google Maps ya official sites par live details verify karein.');
    return lines.join('\n');
  }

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
      `🚌 Transport: ${t.modes[route.mode]} — ${formatINR(routeOneWayPerPerson(route))} one-way${items} × 2 = ${formatINR(budget.transportPerPerson)}/person round trip`,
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
    `🍲 Food: ${formatINR(budget.foodPerPerson)}/person (${foodLabel}, ${budget.styleMultiplier}× style, ${foodMeta.multiplier}× tier)`,
  );
  lines.push(
    `🛺 Local travel: ${formatINR(budget.localPerPerson)}/person (${localLabel}, ${localMeta.multiplier}× tier)`,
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
    `🎯 Target: ${formatINR(request.budgetPerPerson)}/person — ${statusLabel}${status.difference > 0 ? ` by ${formatINR(status.difference)}` : status.difference < 0 ? ` (${formatINR(Math.abs(status.difference))} spare)` : ''}`,
  );
  lines.push('');
  lines.push('All fares, timings and tariffs are approximate ₹ estimates. Verify live details on IRCTC, RedBus, Google Maps or official sites before booking.');
  return lines.join('\n');
}
