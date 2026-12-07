const dims=i=>i.r%180===0?[i.w,i.d]:[i.d,i.w];

function footprints(i){
 const [w,d]=dims(i);
 if(i.k!=="chaise"&&i.product!=="skFoglerRincon")return [{x:i.x,y:i.y,w,d}];
 const front=i.d-88,arm=18,seat=(i.w-2*arm)/3;
 const rectangles=i.product==="skFoglerRincon"?[[0,97,194,97],[97,0,97,97]]:[[0,front,i.w,88],[i.w-arm-seat,0,arm+seat,front]];
 return rectangles.map(([x,y,w,d])=>{
   if(i.r===90)return {x:i.x+i.d-y-d,y:i.y+x,w:d,d:w};
   if(i.r===180)return {x:i.x+i.w-x-w,y:i.y+i.d-y-d,w,d};
   if(i.r===270)return {x:i.x+y,y:i.y+i.w-x-w,w:d,d:w};
   return {x:i.x+x,y:i.y+y,w,d};
 });
}

function contained(i){const [w,d]=dims(i);return [i.x,i.y,i.z||0].every(Number.isFinite)&&i.x>=0&&i.y>=0&&i.x+w<=700.001&&i.y+d<=380.001&&(i.z||0)>=0&&(i.z||0)+i.h<=260+.01&&(!(i.x<320&&i.x+w>278&&i.y<15)||(i.product==="vineDrape"&&i.r===0&&i.x>=287&&i.y>=3&&i.x+34>=320))}

function windowIntervals(){const start=WINDOW_WALL.tvGap,end=start+WINDOW_WALL.first,next=end+WINDOW_WALL.pier;return [[start,end],[next,next+WINDOW_WALL.second]]}
