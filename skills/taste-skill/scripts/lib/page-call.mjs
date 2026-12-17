// Run a trusted measurement in the current document. CDP transports the data
// separately, so a selector, URL or option never becomes program text.
export async function callPage(send, measure, ...args) {
  const { result, exceptionDetails } = await send('Runtime.evaluate', { expression: 'globalThis' });
  if (exceptionDetails || !result?.objectId) throw Error('Could not access the page context.');
  const { objectId } = result;
  try {
    const reply = await send('Runtime.callFunctionOn', {
      objectId,
      functionDeclaration: measure.toString(),
      arguments: args.map(value => ({ value })),
      awaitPromise: true,
      returnByValue: true,
    });
    if (reply.exceptionDetails) {
      const error = reply.exceptionDetails;
      throw Error('page: ' + String(error.exception?.description || error.text).slice(0, 500));
    }
    return reply.result.value;
  } finally {
    // A navigation can already have discarded the context.
    await send('Runtime.releaseObject', { objectId }).catch(() => {});
  }
}
