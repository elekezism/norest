// Prices and odds, from common to legendary.
export const RARITIES=[['Common','#5f7c8a'],['Uncommon','#58c4dc'],['Rare','#4fb565'],['Epic','#c07ab8'],['Legendary','#ffc93c']].map(([name,color])=>({name,color,frame:name.toLowerCase()}));
export const ODDS=[60,25,11,3.5,.5],GEAR_PRICE=[30,75,200,500,1200],ITEM_PRICE=[15,35,80,180],REROLL=10;
export const OFFERS=4,PITY=5; // offers in a shop, and shops without a Rare before one is certain
