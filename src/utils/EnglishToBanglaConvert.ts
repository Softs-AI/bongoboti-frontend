export function convertToBanglaNumber(number: any) {
  // Mapping English digits to Bangla digits
  const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

  // Convert the number to a string, then replace each digit with its Bangla equivalent
  return number
    .toString()
    .split("")
    .map((digit: any) => banglaDigits[digit])
    .join("");
}
