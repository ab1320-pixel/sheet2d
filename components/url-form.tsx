"use client";

export function UrlForm() {
  return (
    <form
      className="flex w-full items-center gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget as HTMLFormElement);
        const url = (data.get('url') as string) ?? '';
        // eslint-disable-next-line no-alert
        alert(`URL submitted: ${url}`);
      }}
    >
      <input
        name="url"
        type="url"
        placeholder="https://example.com"
        className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-200 dark:border-gray-700 dark:bg-gray-900 dark:focus:border-gray-600 dark:focus:ring-gray-800"
        required
      />
      <button type="submit" className="btn btn-primary">
        Submit
      </button>
    </form>
  );
}
