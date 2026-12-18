const form = document.querySelector('#lookup');
const result = document.querySelector('#result');
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  button.disabled = true;
  result.textContent = 'Checking…';
  try {
    const fields = new FormData(form);
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drugs: [fields.get('first'), fields.get('second')] }),
    });
    result.textContent = JSON.stringify(await response.json(), null, 2);
  } catch {
    result.textContent = 'Unable to reach the local server.';
  } finally {
    button.disabled = false;
  }
});
