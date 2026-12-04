import {DEFAULT} from '../prl-p01/catalog.mjs';
export const MATERIALS={gold:['Yellow gold','#bc995d','#fff1b8','#8a6a37'],silver:['Silver','#a9b8c2','#f6f8fa','#75838e'],rose:['Rose gold','#c48e82','#ffe1d5','#8b625a']};
export const SAMPLES=[
 ['Ivory round','ivory','round',7,'rose'],['Rose drop','blush','drop',10,'silver'],
 ['Lavender oval','lavender','oval',8,'violet'],['Golden round','golden','round',9,'golden'],
 ['Peacock baroque','peacock','baroque',11,'green'],['Snow seed','snow_white','round',4,'none'],
 ['Silver button','silver','button',9,'silver'],['Midnight pearl','midnight_blue','circled',8,'rainbow']
].map(([name,bodyColor,shape,sizeMm,overtone],i)=>({name,spec:{...DEFAULT,bodyColor,shape,sizeMm,overtone,visualSeed:9021+i*418}}));
export const DEFAULT_DESIGN={type:'bracelet',length:180,gap:1,arrangement:'spread',metal:'gold',pendant:false};
