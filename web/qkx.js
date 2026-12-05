// The one call into qkx.wasm, kept apart from the drawing so tests can run it.

/**
 * Runs one exchange in Rust and returns its JSON description. `noise` and
 * `fraction` are percentages; `eve` is 0 (none) to 3; `shown` is how many
 * photons to describe one by one.
 */
export function simulate(wasm, { photons, seed, eve, fraction, noise, enforce, shown }) {
  const { memory, qkx_run, qkx_free } = wasm;
  const pointer = qkx_run(
    photons,
    noise / 100,
    eve,
    fraction / 100,
    seed >>> 0,
    enforce ? 1 : 0,
    shown,
  );
  const length = new DataView(memory.buffer).getUint32(pointer, true);
  const json = new TextDecoder().decode(new Uint8Array(memory.buffer, pointer + 4, length));
  qkx_free(pointer, 4 + length);
  return JSON.parse(json);
}
