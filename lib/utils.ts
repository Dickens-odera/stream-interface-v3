import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { BigNumberish, BigNumber } from "@ethersproject/bignumber";
import { formatUnits, parseUnits } from "@ethersproject/units";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function bigNumberToHumanFormat(
  value: BigNumberish, //BigNumberish
  tokenDecimals: number,
  displayDecimals: number = 4,
): string {
  let scaledNumber = formatUnits(value, tokenDecimals);

  // Pad with zeros for required decimal places.
  // Note: `formatUnits` always returns a decimal point.
  scaledNumber = scaledNumber.padEnd(scaledNumber.indexOf(".") + displayDecimals + 1, "0");

  // Trim any excess decimal places.
  return scaledNumber.slice(0, scaledNumber.indexOf(".") + displayDecimals + 1);
}

/// Truncate to one decimal more than displaying to ensure that rounding is accurate
export function bigNumberToRoundedHumanFormat(
  value: BigNumberish,
  tokenDecimals: number,
  displayDecimals: number = 4,
): string {
  return parseFloat(bigNumberToHumanFormat(value, tokenDecimals, displayDecimals + 1)).toFixed(displayDecimals);
}