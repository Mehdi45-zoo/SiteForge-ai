function luminance(hex:string){
 if(!/^#[0-9a-f]{6}$/i.test(hex))return 0;
 const [r,g,b]=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 return .2126*r+.7152*g+.0722*b;
}
export function contrastRatio(a:string,b:string){const la=luminance(a),lb=luminance(b);return (Math.max(la,lb)+.05)/(Math.min(la,lb)+.05);}
export function bestInk(color:string){return contrastRatio(color,"#000000")>=contrastRatio(color,"#FFFFFF")?"#000000":"#FFFFFF";}
