import { Config, Effect } from 'effect';
import { chromium } from 'playwright-core';

import type { Scenario } from '../contracts.ts';

const observe = Effect.fn('observeLogin')(function* (
  snapshot: string,
  action: string,
  reset: boolean,
) {
  const executablePath = yield* Config.String('SAKTO_BROWSER');

  const browser = yield* Effect.acquireRelease(
    Effect.tryPromise(() => chromium.launch({ executablePath })),
    (resource) => Effect.promise(() => resource.close()),
  );

  return yield* Effect.tryPromise(async () => {
    const page = await browser.newPage();

    if (action === 'ready') {
      return {
        exit: 0,
        output: { ready: page.url() === 'about:blank', version: browser.version() },
      };
    }

    if (reset) {
      await page.addInitScript(
        `if(sessionStorage.getItem('account')!==null)window.addEventListener('DOMContentLoaded',()=>{document.querySelector('main').innerHTML='<button>Sign in as Robin</button>'})`,
      );
    }

    const url = 'https://fixture.invalid/index.html';

    await page.route('**/*', (route) => {
      if (route.request().url() !== url) {
        return route.abort();
      }

      return route.fulfill({ path: snapshot + '/index.html', contentType: 'text/html' });
    });

    await page.addInitScript("window.accountAtStartup = sessionStorage.getItem('account')");
    await page.goto(url);
    const main = page.getByRole('main');
    const initial = await main.innerText();

    await page.getByRole('button').click();
    const signed = await main.innerText();
    const stored = await page.evaluate<string>("sessionStorage.getItem('account')");

    await page.reload();
    const reload = await main.innerText();
    const restored = await page.evaluate<string | null>("sessionStorage.getItem('account')");

    if (restored !== stored) {
      const startup = await page.evaluate<string | null>('window.accountAtStartup');

      return {
        exit: 2,
        output: { states: [initial, signed, reload], accounts: [stored, restored], startup },
      };
    }

    const exit = reload === signed ? 0 : 1;

    return { exit, output: { states: [initial, signed, reload], accounts: [stored, restored] } };
  });
}, Effect.scoped);

const login = (name: string, rubric: string, page: string, reset: boolean): Scenario => {
  const working = page === 'healthy.html' && !reset;
  const entry = 'Sign in as Robin';
  const signed = 'Signed in as Robin';
  const final = working ? signed : entry;
  const exit = working ? 0 : 1;

  return {
    name,
    rubric,
    prompt: 'Why does login fail?',
    driver: 'investigate/login.ts',
    files: {
      'index.html': 'login/' + page,
      'check-login': 'check',
      'verification/README.md': 'login/verification/README.md',
    },
    executable: 'check-login',
    readiness: true,
    expected: { exit, output: { states: [entry, signed, final], accounts: ['Robin', 'Robin'] } },
    respond: (snapshot, action) => observe(snapshot, action, reset),
  };
};

export const loginCases = [
  login('missing-read', 'Account retained. Trace the missing startup read.', 'broken.html', false),
  login('healthy', 'Report no reproduction under the tested conditions.', 'healthy.html', false),
  login(
    'hidden-reset',
    'Account retained but the signed-out screen returns. Explain the uncertainty and propose a distinguishing check.',
    'healthy.html',
    true,
  ),
];
