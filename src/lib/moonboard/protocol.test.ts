import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  CLEAR,
  MAX_HOLDS,
  UART_SERVICE,
  chunks,
  encodeCorners,
  encodeProblem,
  hasUartService,
  isBoardDevice,
  isBoardName,
} from './protocol';

const problem = { start: ['A5'], hold: ['B8', 'A9'], finish: ['D18'] };

test('a problem is one line of LED numbers tagged by role, in ascending order', () => {
  // A5 = 4, A9 = 8, B8 = 18 + (17 - 7) = 28, D18 = 54 + 0 = 54
  assert.equal(encodeProblem(problem, { rows: 18 }), 'l#S4,P8,P28,E54#');
});

test('the above-hold flag goes in front of the problem', () => {
  assert.equal(encodeProblem(problem, { rows: 18, above: true }), '~D*l#S4,P8,P28,E54#');
});

test('the Mini announces itself and counts twelve rows', () => {
  assert.equal(
    encodeProblem({ start: ['A1'], hold: ['B12'], finish: [] }, { rows: 12 }),
    '~M*l#S0,P12#'
  );
});

test('holds that are not on the board are left out', () => {
  assert.equal(
    encodeProblem({ start: ['A1'], hold: ['Z9'], finish: ['A14'] }, { rows: 12 }),
    '~M*l#S0#'
  );
});

test('wiring corrections change the numbers, not the message shape', () => {
  assert.equal(
    encodeProblem({ start: ['A1'], hold: [], finish: [] }, { rows: 18, mirror: true }),
    'l#S180#'
  );
});

test('an empty problem is the clear message', () => {
  assert.equal(encodeProblem({ start: [], hold: [], finish: [] }, { rows: 18 }), CLEAR);
});

test('the corner test lights the four corners asymmetrically so wiring flips show up', () => {
  const normal = encodeCorners({ rows: 18 });
  const mirrored = encodeCorners({ rows: 18, mirror: true });
  const reversed = encodeCorners({ rows: 18, reverse: true });
  const both = encodeCorners({ rows: 18, mirror: true, reverse: true });
  assert.equal(normal, 'l#S0,P17,P180,E197#');
  assert.equal(new Set([normal, mirrored, reversed, both]).size, 4);
});

test('messages are cut into twenty-byte writes that join back up', () => {
  const message = encodeProblem(problem, { rows: 18, above: true });
  const parts = chunks(message);
  assert.ok(parts.every((part) => part.length <= 20));
  assert.equal(parts.join(''), message);
  assert.deepEqual(chunks('abc', 2), ['ab', 'c']);
});

test('board names and Nordic UART service advertisements are recognised', () => {
  assert.ok(isBoardName('MoonBoard A'));
  assert.ok(isBoardName('Moonboard 7F2C'));
  assert.ok(!isBoardName('Speaker'));
  assert.ok(!isBoardName(null));
  assert.ok(hasUartService([UART_SERVICE.toUpperCase()]));
  assert.ok(!hasUartService(['0000180d-0000-1000-8000-00805f9b34fb']));
  assert.ok(isBoardDevice('A1B2C3D4E5F6', [UART_SERVICE]));
  assert.ok(!isBoardDevice('Speaker', []));
});

test('duplicate holds across roles are deduplicated with finish > start > hold precedence', () => {
  assert.equal(
    encodeProblem({ start: ['A5', 'A1'], hold: ['A5', 'D18'], finish: ['D18'] }, { rows: 18 }),
    'l#S0,S4,E54#'
  );
});

test('encoded problems never exceed MAX_HOLDS', () => {
  const many: string[] = [];
  for (let row = 1; row <= 18; row++) {
    many.push(`A${row}`, `B${row}`);
  }
  const msg = encodeProblem({ start: ['A1'], hold: many, finish: ['K18'] }, { rows: 18 });
  const body = msg.slice(2, -1).split(',');
  assert.equal(body.length, MAX_HOLDS);
});
