// Coordinates are percentages of the original artwork, excluding object-fit gutters.
// Each crop uses only the existing pixels. No dashboard data is recreated as text.
export type Reveal = "pop" | "photo" | "editorial" | "perspective" | "page" | "focus";
export type Panel = [x: number, y: number, width: number, height: number, at: number,
  motion?: "left" | "up" | "scan" | "call" | "ratio" | "row" | "zoom"];
export interface Scene {
  reveal: Reveal;
  panels?: Panel[];
  depth?: number;
}

export const scenes: Record<string, Scene> = {
  "about-us": { reveal: "pop", panels: [
    [3.8, 10.4, 23, 48.5, .5, "call"], [28.8, .6, 35.6, 24, .7, "ratio"],
    [1, 62.6, 33.1, 13, .85, "left"], [1, 76.5, 33.5, 12.4, 1.01, "left"],
  ] },
  career: { reveal: "photo" },
  "our-culture": { reveal: "editorial" },
  brochure: { reveal: "page" },
  services: { reveal: "focus", panels: [
    [0,0,32.7,100,.24,"up"], [32.7,0,32.7,100,.38,"up"], [65.4,0,34.6,100,.52,"up"],
  ] },
  "call-center-dialer": { reveal: "perspective", depth: 4, panels: [
    [0,7,19,93,.4,"left"], [19,8,81,21,.53,"row"], [20,53,14,34,.74,"zoom"],
    [34,31,51,32,.68,"scan"], [64,66,29,30,.94,"up"],
  ] },
  "auto-dialer": { reveal: "pop", panels: [
    [10,26,42,20,.41,"scan"], [9,46,48,15,.59,"left"],
    [16,62,32,15,.78,"row"], [16,78,32,14,.97,"row"],
  ] },
  "power-dialer": { reveal: "focus", panels: [
    [7,35,28,13,.34,"left"], [6,50,31,13,.56,"left"],
    [1,67,56,19,.78,"row"], [61,57,27,40,1,"up"],
  ] },
  "preview-dialer": { reveal: "editorial", panels: [
    [60,0,40,36,.47,"zoom"], [0,37,18,42,.74,"up"], [23,80,53,15,1,"row"],
  ] },
  "predictive-dialer": { reveal: "focus", panels: [
    [0,0,39,29,.32,"scan"], [0,30,18,61,.54,"up"], [24,43,38,52,.82,"row"],
  ] },
  "progressive-dialer": { reveal: "photo", panels: [
    [0,33,34,12,.46,"row"], [0,45,34,12,.59,"row"], [0,57,34,12,.72,"row"],
    [0,69,34,12,.85,"row"], [0,81,34,12,.98,"row"],
  ] },
  "custom-vicidial": { reveal: "perspective", depth: 6, panels: [
    [0,0,14,100,.36,"left"], [14,17,72,23,.5,"row"], [14,40,72,22,.64,"row"],
    [14,62,72,23,.78,"row"], [86,15,14,85,.94,"up"],
  ] },
  "crm-dialer": { reveal: "editorial", panels: [
    [42,0,28,38,.34,"up"], [71,0,29,38,.55,"zoom"], [0,61,42,39,.73,"up"], [43,75,57,25,.9,"scan"],
  ] },
  "multi-language-dialer": { reveal: "focus", panels: [
    [10,16,20,29,.35,"zoom"], [17,51,20,29,.51,"zoom"], [36,40,19,29,.67,"zoom"],
    [56,16,19,29,.83,"zoom"], [75,60,22,33,.99,"zoom"],
  ] },
  "avatar-dialer": { reveal: "photo", panels: [
    [33,33,43,13,.44,"row"], [33,46,43,13,.59,"row"], [33,59,43,13,.74,"row"], [33,72,43,14,.89,"row"],
  ] },
  "voice-broadcasting-software": { reveal: "perspective", panels: [
    [14,24,85,34,.41,"scan"], [15,59,26,22,.84,"zoom"], [41,58,58,23,.96,"scan"],
  ] },
  solutions: { reveal: "pop", panels: [
    [12,53,18,27,.51,"zoom"], [38,74,24,26,.7,"up"], [70,53,20,27,.89,"zoom"],
  ] },
  "crm-development": { reveal: "focus", panels: [
    [33,40,35,60,.27,"zoom"], [0,51,31,48,.51,"left"], [69,51,31,48,.56,"up"],
    [6,0,42,50,.71,"up"], [52,0,44,50,.83,"up"],
  ] },
  "custom-product-development": { reveal: "perspective", depth: 3, panels: [
    [1,2,42,19,.4,"scan"], [1,21,42,18,.56,"scan"], [1,39,42,18,.72,"scan"], [1,57,42,15,.88,"scan"],
  ] },
  portfolios: { reveal: "perspective", depth: 5, panels: [[0,0,100,12,.46,"row"],[0,12,100,88,.58,"up"]] },
  blog: { reveal: "editorial" },
  contact: { reveal: "photo" },
};
