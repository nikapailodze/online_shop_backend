// Endopail API smoke test (backend running on Oracle).
// Checks the triggers, cursor procedures and nutrition features end to end.
// Run by oracle/run_tests.sh; API_URL defaults to http://127.0.0.1:5001/api

const API = process.env.API_URL || 'http://127.0.0.1:5001/api';
let passed = 0;
let failed = 0;

function check(name, condition, detail = '') {
  if (condition) {
    passed += 1;
    console.log(`PASS  ${name}`);
  } else {
    failed += 1;
    console.log(`FAIL  ${name}  ${detail}`);
  }
}

async function call(method, path, { token, body } = {}) {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let data = text;
  try { data = JSON.parse(text); } catch { /* keep text */ }
  return { status: response.status, data };
}

async function login(email, password) {
  const res = await call('POST', '/Auth/login', { body: { email, password } });
  return res.data?.token;
}

try {
  // --- logins (seeded users) ---
  const admin = await login('nikapaila01@gmail.com', 'Endopail2026!');
  check('admin login', Boolean(admin));
  const luka = await login('luka.tsiklauri@example.com', 'Customer123!');
  check('customer login', Boolean(luka));
  const giorgi = await login('giorgi.kapanadze@example.com', 'Customer123!');
  const salome = await login('salome.gelashvili@example.com', 'Customer123!');

  // --- products with stock ---
  const products = (await call('GET', '/Products')).data;
  check('products load with stock', Array.isArray(products) && products.length === 6 && products.every((p) => typeof p.stock === 'number'),
    JSON.stringify(products).slice(0, 200));
  const byName = (name) => products.find((p) => p.name === name);
  const coat = byName('VANTA Coat');
  const tee = byName('VANTA Tee');

  // --- reports summary ---
  let summary = (await call('GET', '/Reports/admin/summary', { token: admin })).data;
  check('reports: engine is Oracle', summary?.engine?.name === 'Oracle', JSON.stringify(summary?.engine));
  check('reports: sales report has 6 rows', summary?.salesReport?.length === 6);
  check('reports: loyalty tiers present', summary?.loyalty?.some((r) => r.loyaltyTier === 'Gold' || r.loyaltyTier === 'Silver'),
    JSON.stringify(summary?.loyalty));
  check('reports: 2 open stock alerts (Suite, Scarf)', summary?.stockAlerts?.filter((a) => a.alertStatus === 'Open').length === 2,
    JSON.stringify(summary?.stockAlerts));
  check('reports: price history has 3 rows', summary?.priceHistory?.length === 3);
  check('reports: audit log has rows', summary?.auditLog?.length > 0);
  check('reports: non-admin blocked', (await call('GET', '/Reports/admin/summary', { token: luka })).status === 403);

  // --- checkout: stock trigger + order total trigger ---
  const ok = await call('POST', '/Orders/checkout', { token: luka, body: { items: [{ productId: tee.id, quantity: 2, color: 'black', size: 'M' }] } });
  check('checkout succeeds', ok.status >= 200 && ok.status < 300, JSON.stringify(ok.data).slice(0, 200));
  const orders = (await call('GET', '/Orders', { token: luka })).data;
  const latest = orders?.[0];
  check('order total set by trigger (2 x 89.99 = 179.98)', latest && Math.abs(latest.totalPrice - 179.98) < 0.01, JSON.stringify(latest).slice(0, 200));
  const teeAfter = (await call('GET', `/Products/${tee.id}`)).data;
  check('stock reduced by trigger', teeAfter.stock === tee.stock - 2, `${tee.stock} -> ${teeAfter.stock}`);

  const tooMany = await call('POST', '/Orders/checkout', { token: luka, body: { items: [{ productId: coat.id, quantity: 500 }] } });
  check('over-stock order rejected with trigger message', tooMany.status === 400 && /Not enough stock/.test(tooMany.data?.message || ''),
    `${tooMany.status} ${JSON.stringify(tooMany.data)}`);
  const ordersAfter = (await call('GET', '/Orders', { token: luka })).data;
  check('rejected order rolled back (no new order)', ordersAfter.length === orders.length);

  // --- consultation double booking trigger ---
  const booking = { name: 'Luka', surname: 'Tsiklauri', email: 'luka.tsiklauri@example.com', phoneNumber: '+995 555 33 44 55', reason: 'Check-up' };
  const taken = await call('POST', '/Consultations', { token: luka, body: { ...booking, date: '2026-12-07', time: '10:00' } });
  check('double booking rejected', taken.status === 400 && /already booked/.test(taken.data?.message || ''), `${taken.status} ${JSON.stringify(taken.data)}`);
  const free = await call('POST', '/Consultations', { token: luka, body: { ...booking, date: '2026-12-10', time: '15:00' } });
  check('free slot booking accepted', free.status >= 200 && free.status < 300, `${free.status} ${JSON.stringify(free.data)}`);

  // --- price change trigger ---
  const patch = await call('PATCH', `/Products/admin/${coat.id}`, { token: admin, body: { price: 279 } });
  check('admin price update', patch.status === 200 && patch.data?.price === 279, JSON.stringify(patch.data).slice(0, 200));

  // --- cursor procedures ---
  const refresh = await call('POST', '/Reports/admin/refresh', { token: admin });
  check('cursor reports run (DBMS_OUTPUT returned)', refresh.status === 200 && refresh.data?.output?.length > 4, JSON.stringify(refresh.data?.output));
  summary = refresh.data?.summary;
  check('price history now has 4 rows', summary?.priceHistory?.length === 4);
  const restock = await call('POST', '/Reports/admin/restock', { token: admin, body: { quantity: 20 } });
  check('restock procedure restocked 2 products', restock.data?.restocked === 2, JSON.stringify(restock.data?.output));
  check('alerts resolved after restock', restock.data?.summary?.stockAlerts?.every((a) => a.alertStatus === 'Resolved'));

  // --- nutrition diary ---
  const foods = (await call('GET', '/Nutrition/foods')).data;
  check('nutrition: 22 foods', Array.isArray(foods) && foods.length === 22);
  const day = (await call('GET', '/Nutrition/day?date=2026-11-27', { token: giorgi })).data;
  check('nutrition: Giorgi 2026-11-27 has meals and target', day?.meals?.length >= 5 && day?.target?.goal === 'Diabetes', JSON.stringify(day).slice(0, 300));
  check('nutrition: carb alert from trigger on 2026-11-27', day?.alerts?.some((a) => a.nutrient === 'Carbs'), JSON.stringify(day?.alerts));
  check('nutrition: suggestions returned', Array.isArray(day?.suggestions));

  const cola = foods.find((f) => f.name === 'Cola');
  const before = (await call('GET', '/Nutrition/day?date=2026-12-03', { token: giorgi })).data;
  const added = await call('POST', '/Nutrition/meals', { token: giorgi, body: { foodId: cola.id, servings: 1, mealType: 'Snack', date: '2026-12-03' } });
  check('nutrition: add meal', added.status >= 200 && added.status < 300, JSON.stringify(added.data).slice(0, 200));
  check('nutrition: totals updated by trigger', Math.abs(added.data?.totals?.sugar - (before.totals.sugar + 35)) < 0.01,
    `${before.totals.sugar} -> ${added.data?.totals?.sugar}`);
  check('nutrition: sugar alert created (35 g > 30 g target)', added.data?.alerts?.some((a) => a.nutrient === 'Sugar'), JSON.stringify(added.data?.alerts));
  const mealId = added.data?.meals?.find((m) => m.foodName === 'Cola')?.id;
  const removed = await call('DELETE', `/Nutrition/meals/${mealId}`, { token: giorgi });
  check('nutrition: delete meal subtracts totals', removed.status === 200 && Math.abs(removed.data?.totals?.sugar - before.totals.sugar) < 0.01,
    `${removed.status} ${removed.data?.totals?.sugar}`);
  const badServings = await call('POST', '/Nutrition/meals', { token: giorgi, body: { foodId: cola.id, servings: 50, mealType: 'Snack', date: '2026-12-03' } });
  check('nutrition: invalid servings rejected', badServings.status === 400);

  const noTarget = (await call('GET', '/Nutrition/day?date=2026-12-03', { token: salome })).data;
  check('nutrition: user without goals gets setup insight', noTarget?.target === null && noTarget?.insights?.length === 1);
  const saved = await call('PUT', '/Nutrition/target', { token: salome, body: { goal: 'PCOS' } });
  check('nutrition: save goal with defaults', saved.status === 200 && saved.data?.goal === 'PCOS' && saved.data?.carbs === 130, JSON.stringify(saved.data));

  const weekly = await call('POST', '/Nutrition/admin/weekly/refresh', { token: admin, body: { endDate: '2026-12-02' } });
  check('weekly nutrition cursor report', weekly.status === 200 && weekly.data?.report?.length >= 4, JSON.stringify(weekly.data).slice(0, 400));
  const g = weekly.data?.report?.find((r) => r.customerName.startsWith('Giorgi'));
  check('weekly: Giorgi 3 of 7 days on target', g?.daysOnTarget === 3 && g?.daysLogged === 7, JSON.stringify(g));
  console.log('\nWeekly report:');
  for (const r of weekly.data?.report || []) {
    console.log(`  ${r.customerName.padEnd(20)} ${r.goal.padEnd(12)} ${r.daysOnTarget}/${r.daysLogged} days  ${r.adherencePct}%  alerts ${r.alertCount}`);
  }
} catch (error) {
  failed += 1;
  console.log(`FAIL  test crashed: ${error.stack || error}`);
}

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
