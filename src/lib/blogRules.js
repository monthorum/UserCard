// Checks shared by the validators of a post's `visual` field (specs 17 and 21).
export const isText = (value) => typeof value === 'string' && value.trim().length > 0;
export const textList = (list, min, max) => Array.isArray(list) && list.length >= min && list.length <= max && list.every(isText);
export const objectList = (list, min, max, check) =>
  Array.isArray(list) && list.length >= min && list.length <= max && list.every((x) => x && check(x));
