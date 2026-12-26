export type ContactBody = {
  name: string;
  email: string;
  phone: string;
  message: string;
  cfToken: string;
};

// form.elements.namedItem() returns Element | RadioNodeList | null, so
// narrow to a concrete type with value before reading. Do not use `form[name]`
// (it is the very cause of the bug where inputs named like built-in HTMLFormElement properties
// (name/action/method/id/elements etc.) are shadowed).
function getFieldValue(form: HTMLFormElement, name: string): string {
  const el = form.elements.namedItem(name);
  if (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  ) {
    return el.value;
  }
  if (el instanceof RadioNodeList) {
    return String(el.value);
  }
  return '';
}

export function buildContactBody(form: HTMLFormElement): ContactBody {
  return {
    name: getFieldValue(form, 'name'),
    email: getFieldValue(form, 'email'),
    phone: getFieldValue(form, 'phone'),
    message: getFieldValue(form, 'message'),
    cfToken: getFieldValue(form, 'cf-turnstile-response'),
  };
}
