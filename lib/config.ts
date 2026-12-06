/*
  App-wide settings that may need switching on or changing later.
*/
export const config = {
  affiliate: {
    /**
     * We're not in Amazon Associates yet. When we are: set the tag below and flip this to true.
     * This is the ONLY place the affiliate tag lives.
     */
    enabled: false,
    amazonTag: "",
  },
} as const;
