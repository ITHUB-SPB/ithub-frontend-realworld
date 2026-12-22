export function Errors({ messages }: { messages: (string | undefined)[] }) {
  const errors = [...new Set(messages.filter(Boolean))];
  if (!errors.length) return null;

  return (
    <ul className="error-messages">
      {errors.map((error) => (
        <li key={error}>{error}</li>
      ))}
    </ul>
  );
}
