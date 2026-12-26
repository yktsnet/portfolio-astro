// @vitest-environment happy-dom
import { describe, it, expect } from 'vitest';
import { buildContactBody } from './contact-form';

// Minimal reproduction of the contact.astro form structure (name attributes).
function makeForm(overrides?: { message?: string; turnstile?: boolean }): HTMLFormElement {
  const form = document.createElement('form');
  form.id = 'contact-form';
  form.innerHTML = `
    <input type="text" id="cf-name" name="name" />
    <input type="email" id="cf-email" name="email" />
    <input type="tel" id="cf-phone" name="phone" />
    <textarea id="cf-message" name="message"></textarea>
    <div class="cf-turnstile"></div>
  `;
  document.body.appendChild(form);

  (form.elements.namedItem('name') as HTMLInputElement).value = '山田太郎';
  (form.elements.namedItem('email') as HTMLInputElement).value = 'yamada@example.com';
  (form.elements.namedItem('phone') as HTMLInputElement).value = '090-0000-0000';

  if (overrides?.message !== undefined) {
    (form.elements.namedItem('message') as HTMLTextAreaElement).value = overrides.message;
  }

  if (overrides?.turnstile) {
    const hidden = document.createElement('input');
    hidden.type = 'hidden';
    hidden.name = 'cf-turnstile-response';
    hidden.value = 'dummy-token';
    form.querySelector('.cf-turnstile')?.appendChild(hidden);
  }

  return form;
}

describe('buildContactBody', () => {
  // Guarantee: buildContactBody(form) returns the values of name, email, phone, and message taken from the input elements of the same names in the form.
  // Guarantee: buildContactBody(form) returns the cf-turnstile-response value inserted by Turnstile as cfToken.
  it('returns the entered values for all four fields', () => {
    const form = makeForm({ message: 'よろしくお願いします', turnstile: true });
    const body = buildContactBody(form);

    expect(body.name).toBe('山田太郎');
    expect(body.email).toBe('yamada@example.com');
    expect(body.phone).toBe('090-0000-0000');
    expect(body.message).toBe('よろしくお願いします');
    expect(body.cfToken).toBe('dummy-token');
  });

  // Guarantee: buildContactBody(form) takes the value of name from the input element, not from the built-in HTMLFormElement property form.name.
  it('is not shadowed by HTMLFormElement built-in properties (regression for the name field bug)', () => {
    const form = makeForm();

    // On a form without a name attribute, form.name returns '' and "".value is undefined.
    // buildContactBody must return the entered value without going through this trap.
    expect(form.name).toBe('');
    expect(buildContactBody(form).name).toBe('山田太郎');
  });

  // Guarantee: buildContactBody(form) returns an unfilled message as an empty string, not undefined.
  // Guarantee: buildContactBody(form) returns cfToken as an empty string, not undefined, if there is no cf-turnstile-response element.
  it('returns an empty string, not undefined, when message and cf-turnstile-response are absent', () => {
    const form = makeForm();
    const body = buildContactBody(form);

    expect(body.message).toBe('');
    expect(body.message).not.toBeUndefined();
    expect(body.cfToken).toBe('');
    expect(body.cfToken).not.toBeUndefined();
    expect(JSON.stringify(body)).toContain('"message":""');
    expect(JSON.stringify(body)).toContain('"cfToken":""');
  });

  // Guarantee: buildContactBody(form) returns a field among name, email, phone, and message as an empty string if the form has no input element for it.
  it('returns empty strings when the name, email, phone and message elements are missing', () => {
    const form = document.createElement('form');
    document.body.appendChild(form);
    const body = buildContactBody(form);

    expect(body.name).toBe('');
    expect(body.email).toBe('');
    expect(body.phone).toBe('');
    expect(body.message).toBe('');
  });
});
