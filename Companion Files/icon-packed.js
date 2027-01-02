/* Pre-encoded isolated PNGs: no runtime atlas inflation, RGBA allocation or PNG encoding. */
(function(g){'use strict';const entries=g.MIDIR_ICON_PACK;
 if(!entries)throw Error('Icon pack missing');
 const get=key=>typeof key==='string'&&Object.prototype.hasOwnProperty.call(entries,key)?entries[key]:null;
 const url=key=>{const e=get(key);return e?'data:image/png;base64,'+e[2]:(g.MIDIR_GEAR_ICON_URL?.(key)||key)};
 g.MIDIR_ICON_URL=url;
 g.MIDIR_ICON_ATLAS=Object.freeze({keys:()=>Object.keys(entries),dimensions:key=>{const e=get(key);return e?{width:e[0],height:e[1]}:null},url});
})(window);
