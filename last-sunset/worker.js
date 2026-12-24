import {Game,think,LV} from './chess.js';
onmessage=({data:{id,fen,keys,lv}})=>{const g=new Game(fen);g.h=keys;const r=think(g,LV[lv].o);postMessage({id,m:r&&r.m,v:r&&r.v,d:r&&r.d,n:r&&r.n})};postMessage({ready:1});
