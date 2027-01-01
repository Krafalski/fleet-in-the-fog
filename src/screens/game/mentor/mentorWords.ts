// How Mentor says what a row would leave: "leaves about 3, 4 at worst". Small averages keep one decimal.
export function leftWords(average: number, worst: number): string {
  const about = average < 10 ? String(Math.round(average * 10) / 10) : Math.round(average).toLocaleString('en-US');
  return `leaves about ${about}, ${worst.toLocaleString('en-US')} at worst`;
}
