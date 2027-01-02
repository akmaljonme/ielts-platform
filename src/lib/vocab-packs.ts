export const PACK_SIZE = 20;
export const packKey = (index: number) => "pack-" + index;
export const packCount = (count: number) => Math.ceil(count / PACK_SIZE);
