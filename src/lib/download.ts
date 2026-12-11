/** Saves text as a file in the browser, as the current app's Export CSV does. */
export const downloadText = (
  text: string,
  fileName: string,
  type = "text/csv;charset=utf-8;",
) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
