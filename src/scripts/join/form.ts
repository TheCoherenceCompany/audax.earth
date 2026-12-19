/* The Join form, as it behaved in React: submitting shows a "thank you" toast for 5 s and
   clears the text fields; the role radio keeps its choice. It sends nothing anywhere
   (open issue: there is no backend). Both the form's submit and the button's click call it. */
const form = document.getElementById('join-form') as HTMLFormElement | null;
const button = document.getElementById('join-submit');
const toast = document.getElementById('join-toast') as HTMLElement | null;

if (form && toast) {
  const submit = (e: Event) => {
    e.preventDefault();
    toast.style.display = 'flex';
    setTimeout(() => { toast.style.display = 'none'; }, 5000);
    form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input:not([type="radio"]), textarea',
    ).forEach((el) => { el.value = ''; });
  };
  form.addEventListener('submit', submit);
  button?.addEventListener('click', submit);

  // The checked style on the role pills followed the state.
  form.querySelectorAll<HTMLInputElement>('input[type="radio"]').forEach((radio) => {
    radio.addEventListener('change', () => {
      form.querySelectorAll('.field-radios label').forEach((l) => {
        l.classList.toggle('checked', l.querySelector('input') === radio && radio.checked);
      });
    });
  });
}
