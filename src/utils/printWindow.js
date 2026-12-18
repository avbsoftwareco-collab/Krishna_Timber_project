// Helpers to view / print generated HTML (challans, quotations, returns, ledgers).
//
// window.open() returns null when the browser blocks the popup. The old code
// called w.document.write() on that null and crashed. These helpers check for
// it: viewing asks the user to allow popups, and printing falls back to a
// hidden iframe so Print / Save PDF still work with popups blocked.

const POPUP_BLOCKED_MSG =
  "Popup blocked. Please allow popups for this site in your browser, then try again.";

function writeToNewWindow(html) {
  const w = window.open("", "_blank");
  if (!w) return null;
  w.document.write(html);
  w.document.close();
  return w;
}

function printInHiddenIframe(html, hideActionBar) {
  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden;";
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    if (hideActionBar) {
      const ab = doc.querySelector(".action-bar");
      if (ab) ab.style.display = "none";
    }
    iframe.contentWindow.focus();
    iframe.contentWindow.print();
    // Remove once the print dialog has had time to read the document.
    setTimeout(() => iframe.remove(), 1500);
  }, 600);
}

/** Open the HTML in a new tab for viewing. */
export function viewHtml(html) {
  if (!writeToNewWindow(html)) alert(POPUP_BLOCKED_MSG);
}

/**
 * Open the HTML and show the print dialog.
 * hideActionBar: hide the page's .action-bar while printing (used by "Save PDF").
 */
export function printHtml(html, { hideActionBar = false } = {}) {
  const w = writeToNewWindow(html);
  if (!w) {
    printInHiddenIframe(html, hideActionBar);
    return;
  }
  setTimeout(() => {
    const ab = hideActionBar ? w.document.querySelector(".action-bar") : null;
    if (ab) ab.style.display = "none";
    w.focus();
    w.print();
    if (ab) setTimeout(() => { ab.style.display = "flex"; }, 1200);
  }, 600);
}
