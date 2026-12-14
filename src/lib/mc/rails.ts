export interface RailLineResult {
  length: number;
  spacing: number;
  powered: number;
  regular: number;
  redstoneTorches: number;
  targets: Record<string, number>;
}

/** A flat straight line with a powered rail at block 0 and then every `spacing` blocks. */
export function railLine(lengthInput: number, spacingInput: number, oneTorchPerPowered = true): RailLineResult {
  const length = Number.isFinite(lengthInput) ? Math.min(100_000, Math.max(0, Math.floor(lengthInput))) : 0;
  const spacing = Number.isFinite(spacingInput) ? Math.min(100_000, Math.max(1, Math.floor(spacingInput))) : 1;
  const powered = length === 0 ? 0 : Math.ceil(length / spacing);
  const regular = length - powered;
  const redstoneTorches = oneTorchPerPowered ? powered : 0;
  const targets: Record<string, number> = {};
  if (regular > 0) targets["rail"] = regular;
  if (powered > 0) targets["powered_rail"] = powered;
  if (redstoneTorches > 0) targets["redstone_torch"] = redstoneTorches;
  return { length, spacing, powered, regular, redstoneTorches, targets };
}
