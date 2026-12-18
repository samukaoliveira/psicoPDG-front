import test from 'node:test';
import assert from 'node:assert/strict';
import { price, week, plus, short } from './model.ts';
test('pacotes, anamnese e sessão avulsa em centavos', () => {
  assert.deepEqual(
    ['PIX', 'CARTAO', 'DINHEIRO'].map((m) => price('PACOTE', m as 'PIX' | 'CARTAO' | 'DINHEIRO')),
    [30000, 31500, 30000],
  );
  assert.equal(price('ANAMNESE', 'PIX'), 9000);
  assert.equal(price('INDIVIDUAL', 'CARTAO'), 8000);
});
test('semana de segunda a domingo, virada do ano e quatro datas', () => {
  assert.equal(week('2027-01-03')[0], '2026-12-28');
  assert.equal(short(plus('2026-12-18', 21)), '08/01/2027');
});
