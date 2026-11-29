// TESTES ADAPTADOS PARA FINS ACADÊMICOS (ver frontend/README.md e documentacao/12-testes.md).
//
// Derivam de dois arquivos de teste do projeto comercial, mantendo apenas os cenários de lógica pura
// (sem rede e sem componentes) dos módulos copiados sem alterações:
//   - booking-flows-f6.test.cjs     -> planejamento do fluxo (bookingFlowPlan.ts)
//   - booking-no-professional.test.cjs -> profissionais compatíveis (compatibleProfessionals.ts)
// Foram removidos os cenários que conferem o texto de telas e componentes do produto não incluídos aqui.
//
// Dependência: usa o pacote `sucrase` para interpretar TypeScript. Este repositório não instala dependências;
// para executar, aponte NODE_PATH para uma pasta node_modules que contenha o sucrase.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const { transform } = require('sucrase');

const root = path.resolve(__dirname, '../..');
const load = (p) => {
  const source = fs.readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n');
  const code = transform(source, { transforms: ['typescript', 'imports'] }).code;
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', code)(mod, mod.exports, Module.createRequire(__filename));
  return mod.exports;
};

const plan = load('src/components/agenda/booking/bookingFlowPlan.ts');
const { resolveCompatibleProfessionals } = load('src/components/agenda/booking/compatibleProfessionals.ts');
const labels = (steps) => steps.map((s) => s.label);
const states = (steps) => steps.map((s) => s.state);

// ── Indicador de progresso acompanha o fluxo ────────────────────────────────
test('serviço primeiro: Serviço → Profissional → Horário → Confirmar', () => {
  assert.deepEqual(labels(plan.buildStepStates('service-first', 'service')), ['Serviço', 'Profissional', 'Horário', 'Confirmar']);
  assert.deepEqual(states(plan.buildStepStates('service-first', 'service')), ['current', 'upcoming', 'upcoming', 'upcoming']);
  assert.deepEqual(states(plan.buildStepStates('service-first', 'professional')), ['done', 'current', 'upcoming', 'upcoming']);
});
test('profissional primeiro: Profissional → Serviço → Horário → Confirmar', () => {
  assert.deepEqual(labels(plan.buildStepStates('professional-first', 'professional')), ['Profissional', 'Serviço', 'Horário', 'Confirmar']);
  assert.deepEqual(states(plan.buildStepStates('professional-first', 'service')), ['done', 'current', 'upcoming', 'upcoming']);
  assert.deepEqual(states(plan.buildStepStates('professional-first', 'confirm')), ['done', 'done', 'done', 'current']);
});
test('os dois fluxos convergem para horário e confirmação', () => {
  for (const kind of ['service-first', 'professional-first']) {
    assert.deepEqual(plan.FLOW_ORDER[kind].slice(2), ['datetime', 'confirm']);
    assert.equal(plan.previousStep(kind, 'confirm'), 'datetime');
    assert.equal(plan.previousStep(kind, 'datetime'), plan.FLOW_ORDER[kind][1]);
  }
  assert.equal(plan.previousStep('service-first', 'service'), null);
  assert.equal(plan.previousStep('professional-first', 'professional'), null);
});

// ── Revalidação das seleções dependentes ────────────────────────────────────
const svc = (...ids) => ids.map((id) => ({ id }));
test('profissional primeiro: trocar de profissional mantém só serviços que ele realiza', () => {
  const r = plan.revalidateSelection({ kind: 'professional-first', services: svc('1', '2'), professional: { id: 'B' }, offeredIds: new Set(['1', '3']) });
  assert.deepEqual(r.services.map((s) => s.id), ['1']);
  assert.deepEqual(r.droppedServices.map((s) => s.id), ['2']);
  assert.equal(r.professional.id, 'B');
});
test('serviço primeiro: trocar serviços descarta profissional incompatível e preserva o compatível', () => {
  const drop = plan.revalidateSelection({ kind: 'service-first', services: svc('1'), professional: { id: 'A' }, compatibleProfessionalIds: new Set(['B']) });
  assert.equal(drop.professional, null);
  assert.equal(drop.professionalDropped, true);
  const keep = plan.revalidateSelection({ kind: 'service-first', services: svc('1'), professional: { id: 'B' }, compatibleProfessionalIds: new Set(['B']) });
  assert.equal(keep.professional.id, 'B');
  assert.equal(keep.professionalDropped, false);
});
test('serviços compatíveis com o profissional; horário só é limpo quando a seleção muda', () => {
  assert.deepEqual(plan.servicesForProfessional(svc('1', '2', '3'), svc('2', '3')).map((s) => s.id), ['2', '3']);
  const k1 = plan.selectionKey(['2', '1'], 'A');
  assert.equal(plan.selectionKey(['1', '2'], 'A'), k1, 'ordem dos serviços não importa');
  assert.equal(plan.shouldClearSlot(null, k1), false);
  assert.equal(plan.shouldClearSlot(k1, k1), false, 'voltar sem alterar preserva o horário');
  assert.equal(plan.shouldClearSlot(k1, plan.selectionKey(['1'], 'A')), true);
  assert.equal(plan.shouldClearSlot(k1, plan.selectionKey(['1', '2'], 'B')), true);
});

// ── Profissionais compatíveis com todos os serviços escolhidos ──────────────
const pros = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
const offers = (map) => async (id) => { const v = map[id]; if (v === 'fail') throw new Error('api'); return svc(...(v ?? [])); };

test('um serviço com profissional disponível: lista só quem o atende', async () => {
  const r = await resolveCompatibleProfessionals(pros, svc('1'), offers({ a: ['1'], b: ['2'], c: ['1', '2'] }));
  assert.deepEqual(r.professionals.map((p) => p.id), ['a', 'c']); assert.equal(r.status, 'ok'); assert.equal(r.failed, 0);
});
test('vários serviços com profissional compatível: exige TODOS os serviços (nunca lista incompatível)', async () => {
  const r = await resolveCompatibleProfessionals(pros, svc('1', '2'), offers({ a: ['1'], b: ['2'], c: ['1', '2'] }));
  assert.deepEqual(r.professionals.map((p) => p.id), ['c']); assert.equal(r.status, 'ok');
});
test('vários serviços sem profissional compatível: status "none", lista vazia (não inventa disponibilidade)', async () => {
  const r = await resolveCompatibleProfessionals(pros, svc('1', '2'), offers({ a: ['1'], b: ['2'], c: ['3'] }));
  assert.deepEqual(r.professionals, []); assert.equal(r.status, 'none'); assert.equal(r.failed, 0);
});
test('erro de API: falha em todos = "error" (não afirma combinação indisponível); falha parcial com compatível = ok', async () => {
  const all = await resolveCompatibleProfessionals(pros, svc('1'), offers({ a: 'fail', b: 'fail', c: 'fail' }));
  assert.equal(all.status, 'error'); assert.equal(all.failed, 3); assert.deepEqual(all.professionals, []);
  const some = await resolveCompatibleProfessionals(pros, svc('1'), offers({ a: 'fail', b: ['1'], c: ['2'] }));
  assert.equal(some.status, 'ok'); assert.deepEqual(some.professionals.map((p) => p.id), ['b']); assert.equal(some.failed, 1);
  const noneButFail = await resolveCompatibleProfessionals(pros, svc('1', '2'), offers({ a: 'fail', b: ['1'], c: ['2'] }));
  assert.equal(noneButFail.status, 'error'); // um profissional não verificado impede afirmar "nenhum atende"
});
test('sem candidatos (unidade sem profissionais): status próprio, sem consultar serviços', async () => {
  let calls = 0;
  const r = await resolveCompatibleProfessionals([], svc('1'), async () => { calls++; return []; });
  assert.equal(r.status, 'no-candidates'); assert.equal(calls, 0);
});
