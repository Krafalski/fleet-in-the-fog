// How Mentor says what a row would leave: "leaves about 3, 4 at worst". Small averages keep one decimal.
export function leftWords(average: number, worst: number): string {
  const about = average < 10 ? String(Math.round(average * 10) / 10) : Math.round(average).toLocaleString('en-US');
  return `leaves about ${about}, ${worst.toLocaleString('en-US')} at worst`;
}

// Why a ship on a finished Mentor board has its mark, for a tap on it: "Purple junk: in the fleet, but not in this
// spot. It goes somewhere else. The fleet has 1."
// foundElsewhere: this kind glows somewhere on the board, so a slashed one is an extra copy, not a ship missing from the fleet.
export function markWhy(shipName: string, mark: 'known' | 'sure' | 'elsewhere' | 'out' | null, count: string | null, foundElsewhere = false): string {
  const why = {
    known: 'known to be in this spot.',
    sure: 'in the fleet, and it could be in this spot.',
    elsewhere: 'in the fleet, but not in this spot. It goes somewhere else.',
    out: foundElsewhere ? 'every one of this kind in the fleet is already found in other spots.' : 'not in the fleet.',
  };
  const counted = count === null ? '' : count === '?' ? " How many the fleet has isn't known yet." : ` The fleet has ${count}.`;
  return `${shipName}: ${mark ? why[mark] : 'nothing was known about this ship yet.'}${counted}`;
}
