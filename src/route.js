// X is lateral displacement, s is distance down the counter, Y is height.
(function(){
  const bends=[[-40,0],[2,0],[34,8.1],[96,-7],[145,5.2],[190,-5.8],[244,8.9],[287,-2.6],[320,5.7],[375,-9.4],[413,.2],[451,-7.7],[519,10.3],[571,-3.8],[602,3.5],[655,-10.4],[720,5.1],[758,-4.2],[810,9],[873,-8.2],[921,3.4],[976,-9.1],[1022,3],[1055,0],[1260,0]];
  function x(s){
    let i=1;while(i<bends.length-1&&s>bends[i][0])i++;
    const [a,u]=bends[i-1],[b,v]=bends[i];
    const p=Math.min(1,Math.max(0,(s-a)/(b-a)));
    return u+(v-u)*p*p*(3-2*p);
  }
  const yaw=s=>-Math.atan((x(s+.5)-x(s-.5)));
  window.SushiRoute={x,yaw};
})();
