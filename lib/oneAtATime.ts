// Returns a `run` function that runs the tasks given to it one at a time,
// in order, however many are queued at once. Each call still gets its own
// task's result (or error); one failing doesn't stop the rest.
//
// Used for photo uploads: shrinking a full-size drone photo in the browser
// takes ~500 MB of memory, so doing ten at once could crash the tab.
export function oneAtATime() {
  let last: Promise<unknown> = Promise.resolve();
  return function run<T>(task: () => Promise<T>): Promise<T> {
    // Start after the previous task settles, whether it worked or not.
    const result = last.then(task, task);
    last = result.catch(() => {}); // the queue itself never "fails"
    return result;
  };
}
