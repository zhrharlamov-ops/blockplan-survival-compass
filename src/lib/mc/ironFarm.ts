export type FarmBlock = "stone_bricks" | "cobblestone" | "planks";

export interface IronFarmSpec {
  modules: number;
  villagers: number;
  zombies: number;
  beds: number;
  targets: Record<string, number>;
  reusable: string[];
}

const PER_MODULE: Record<string, number> = {
  building: 128,
  glass: 24,
  stone_brick_slab: 40,
  oak_sign: 9,
  white_bed: 3,
  hopper: 2,
  chest: 1,
  rail: 1,
  minecart: 1,
};

/**
 * Bill of materials for BlockPlan's simple three-villager spawning module.
 * These quantities describe this reference layout, not a game-wide farm formula.
 */
export function ironFarmSpec(modulesInput: number, block: FarmBlock = "stone_bricks"): IronFarmSpec {
  const modules = Number.isFinite(modulesInput) ? Math.min(8, Math.max(1, Math.floor(modulesInput))) : 1;
  const targets: Record<string, number> = {
    // Shared collection platform, access and lighting.
    [block]: 64,
    chest: 2,
    hopper: 2,
    ladder: 12,
    torch: 12,
  };
  for (const [id, amount] of Object.entries(PER_MODULE)) {
    const target = id === "building" ? block : id;
    targets[target] = (targets[target] ?? 0) + amount * modules;
  }
  return {
    modules,
    villagers: modules * 3,
    zombies: modules,
    beds: modules * 3,
    targets,
    reusable: [
      `${modules * 2} ведра воды и ${modules} ведро лавы`,
      `${modules} зомби с удержанием от деспауна (например, с именной биркой)`,
      "Вёдра, зажигалка и материалы временных опор не расходуются в итоговой постройке",
    ],
  };
}
