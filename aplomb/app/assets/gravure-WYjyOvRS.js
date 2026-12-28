import{U as G,c as L,g as T,a8 as U,D as I,L as V,E as D,d as H,p as N,V as K,i as O}from"./three.module-CfU9wn45.js";const d="#14302B",W="#F4F8F3",X="#C2281C",w=a=>new O(a).convertLinearToSRGB();function Z({m:a,M:c,scene:k,sol:g},v={}){const l=a.mesh.geometry,s=l.attributes.position,x=l.attributes.normal,E=l.attributes.skinIndex,j=l.attributes.skinWeight,F=a.mesh.skeleton.bones.map(e=>e.name),u=(e=0,t=0,r=0)=>new K(e,t,r),y=new Float32Array(s.count),h=new Float32Array(s.count),P={};for(const e of["L","R"]){const t=a.H["upperarm01_"+e],r=a.H["wrist_"+e];P[e]={S:t,d:r.clone().sub(t).normalize()}}const o=u(),b=u();let C=0;for(let e=0;e<s.count;e++){let t=0,r=0;for(let p=0;p<4;p++){const M=F[E.getComponent(e,p)]||"",_=j.getComponent(e,p);/^(upperarm|lowerarm|wrist|finger|metacarpal)/.test(M)&&(t+=_),/^(head|jaw|eye|orbicul|levator|oris|risorius|special|temporal|tongue)/.test(M)&&(r+=_)}o.fromBufferAttribute(s,e);const{S:f,d:A}=P[o.x>0?"L":"R"];y[e]=t>.5?o.clone().sub(f).dot(A)+.12*o.z:-(o.y-f.y)+.45*o.z,h[e]=r,r>.9&&(b.add(o),C++)}b.divideScalar(C||1);const m=u();for(let e=0;e<s.count;e++)h[e]>.05&&(o.fromBufferAttribute(s,e).sub(b),o.y*=.6,o.normalize(),m.fromBufferAttribute(x,e).lerp(o,Math.min(1,h[e])*.92).normalize(),x.setXYZ(e,m.x,m.y,m.z));x.needsUpdate=!0,l.setAttribute("aPh",new G(y,1));const n={uEncre:{value:w(d)},uPapier:{value:w(W)},uRouge:{value:w(X)},uFreq:{value:60},uPx:{value:2},uLum:{value:u(-.55,.72,.62).normalize()},uTrait:{value:.0042}},R=`{
    float mus=1.-pow(1.-clamp(gM,0.,1.),2.6); // un muscle peu sollicité reste lisible, plus clair
    float recu=clamp(dot(outgoingLight,vec3(.333))*uGain,0.,1.);
    float L=clamp(.5+.5*dot(normalize(vNormal),uLum),0.,1.); L=pow(smoothstep(.22,.97,L),1.15); L=mix(L,min(L,recu),.55);
    float ton=1.-L, ep=clamp(pow(ton,1.25)*.84,0.,.84);
    // densité stable : on double ou divise les tailles par puissances de deux, fondu entre les deux
    float brut=length(vec2(dFdx(vPh),dFdy(vPh)));
    float niv=log2(1./(max(brut,1e-5)*uPx*3.0)), f0=exp2(floor(niv)), k=fract(niv);
    float a=vPh*f0, da=max(brut*f0,1e-4);
    float t0=abs(fract(a)-.5)*2., t1=abs(fract(a*2.)-.5)*2.;
    float aa0=clamp(da*2.,.02,.9), l0=1.-smoothstep(-aa0,aa0,t0-ep);
    float aa1=clamp(da*4.,.02,.9), l1=1.-smoothstep(-aa1,aa1,t1-ep);
    float ligne=mix(l0,l1,smoothstep(.55,.95,k)); ligne*=smoothstep(.07,.16,ep);
    vec2 q=gl_FragCoord.xy/uPx; float c2=abs(fract((q.y+q.x*1.1)/7.)-.5)*2.; float e2=clamp((ton-.78)*1.8,0.,.6);
    float l2=(1.-smoothstep(-.2,.2,c2-e2))*step(.02,e2);
    float trait=max(ligne,l2*.9);
    vec3 fond=mix(uPapier,uPapier*.26+uRouge*.74,mus);
    vec3 enc=mix(uEncre,uRouge*.62,mus);
    vec3 c=mix(fond,enc,trait);
    c=mix(c,uRouge*.72,gB*.95);
    gl_FragColor=vec4(c,1.);
  }`,z=c.mat.onBeforeCompile;c.mat.onBeforeCompile=e=>{z(e),Object.assign(e.uniforms,n,{uGain:{value:v.gain||1}}),e.vertexShader=`attribute float aPh;varying float vPh;
`+e.vertexShader.replace("vUvM = uv;","vUvM = uv;vPh=aPh;");let t=e.fragmentShader;t=`varying float vPh;uniform vec3 uEncre,uPapier,uRouge,uLum;uniform float uPx,uGain;float gM,gB;
`+t,t=t.replace(/diffuseColor\.rgb = mix\(diffuseColor\.rgb, c, clamp\((w|w\*cw),0\.,1\.\)\);/,(r,f)=>`gM=0.;gB=0.;
  for(int k=0;k<6;k++){vec3 dm=fwidth(m[k]);for(int j=0;j<3;j++){int i=k*3+j;if(i<16){float x=m[k][j],s=smoothstep(.42,.58,x)*uInt[i];gM=max(gM,s);
    gB=max(gB,(1.-smoothstep(.6,1.7,abs(x-.5)/max(dm[j],.004)))*smoothstep(.1,.4,uInt[i]));}}}
  ${f==="w"?"":"gM*=cw;gB*=cw;"}diffuseColor.rgb=vec3(.92);`),t=t.replace("#include <opaque_fragment>","").replace("#include <tonemapping_fragment>","").replace("#include <colorspace_fragment>","").replace("#include <dithering_fragment>",R),e.fragmentShader=t};const q=c.mat.customProgramCacheKey();c.mat.customProgramCacheKey=()=>"gravure-"+q,c.mat.needsUpdate=!0;const B=new L({color:d,side:T,toneMapped:!1});B.onBeforeCompile=e=>{e.uniforms.uTrait=n.uTrait,e.vertexShader=`uniform float uTrait;
`+e.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
    { vec3 nn=(modelViewMatrix*vec4(objectNormal,0.)).xyz;
      gl_Position.xy+=normalize(nn.xy+1e-5)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.)*uTrait*2.*gl_Position.w; }`)};const i=new U(l,B);i.bind(a.mesh.skeleton,a.mesh.bindMatrix),i.frustumCulled=!1,a.mesh.parent.add(i),i.position.copy(a.mesh.position),i.quaternion.copy(a.mesh.quaternion),i.scale.copy(a.mesh.scale);const S=[];k.traverse(e=>{e.isMesh&&e!==a.mesh&&e!==i&&e!==g&&S.push(e)});for(const e of S)if(e.material=new L({color:v.acc||d,toneMapped:!1,side:I}),e.geometry&&e.geometry.type==="BoxGeometry"){e.material.color.set(v.boite||"#BCD3C8");const t=new V(new D(e.geometry),new H({color:d,toneMapped:!1}));e.add(t)}return g.material=new N({opacity:1,toneMapped:!1}),g.material.onBeforeCompile=e=>{e.uniforms.uPx=n.uPx,e.uniforms.uEncre=n.uEncre,e.fragmentShader=`uniform float uPx;uniform vec3 uEncre;
`+e.fragmentShader.replace("#include <tonemapping_fragment>","float S=gl_FragColor.a;float y=gl_FragCoord.y/uPx/3.6;float t=abs(fract(y)-.5)*2.;gl_FragColor=vec4(uEncre,(1.-smoothstep(-.3,.3,t-S*.78))*smoothstep(.04,.12,S)*.9);").replace("#include <colorspace_fragment>","")},a.mesh.onBeforeRender=e=>{n.uPx.value=e.getPixelRatio(),n.uTrait.value=1.25/e.domElement.clientHeight},n}export{d as ENCRE,W as PAPIER,X as ROUGE,Z as graver};
