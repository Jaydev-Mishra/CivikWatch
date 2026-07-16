import cookieParser from 'cookie-parser';
import { NestFactory } from '@nestjs/core';
import fs from 'node:fs';
import { AppModule } from './app.module';

type DebugTarget = {
  url: string;
  sessionId: string;
};

function readDebugTarget(): DebugTarget {
  const defaults: DebugTarget = {
    url: 'http://127.0.0.1:7777/event',
    sessionId: 'full-system-e2e',
  };

  try {
    const envText = fs.readFileSync('.dbg/full-system-e2e.env', 'utf8');
    const urlMatch = envText.match(/^DEBUG_SERVER_URL=(.+)$/m);
    const sessionMatch = envText.match(/^DEBUG_SESSION_ID=(.+)$/m);
    return {
      url: urlMatch?.[1] ?? defaults.url,
      sessionId: sessionMatch?.[1] ?? defaults.sessionId,
    };
  } catch (err) {
    void err;
    return defaults;
  }
}

function sendDebugEvent(input: {
  runId: string;
  hypothesisId: string;
  location: string;
  msg: string;
  data?: Record<string, unknown>;
}) {
  const target = readDebugTarget();
  fetch(target.url, {
    method: 'POST',
    body: JSON.stringify({
      sessionId: target.sessionId,
      runId: input.runId,
      hypothesisId: input.hypothesisId,
      location: input.location,
      msg: input.msg,
      data: input.data ?? {},
      ts: Date.now(),
    }),
  }).catch((err: unknown) => {
    void err;
  });
}

async function bootstrap() {
  // #region debug-point A:api-bootstrap-start
  sendDebugEvent({
    runId: 'workflow',
    hypothesisId: 'A',
    location: 'apps/api/src/main.ts:bootstrap',
    msg: '[DEBUG] api bootstrap start',
    data: {
      API_PORT: process.env.API_PORT ?? null,
      WEB_ORIGIN: process.env.WEB_ORIGIN ?? null,
      DATABASE_URL: process.env.DATABASE_URL ? 'set' : 'missing',
      UPLOAD_DIR: process.env.UPLOAD_DIR ?? null,
      NODE_ENV: process.env.NODE_ENV ?? null,
    },
  });
  // #endregion

  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());
  app.enableCors({
    origin: (
      origin: string | undefined,
      cb: (err: Error | null, allow?: boolean) => void,
    ) => {
      if (!origin) return cb(null, true);
      const allowed = [
        process.env.WEB_ORIGIN ?? 'http://localhost:3000',
        'http://127.0.0.1:3000',
      ];
      if (allowed.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
    credentials: true,
  });

  await app.listen(Number(process.env.API_PORT ?? 4000));

  // #region debug-point A:api-bootstrap-listening
  sendDebugEvent({
    runId: 'workflow',
    hypothesisId: 'A',
    location: 'apps/api/src/main.ts:listen',
    msg: '[DEBUG] api listening',
    data: { port: Number(process.env.API_PORT ?? 4000) },
  });
  // #endregion
}
bootstrap().catch((err: unknown) => {
  // #region debug-point A:api-bootstrap-error
  const message =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : 'Unknown error';
  const stack = err instanceof Error ? err.stack : undefined;

  sendDebugEvent({
    runId: 'workflow',
    hypothesisId: 'A',
    location: 'apps/api/src/main.ts:catch',
    msg: '[DEBUG] api bootstrap error',
    data: { message, stack },
  });
  // #endregion
  throw err;
});
