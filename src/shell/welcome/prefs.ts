// When the welcome video opens by itself (Welcome.tsx, loaded only when it opens, so the start stays light).
import { store } from '../storage';

/** Automated browsers (the CI checks) never get it by themselves, unless a check asks for it. */
const automated = () => { try { return navigator.webdriver === true && store.get('welcome:test') !== '1'; } catch { return false; } };

/** True the very first time In 1 Suite starts on this device. */
export const welcomeDue = () => !automated() && store.get('welcome:seen') !== '1';
export const welcomeSeen = () => store.set('welcome:seen', '1');

