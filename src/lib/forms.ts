import type { FormEvent } from "react";

/**
 * A form submit handler that keeps what was typed (React's form actions clear
 * it). With clearOnSuccess, the form is emptied once the handler resolves true.
 */
export const submitForm =
  (
    handle: (form: FormData) => Promise<boolean | void>,
    { clearOnSuccess = false } = {},
  ) =>
  (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    void handle(new FormData(form)).then((ok) => {
      if (clearOnSuccess && ok === true) form.reset();
    });
  };
