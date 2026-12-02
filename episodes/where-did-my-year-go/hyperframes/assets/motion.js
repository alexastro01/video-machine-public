
window.ShortMotion = (() => {
  const curve = (x1,y1,x2,y2) => p => {
    const b=(a,c,t)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*c+t*t*t;
    let lo=0,hi=1,t=p;
    for(let i=0;i<18;i++){t=(lo+hi)/2;if(b(x1,x2,t)<p)lo=t;else hi=t;}
    return b(y1,y2,t);
  };
  return {curve, out:curve(.16,1,.3,1), exit:curve(.7,0,.84,0), camera:curve(.65,0,.35,1)};
})();
