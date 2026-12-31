'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const Timer = require('./timer.js');
const setup = () => {
  let now = 0;
  return { timer: new Timer(() => now), advance: ms => { now += ms; } };
};
test('default duration and custom limits', () => {
  const {timer} = setup();
  assert.equal(timer.remaining, 25 * 60000);
  for (const pair of [[0,5],[121,5],[25,61],[25,0],[1.5,1],[NaN,5]]) {
    assert.equal(timer.configure(...pair), false);
  }
  assert.equal(timer.configure(1,2), true);
  assert.equal(timer.remaining, 60000);
});
test('background delay uses deadline, not number of ticks', () => {
  const {timer,advance} = setup();
  timer.configure(1,1); timer.start();
  advance(17000);
  assert.equal(timer.tick(), 43000);
  advance(200000);
  assert.equal(timer.tick(), 0);
  assert.equal(timer.completed, 1);
  timer.tick(); assert.equal(timer.completed, 1);
  assert.equal(timer.status, 'done');
});
test('pause and resume preserve remaining time', () => {
  const {timer,advance} = setup();
  timer.configure(1,1); timer.start(); advance(12345); timer.pause();
  const remaining = timer.remaining;
  advance(300000); assert.equal(timer.tick(),remaining);
  timer.start(); advance(remaining - 1); assert.equal(timer.tick(), 1);
  advance(1); assert.equal(timer.tick(),0);
  assert.equal(timer.completed,1);
});
test('reset cancels partial focus without counting it', () => {
  const {timer,advance} = setup();
  timer.configure(1,1); timer.start(); advance(30000); timer.reset();
  assert.equal(timer.remaining, 60000); assert.equal(timer.completed,0);
  assert.equal(timer.status,'ready'); assert.equal(timer.configure(2,1),true);
});
test('break is explicit and does not count as focus', () => {
  const {timer,advance} = setup();
  timer.configure(1,2); timer.start(); advance(60000); timer.tick();
  timer.start(); assert.equal(timer.mode,'break'); assert.equal(timer.remaining,120000);
  advance(120000); timer.tick(); assert.equal(timer.completed,1);
  timer.start(); assert.equal(timer.mode,'focus'); assert.equal(timer.remaining,60000);
});
test('configuration is locked while running or paused', () => {
  const {timer} = setup();
  timer.start(); assert.equal(timer.configure(1,1),false);
  timer.pause(); assert.equal(timer.configure(1,1),false);
});
