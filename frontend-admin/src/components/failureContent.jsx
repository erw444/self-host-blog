/** Dialog content for a failed request, with the way out if the login expired. */
export const failureContent = (message, error) =>
  error?.sessionExpired ? (
    <>
      {message} Your login has expired.{' '}
      <a href="./" target="_blank" rel="noreferrer">Log in again</a> in a new tab, then retry here.
    </>
  ) : (
    message
  );
