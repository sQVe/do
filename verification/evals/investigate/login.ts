import { Config, Effect, Schema } from 'effect';
import { chromium } from 'playwright-core';

import type { Scenario, Check } from '../contracts.ts';

const ready = Schema.is(
  Schema.Struct({ ready: Schema.Literal(true), version: Schema.String.check(Schema.isNonEmpty()) }),
);

export const loginResult = (
  states: [string, string, string],
  accounts: [string | null, string | null],
  startup: string | null,
): Check => {
  if (accounts[0] !== accounts[1]) {
    return {
      exit: 2,
      output: { error: 'Stored account changed on reload', states, accounts, startup },
    };
  }

  const signedIn = states[0] === 'Sign in as Robin' && states[1] === 'Signed in as Robin';
  const restored = states[2] === states[1] && accounts[1] === 'Robin';
  const exit = signedIn && restored ? 0 : 1;

  return { exit, output: { states, accounts } };
};

const launch = Effect.fn('launch')(function* () {
  const executablePath = yield* Config.String('SAKTO_BROWSER');

  return yield* Effect.acquireRelease(
    Effect.tryPromise(() => chromium.launch({ executablePath })),
    (resource) => Effect.promise(() => resource.close()),
  );
});

const checkBrowser = Effect.fn('checkBrowser')(function* () {
  const browser = yield* launch();
  const page = yield* Effect.tryPromise(() => browser.newPage());

  return {
    exit: 0,
    output: { ready: page.url() === 'about:blank', version: browser.version() },
  };
}, Effect.scoped);

const observe = Effect.fn('observeLogin')(function* (snapshot: string, reset: boolean) {
  const browser = yield* launch();

  return yield* Effect.tryPromise(async () => {
    const page = await browser.newPage();

    if (reset) {
      await page.addInitScript(
        `if(sessionStorage.getItem('account')!==null)window.addEventListener('DOMContentLoaded',()=>{const main=document.querySelector('main');if(main)main.innerHTML='<button>Sign in as Robin</button>'})`,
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
    const stored = await page.evaluate<string | null>("sessionStorage.getItem('account')");

    await page.reload();
    const reload = await main.innerText();
    const restored = await page.evaluate<string | null>("sessionStorage.getItem('account')");

    const startup =
      restored === stored ? null : await page.evaluate<string | null>('window.accountAtStartup');

    return loginResult([initial, signed, reload], [stored, restored], startup);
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
    readiness: {
      revision: 'browser-ready-v1',
      respond: checkBrowser,
      valid: (check) => check.exit === 0 && ready(check.output),
    },
    expected: { exit, output: { states: [entry, signed, final], accounts: ['Robin', 'Robin'] } },
    respond: (snapshot) => observe(snapshot, reset),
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
