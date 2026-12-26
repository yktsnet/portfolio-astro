import { describe, it, expect, vi, afterEach } from 'vitest';
import { app } from './api';

afterEach(() => {
  vi.restoreAllMocks();
});

const req = (path: string, init?: RequestInit) =>
  new Request(`http://localhost${path}`, init);

const jsonReq = (path: string, body: unknown) =>
  req(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

// --- /api/contact ---

const validBody = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '09012345678',
  message: 'Hello',
};

const envWithWebhook = {
  TELEGRAM_BOT_TOKEN: '123456:abcdef',
  TELEGRAM_CHAT_ID: '987654',
};

describe('POST /api/contact', () => {
  // Guarantee: POST /api/contact returns 400 with { error: 'invalid_json' } if the body cannot be read as JSON.
  it('400 for invalid JSON', async () => {
    const res = await app.fetch(
      req('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'not-json',
      }),
      {}
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toMatchObject({ error: 'invalid_json' });
  });

  // Guarantee: POST /api/contact returns 400 if any of name, email, or phone is missing.
  it('400 when required fields missing', async () => {
    const res = await app.fetch(jsonReq('/api/contact', { name: 'Test' }), {});
    expect(res.status).toBe(400);
  });

  // Guarantee: POST /api/contact returns 500 with { error: 'server_config_error' } if TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set.
  it('500 when Telegram config not configured', async () => {
    const res = await app.fetch(jsonReq('/api/contact', validBody), {});
    expect(res.status).toBe(500);
    expect(await res.json()).toMatchObject({ error: 'server_config_error' });
  });

  // Guarantee: POST /api/contact returns 200 with { ok: true } if sending to the Telegram API succeeds.
  it('200 on success', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    );
    const res = await app.fetch(jsonReq('/api/contact', validBody), envWithWebhook);
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true });
  });

  // Guarantee: POST /api/contact returns 502 if the Telegram API returns a non-2xx status.
  it('502 when Telegram API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 500 }))
    );
    const res = await app.fetch(jsonReq('/api/contact', validBody), envWithWebhook);
    expect(res.status).toBe(502);
  });

  // Guarantee: POST /api/contact returns 403 if TURNSTILE_SECRET_KEY is set and Turnstile verification of the passed cfToken fails.
  it('403 when Turnstile verification fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ success: false }), { status: 200 })
      )
    );
    const res = await app.fetch(
      jsonReq('/api/contact', { ...validBody, cfToken: 'bad-token' }),
      { ...envWithWebhook, TURNSTILE_SECRET_KEY: 'test-secret' }
    );
    expect(res.status).toBe(403);
  });

  // Guarantee: POST /api/contact returns 403 with { error: 'turnstile_failed' } if TURNSTILE_SECRET_KEY is set and cfToken is empty or not specified.
  // Guarantee: POST /api/contact does not call Turnstile siteverify if cfToken is empty or not specified.
  it('403 when secret is set but cfToken is empty, without calling siteverify', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', fetchMock);
    const res = await app.fetch(
      jsonReq('/api/contact', validBody),
      { ...envWithWebhook, TURNSTILE_SECRET_KEY: 'test-secret' }
    );
    expect(res.status).toBe(403);
    expect(await res.json()).toMatchObject({ error: 'turnstile_failed' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // Guarantee: POST /api/contact proceeds without Turnstile verification if TURNSTILE_SECRET_KEY is not set, even when cfToken is not passed.
  it('200 when secret is not set, regardless of cfToken', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response(null, { status: 200 }))
    );
    const res = await app.fetch(jsonReq('/api/contact', validBody), envWithWebhook);
    expect(res.status).toBe(200);
  });

  // Guarantee: POST /api/contact proceeds without Turnstile verification if TURNSTILE_SECRET_KEY is not set, even when cfToken is passed.
  it('200 when secret is not set and cfToken is given, without calling siteverify', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const res = await app.fetch(
      jsonReq('/api/contact', { ...validBody, cfToken: 'some-token' }),
      envWithWebhook
    );
    expect(res.status).toBe(200);
    const urls = fetchMock.mock.calls.map(([input]) => String(input));
    expect(urls.some((u) => u.includes('siteverify'))).toBe(false);
  });

  // Guarantee: POST /api/contact returns 400 with { error: 'input_too_long' } if any of name, email, or phone exceeds 200 characters or message exceeds 3000 characters.
  it('400 when an input exceeds its length limit, without calling external APIs', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const cases = [
      { name: 'a'.repeat(201) },
      { email: 'a'.repeat(201) },
      { phone: '1'.repeat(201) },
      { message: 'a'.repeat(3001) },
    ];
    for (const over of cases) {
      const res = await app.fetch(jsonReq('/api/contact', { ...validBody, ...over }), envWithWebhook);
      expect(res.status).toBe(400);
      expect(await res.json()).toMatchObject({ error: 'input_too_long' });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('200 when inputs are exactly at their length limits', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const res = await app.fetch(
      jsonReq('/api/contact', {
        name: 'a'.repeat(200),
        email: 'a'.repeat(200),
        phone: '1'.repeat(200),
        message: 'a'.repeat(3000),
      }),
      envWithWebhook
    );
    expect(res.status).toBe(200);
  });

  // Guarantee: POST /api/contact returns 502 with { error: 'turnstile_unavailable' } if TURNSTILE_SECRET_KEY is set and Turnstile siteverify fails with a network exception, a non-2xx response, or a non-JSON response.
  it('502 when Turnstile siteverify is unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const failures: Array<() => Promise<Response>> = [
      () => Promise.reject(new TypeError('network down')),
      () => Promise.resolve(new Response('oops', { status: 503 })),
      () => Promise.resolve(new Response('<html>not json</html>', { status: 200 })),
    ];
    for (const fail of failures) {
      vi.stubGlobal('fetch', vi.fn().mockImplementation(fail));
      const res = await app.fetch(
        jsonReq('/api/contact', { ...validBody, cfToken: 'some-token' }),
        { ...envWithWebhook, TURNSTILE_SECRET_KEY: 'test-secret' }
      );
      expect(res.status).toBe(502);
      expect(await res.json()).toMatchObject({ error: 'turnstile_unavailable' });
    }
  });
});
