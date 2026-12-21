// An opt-in rehearsal on trusted local pages. Injected before the page scripts
// on every visit, including reopen. No selectors or task values in the source.
export async function denyCopy(call) {
  function block() {
    const reject = async () => {
      throw new DOMException('Clipboard blocked for this test.', 'NotAllowedError');
    };
    Object.defineProperty(navigator, 'clipboard', {
      value: { write: reject, writeText: reject, read: reject, readText: reject }
    });
    const native = document.execCommand;
    document.execCommand = function (command, ...args) {
      if (/^(copy|cut|paste)$/i.test(command)) return false;
      return native.call(this, command, ...args);
    };
  }
  await call('Page.addScriptToEvaluateOnNewDocument', { source: '(' + block.toString() + ')()' });
}
