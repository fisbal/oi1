import { beforeEach, describe, expect, it } from 'vitest';
import { introDue, introOn, introPlayed, introSound, setIntroOn, setIntroSound } from '../prefs';

describe('app intro: when it plays', () => {
  beforeEach(() => localStorage.clear());

  it('is on by default, its sound off', () => {
    expect(introOn()).toBe(true);
    expect(introSound()).toBe(false);
  });

  it('plays the first time an app opens each day (device day), per app', () => {
    const morning = new Date(2026, 11, 12, 8, 0);
    expect(introDue('letter', morning)).toBe(true);
    introPlayed('letter', morning);
    expect(introDue('letter', new Date(2026, 11, 12, 23, 30))).toBe(false);
    expect(introDue('class', morning)).toBe(true);
    expect(introDue('letter', new Date(2026, 11, 13, 7, 0))).toBe(true);
  });

  it('never plays when turned off; the sound switch is remembered', () => {
    setIntroOn(false);
    expect(introDue('stage')).toBe(false);
    setIntroOn(true);
    expect(introDue('stage')).toBe(true);
    setIntroSound(true);
    expect(introSound()).toBe(true);
  });
});
